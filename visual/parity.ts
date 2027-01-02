/** 3 つの形式の見た目が同じことを確かめる条件。 */
import type { Scene } from './scene.ts';

export const PARITY_STATES = { theme: 'minimal', mode: 'light', states: true } as const satisfies Partial<Scene>;

/** React 版と Web Components 版で違う部品と、その理由。そろったら外す（残っていると検査が失敗する）。 */
export const DIFFERENT: Readonly<Record<string, string>> = {
  // どれも部品は同じで、ショーケースの見本の中身や幅が違うもの
  calendar: '見本の囲みの有無',
  'chat-log': '見本の「発言を足す」ボタンの有無',
  'command-palette': '見本のボタンのアイコンの有無',
  divider: '見本の幅',
  'radio-group': '見本の幅',
  'segmented-control': '見本の囲みによる、横幅いっぱいのときの置き場所',
  'side-nav': '見本の項目の数',
  slider: '範囲や刻みを変えたときの、見本の初期値',
  stat: '見本の幅',
  stepper: '見本の補足の有無',
  tag: '見本の個数',
  toast: '見本のボタンの個数',
};
