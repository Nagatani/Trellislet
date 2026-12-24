import { icons, setAttribute, TlElement } from './tl-base';

// #region styles: Stepper
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-stepper {
  --_marker: 1.875rem;

  display: flex;
  margin: 0;
  padding: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: 1.4;
  list-style: none;
}

.tl-stepper[data-size='sm'] {
  --_marker: 1.5rem;

  font-size: var(--tl-text-sm);
}

.tl-stepper[data-size='lg'] {
  --_marker: 2.375rem;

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
  right: calc(50% + var(--_marker) / 2 + 4px);
  left: calc(-50% + var(--_marker) / 2 + 4px);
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
  left: calc(var(--_marker) / 2 - 1px);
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
`;
// #endregion

/**
 * `<tl-stepper steps="入力,確認,完了" current="1"></tl-stepper>`
 *
 * `current` は 0 から数える。段階の数を渡すとすべて完了になる。
 */
export class TlStepper extends TlElement {
  static override props = {
    steps: '',
    current: 0,
    variant: 'circle',
    orientation: 'horizontal',
    size: 'md',
    label: '手順',
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare steps: string;
  declare current: number;
  declare variant: 'circle' | 'arrow' | 'bar';
  declare orientation: 'horizontal' | 'vertical';
  declare size: 'sm' | 'md' | 'lg';
  declare label: string;

  protected template() {
    return `
      <ol class="tl-stepper" part="base"></ol>`;
  }

  protected update() {
    const base = this.$('.tl-stepper');
    base.dataset.variant = this.variant;
    base.dataset.orientation = this.variant === 'arrow' ? 'horizontal' : this.orientation;
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    base.innerHTML = this.steps.split(',').filter(Boolean).map((_, index) => {
      const state = index < this.current ? 'done' : index === this.current ? 'current' : 'todo';
      const marker = `<span class="tl-stepper__marker" aria-hidden="true">${state === 'done' ? icons.check() : index + 1}</span>`;
      return `
        <li class="tl-stepper__step" data-state="${state}">
          <span class="tl-stepper__body">${this.variant === 'bar' ? '' : marker}<span class="tl-stepper__text"
            ><span class="tl-stepper__label"></span><span class="tl-stepper__state">（${{ done: '完了', current: '現在', todo: '未着手' }[state]}）</span></span></span>
        </li>`;
    }).join('');
    // 利用者の文字は HTML として解釈しない
    const labels = this.steps.split(',').filter(Boolean);
    base.querySelectorAll('.tl-stepper__step').forEach((step, index) => {
      setAttribute(step, 'data-passed', index < this.current);
      setAttribute(step, 'aria-current', index === this.current && 'step');
      step.querySelector('.tl-stepper__label')!.textContent = labels[index]!.trim();
    });
  }
}

TlStepper.define('tl-stepper');

declare global {
  interface HTMLElementTagNameMap {
    'tl-stepper': TlStepper;
  }
}
