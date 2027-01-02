import { TlElement } from './tl-base';

// #region styles: Skeleton
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-skeleton {
  display: flex;
  flex-direction: column;
  gap: 0.625em;
  box-sizing: border-box;
  width: 100%;
  font-size: var(--tl-text-md);
}

.tl-skeleton[data-size='sm'] {
  font-size: var(--tl-text-xs);
}

.tl-skeleton[data-size='lg'] {
  font-size: var(--tl-text-xl);
}

.tl-skeleton[data-variant='circle'] {
  width: auto;
}

.tl-skeleton__bone {
  box-sizing: border-box;
  width: 100%;
  height: 0.875em;
  border-radius: var(--tl-radius-sm);
  background: color-mix(in srgb, var(--tl-text-muted) 22%, transparent);
  animation: tl-skeleton-pulse 1.6s ease-in-out infinite;
}

.tl-skeleton[data-variant='text'] .tl-skeleton__bone:last-child:not(:first-child) {
  width: 62%;
}

.tl-skeleton[data-variant='rect'] .tl-skeleton__bone {
  height: 7em;
  border-radius: var(--tl-radius-md);
}

.tl-skeleton[data-variant='circle'] .tl-skeleton__bone {
  width: 2.75em;
  height: 2.75em;
  border-radius: var(--tl-radius-full);
}

@media (prefers-reduced-motion: reduce) {
  .tl-skeleton__bone {
    animation: none;
  }
}

@keyframes tl-skeleton-pulse {
  50% {
    opacity: 0.45;
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-skeleton__bone {
    background: GrayText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/** `<tl-skeleton lines="3"></tl-skeleton>`。読み込み中の領域には `aria-busy="true"` を付ける。 */
export class TlSkeleton extends TlElement {
  static override props = { variant: 'text', size: 'md', lines: 1, width: '', height: '' };
  static override styles = `${styles}
:host { display: block; }
:host([variant='circle']) { display: inline-block; }`;

  declare variant: 'text' | 'rect' | 'circle';
  declare size: 'sm' | 'md' | 'lg';
  declare lines: number;
  /** CSS の長さ（`12rem` など）。 */
  declare width: string;
  declare height: string;

  protected template() {
    return '<span class="tl-skeleton" part="base" aria-hidden="true"></span>';
  }

  protected update() {
    const base = this.$('.tl-skeleton');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    const count = this.variant === 'text' ? Math.max(1, Math.floor(this.lines) || 1) : 1;
    base.replaceChildren(
      ...Array.from({ length: count }, () => {
        const bone = document.createElement('span');
        bone.className = 'tl-skeleton__bone';
        bone.style.width = this.width;
        bone.style.height = this.height;
        return bone;
      }),
    );
  }
}

TlSkeleton.define('tl-skeleton');

declare global {
  interface HTMLElementTagNameMap {
    'tl-skeleton': TlSkeleton;
  }
}
