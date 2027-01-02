/** 検査に使う、小さな CSS の読み取り。位置（文字数）は元の文字列と一致する。 */
export interface Declaration {
  prop: string;
  value: string;
  index: number;
  /** 値の始まり。 */
  valueIndex: number;
}

export interface CssRule {
  /** 入れ子の外側から順に並べたセレクタ。 */
  selectors: string[];
  /** 囲んでいる `@media` など。 */
  at: string[];
  declarations: Declaration[];
}

const blank = (text: string) => text.replace(/[^\n]/g, ' ');

/** コメントを、同じ長さの空白に置き換える。文字列の中は触らない。 */
export function blankComments(code: string, { line = true } = {}): string {
  const pattern = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\[\s\S])*`|\/\*[\s\S]*?\*\/|(?<![:(])\/\/[^\n]*/g;
  return code.replace(pattern, (match) => {
    const comment = match.startsWith('/*') || (line && match.startsWith('//'));
    return comment ? blank(match) : match;
  });
}

export const blankHtmlComments = (code: string) => code.replace(/<!--[\s\S]*?-->/g, blank);

/** ルールに分ける。Sass などの入れ子も読む。コメントは先に `blankComments` で消しておく。 */
export function parseCss(css: string): CssRule[] {
  const rules: CssRule[] = [];
  const root: CssRule = { selectors: [], at: [], declarations: [] };
  const stack: CssRule[] = [root];
  let start = 0;
  let parens = 0;

  const flush = (end: number) => {
    const text = css.slice(start, end);
    const match = /^\s*([\w-]+|--[\w-]+)\s*:([\s\S]*)$/.exec(text);
    if (match) {
      stack.at(-1)!.declarations.push({
        prop: match[1]!.startsWith('--') ? match[1]! : match[1]!.toLowerCase(),
        value: match[2]!.replace(/!important\s*$/, '').trim(),
        index: start + text.search(/\S/),
        valueIndex: start + text.length - match[2]!.trimStart().length,
      });
    }
    start = end + 1;
  };

  for (let i = 0; i < css.length; i += 1) {
    const char = css[i]!;
    if (char === '"' || char === "'") {
      let end = i + 1;
      while (end < css.length && css[end] !== char && css[end] !== '\n') end += css[end] === '\\' ? 2 : 1;
      i = end;
    } else if (char === '(') parens += 1;
    else if (char === ')') parens = Math.max(0, parens - 1);
    else if (char === '#' && css[i + 1] === '{') {
      const end = css.indexOf('}', i); // Sass の #{...}
      if (end > 0) i = end;
    } else if (parens > 0) continue;
    else if (char === '{') {
      const prelude = css.slice(start, i).trim().replace(/\s+/g, ' ');
      const parent = stack.at(-1)!;
      const rule: CssRule = prelude.startsWith('@')
        ? { selectors: parent.selectors, at: [...parent.at, prelude], declarations: [] }
        : { selectors: [...parent.selectors, prelude], at: parent.at, declarations: [] };
      rules.push(rule);
      stack.push(rule);
      start = i + 1;
    } else if (char === '}') {
      flush(i);
      if (stack.length > 1) stack.pop();
    } else if (char === ';') flush(i);
  }
  return rules;
}

/** 「,」や空白で、括弧の外だけを区切る。 */
export function splitTop(text: string, separator: RegExp): string[] {
  const parts = [''];
  let depth = 0;
  for (const char of text) {
    if (char === '(' || char === '[') depth += 1;
    if (char === ')' || char === ']') depth -= 1;
    if (depth === 0 && separator.test(char)) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}
