import { h, icon, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: Stepper
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-stepper {
  --_marker: calc(1.875rem * var(--tl-text-scale));

  display: flex;
  margin: 0;
  padding: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-snug);
  list-style: none;
}

.tl-stepper[data-size='sm'] {
  --_marker: calc(1.5rem * var(--tl-text-scale));

  font-size: var(--tl-text-sm);
}

.tl-stepper[data-size='lg'] {
  --_marker: calc(2.375rem * var(--tl-text-scale));

  font-size: var(--tl-text-lg);
}

.tl-stepper[data-orientation='vertical'] {
  flex-direction: column;
}

.tl-stepper__step {
  --_color: var(--tl-border-strong);

  position: relative;
  flex: 1;
  min-width: 0;
}

.tl-stepper__step[data-state='done'],
.tl-stepper__step[data-state='current'] {
  --_color: var(--tl-accent);
}

.tl-stepper__step[data-state='error'] {
  --_color: var(--tl-danger);
}

.tl-stepper__body {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4em;
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 0 0.5em;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: center;
}

button.tl-stepper__body {
  min-height: var(--tl-target);
  cursor: pointer;
}

button.tl-stepper__body:hover .tl-stepper__label {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

button.tl-stepper__body:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-stepper__marker {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--_marker);
  height: var(--_marker);
  border: max(1.5px, var(--tl-border-width)) solid var(--_color);
  border-radius: var(--tl-radius-full);
  background: var(--tl-surface);
  font-size: calc(var(--_marker) * 0.48);
  font-variant-numeric: tabular-nums;
  font-weight: var(--tl-weight-bold);
}

.tl-stepper__step[data-state='todo'] {
  color: var(--tl-text-muted);
}

.tl-stepper__step[data-state='done'] .tl-stepper__marker {
  background: var(--tl-accent);
  color: var(--tl-on-accent);
}

.tl-stepper__step[data-state='current'] .tl-stepper__marker {
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
}

.tl-stepper__step[data-state='error'] .tl-stepper__marker {
  background: var(--tl-danger);
  color: var(--tl-on-danger);
}

.tl-stepper__step[data-state='current'] .tl-stepper__label {
  font-weight: var(--tl-weight-bold);
}

.tl-stepper__step[data-state='error'] .tl-stepper__label {
  color: var(--tl-danger-text);
}

.tl-stepper__text {
  min-width: 0;
}

.tl-stepper__description {
  display: block;
  color: var(--tl-text-muted);
  font-size: 0.875em;
}

/* 見た目からは隠し、読み上げには残す */
.tl-stepper__state {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* 番号どうしをつなぐ線 */
.tl-stepper[data-variant='circle'][data-orientation='horizontal'] .tl-stepper__step:not(:first-child)::before {
  position: absolute;
  top: calc(var(--_marker) / 2 - 1px);
  inset-inline-end: calc(50% + var(--_marker) / 2 + 4px);
  inset-inline-start: calc(-50% + var(--_marker) / 2 + 4px);
  height: 2px;
  background: var(--_color);
  content: '';
}

.tl-stepper[data-variant='circle'][data-orientation='vertical'] .tl-stepper__step:not(:last-child) {
  padding-bottom: 1.25em;
}

.tl-stepper[data-variant='circle'][data-orientation='vertical'] .tl-stepper__step:not(:last-child)::before {
  position: absolute;
  top: calc(var(--_marker) + 4px);
  bottom: 4px;
  inset-inline-start: calc(var(--_marker) / 2 - 1px);
  width: 2px;
  background: var(--tl-border);
  content: '';
}

.tl-stepper[data-variant='circle'][data-orientation='vertical'] .tl-stepper__step[data-passed]::before {
  background: var(--tl-accent);
}

.tl-stepper[data-orientation='vertical'] .tl-stepper__body {
  flex-direction: row;
  align-items: flex-start;
  gap: 0.75em;
  padding: 0;
  text-align: start;
}

.tl-stepper[data-variant='circle'][data-orientation='vertical'] .tl-stepper__text {
  padding-top: calc((var(--_marker) - 1.4em) / 2);
}

/* 矢羽根 */
.tl-stepper[data-variant='arrow'] .tl-stepper__step {
  margin-inline-start: -0.4em;
  background: var(--tl-surface-sunken);
  clip-path: polygon(0 0, calc(100% - 0.9em) 0, 100% 50%, calc(100% - 0.9em) 100%, 0 100%, 0.9em 50%);
}

.tl-stepper[data-variant='arrow'] .tl-stepper__step:first-child {
  margin-inline-start: 0;
  clip-path: polygon(0 0, calc(100% - 0.9em) 0, 100% 50%, calc(100% - 0.9em) 100%, 0 100%);
}

.tl-stepper[data-variant='arrow'] .tl-stepper__step[data-state='done'] {
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
}

.tl-stepper[data-variant='arrow'] .tl-stepper__step[data-state='current'] {
  background: var(--tl-accent);
  color: var(--tl-on-accent);
}

.tl-stepper[data-variant='arrow'] .tl-stepper__step[data-state='error'] {
  background: var(--tl-danger-soft);
}

.tl-stepper[data-variant='arrow'] .tl-stepper__step[data-state='current'] .tl-stepper__description {
  color: inherit;
}

.tl-stepper[data-variant='arrow'] .tl-stepper__body {
  flex-direction: row;
  justify-content: center;
  height: 100%;
  padding: 0.6em 1.3em;
}

.tl-stepper[data-variant='arrow'] button.tl-stepper__body:focus-visible {
  outline-offset: -4px;
}

.tl-stepper[data-variant='arrow'] .tl-stepper__marker {
  width: auto;
  height: auto;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 1em;
}

/* 帯 */
.tl-stepper[data-variant='bar'] {
  gap: var(--tl-space-2);
}

.tl-stepper[data-variant='bar'] .tl-stepper__body {
  align-items: flex-start;
  padding: 0.5em 0 0;
  border-top: 4px solid var(--_color);
  border-radius: 0;
  text-align: start;
}

.tl-stepper[data-variant='bar'][data-orientation='vertical'] .tl-stepper__body {
  padding: 0.25em 0 0.25em 0.75em;
  border-top: 0;
  border-inline-start: 4px solid var(--_color);
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-stepper .tl-stepper__step[data-state='current'] .tl-stepper__marker {
    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  .tl-stepper .tl-stepper__step::before {
    background: CanvasText !important;
    forced-color-adjust: none;
  }

  .tl-stepper[data-variant='arrow'] .tl-stepper__step[data-state='current'] {
    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  .tl-stepper[data-variant='arrow'] .tl-stepper__step .tl-stepper__marker {
    background: transparent;
  }

  .tl-stepper[data-variant='bar'] .tl-stepper__step[data-state='todo'] .tl-stepper__body {
    border-color: GrayText;
  }
}
`;
// #endregion

export interface StepItem {
  id: string;
  label: Content;
  description?: Content;
  /** 差し戻しや入力の不備。 */
  error?: boolean;
}

const STATE_LABEL = { done: '完了', current: '現在', todo: '未着手', error: '要確認' };

/**
 * `<tl-stepper steps="入力,確認,完了" current="1"></tl-stepper>`
 *
 * - `current` は 0 から数える。段階の数を渡すとすべて完了になる
 * - 補足や不備を示すには、`steps` の代わりに `items`（`[{ id, label, description, error }]`）で渡す
 * - `clickable` を付けると、済んだ段階を押せる。押すと `tl-select`（`detail.id`、`detail.index`）が届く
 */
export class TlStepper extends TlElement {
  static override props = {
    steps: '',
    current: 0,
    clickable: false,
    variant: 'circle',
    orientation: 'horizontal',
    size: 'md',
    label: '手順',
  };
  static override data = { items: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare steps: string;
  declare current: number;
  declare clickable: boolean;
  declare variant: 'circle' | 'arrow' | 'bar';
  declare orientation: 'horizontal' | 'vertical';
  declare size: 'sm' | 'md' | 'lg';
  declare label: string;
  declare items: StepItem[];

  protected template() {
    return '<ol class="tl-stepper" part="base"></ol>';
  }

  protected update() {
    const { current, variant } = this;
    const base = this.$('.tl-stepper');
    base.dataset.variant = variant;
    base.dataset.orientation = variant === 'arrow' ? 'horizontal' : this.orientation;
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    const items: StepItem[] = this.items.length > 0
      ? this.items
      : this.steps.split(',').filter(Boolean).map((label) => ({ id: label.trim(), label: label.trim() }));
    patch(base, items.map(({ id, label, description, error }, index) => {
      const state = error ? 'error' : index < current ? 'done' : index === current ? 'current' : 'todo';
      const button = this.clickable && index < current;
      return h('li', {
        class: 'tl-stepper__step', 'data-state': state, 'data-passed': index < current, 'aria-current': index === current ? 'step' : undefined,
      },
      h(button ? 'button' : 'span', {
        class: 'tl-stepper__body', type: button ? 'button' : undefined,
        onclick: button ? () => this.emit('tl-select', { id, index }) : undefined,
      },
      variant !== 'bar' && h('span', { class: 'tl-stepper__marker', 'aria-hidden': 'true' },
        state === 'done' ? icon('check') : state === 'error' ? icon('close') : index + 1),
      h('span', { class: 'tl-stepper__text' },
        h('span', { class: 'tl-stepper__label' }, label),
        h('span', { class: 'tl-stepper__state' }, this.t('（{state}）', { state: this.t(STATE_LABEL[state]) })),
        description !== undefined && h('span', { class: 'tl-stepper__description' }, description))));
    }));
  }
}

TlStepper.define('tl-stepper');

declare global {
  interface HTMLElementTagNameMap {
    'tl-stepper': TlStepper;
  }
}
