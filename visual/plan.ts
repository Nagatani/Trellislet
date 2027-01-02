/** どの場面を撮るか。 */
import type { Scene } from './scene.ts';

export const THEMES = ['minimal', 'soft', 'brutal', 'formal', 'classic', 'cyber', 'wa', 'showa'];
const MODES = ['light', 'dark'] as const;

/** 押すか、指すと開く部品。開いた状態も撮る。`target` を操作し、`opened` が見えてから撮る。 */
export const OPENERS: Readonly<Record<string, { target: string; action: 'click' | 'hover'; opened: string }>> = {
  select: { target: '[role="combobox"]', action: 'click', opened: '[role="listbox"]' },
  combobox: { target: 'input', action: 'click', opened: '[role="listbox"]' },
  'date-picker': { target: 'button', action: 'click', opened: '[role="grid"]' },
  'date-range-picker': { target: 'button', action: 'click', opened: '[role="grid"]' },
  'bar-chart': { target: '[role="slider"]', action: 'hover', opened: '[role="slider"] strong' },
  'line-chart': { target: '[role="slider"]', action: 'hover', opened: '[role="slider"] strong' },
  'ai-label': { target: 'button', action: 'click', opened: '[role="dialog"]' },
  menu: { target: 'button', action: 'click', opened: '[role="menu"]' },
  popover: { target: 'button', action: 'click', opened: '[role="dialog"]' },
  tooltip: { target: 'button', action: 'hover', opened: '[role="tooltip"]' },
  modal: { target: 'button', action: 'click', opened: 'text=この操作は元に戻せません' },
  drawer: { target: 'button', action: 'click', opened: 'text=適用する' },
  'confirm-dialog': { target: 'button', action: 'click', opened: 'text=承認の記録も消えます' },
  'command-palette': { target: 'button', action: 'click', opened: '[role="listbox"]' },
  toast: { target: 'button', action: 'click', opened: 'text=元に戻す' },
};

export const sceneName = ({ id, format, theme, mode, textSize, open, narrow }: Scene): string =>
  [id, format, theme, mode, textSize && '大きな文字', narrow && '狭い画面', open && '開いた状態'].filter(Boolean).join(' / ');

export function planScenes(entries: Array<{ id: string; element: boolean }>): Scene[] {
  return entries.flatMap(({ id, element }) => {
    const base = { id, format: 'modules', theme: 'minimal', mode: 'light' } as const;
    const formats = element ? (['modules', 'elements'] as const) : (['modules'] as const);
    return [
      // CSS Modules 版は、すべてのテーマと明暗で、props の変化まで撮る
      ...THEMES.flatMap((theme) => MODES.map((mode): Scene => ({ ...base, theme, mode, states: true }))),
      { ...base, states: true, textSize: 'xl', density: 'touch' },
      { ...base, narrow: true },
      // ほかの形式は CSS の元が同じなので、代表のテーマだけ
      { ...base, format: 'layer', states: true },
      ...(element ? MODES.map((mode): Scene => ({ ...base, format: 'elements', mode, states: true })) : []),
      ...(id in OPENERS
        ? formats.flatMap((format) =>
            (format === 'modules' ? THEMES : ['minimal']).flatMap((theme) => MODES.map((mode): Scene => ({ ...base, format, theme, mode, open: true }))),
          )
        : []),
    ];
  });
}
