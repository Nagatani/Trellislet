import { afterEach } from 'vitest';
import { cleanup } from './helpers';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// jsdom の <dialog> にモーダル表示がない場合の最小限の代用（node 環境のテストでは不要）
if (typeof HTMLDialogElement !== 'undefined') {
  const dialog = HTMLDialogElement.prototype;
  dialog.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  dialog.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// jsdom は [popover] を非表示として扱うが、開く手段を持たない場合がある
if (typeof HTMLElement !== 'undefined') {
  const element = HTMLElement.prototype;
  element.showPopover ??= function showPopover(this: HTMLElement) {
    this.style.display = 'block';
  };
  element.hidePopover ??= function hidePopover(this: HTMLElement) {
    this.style.display = '';
  };
}

afterEach(cleanup);
