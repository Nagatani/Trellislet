/**
 * 画面の校正パネル。開発中だけ読み込み、`startInspector()` を呼ぶ。
 *
 *   if (import.meta.env.DEV) {
 *     void import('./letforge/guidelines/inspector').then(({ startInspector }) => startInspector());
 *   }
 */
import { GUIDELINES, IGNORE_ATTRIBUTE, inspect, SCREEN_RULES, type Guideline, type Issue } from './inspect.ts';

export { inspect } from './inspect.ts';

export interface InspectorOptions {
  /** 最初に選ぶ基準。既定は `wcag`。 */
  guideline?: Guideline;
}

export interface Inspector {
  /** 今の画面を調べ直して、結果を返す。 */
  scan(): Issue[];
  /** パネルを片付ける。 */
  stop(): void;
}

const TAG = 'letforge-inspector';
const STORAGE = 'letforge-inspector';
/** 画面が落ち着くまで待つ時間。 */
const DELAY = 400;

// テーマの影響を受けず、どの画面の上でも読めるように、色と大きさを固定する
const STYLES = `
:host { all: initial; position: fixed; inset: auto 16px 16px auto; z-index: 2147483647; font: 13px/1.5 system-ui, 'Hiragino Sans', 'Noto Sans JP', sans-serif; color: #f4f4f6; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
button, select { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid #8ec5ff; outline-offset: -2px; }
.toggle { display: flex; align-items: center; gap: 8px; min-height: 48px; margin-inline-start: auto; padding: 0 16px; border: 1px solid #6d6d78; border-radius: 24px; background: #1b1b20; box-shadow: 0 4px 16px rgb(0 0 0 / 0.3); cursor: pointer; }
.count { min-width: 24px; padding: 0 6px; border-radius: 12px; background: #1d6b3e; text-align: center; font-weight: 600; }
.count[data-level='error'] { background: #b3222a; }
.count[data-level='warn'] { background: #855400; }
.panel { display: flex; flex-direction: column; width: min(380px, calc(100vw - 32px)); max-height: min(60vh, 520px); margin-block-end: 8px; border: 1px solid #6d6d78; border-radius: 10px; background: #1b1b20; box-shadow: 0 8px 32px rgb(0 0 0 / 0.4); overflow: hidden; }
.head { display: flex; align-items: center; gap: 8px; padding: 8px 8px 8px 16px; border-bottom: 1px solid #3a3a42; }
.head label { flex: 1; }
select { min-height: 32px; margin-inline-start: 8px; padding: 0 8px; border: 1px solid #85858f; border-radius: 6px; background: #26262c; }
.summary { margin: 0; padding: 8px 16px; color: #c9c9d1; }
ul { margin: 0; padding: 0; list-style: none; overflow: auto; }
li { border-top: 1px solid #3a3a42; }
.issue { display: block; width: 100%; padding: 10px 16px; border: 0; background: none; text-align: start; cursor: pointer; }
.issue:hover, .issue[aria-current='true'] { background: #2b2b33; }
.level { margin-inline-end: 6px; padding: 1px 6px; border-radius: 4px; background: #855400; font-size: 11px; font-weight: 600; }
.level[data-level='error'] { background: #b3222a; }
.hint, .why { display: block; margin-top: 2px; color: #c9c9d1; }
.detail { padding: 0 16px 12px; color: #c9c9d1; }
.detail a { color: #9cc8ff; }
.detail code { overflow-wrap: anywhere; font: 12px/1.5 ui-monospace, Menlo, monospace; color: #f4f4f6; }
.box { position: fixed; border: 3px solid #ff4d57; border-radius: 4px; box-shadow: 0 0 0 2px #fff; pointer-events: none; }
.box[data-level='warn'] { border-color: #e29400; }
@media print { :host { display: none; } }
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: Array<Node | string>): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}

/** 開発者ツールで探すときの手がかり。 */
function describe(element: Element): string {
  const id = element.id ? `#${element.id}` : '';
  const name = element.classList[0] ? `.${element.classList[0]}` : '';
  const root = element.getRootNode();
  const host = 'host' in root ? `<${(root as ShadowRoot).host.tagName.toLowerCase()}> の中の ` : '';
  return `${host}<${element.tagName.toLowerCase()}${id}${name}>`;
}

function readSaved(): { guideline?: Guideline; open?: boolean } {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};
    const { guideline, open } = saved as Record<string, unknown>;
    return {
      ...(typeof guideline === 'string' && Object.hasOwn(GUIDELINES, guideline) && { guideline: guideline as Guideline }),
      ...(typeof open === 'boolean' && { open }),
    };
  } catch {
    return {};
  }
}

let current: Inspector | undefined;

/** パネルを出す。すでに出ていれば、同じものを返す。 */
export function startInspector(options: InspectorOptions = {}): Inspector {
  if (current) return current;
  const saved = readSaved();
  let guideline = saved.guideline ?? options.guideline ?? 'wcag';
  let open = saved.open ?? false;
  let issues: Issue[] = [];
  let selected: Element | undefined;
  let selectedRule: string | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const host = document.createElement(TAG);
  const shadow = host.attachShadow({ mode: 'open' });
  const count = el('span', { className: 'count' });
  const toggle = el('button', { type: 'button', className: 'toggle' }, '画面の校正', count);
  const select = el('select', {}, ...Object.entries(GUIDELINES).map(([value, { label, target, unit }]) => el('option', { value, textContent: `${label}（${target}${unit}）` })));
  const summary = el('p', { className: 'summary' });
  const list = el('ul');
  const panel = el('div', { className: 'panel', id: 'panel' }, el('div', { className: 'head' }, el('label', {}, '基準', select)), summary, list);
  const box = el('div', { className: 'box', hidden: true });
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'panel');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', '画面の校正の結果');
  summary.setAttribute('role', 'status');
  shadow.append(el('style', { textContent: STYLES }), panel, toggle, box);

  const save = () => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ guideline, open }));
    } catch {
      // 保存できなくても、その場では使える
    }
  };

  const placeBox = () => {
    const issue = open ? issues.find(({ element, rule }) => element === selected && rule === selectedRule) : undefined;
    box.hidden = !issue;
    if (!issue) return;
    const { left, top, width, height } = issue.element.getBoundingClientRect();
    box.dataset.level = issue.level;
    Object.assign(box.style, { left: `${left - 5}px`, top: `${top - 5}px`, width: `${width + 10}px`, height: `${height + 10}px` });
  };

  const render = () => {
    const errors = issues.filter(({ level }) => level === 'error').length;
    count.textContent = String(issues.length);
    count.dataset.level = errors > 0 ? 'error' : issues.length > 0 ? 'warn' : 'ok';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', `画面の校正：必須 ${errors}、推奨 ${issues.length - errors}`);
    panel.hidden = !open;
    select.value = guideline;
    summary.textContent = issues.length === 0
      ? '確認できる項目に、問題はありません。'
      : `必須 ${errors}、推奨 ${issues.length - errors}。押すと、その場所を示します。`;
    if (!open) return placeBox();
    const scroll = list.scrollTop;
    const focused = [...list.querySelectorAll('button')].indexOf(shadow.activeElement as HTMLButtonElement);
    list.replaceChildren(...issues.map((issue) => {
      const { rule, level, element, message, hint } = issue;
      const isSelected = element === selected && rule === selectedRule;
      const tag = el('span', { className: 'level', textContent: level === 'error' ? '必須' : '推奨' });
      tag.dataset.level = level;
      const button = el('button', { type: 'button', className: 'issue' }, tag, message, el('span', { className: 'hint', textContent: `→ ${hint}` }));
      if (isSelected) button.setAttribute('aria-current', 'true');
      button.addEventListener('click', () => {
        [selected, selectedRule] = [element, rule];
        element.scrollIntoView({ block: 'center', inline: 'nearest' });
        console.info(`[letforge] ${rule}：${message}`, element);
        render();
      });
      const item = el('li', {}, button);
      if (isSelected) {
        const { why, ref } = SCREEN_RULES[rule];
        const source = rule === 'target-size' && level === 'warn' ? { label: `${GUIDELINES[guideline].label} の案内`, url: GUIDELINES[guideline].url } : ref;
        item.append(el('div', { className: 'detail' },
          why, ' ', el('a', { href: source.url, target: '_blank', rel: 'noreferrer', textContent: source.label }),
          el('br'), el('code', { textContent: describe(element) }),
          el('br'), '例外にするなら ', el('code', { textContent: `${IGNORE_ATTRIBUTE}="${rule}: 理由"` }),
        ));
      }
      return item;
    }));
    list.scrollTop = scroll;
    if (focused >= 0) list.querySelectorAll('button')[focused]?.focus({ preventScroll: true });
    placeBox();
  };

  /** 開いているモーダルの外は操作できないので、パネルをその中へ移す。 */
  const attach = () => {
    let target: Element = document.body;
    const find = (scope: Document | ShadowRoot) => {
      for (const element of scope.querySelectorAll('*')) {
        if (element.matches('dialog:modal')) target = element;
        if (element.shadowRoot && element !== host) find(element.shadowRoot);
      }
    };
    find(document);
    if (host.parentNode !== target) target.append(host);
  };

  const observer = new MutationObserver((records) => {
    // パネル自身を移したときの変化は数えない
    const own = ({ addedNodes, removedNodes }: MutationRecord) => {
      const nodes = [...addedNodes, ...removedNodes];
      return nodes.length > 0 && nodes.every((node) => node === host);
    };
    if (!records.every(own)) schedule();
  });
  const observed = new WeakSet<Node>();
  const observe = (root: Document | ShadowRoot) => {
    if (!observed.has(root)) {
      observed.add(root);
      observer.observe(root === document ? document.documentElement : root, { subtree: true, childList: true, attributes: true, characterData: true });
    }
    for (const element of root.querySelectorAll('*')) if (element.shadowRoot && element !== host) observe(element.shadowRoot);
  };

  const scan = () => {
    clearTimeout(timer);
    timer = undefined;
    attach();
    observe(document);
    issues = inspect({ guideline, skip: (element) => element === host });
    issues.sort((a, b) => Number(a.level === 'warn') - Number(b.level === 'warn'));
    if (selected && !issues.some(({ element }) => element === selected)) selected = undefined;
    render();
    return issues;
  };
  function schedule() {
    timer ??= setTimeout(scan, DELAY);
  }

  toggle.addEventListener('click', () => {
    open = !open;
    if (!open) selected = undefined;
    save();
    render();
  });
  select.addEventListener('change', () => {
    guideline = select.value as Guideline;
    save();
    scan();
  });
  // 画面側のショートカットや、外側を押したときの処理に伝えない
  for (const type of ['keydown', 'keyup', 'click', 'pointerdown', 'mousedown', 'focusin'] as const) {
    host.addEventListener(type, (event) => event.stopPropagation());
  }
  window.addEventListener('resize', schedule);
  // 動きが終わると、大きさや色が変わっている
  document.addEventListener('transitionend', schedule, true);
  document.addEventListener('animationend', schedule, true);
  document.addEventListener('scroll', placeBox, { capture: true, passive: true });

  current = {
    scan,
    stop() {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      document.removeEventListener('transitionend', schedule, true);
      document.removeEventListener('animationend', schedule, true);
      document.removeEventListener('scroll', placeBox, { capture: true });
      host.remove();
      current = undefined;
    },
  };
  scan();
  return current;
}
