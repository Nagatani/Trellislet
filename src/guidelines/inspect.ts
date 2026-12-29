/**
 * 表示された画面を調べる。押せる範囲や実際の色など、コードだけでは分からないものを受け持つ。
 *
 * ブラウザで動く。公開されている Shadow DOM の中も見る。分からないもの（画像の上の文字など）は見送る。
 */
import { contrast, type Rgb } from './contrast.ts';
import { wcag, type Rule } from './rules.ts';

export const GUIDELINES = {
  wcag: { label: 'WCAG 2.2 AA', target: 24, unit: 'px', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html' },
  apple: { label: 'Apple', target: 44, unit: 'pt', url: 'https://developer.apple.com/design/tips/' },
  google: { label: 'Google', target: 48, unit: 'dp', url: 'https://support.google.com/accessibility/android/answer/7101858' },
} as const;
export type Guideline = keyof typeof GUIDELINES;

/** コードの検査にはない、画面だけの規則。 */
export const SCREEN_RULES = {
  'target-size': {
    level: 'error',
    title: '押せる範囲が狭い',
    why: '指や震えのある手では、狙った場所を押せません。',
    todo: '押せる範囲を広げる。',
    ref: wcag('2.5.8 ターゲットのサイズ（最低限）', 'target-size-minimum'),
  },
  'text-contrast': {
    level: 'error',
    title: '文字と背景のコントラストが足りない',
    why: '視力の弱い人や、明るい場所で見る人が読めません。',
    todo: '文字を 4.5:1（大きな文字は 3:1）以上にする。',
    ref: wcag('1.4.3 コントラスト（最低限）', 'contrast-minimum'),
  },
  'control-name': {
    level: 'error',
    title: '操作する部品に名前がない',
    why: '画面を見ない人には、何をする部品か伝わりません。',
    todo: 'ラベルか aria-label を付ける。',
    ref: wcag('4.1.2 名前・役割・値', 'name-role-value'),
  },
  'heading-order': {
    level: 'warn',
    title: '見出しの階層が飛んでいる',
    why: '見出しを頼りに読み進める人が、抜けた段があると思ってしまいます。',
    todo: '見出しは 1 段ずつ下げる。大きさは size で変える。',
    ref: wcag('1.3.1 情報及び関係性', 'info-and-relationships'),
  },
  'primary-count': {
    level: 'warn',
    title: '主なボタンが 2 つ以上ある',
    why: 'どれを押せばよいか、読み比べないと分かりません。',
    todo: 'primary は 1 つにして、ほかは secondary などにする。',
    ref: { label: 'Trellislet「ガイドラインの検査」', url: 'https://github.com/Nagatani/Trellislet#ガイドラインの検査' },
  },
  'page-overflow': {
    level: 'warn',
    title: '横にはみ出している',
    why: '行を読むたびに、横へ動かすことになります。',
    todo: '狭い幅では折り返す。表などは、その部分だけを横に動かせるようにする。',
    ref: wcag('1.4.10 リフロー', 'reflow'),
  },
} as const satisfies Record<string, Rule>;
export type ScreenRuleId = keyof typeof SCREEN_RULES;

export interface Issue {
  rule: ScreenRuleId;
  /** 選んだガイドラインでは足りないが、WCAG は満たすものは warn になる。 */
  level: 'error' | 'warn';
  element: Element;
  message: string;
  hint: string;
}

export interface InspectOptions {
  root?: Element;
  guideline?: Guideline;
  /** 調べない要素。校正パネル自身を除くのに使う。 */
  skip?: (element: Element) => boolean;
}

/** 除外の属性。`data-letforge-ignore="target-size: 理由; heading-order: 理由"` */
export const IGNORE_ATTRIBUTE = 'data-letforge-ignore';

const parentOf = (element: Element): Element | null => {
  if (element.assignedSlot) return element.assignedSlot;
  if (element.parentElement) return element.parentElement;
  const root = element.getRootNode();
  return 'host' in root ? (root as ShadowRoot).host : null;
};

function ancestors(element: Element): Element[] {
  const list: Element[] = [];
  for (let current: Element | null = element; current; current = parentOf(current)) list.push(current);
  return list;
}

/** Shadow DOM の中も含めて、表示される順に並べる。 */
function flatten(root: Element, skip: (element: Element) => boolean): Element[] {
  const list: Element[] = [];
  const visit = (element: Element) => {
    if (skip(element) || /^(?:script|style|template|noscript)$/i.test(element.tagName)) return;
    list.push(element);
    if (element.closest('svg') && element.tagName !== 'svg') return;
    const children = element.shadowRoot ? element.shadowRoot.children
      : element.tagName === 'SLOT' && (element as HTMLSlotElement).assignedElements().length > 0 ? (element as HTMLSlotElement).assignedElements()
      : element.children;
    for (const child of children) visit(child);
  };
  visit(root);
  return list;
}

const visible = (element: Element) =>
  typeof element.checkVisibility === 'function' ? element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : true;

function isIgnored(element: Element, rule: ScreenRuleId): boolean {
  return ancestors(element).some((item) =>
    (item.getAttribute(IGNORE_ATTRIBUTE) ?? '').split(/[;；]/).some((part) => {
      const [, id, reason] = /^\s*([\w-]+)\s*[:：]\s*(\S.*)$/.exec(part) ?? [];
      return id === rule && Boolean(reason);
    }),
  );
}

export function inspect({ root = document.body, guideline = 'wcag', skip = () => false }: InspectOptions = {}): Issue[] {
  const issues: Issue[] = [];
  const elements = flatten(root, skip).filter(visible);
  const add = (rule: ScreenRuleId, element: Element, message: string, hint: string, level: Issue['level'] = SCREEN_RULES[rule].level) => {
    if (!isIgnored(element, rule)) issues.push({ rule, level, element, message, hint });
  };
  const controls = elements.filter(isControl);
  checkTargets(controls, guideline, add);
  checkNames(controls, add);
  checkText(elements, add);
  checkHeadings(elements, add);
  checkPrimary(controls, add);
  checkOverflow(elements, add);
  return issues;
}

type Add = (rule: ScreenRuleId, element: Element, message: string, hint: string, level?: Issue['level']) => void;

// ---------- 操作する部品 ----------

const ROLES = /^(?:button|link|checkbox|radio|switch|tab|menuitem|menuitemcheckbox|menuitemradio|option|treeitem|slider|combobox|textbox|spinbutton)$/;

function isControl(element: Element): boolean {
  if (element.matches(':disabled, [aria-disabled="true"], [aria-disabled="true"] *, [inert], [inert] *, [aria-hidden="true"], [aria-hidden="true"] *')) return false;
  if (element.matches('button, select, textarea, summary, a[href], input:not([type="hidden"])')) return true;
  return ROLES.test(element.getAttribute('role') ?? '');
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
const width = (box: Box) => box.right - box.left;
const height = (box: Box) => box.bottom - box.top;

function labelsOf(element: Element): Element[] {
  return 'labels' in element ? [...((element as HTMLInputElement).labels ?? [])] : [];
}

/** 要素の四角に、範囲を広げる疑似要素を足す。 */
function ownBox(element: Element): Box {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  const box = { left, top, right, bottom };
  for (const pseudo of ['::before', '::after']) {
    const style = getComputedStyle(element, pseudo);
    if (style.content === 'none' || style.position !== 'absolute' || style.pointerEvents === 'none') continue;
    const extraX = (Number.parseFloat(style.width) - width(box)) / 2;
    const extraY = (Number.parseFloat(style.height) - height(box)) / 2;
    if (extraX > 0) [box.left, box.right] = [box.left - extraX, box.right + extraX];
    if (extraY > 0) [box.top, box.bottom] = [box.top - extraY, box.bottom + extraY];
  }
  return box;
}

/** 押すと反応する範囲。隣り合ったラベルも含む。 */
function hitBox(element: Element): Box {
  const box = ownBox(element);
  for (const label of labelsOf(element)) {
    // 入力欄の上に置いたラベルは別の場所なので、左右に並ぶか囲むものだけを足す
    const other = ownBox(label);
    if (width(other) <= 1 || other.bottom <= box.top || other.top >= box.bottom) continue;
    box.left = Math.min(box.left, other.left);
    box.right = Math.max(box.right, other.right);
    box.top = Math.min(box.top, other.top);
    box.bottom = Math.max(box.bottom, other.bottom);
  }
  return box;
}

/** 文章の中のリンクは、行の高さに縛られるので対象にしない（WCAG 2.5.8 の例外）。 */
function isInline(element: Element): boolean {
  if (getComputedStyle(element).display !== 'inline') return false;
  const host = element.getRootNode();
  const outer = 'host' in host ? (host as ShadowRoot).host : element;
  const own = outer.textContent!.trim().length;
  return outer.parentElement !== null && outer.parentElement.textContent!.trim().length > own;
}

function checkTargets(controls: Element[], guideline: Guideline, add: Add) {
  const { target, label, unit } = GUIDELINES[guideline];
  const boxes = controls
    .filter((element) => !isInline(element))
    .map((element) => ({ element, box: hitBox(element) }))
    // 1px に切り詰めて隠した入力欄は、見えているラベルのほうが反応する
    .filter(({ box }) => width(box) > 2 && height(box) > 2);
  const small = ({ box }: { box: Box }, size: number) => width(box) < size - 0.5 || height(box) < size - 0.5;

  for (const item of boxes) {
    if (!small(item, Math.max(target, 24))) continue;
    const { element, box } = item;
    const size = `${Math.round(width(box))}×${Math.round(height(box))}px`;
    if (small(item, 24)) {
      // 24px に足りなくても、直径 24px の円がほかの部品と重ならなければ WCAG を満たす
      const near = boxes.find((other) => other !== item && !isNested(element, other.element) && crowds(box, other.box, small(other, 24)));
      if (near) {
        add('target-size', element, `押せる範囲が ${size} で、隣の${nameOf(near.element) ? `「${short(nameOf(near.element))}」` : '部品'}にも近すぎます。`, '24px 四方以上に広げるか、間隔を空けてください。');
        continue;
      }
    }
    if (guideline !== 'wcag') {
      const touch = Number.parseFloat(getComputedStyle(element).getPropertyValue('--tl-target')) >= 3;
      add('target-size', element, `押せる範囲が ${size} です（${label} の目安は ${target}${unit} 四方）。`,
        touch ? '余白を足すか、min-height: var(--tl-target) を付けてください。' : '<html data-density="touch"> で、部品の押せる範囲がまとめて広がります。', 'warn');
    }
  }
}

const isNested = (a: Element, b: Element) => ancestors(a).includes(b) || ancestors(b).includes(a);

function crowds(a: Box, b: Box, alsoSmall: boolean): boolean {
  const x = (a.left + a.right) / 2;
  const y = (a.top + a.bottom) / 2;
  if (alsoSmall) return Math.hypot(x - (b.left + b.right) / 2, y - (b.top + b.bottom) / 2) < 24;
  return Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)) < 12;
}

// ---------- 名前 ----------

const short = (text: string) => (text.length > 16 ? `${text.slice(0, 15)}…` : text);

function textOf(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const element = node as Element;
  if (/^(?:style|script|template)$/i.test(element.tagName) || element.getAttribute('aria-hidden') === 'true') return '';
  const label = element.getAttribute('aria-label') ?? (element.tagName === 'IMG' ? element.getAttribute('alt') : null);
  if (label) return label;
  if (element.tagName === 'title') return element.textContent ?? '';
  const nodes = element.shadowRoot ? element.shadowRoot.childNodes
    : element.tagName === 'SLOT' && (element as HTMLSlotElement).assignedNodes().length > 0 ? (element as HTMLSlotElement).assignedNodes()
    : element.childNodes;
  return [...nodes].map(textOf).join(' ');
}

/** 読み上げられる名前（簡略版）。 */
export function nameOf(element: Element): string {
  const root = element.getRootNode() as Document | ShadowRoot;
  const ids = (element.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean);
  const referred = ids.map((id) => root.getElementById(id)).map((item) => (item ? textOf(item) : '')).join(' ').trim();
  if (referred) return clean(referred);
  const label = element.getAttribute('aria-label');
  if (label?.trim()) return clean(label);
  const labels = labelsOf(element).map(textOf).join(' ').trim();
  if (labels) return clean(labels);
  const isField = element.matches('input, select, textarea');
  const own = isField && /^(?:submit|button|reset|image)$/.test(element.getAttribute('type') ?? '')
    ? (element.getAttribute('value') ?? element.getAttribute('alt') ?? '送信')
    : isField ? '' : textOf(element);
  return clean(own) || clean(element.getAttribute('title') ?? '');
}
const clean = (text: string) => text.replace(/\s+/g, ' ').trim();

function checkNames(controls: Element[], add: Add) {
  for (const element of controls) {
    if (element.getAttribute('tabindex') === '-1' && element.matches('input')) continue; // 飾りの入力欄
    if (nameOf(element)) continue;
    const field = element.matches('input, select, textarea, [role="combobox"], [role="textbox"], [role="slider"], [role="spinbutton"]');
    add('control-name', element, field ? '入力欄にラベルがありません。' : '読み上げる名前がありません。',
      field ? (element.getAttribute('placeholder')?.trim() ? 'placeholder の内容を label に移してください。' : 'label を付けてください。') : 'aria-label に、操作の名前を書いてください。');
  }
}

// ---------- 色 ----------

type Rgba = [...Rgb, number];

function readColor(value: string): Rgba | null {
  const rgb = /^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+%?))?\)$/.exec(value);
  const srgb = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+%?))?\)$/.exec(value);
  const parts = rgb ?? srgb;
  if (!parts) return null;
  const scale = rgb ? 1 : 255;
  const alpha = parts[4] === undefined ? 1 : Number.parseFloat(parts[4]) / (parts[4].endsWith('%') ? 100 : 1);
  return [Number(parts[1]) * scale, Number(parts[2]) * scale, Number(parts[3]) * scale, alpha];
}

const over = ([r, g, b, a]: Rgba, under: Rgb): Rgb => [r * a + under[0] * (1 - a), g * a + under[1] * (1 - a), b * a + under[2] * (1 - a)];

/** 背景を外側へたどって重ねる。画像や、下に敷かれた別の要素があって決められないときは null。 */
function backgroundOf(element: Element): Rgb | null {
  const layers: Rgba[] = [];
  const rect = element.getBoundingClientRect();
  for (const current of ancestors(element)) {
    const style = getComputedStyle(current);
    if (style.backgroundImage !== 'none') return null;
    if (hasBackdrop(current, element, rect)) return null;
    const color = readColor(style.backgroundColor);
    if (!color) return null;
    if (color[3] > 0) layers.push(color);
    if (color[3] === 1) break;
    if (style.position === 'fixed' || style.position === 'absolute') {
      // 重ねて置いた面の下は、親とは限らない
      if (current !== document.body && current !== document.documentElement && layers.every((layer) => layer[3] < 1)) return null;
    }
  }
  const base: Rgb = getComputedStyle(document.documentElement).colorScheme.includes('dark') ? [18, 18, 18] : [255, 255, 255];
  return layers.reduceRight<Rgb>((under, layer) => over(layer, under), base);
}

/** 文字の下に敷いた、色の付いた疑似要素や兄弟（選択中の印など）があるか。 */
function hasBackdrop(current: Element, target: Element, rect: DOMRect): boolean {
  for (const pseudo of ['::before', '::after']) {
    const style = getComputedStyle(current, pseudo);
    if (style.content !== 'none' && style.position === 'absolute' && painted(style) && Number.parseFloat(style.width) > 4 && Number.parseFloat(style.height) > 4) return true;
  }
  const scope = current.shadowRoot ?? current;
  if (scope.children.length > 200) return false;
  return [...scope.children].some((child) => {
    if (child === target || child.contains(target)) return false;
    const style = getComputedStyle(child);
    if (style.position !== 'absolute' || !painted(style)) return false;
    const box = child.getBoundingClientRect();
    return box.left < rect.right && box.right > rect.left && box.top < rect.bottom && box.bottom > rect.top;
  });
}
const painted = (style: CSSStyleDeclaration) => style.backgroundImage !== 'none' || (readColor(style.backgroundColor)?.[3] ?? 1) > 0;

function checkText(elements: Element[], add: Add) {
  for (const element of elements) {
    const own = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent).join('').trim();
    if (!own || element.shadowRoot || element.closest('svg')) continue;
    const { width: w, height: h } = element.getBoundingClientRect();
    if (w <= 1 || h <= 1) continue; // 読み上げ専用の文字
    const chain = ancestors(element);
    // 使えない部品の文字は対象外。薄くした面の上の文字は、重なりを正しく計算できない
    if (chain.some((item) => item.matches(':disabled, [aria-disabled="true"], [data-disabled]') || Number(getComputedStyle(item).opacity) < 1)) continue;
    if (chain.some((item) => 'control' in item && (item as HTMLLabelElement).control?.matches(':disabled'))) continue;
    const style = getComputedStyle(element);
    const color = readColor(style.color);
    if (!color || style.webkitTextFillColor !== style.color || style.backgroundClip === 'text') continue;
    const background = backgroundOf(element);
    if (!background) continue;
    const size = Number.parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    const min = large ? 3 : 4.5;
    const ratio = contrast(over(color, background), background);
    if (ratio >= min) continue;
    add('text-contrast', element, `「${short(clean(own))}」と背景のコントラストが ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1 です（基準 ${min}:1）。`,
      '文字は --tl-text や --tl-text-muted、色の付いた面の上では --tl-on-* を使ってください。');
  }
}

// ---------- 構成 ----------

const dialogOf = (element: Element) => ancestors(element).find((item) => item.matches('dialog, [role="dialog"], [role="alertdialog"]')) ?? null;

function checkHeadings(elements: Element[], add: Add) {
  const last = new Map<Element | null, number>();
  for (const element of elements) {
    if (!element.matches('h1, h2, h3, h4, h5, h6, [role="heading"]')) continue;
    const level = Number(element.getAttribute('aria-level') ?? element.tagName.slice(1));
    if (!level) continue;
    const scope = dialogOf(element);
    const before = last.get(scope);
    if (before !== undefined && level > before + 1) {
      add('heading-order', element, `h${before} の次が h${level} です。`, `h${before + 1} にしてください。大きさは変えずに済みます。`);
    }
    last.set(scope, level);
  }
}

/** 主なボタンを数える範囲。一覧の行やカードは、それぞれを 1 つのまとまりとみなす。 */
const SCOPE = 'dialog, [role="dialog"], [role="alertdialog"], form, article, li, tr, section, aside, header, footer';

function checkPrimary(controls: Element[], add: Add) {
  const groups = new Map<Element | null, Element[]>();
  for (const element of controls) {
    if (!element.matches('button[data-variant="primary"]')) continue;
    const scope = ancestors(element).find((item) => item.matches(SCOPE)) ?? null;
    groups.set(scope, [...(groups.get(scope) ?? []), element]);
  }
  for (const group of groups.values()) {
    for (const element of group.slice(1)) {
      add('primary-count', element, `「${short(nameOf(group[0]!))}」のほかに、「${short(nameOf(element))}」も主なボタンです。`, 'いちばん押してほしいもの以外は、variant を secondary か outline にしてください。');
    }
  }
}

function checkOverflow(elements: Element[], add: Add) {
  const page = document.documentElement;
  if (page.scrollWidth <= page.clientWidth + 1) return;
  const limit = page.clientWidth + 1 - window.scrollX;
  // はみ出しの元になっている、いちばん内側の要素を示す
  const wide = elements.filter((element) => {
    if (element.getBoundingClientRect().right <= limit) return false;
    return !ancestors(element).slice(1).some((item) => item !== document.body && item !== page && getComputedStyle(item).overflowX !== 'visible');
  });
  const source = wide.find((element) => !wide.some((other) => other !== element && element.contains(other))) ?? page;
  add('page-overflow', source, `画面の幅 ${page.clientWidth}px に対して、内容が ${page.scrollWidth}px あります。`, '固定の幅や、折り返さない指定がないか確かめてください。');
}
