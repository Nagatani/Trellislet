/**
 * Trellislet Web Components の土台。各 tl-*.ts はこのファイルだけに依存する。
 */

type PropValue = string | number | boolean;

// SSR など HTMLElement がない環境でも、import だけなら失敗しないようにする
const Base = typeof HTMLElement === 'undefined' ? (class {} as unknown as typeof HTMLElement) : HTMLElement;

const toAttribute = (prop: string) => prop.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/** ホストに書かれた読み上げ用の属性。Shadow DOM 内の操作対象へ引き継ぐ。 */
const FORWARDED = ['aria-label', 'aria-description'];

const BASE_STYLES = ':host([hidden]), [hidden] { display: none !important; }';

export abstract class TlElement extends Base {
  /** プロパティ名と既定値。属性（kebab-case）と相互に反映する。真偽値は属性の有無で表す。 */
  static props: Record<string, PropValue> = {};
  static styles = '';
  static delegatesFocus = false;
  private static sheet?: CSSStyleSheet;

  static get observedAttributes(): string[] {
    return [...Object.keys(this.props).map(toAttribute), ...FORWARDED];
  }

  /** プロパティを用意して要素を登録する。同じ名前が登録済みなら何もしない。 */
  static define(tag: string): void {
    if (typeof customElements === 'undefined' || customElements.get(tag)) return;
    for (const [prop, fallback] of Object.entries(this.props)) {
      if (Object.hasOwn(this.prototype, prop)) continue; // 自前のアクセサを優先する
      const attribute = toAttribute(prop);
      Object.defineProperty(this.prototype, prop, {
        configurable: true,
        enumerable: true,
        get(this: TlElement): PropValue {
          const raw = this.getAttribute(attribute);
          if (typeof fallback === 'boolean') return raw !== null;
          if (raw === null) return fallback;
          return typeof fallback === 'number' ? Number(raw) : raw;
        },
        set(this: TlElement, value: PropValue | null | undefined) {
          if (typeof fallback === 'boolean') this.toggleAttribute(attribute, Boolean(value));
          else if (value === null || value === undefined) this.removeAttribute(attribute);
          else this.setAttribute(attribute, String(value));
        },
      });
    }
    customElements.define(tag, this as unknown as CustomElementConstructor);
  }

  protected readonly root: ShadowRoot;
  protected ready = false;

  constructor() {
    super();
    const type = this.constructor as typeof TlElement;
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: type.delegatesFocus });
    this.root.innerHTML = this.template();
    this.applyStyles(type);
  }

  private applyStyles(type: typeof TlElement) {
    const css = `${type.styles}\n${BASE_STYLES}`;
    if (typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype && this.root.adoptedStyleSheets) {
      // 同じ種類の要素どうしでスタイルシートを共有する
      if (!Object.hasOwn(type, 'sheet')) {
        type.sheet = new CSSStyleSheet();
        type.sheet.replaceSync(css);
      }
      this.root.adoptedStyleSheets = [type.sheet!];
    } else {
      const style = document.createElement('style');
      style.textContent = css;
      this.root.prepend(style);
    }
  }

  connectedCallback(): void {
    if (!this.ready) {
      // 要素の登録前に代入されたプロパティを、アクセサ経由で入れ直す
      for (const prop of Object.keys((this.constructor as typeof TlElement).props)) {
        if (!Object.hasOwn(this, prop)) continue;
        const self = this as unknown as Record<string, unknown>;
        const value = self[prop];
        delete self[prop];
        self[prop] = value;
      }
      this.ready = true;
      elements.add(new WeakRef(this));
      this.setup();
    }
    this.update();
    this.refreshIcons();
  }

  /** `setIcons()` の内容を反映する。update() でアイコンを描き直した場合にも呼ぶ。 */
  refreshIcons(): void {
    replaceIcons(this.root);
  }

  attributeChangedCallback(_name: string, before: string | null, after: string | null): void {
    if (!this.ready || before === after) return;
    this.update();
    this.refreshIcons();
  }

  /** Shadow DOM の中身。利用者の値は埋め込まず、update() で textContent か属性として入れる。 */
  protected abstract template(): string;
  /** 最初の接続時に一度だけ呼ばれる。イベントの登録など。 */
  protected setup(): void {}
  /** 属性の現在値を Shadow DOM に反映する。何度呼んでも同じ結果になるように書く。 */
  protected abstract update(): void;

  protected $<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = this.root.querySelector<T>(selector);
    if (!found) throw new Error(`${this.localName}: ${selector} が見つかりません`);
    return found;
  }

  /** Shadow DOM の外へ届くイベントを送る。cancelable で、取り消されたら false を返す。 */
  protected emit(name: string, detail?: unknown): boolean {
    return this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: true }));
  }

  protected forwardAria(target: Element): void {
    for (const name of FORWARDED) setAttribute(target, name, this.getAttribute(name));
  }

  /** 中身のないスロットの容器を隠す。 */
  protected hideWhenEmpty(container: HTMLElement, slot = container.querySelector('slot')): void {
    const sync = () => {
      container.hidden = !slot?.assignedNodes().some((node) => node.nodeType === 1 || node.textContent?.trim());
    };
    slot?.addEventListener('slotchange', sync);
    sync();
  }
}

/** `<form>` に参加する要素。値・検証・リセット・fieldset の無効化に対応する。 */
export abstract class TlFormElement extends TlElement {
  static formAssociated = true;
  static override delegatesFocus = true;

  protected readonly internals = this.attachInternals?.() as ElementInternals | undefined;
  private fieldsetDisabled = false;
  declare disabled: boolean;

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  protected get isDisabled(): boolean {
    return this.disabled || this.fieldsetDisabled;
  }

  formDisabledCallback(disabled: boolean): void {
    this.fieldsetDisabled = disabled && !this.disabled;
    if (this.ready) this.update();
  }

  formResetCallback(): void {
    this.reset();
    this.update();
  }

  protected reset(): void {}

  /** フォームの値を更新し、検証結果は内側の input のものを引き継ぐ。 */
  protected syncForm(value: string | null, input: HTMLInputElement): void {
    this.internals?.setFormValue?.(value);
    if (input.validity?.valid === false) {
      this.internals?.setValidity?.(input.validity, input.validationMessage || '入力内容を確認してください', input);
    } else {
      this.internals?.setValidity?.({});
    }
  }
}

/** 空の値なら属性ごと取り除く。 */
export function setAttribute(target: Element, name: string, value: string | number | boolean | null | undefined): void {
  if (value === null || value === undefined || value === false || value === '') target.removeAttribute(name);
  else target.setAttribute(name, value === true ? '' : String(value));
}

const svg = (name: string, body: string, attributes = '') =>
  `<svg data-icon="${name}" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${attributes}>${body}</svg>`;

export const icons = {
  check: (attributes = '') => svg('check', '<path d="m5 12.5 4.5 4.5L19 7.5"/>', attributes),
  minus: (attributes = '') => svg('minus', '<path d="M6 12h12"/>', attributes),
  plus: svg('plus', '<path d="M12 5v14M5 12h14"/>'),
  close: svg('close', '<path d="M6 6l12 12M18 6 6 18"/>'),
  chevron: (attributes = '') => svg('chevron-down', '<path d="m6 9 6 6 6-6"/>', attributes),
  info: svg('info', '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>'),
  success: svg('success', '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/>'),
  warning: svg('warning', '<path d="M12 4 2.8 20h18.4L12 4ZM12 10v4.5M12 17.2v.01"/>'),
  danger: svg(
    'danger',
    '<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2L8.2 3Z"/><path d="M12 7.5v5.5M12 16.2v.01"/>',
  ),
  inbox: svg('inbox', '<path d="M6.5 5h11L21 13v6H3v-6L6.5 5ZM3 13h5l1.5 2.5h5L16 13h5"/>'),
  trendUp: svg('trend-up', '<path d="m3.5 17 6-6 4 4 7-8M20.5 12.5V7H15"/>'),
  trendDown: svg('trend-down', '<path d="m3.5 7 6 6 4-4 7 8M20.5 11.5V17H15"/>'),
  spinner: svg(
    'spinner',
    '<circle cx="12" cy="12" r="9" stroke-opacity="0.25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke-width="3"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/></path>',
  ),
};

/** 差し替えられるアイコンの名前。 */
export type ElementIconName =
  | 'check' | 'minus' | 'plus' | 'close' | 'chevron-down' | 'info' | 'success' | 'warning' | 'danger' | 'inbox' | 'trend-up' | 'trend-down';

/** 名前 → `<svg>` の文字列。省いた名前は標準のアイコンのままになる。 */
export type ElementIconSet = Partial<Record<ElementIconName, string>>;

let iconSet: ElementIconSet = {};
const elements = new Set<WeakRef<TlElement>>();
/** 差し替え後の svg → 標準の svg */
const originals = new WeakMap<Element, Element>();

/** すべての `<tl-*>` のアイコンをまとめて差し替える。表示中のものにも効く。`{}` を渡すと標準に戻る。 */
export function setIcons(set: ElementIconSet): void {
  iconSet = set;
  for (const ref of elements) {
    const element = ref.deref();
    if (element) element.refreshIcons();
    else elements.delete(ref);
  }
}

function replaceIcons(root: ShadowRoot): void {
  for (const current of root.querySelectorAll('svg[data-icon]')) {
    const original = originals.get(current) ?? current;
    const markup = iconSet[original.getAttribute('data-icon') as ElementIconName];
    let next = original;
    if (markup) {
      const template = document.createElement('template');
      template.innerHTML = markup;
      next = template.content.querySelector('svg') ?? original;
    }
    if (next === current) continue;
    if (next !== original) {
      for (const name of ['data-icon', 'width', 'height', 'aria-hidden', 'class']) setAttribute(next, name, original.getAttribute(name));
      originals.set(next, original);
    }
    next.toggleAttribute('hidden', current.hasAttribute('hidden'));
    current.replaceWith(next);
  }
}
