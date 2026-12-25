/** ショーケースと書き出し CLI が共用する、「どのファイルをコピーすればよいか」の計算。 */

export type Format = 'modules' | 'layer' | 'elements';

export const FORMAT_DIR: Record<Format, string> = {
  modules: 'components',
  layer: 'react-layer',
  elements: 'web-components',
};

export const TOKENS = 'theme/tokens.css';
/** 素の HTML の既定の文字。任意だが、書き出しには含める。 */
export const BASE = 'theme/base.css';

const IMPORT = /(?:\bfrom|\bimport)\s+'(\.[^']+)'/g;

function resolvePath(from: string, specifier: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const part of specifier.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.') parts.push(part);
  }
  return parts.join('/');
}

/** 入口のファイルから相対 import をたどり、必要なファイルを近い順に返す。最後に theme/ の CSS を加える。 */
export function collectFiles(entries: string[], sources: Record<string, string>): string[] {
  const found = new Set<string>(entries);
  for (const path of found) {
    const source = sources[path];
    if (source === undefined) throw new Error(`${path} がありません`);
    for (const [, specifier] of source.matchAll(IMPORT)) {
      const base = resolvePath(path, specifier!);
      const target = [base, `${base}.ts`, `${base}.tsx`].find((candidate) => candidate in sources);
      if (!target) throw new Error(`${path} が参照する ${specifier} がありません`);
      found.add(target);
    }
  }
  return [...found, TOKENS, BASE];
}
