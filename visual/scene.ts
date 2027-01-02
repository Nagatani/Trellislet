/** 1 枚の画像で確かめる場面。 */
export interface Scene {
  /** 部品の ID。 */
  id: string;
  format: 'modules' | 'layer' | 'elements';
  theme: string;
  mode: 'light' | 'dark';
  textSize?: 'xl';
  density?: 'touch';
  /** props を 1 か所ずつ変えたものも並べる。 */
  states?: boolean;
  /** 開いた状態を、画面ごと撮る。 */
  open?: boolean;
  /** スマートフォンの幅。 */
  narrow?: boolean;
}

/** 画像の中の、1 つの状態の範囲。 */
export interface Cell {
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VisualApi {
  entries: () => Array<{ id: string; element: boolean }>;
  show: (scene: Scene) => Promise<void>;
  /** 開く動きなどを終わらせる。 */
  settle: () => Promise<void>;
  cells: () => Cell[];
}

declare global {
  interface Window {
    visual: VisualApi;
  }
}
