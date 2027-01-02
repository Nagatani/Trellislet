/**
 * 部品を、人がスクリーンリーダーで確かめた記録。手順は docs/accessibility-check.md。
 *
 * 実際に操作して確かめたものだけを書く。ここにない部品は「未確認」と表示される。
 * 自動の検査（axe）は全部品が対象なので、記録しない（`npm run test:a11y`）。
 */
export const SCREEN_READERS = ['VoiceOver', 'NVDA'] as const;

export interface ManualCheck {
  reader: (typeof SCREEN_READERS)[number];
  /** OS とブラウザ、読み上げソフトの版。例：'macOS 27 / Safari 27'、'Windows 11 / Chrome 150 / NVDA 2026.4' */
  environment: string;
  format: 'react' | 'wc';
  /** 確かめた日。YYYY-MM-DD */
  date: string;
  /** 確かめた内容のコミット（7 桁以上）。 */
  commit: string;
  result: 'ok' | 'problem';
  /** 問題の内容や、読み上げの違い。`problem` のときは必ず書く。 */
  note?: string;
}

/** キーは React 版の名前。同じ読み上げソフトの記録は、新しいものを先に書く。 */
export const MANUAL_CHECKS: Readonly<Record<string, readonly ManualCheck[]>> = {};
