import { setAttribute, TlElement } from './tl-base';

// #region styles: Avatar
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-avatar {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: calc(2.25rem * var(--tl-text-scale));
  height: calc(2.25rem * var(--tl-text-scale));
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-full);
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-none);
  user-select: none;
}

.tl-avatar[data-variant='square'] {
  border-radius: var(--tl-radius-md);
}

.tl-avatar[data-size='sm'] {
  width: calc(1.625rem * var(--tl-text-scale));
  height: calc(1.625rem * var(--tl-text-scale));
  font-size: var(--tl-text-2xs);
}

.tl-avatar[data-size='lg'] {
  width: calc(3.25rem * var(--tl-text-scale));
  height: calc(3.25rem * var(--tl-text-scale));
  font-size: var(--tl-text-lg);
}

.tl-avatar[data-tone='success'] {
  background: var(--tl-success-soft);
  color: var(--tl-success-text);
}

.tl-avatar[data-tone='warning'] {
  background: var(--tl-warning-soft);
  color: var(--tl-warning-text);
}

.tl-avatar[data-tone='danger'] {
  background: var(--tl-danger-soft);
  color: var(--tl-danger-text);
}

.tl-avatar[data-tone='info'] {
  background: var(--tl-info-soft);
  color: var(--tl-info-text);
}

.tl-avatar__image {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  object-fit: cover;
}

.tl-avatar__status {
  position: absolute;
  inset-inline-end: calc(-1 * var(--tl-border-width));
  bottom: calc(-1 * var(--tl-border-width));
  box-sizing: border-box;
  width: 32%;
  height: 32%;
  border: max(2px, var(--tl-border-width)) solid var(--tl-surface);
  border-radius: var(--tl-radius-full);
  /* 色の見え方によっては区別できないので、形も変える。離席は輪、取り込み中は横線、在席は塗り */
  background: radial-gradient(closest-side, var(--tl-surface) 45%, var(--tl-text-muted) 50%);
}

.tl-avatar__status[data-status='online'] {
  background: var(--tl-success);
}

.tl-avatar__status[data-status='busy'] {
  background: linear-gradient(var(--tl-surface), var(--tl-surface)) center / 64% 24% no-repeat var(--tl-danger);
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-avatar__status {
    --tl-surface: Canvas;
    --tl-text-muted: CanvasText;
    --tl-success: CanvasText;
    --tl-danger: CanvasText;

    border-color: Canvas;
    outline: 1px solid CanvasText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

const TONES = ['accent', 'success', 'warning', 'danger', 'info'];
const STATUS_LABEL: Record<string, string> = { online: 'オンライン', busy: '取り込み中', offline: 'オフライン' };

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = [...(words[0] ?? '')][0] ?? '?';
  if (!/^[\p{Script=Latin}\d]/u.test(first)) return first;
  const last = words.length > 1 ? ([...(words.at(-1) ?? '')][0] ?? '') : '';
  return (first + last).toUpperCase();
}

/** `<tl-avatar name="佐藤 花子" src="..." status="online"></tl-avatar>` */
export class TlAvatar extends TlElement {
  static override props = { name: '', src: '', variant: 'circle', size: 'md', status: '' };
  static override styles = `${styles}
:host { display: inline-flex; vertical-align: middle; }`;

  declare name: string;
  declare src: string;
  declare variant: 'circle' | 'square';
  declare size: 'sm' | 'md' | 'lg';
  declare status: '' | 'online' | 'busy' | 'offline';
  private failedSrc = '';

  protected template() {
    return `
      <span class="tl-avatar" part="base" role="img">
        <img class="tl-avatar__image" alt="" hidden>
        <span class="initials" aria-hidden="true"></span>
        <span class="tl-avatar__status"></span>
      </span>`;
  }

  protected override setup() {
    this.$('img').addEventListener('error', () => {
      this.failedSrc = this.src;
      this.update();
    });
  }

  protected update() {
    const base = this.$('.tl-avatar');
    const status = this.t(STATUS_LABEL[this.status]);
    const seed = [...this.name].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0);
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.dataset.tone = TONES[seed % TONES.length];
    base.setAttribute('aria-label', status ? this.t('{name}（{status}）', { name: this.name, status }) : this.name);

    const showImage = this.src !== '' && this.src !== this.failedSrc;
    const image = this.$<HTMLImageElement>('img');
    if (showImage && image.getAttribute('src') !== this.src) image.src = this.src;
    image.hidden = !showImage;
    this.$('.initials').hidden = showImage;
    this.$('.initials').textContent = getInitials(this.name);

    const dot = this.$('.tl-avatar__status');
    dot.hidden = !status;
    setAttribute(dot, 'data-status', this.status);
  }
}

TlAvatar.define('tl-avatar');

declare global {
  interface HTMLElementTagNameMap {
    'tl-avatar': TlAvatar;
  }
}
