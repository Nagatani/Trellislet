// src/components から `npm run generate` で生成。直接編集しない。
const FOCUSABLE = 'input:not([type="hidden"], :disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * id の欄へフォーカスを移す。欄のまとまり（ラジオボタンなど）なら、選んでいるもの、なければ最初のものへ移る。
 * ラベルも見えるよう、欄を画面の中ほどに置く。欄が見つからなければ false。
 */
export function focusField(scope: Document | ShadowRoot, id: string): boolean {
  const target = scope.getElementById(id);
  if (!target) return false;
  const inner = target.matches('fieldset, [role="group"], [role="radiogroup"]')
    ? (target.querySelector<HTMLElement>('input:checked:not(:disabled)') ?? target.querySelector<HTMLElement>(FOCUSABLE))
    : target;
  const field = inner ?? target;
  target.scrollIntoView?.({ block: 'center' });
  field.focus({ preventScroll: true });
  return true;
}
