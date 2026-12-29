import { TlElement } from './tl-base';

// #region styles: Tooltip
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-tooltip {
  display: inline-flex;
}

.tl-tooltip__tip {
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  width: max-content;
  max-width: 17rem;
  margin: 0;
  padding: 0.3125rem 0.5625rem;
  overflow: visible;
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-sm);
  background: var(--tl-inverse);
  color: var(--tl-on-inverse);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-regular);
  line-height: var(--tl-leading-normal);
  white-space: normal;
  overflow-wrap: anywhere;
  animation: tl-tooltip-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
  transform-origin: top;
}

.tl-tooltip__tip[data-side='top'] {
  --_toward: 1;
  transform-origin: bottom;
}

.tl-tooltip__tip[data-variant='surface'] {
  border-color: var(--tl-border);
  background: var(--tl-surface-raised);
  color: var(--tl-text);
  box-shadow: var(--tl-shadow-md);
}

.tl-tooltip__tip[data-size='sm'] {
  padding: 0.1875rem 0.4375rem;
  font-size: var(--tl-text-xs);
}

.tl-tooltip__tip[data-size='lg'] {
  padding: 0.5rem 0.75rem;
  font-size: var(--tl-text-md);
}

@keyframes tl-tooltip-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * 0.35 * var(--_toward, -1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}
`;
// #endregion

/**
 * `<tl-tooltip content="ごみ箱へ移動します"><button>削除</button></tl-tooltip>`
 *
 * 子にはフォーカスできる要素をひとつ置く。説明は `aria-description` として子に付く。
 */
export class TlTooltip extends TlElement {
  static override props = {
    content: '',
    placement: 'top',
    variant: 'inverse',
    size: 'md',
    delay: 300,
    disabled: false,
  };
  static override styles = `${styles}
:host { display: inline-flex; }`;

  declare content: string;
  declare placement: 'top' | 'bottom' | 'left' | 'right';
  declare variant: 'inverse' | 'surface';
  declare size: 'sm' | 'md' | 'lg';
  declare delay: number;
  declare disabled: boolean;
  private visible = false;
  private timer?: ReturnType<typeof setTimeout>;

  protected template() {
    return `
      <span class="tl-tooltip"><slot></slot><span class="tl-tooltip__tip" part="tip" role="tooltip" popover="manual" hidden></span></span>`;
  }

  protected override setup() {
    this.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') this.schedule(true, this.delay);
    });
    this.addEventListener('pointerleave', () => this.schedule(false, 100));
    this.addEventListener('focusin', (event) => {
      if ((event.target as Element).matches(':focus-visible')) this.schedule(true, 0);
    });
    this.addEventListener('focusout', () => this.schedule(false, 0));
    this.$('slot').addEventListener('slotchange', () => this.update());
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
    this.toggle(false);
  }

  private schedule(visible: boolean, ms: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.toggle(visible), ms);
  }

  private toggle(visible: boolean) {
    const next = visible && !this.disabled && this.content !== '';
    if (next === this.visible) return;
    this.visible = next;
    const tip = this.$('.tl-tooltip__tip');
    const listen = next ? 'addEventListener' : 'removeEventListener';
    document[listen]('keydown', this.onKeyDown as EventListener, true);
    window[listen]('scroll', this.place, true);
    window[listen]('resize', this.place);
    if (next) {
      tip.hidden = false;
      tip.showPopover?.();
      this.place();
    } else {
      if (tip.isConnected) tip.hidePopover?.();
      tip.hidden = true;
    }
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    event.preventDefault(); // 外側の dialog まで閉じないようにする
    clearTimeout(this.timer);
    this.toggle(false);
  };

  private place = () => {
    const anchor = this.getBoundingClientRect();
    const tip = this.$('.tl-tooltip__tip');
    const { offsetWidth: width, offsetHeight: height } = tip;
    const gap = 8;
    const viewWidth = document.documentElement.clientWidth;
    const viewHeight = window.innerHeight;
    const room = {
      top: anchor.top - gap - height,
      bottom: viewHeight - anchor.bottom - gap - height,
      left: anchor.left - gap - width,
      right: viewWidth - anchor.right - gap - width,
    };
    const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const;
    const wanted = this.placement in room ? this.placement : 'top';
    const side = room[wanted] < gap && room[opposite[wanted]] > room[wanted] ? opposite[wanted] : wanted;
    const position = {
      top: [anchor.left + (anchor.width - width) / 2, anchor.top - gap - height],
      bottom: [anchor.left + (anchor.width - width) / 2, anchor.bottom + gap],
      left: [anchor.left - gap - width, anchor.top + (anchor.height - height) / 2],
      right: [anchor.right + gap, anchor.top + (anchor.height - height) / 2],
    }[side] as [number, number];
    tip.style.left = `${Math.max(gap, Math.min(position[0], viewWidth - width - gap))}px`;
    tip.style.top = `${Math.max(gap, Math.min(position[1], viewHeight - height - gap))}px`;
  };

  protected update() {
    const tip = this.$('.tl-tooltip__tip');
    tip.dataset.variant = this.variant;
    tip.dataset.size = this.size;
    tip.textContent = this.content;
    const trigger = this.$<HTMLSlotElement>('slot').assignedElements()[0];
    if (trigger && trigger.getAttribute('aria-description') !== this.content) {
      trigger.setAttribute('aria-description', this.content);
    }
    if (this.disabled) this.toggle(false);
    if (this.visible) this.place();
  }
}

TlTooltip.define('tl-tooltip');

declare global {
  interface HTMLElementTagNameMap {
    'tl-tooltip': TlTooltip;
  }
}
