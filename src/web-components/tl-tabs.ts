import { TlElement } from './tl-base';

// #region styles: Tabs
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-tabs {
  display: flex;
  flex-direction: column;
  gap: var(--tl-space-4);
  box-sizing: border-box;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-tabs[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-tabs[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-tabs[data-orientation='vertical'] {
  flex-direction: row;
  align-items: flex-start;
}

.tl-tabs__list {
  position: relative;
  display: flex;
  flex: none;
  gap: var(--tl-space-1);
  box-sizing: border-box;
  max-width: 100%;
  overflow: auto hidden;
  isolation: isolate;
  scrollbar-width: none;
}

.tl-tabs[data-orientation='vertical'] .tl-tabs__list {
  flex-direction: column;
}

.tl-tabs[data-variant='line'] .tl-tabs__list {
  box-shadow: inset 0 calc(-1 * var(--tl-border-width)) 0 var(--tl-border);
}

.tl-tabs[data-variant='line'][data-orientation='vertical'] .tl-tabs__list {
  box-shadow: inset calc(-1 * var(--tl-border-width)) 0 0 var(--tl-border);
}

.tl-tabs[data-variant='pill'] .tl-tabs__list {
  align-self: flex-start;
  padding: 3px;
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-sunken);
}

.tl-tabs__tab {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: var(--tl-space-2);
  box-sizing: border-box;
  min-width: var(--tl-target);
  min-height: var(--tl-control-md);
  margin: 0;
  padding: 0 0.75rem;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: var(--tl-text-muted);
  font: inherit;
  font-weight: var(--tl-weight-medium);
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--tl-duration-fast);
}

.tl-tabs[data-orientation='vertical'] .tl-tabs__tab {
  justify-content: flex-start;
}

.tl-tabs[data-size='sm'] .tl-tabs__tab {
  min-height: var(--tl-control-sm);
  padding: 0 0.625rem;
}

.tl-tabs[data-size='lg'] .tl-tabs__tab {
  min-height: var(--tl-control-lg);
  padding: 0 1rem;
}

.tl-tabs__tab:hover:not(:disabled),
.tl-tabs__tab[aria-selected='true'] {
  color: var(--tl-text);
}

.tl-tabs__tab:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-tabs__tab:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-tabs__indicator {
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
  box-sizing: border-box;
  width: var(--_w, 0);
  height: var(--_h, 0);
  transform: translate(var(--_x, 0), var(--_y, 0));
  pointer-events: none;
  transition:
    transform var(--tl-duration) var(--tl-ease),
    width var(--tl-duration) var(--tl-ease),
    height var(--tl-duration) var(--tl-ease);
}

.tl-tabs[data-variant='line'] .tl-tabs__indicator {
  border-bottom: max(2px, calc(var(--tl-border-width) * 1.5)) solid var(--tl-accent);
}

.tl-tabs[data-variant='line'][data-orientation='vertical'] .tl-tabs__indicator {
  border-inline-end: max(2px, calc(var(--tl-border-width) * 1.5)) solid var(--tl-accent);
  border-bottom: 0;
}

.tl-tabs[data-variant='pill'] .tl-tabs__indicator {
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-sm);
  background: var(--tl-selected);
  box-shadow: var(--tl-shadow-control-active);
}

.tl-tabs__panel {
  flex: 1;
  min-width: 0;
}

.tl-tabs__panel:focus-visible {
  border-radius: var(--tl-radius-sm);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 4px;
}
`;
// #endregion

/** `<tl-tabs>` の直下に置くパネル。`label` がタブの文字になる。 */
export class TlTabPanel extends TlElement {
  static override props = { value: '', label: '', disabled: false };
  static override styles = `
:host { display: block; }
:host(:focus-visible) {
  border-radius: var(--tl-radius-sm);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 4px;
}`;

  declare value: string;
  declare label: string;
  declare disabled: boolean;

  protected template() {
    return '<slot></slot>';
  }

  protected update() {
    this.setAttribute('role', 'tabpanel');
    this.setAttribute('aria-label', this.label);
    this.tabIndex = 0;
  }
}

/**
 * ```html
 * <tl-tabs label="アカウント" value="profile">
 *   <tl-tab-panel value="profile" label="プロフィール">…</tl-tab-panel>
 *   <tl-tab-panel value="security" label="セキュリティ">…</tl-tab-panel>
 * </tl-tabs>
 * ```
 *
 * イベント：`tl-change`（`detail.value`）
 */
export class TlTabs extends TlElement {
  static override props = { value: '', label: '', variant: 'line', size: 'md', orientation: 'horizontal' };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare label: string;
  declare variant: 'line' | 'pill';
  declare size: 'sm' | 'md' | 'lg';
  declare orientation: 'horizontal' | 'vertical';
  private mutations?: MutationObserver;
  private resizes?: ResizeObserver;

  private get panels(): TlTabPanel[] {
    return [...this.children].filter((child): child is TlTabPanel => child.localName === 'tl-tab-panel');
  }

  private get tabs(): HTMLButtonElement[] {
    return [...this.root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  }

  protected template() {
    return `
      <div class="tl-tabs" part="base">
        <div class="tl-tabs__list" part="list" role="tablist"><span class="tl-tabs__indicator" aria-hidden="true"></span></div>
        <div class="tl-tabs__panel"><slot></slot></div>
      </div>`;
  }

  protected override setup() {
    const list = this.$('.tl-tabs__list');
    list.addEventListener('click', (event) => {
      const tab = (event.target as Element).closest<HTMLButtonElement>('[role="tab"]');
      if (tab && !tab.disabled) this.select(tab.dataset.value ?? '');
    });
    list.addEventListener('keydown', (event) => this.onKeyDown(event));
  }

  override connectedCallback() {
    super.connectedCallback();
    this.mutations = new MutationObserver(() => this.update());
    this.mutations.observe(this, {
      childList: true,
      subtree: true,
      attributeFilter: ['label', 'disabled', 'value'],
    });
    if (typeof ResizeObserver !== 'undefined') {
      this.resizes = new ResizeObserver(() => this.measure());
      this.resizes.observe(this.$('.tl-tabs__list'));
    }
  }

  disconnectedCallback() {
    this.mutations?.disconnect();
    this.resizes?.disconnect();
  }

  private select(value: string) {
    if (value === this.current) return;
    this.value = value;
    this.emit('tl-change', { value });
  }

  private get current(): string {
    const { panels } = this;
    const chosen = panels.find((panel) => panel.getAttribute('value') === this.value);
    return (chosen ?? panels.find((panel) => !panel.hasAttribute('disabled')))?.getAttribute('value') ?? '';
  }

  private onKeyDown(event: KeyboardEvent) {
    const [prev, next] = this.orientation === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    const enabled = this.tabs.filter((tab) => !tab.disabled);
    const at = enabled.findIndex((tab) => tab.dataset.value === this.current);
    const target =
      event.key === next
        ? enabled[(at + 1) % enabled.length]
        : event.key === prev
          ? enabled.at(at <= 0 ? -1 : at - 1)
          : event.key === 'Home'
            ? enabled[0]
            : event.key === 'End'
              ? enabled.at(-1)
              : undefined;
    if (!target) return;
    event.preventDefault();
    this.select(target.dataset.value ?? '');
    target.focus();
  }

  protected update() {
    const base = this.$('.tl-tabs');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.dataset.orientation = this.orientation;
    const list = this.$('.tl-tabs__list');
    list.setAttribute('aria-label', this.label);
    list.setAttribute('aria-orientation', this.orientation);

    // フォーカスを保つため、タブの要素は作り直さずに使い回す
    const { panels, current } = this;
    const { tabs } = this;
    while (tabs.length > panels.length) tabs.pop()?.remove();
    while (tabs.length < panels.length) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tl-tabs__tab';
      tab.setAttribute('role', 'tab');
      tab.setAttribute('part', 'tab');
      this.$('.tl-tabs__indicator').before(tab);
      tabs.push(tab);
    }
    panels.forEach((panel, index) => {
      const tab = tabs[index]!;
      const value = panel.getAttribute('value') ?? '';
      const selected = value === current;
      const label = panel.getAttribute('label') ?? '';
      if (tab.textContent !== label) tab.textContent = label;
      tab.dataset.value = value;
      tab.disabled = panel.hasAttribute('disabled');
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
      panel.hidden = !selected;
    });
    this.measure();
  }

  private measure() {
    const tab = this.tabs.find((candidate) => candidate.getAttribute('aria-selected') === 'true');
    const { style } = this.$('.tl-tabs__list');
    style.setProperty('--_x', `${tab?.offsetLeft ?? 0}px`);
    style.setProperty('--_y', `${tab?.offsetTop ?? 0}px`);
    style.setProperty('--_w', `${tab?.offsetWidth ?? 0}px`);
    style.setProperty('--_h', `${tab?.offsetHeight ?? 0}px`);
  }
}

TlTabPanel.define('tl-tab-panel');
TlTabs.define('tl-tabs');

declare global {
  interface HTMLElementTagNameMap {
    'tl-tabs': TlTabs;
    'tl-tab-panel': TlTabPanel;
  }
}
