/**
 * 利用者のソースを、`rules.ts` の規則に照らして調べる。
 *
 * ファイルの読み込みはせず、渡された文字列だけを見る（CLI からもブラウザからも使える）。
 * 構文木は作らないので、確かに分かるものだけを指摘し、式や `{...props}` で決まるものは見送る。
 */
import { failingPairs, nearestPassing, parseColor, resolveTokens, toHex, tokenColor, type TokenSource, type TokenValue } from './contrast.ts';
import { blankComments, blankHtmlComments, parseCss, type Declaration } from './css.ts';
import { readTags, type Tag } from './markup.ts';
import { isRuleId, RULE_IDS, RULES, type RuleId } from './rules.ts';
import { DEPRECATIONS, type Deprecation } from './status.ts';
import { tagName, USAGE } from './usage.ts';
import { SYNONYMS, VAGUE_BUTTON, VAGUE_ERROR, type TermList } from './writing.ts';

export interface SourceFile {
  path: string;
  text: string;
}

/** 機械的な直し方。位置は、ファイルの先頭からの文字数。 */
export interface Edit {
  start: number;
  end: number;
  text: string;
  /** 最初のテーマと既定の設定で、画面の結果が変わらない。 */
  exact: boolean;
}

export interface Finding {
  rule: RuleId;
  level: 'error' | 'warn';
  path: string;
  line: number;
  column: number;
  message: string;
  /** 直し方。 */
  hint?: string;
  edits?: Edit[];
}

export interface CheckOptions {
  files: readonly SourceFile[];
  /** 導入済みの tokens.css。 */
  tokens: SourceFile;
  /** 最初のテーマ。色の組み合わせは、このテーマと、上書きで名指ししたテーマで確かめる。 */
  theme?: string;
  modes?: ReadonlyArray<'light' | 'dark'>;
  /** 部品の書き方。`<button>` の代わりに勧める名前が変わる。 */
  elements?: boolean;
  /** その import が Trellislet の部品を指すか。既定では、相対パスと `@/` などの別名を部品とみなす。 */
  isLibrary?: (specifier: string, path: string) => boolean;
  /** 調べない規則。 */
  off?: readonly RuleId[];
  deprecations?: readonly Deprecation[];
  /** 使う言葉 → 使わない言葉。 */
  terms?: TermList;
}

type Report = (rule: RuleId, index: number, message: string, hint?: string, edits?: Edit[]) => void;

const FIELDS = new Set([
  'TextInput', 'Textarea', 'Select', 'Combobox', 'NumberInput', 'DatePicker', 'DateRangePicker', 'TimeInput', 'TagInput',
  'Checkbox', 'Switch', 'Slider', 'FileUpload', 'RadioGroup', 'SegmentedControl', 'PinInput',
]);
const ELEMENTS = new Map(Object.keys(USAGE).map((name) => [tagName(name), name]));
ELEMENTS.set('tl-button', 'Button'); // IconButton と同じ要素
/** ラベルを属性ではなく、タグの中身に書く要素。 */
const LABELED_BY_CONTENT = new Set(['tl-checkbox', 'tl-switch']);

const INPUTS: Readonly<Record<string, string | null>> = {
  checkbox: 'Checkbox', radio: 'RadioGroup', range: 'Slider', file: 'FileUpload', number: 'NumberInput', date: 'DatePicker', time: 'TimeInput',
  submit: 'Button', button: 'Button', reset: 'Button', hidden: null, color: null, image: null,
};
const PASSIVE = new Set(['div', 'span', 'li', 'p', 'td', 'tr', 'section', 'article', 'img', 'dd', 'dt']);
const VAGUE = /^(?:こちら|ここ|コチラ|詳しくはこちら|詳細はこちら|こちらをクリック|クリック|詳細|詳しく|もっと見る|続きを読む|here|click here|more|read more|details)[。.…>＞»→\s]*$/i;

const isMarkup = (path: string) => /\.(html?|vue|svelte|astro)$/.test(path);
const isStyle = (path: string) => /\.(css|scss|less)$/.test(path);

export function check({
  files, tokens, theme = 'minimal', modes = ['light', 'dark'], elements = false,
  isLibrary = (specifier) => /^(?:[.~#]|@\/|trellislet|@letforge\/)/.test(specifier), off = [], deprecations = DEPRECATIONS, terms = {},
}: CheckOptions): Finding[] {
  const findings: Finding[] = [];
  const sheets: TokenSource[] = [];
  const texts = new Map([tokens, ...files].map(({ path, text }) => [path, text]));
  const reporter = (path: string): Report => {
    const starts = lineStarts(texts.get(path)!);
    return (rule, index, message, hint, edits) => {
      if (off.includes(rule)) return;
      const line = starts.findLastIndex((start) => start <= index);
      findings.push({ rule, level: RULES[rule].level, path, line: line + 1, column: index - starts[line]! + 1, message, ...(hint && { hint }), ...(edits && { edits }) });
    };
  };

  const base: TokenSource = { path: tokens.path, css: blankComments(tokens.text, { line: false }) };
  const scale = readScale(base, theme);
  const known = new Set(base.css.match(/--tl-[\w-]+(?=\s*:)/g));

  // ほかのファイルで宣言した --tl-* も使えるので、先にすべて集める
  const prepared = files.map(({ path, text }) => {
    const code = isStyle(path)
      ? blankComments(text, { line: !path.endsWith('.css') })
      : isMarkup(path) ? blankHtmlComments(text) : blankComments(text);
    // `--tl-x: …`、`{ '--tl-x': … }`、`setProperty('--tl-x', …)`。var() の中は使う側なので除く
    for (const [name] of code.matchAll(/(?<!var\(\s*)--tl-[\w-]+(?=(?:['"`]\s*(?:as \w+\s*)?\]?)?\s*[:,])/g)) known.add(name);
    return { path, text, code };
  });

  const phrases: Array<{ path: string; items: Phrase[] }> = [];
  for (const { path, text, code } of prepared) {
    const report = reporter(path);
    const ownBefore = findings.length;

    checkTokenNames(code, known, report);
    checkOldTokens(code, deprecations, report);
    if (isStyle(path)) {
      sheets.push({ path, css: code });
      checkStyles(code, scale, report);
    } else {
      let markup = code;
      if (isMarkup(path)) {
        for (const match of code.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/g)) {
          const at = match.index + match[1]!.length;
          // 位置が変わらないよう、前を空白で埋めてから読む
          const css = code.slice(0, at).replace(/[^\n]/g, ' ') + blankComments(match[2]!, { line: /lang="(?:scss|less)"/.test(match[1]!) });
          sheets.push({ path, css });
          checkStyles(css, scale, report);
        }
        markup = code.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/g, (block) => block.replace(/[^\n]/g, ' '));
        checkDocument(markup, report);
      }
      const names = isMarkup(path) ? new Map<string, string>() : importedComponents(code, (specifier) => isLibrary(specifier, path));
      checkTags(markup, { names, scale, deprecations, elements: elements || isMarkup(path) }, report);
      checkMessages(code, report);
      phrases.push({ path, items: readPhrases(markup, code) });
    }
    applyIgnores(text, findings, ownBefore, report);
  }

  const beforeTerms = findings.length;
  checkTerms(phrases, terms, reporter);
  for (const { path, text } of files) applyIgnores(text, findings, beforeTerms, () => {}, path);

  const beforeContrast = findings.length;
  checkContrast([base, ...sheets], { theme, modes, tokensPath: tokens.path }, reporter);
  for (const { path, text } of files) applyIgnores(text, findings, beforeContrast, () => {}, path);

  const order = new Map([...texts.keys()].map((path, index) => [path, index]));
  return findings.sort((a, b) => order.get(a.path)! - order.get(b.path)! || a.line - b.line || a.column - b.column);
}

function lineStarts(text: string): number[] {
  const starts = [0];
  for (let at = text.indexOf('\n'); at >= 0; at = text.indexOf('\n', at + 1)) starts.push(at + 1);
  return starts;
}

// ---------- 除外 ----------

/** `letforge-ignore 規則: 理由` に当たる指摘を取り除く。書いた行と、その次の行に効く。 */
function applyIgnores(text: string, findings: Finding[], from: number, report: Report, only?: string) {
  if (!text.includes('letforge-ignore')) return;
  const lines = text.split('\n');
  const ignored: Array<{ rule: string; line: number | null }> = [];
  let offset = 0;
  lines.forEach((content, index) => {
    const match = /letforge-ignore(-file)?(?![\w-])[ \t]*([\w-]*)[ \t]*(?:[:：][ \t]*(.*?))?[ \t]*(?:\*\/.*|-->.*)?$/.exec(content);
    if (match) {
      const [, file, rule = '', reason] = match;
      if (isRuleId(rule) && reason) ignored.push({ rule, line: file ? null : index + 1 });
      else {
        const message = rule && !isRuleId(rule) ? `「${rule}」という規則はありません。` : rule ? '除外の理由が書かれていません。' : '除外する規則が書かれていません。';
        const near = rule && !isRuleId(rule) ? closest(rule, RULE_IDS) : undefined;
        report('ignore-reason', offset + match.index, message, `letforge-ignore ${near ?? (isRuleId(rule) ? rule : '<規則>')}: <理由> と書いてください。`);
      }
    }
    offset += content.length + 1;
  });
  for (let i = findings.length - 1; i >= from; i -= 1) {
    const { rule, line, path } = findings[i]!;
    if (only !== undefined && path !== only) continue;
    if (ignored.some((item) => item.rule === rule && (item.line === null || item.line === line || item.line === line - 1))) findings.splice(i, 1);
  }
}

// ---------- トークン ----------

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) {
      next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    }
    row = next;
  }
  return row[b.length]!;
}

function closest(name: string, candidates: Iterable<string>): string | undefined {
  let best: { name: string; score: number } | undefined;
  for (const candidate of candidates) {
    const score = distance(name, candidate);
    if (score <= 4 && score < (best?.score ?? Infinity)) best = { name: candidate, score };
  }
  return best?.name;
}

function checkTokenNames(code: string, known: ReadonlySet<string>, report: Report) {
  // 名前の途中に式が入るもの（`--tl-space-${n}`）は、区切りが続かないので当たらない
  for (const match of code.matchAll(/(?<=var\(\s*)--tl-[\w-]+(?=\s*[,)])/g)) {
    if (known.has(match[0])) continue;
    const near = closest(match[0], known);
    report('token-unknown', match.index, `${match[0]} というトークンはありません。`, near && `${near} ではありませんか？`);
  }
}

function checkOldTokens(code: string, deprecations: readonly Deprecation[], report: Report) {
  for (const { token, to, since, use } of deprecations) {
    if (!token) continue;
    for (const { index } of code.matchAll(new RegExp(`${token}(?![\\w-])`, 'g'))) {
      report('deprecated', index, `${token} は廃止予定です（${since} から）。`, use, to && [{ start: index, end: index + token.length, text: to, exact: true }] || undefined);
    }
  }
}

/** 直接書かれた寸法を、同じ役割のトークンに置き換えるための表。 */
interface Scale {
  space: Array<[name: string, px: number]>;
  text: Array<[name: string, px: number]>;
  radius: Array<[name: string, px: number]>;
  colors: Map<string, string>;
}

function readScale(base: TokenSource, theme: string): Scale {
  const tokens = resolveTokens([base], { 'data-theme': theme, 'data-mode': 'light' });
  const pick = (pattern: RegExp) =>
    [...tokens].flatMap(([name, { value }]): Array<[string, number]> => {
      const size = pattern.test(name) && /([\d.]+)(rem|px)/.exec(value);
      return size ? [[name, Number(size[1]) * (size[2] === 'rem' ? 16 : 1)]] : [];
    });
  const colors = new Map<string, string>();
  for (const name of ['bg', 'text', 'text-muted', 'border', 'border-strong', 'accent', 'success', 'warning', 'danger', 'info', 'surface']) {
    const color = tokenColor(tokens, `--tl-${name}`);
    if (color) colors.set(toHex(color), `--tl-${name}`);
  }
  return {
    space: pick(/^--tl-space-\d+$/),
    text: pick(/^--tl-text-(?:\d?x[sl]|sm|md|lg|xs|xl)$/),
    radius: pick(/^--tl-radius-/),
    colors,
  };
}

/** 値の中の px と rem を、いちばん近いトークンに置き換えた書き方。すべて同じ大きさなら exact。 */
function suggestSize(value: string, scale: ReadonlyArray<[string, number]>): { text: string; exact: boolean } | null {
  if (scale.length === 0) return null;
  let exact = true;
  const text = value.replace(/(-?)(\d*\.?\d+)(px|rem)\b/g, (_, sign: string, amount: string, unit: string) => {
    const px = Number(amount) * (unit === 'rem' ? 16 : 1);
    if (px === 0) return '0';
    const [name, size] = scale.reduce((best, item) => (Math.abs(item[1] - px) < Math.abs(best[1] - px) ? item : best));
    if (Math.abs(size - px) > 0.01) exact = false;
    return sign ? `calc(var(${name}) * -1)` : `var(${name})`;
  });
  return { text, exact };
}

const sizes = (value: string) =>
  [...value.matchAll(/(?<![\w.#-])-?(\d*\.?\d+)(px|rem)\b/g)].map(([, amount, unit]) => Number(amount) * (unit === 'rem' ? 16 : 1));

// ---------- スタイル ----------

const COLOR_PROPS = /^(?:color|background(?:-color|-image)?|border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration(?:-color)?)$/;
const COLOR_VALUE = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\((?!\s*from\b)[^)]*\)|(?<![\w-])(?:white|black|red|blue|green|gr[ae]y|orange|yellow|purple|pink|navy|teal|silver|maroon|olive|brown|gold|crimson|tomato|whitesmoke|(?:light|dark|dim)gr[ae]y)(?![\w-])/i;

function checkDeclaration({ prop, value: raw, index, valueIndex }: Omit<Declaration, 'valueIndex'> & { valueIndex?: number }, scale: Scale, report: Report) {
  if (prop.startsWith('--')) return; // 独自の変数は、値を決める場所なので直接書いてよい
  const value = raw.replace(/url\([^)]*\)/g, 'url()');

  if (COLOR_PROPS.test(prop)) {
    const bare = value.replace(/var\((?:[^()]|\([^()]*\))*\)/g, '');
    const found = COLOR_VALUE.exec(bare)?.[0];
    if (found) {
      const color = parseColor(found);
      const same = color && scale.colors.get(toHex(color));
      const role = prop.endsWith('shadow') ? '--tl-shadow-sm / md / lg'
        : prop.startsWith('background') ? '--tl-surface / --tl-bg / --tl-accent-soft など'
        : /^(?:border|outline)/.test(prop) ? '--tl-border / --tl-border-strong / --tl-focus'
        : '--tl-text / --tl-text-muted / --tl-accent-text など';
      const hint = same && !prop.endsWith('shadow') && !(prop === 'color' && same === '--tl-surface')
        ? `最初のテーマで同じ色なのは var(${same}) です。`
        : `役割に合うトークンを選んでください：${role}`;
      report('raw-color', index, `${prop} に色を直接書いています：${found}`, hint);
    }
  }

  if (value.includes('(')) return checkDuration(prop, value, index, valueIndex, report); // calc() や clamp() は、意図のある計算とみなす
  const suggest = (rule: RuleId, what: string, table: Scale['space']) => {
    const next = suggestSize(value, table);
    if (next) report(rule, index, `${prop} に${what}を直接書いています：${value}`, `${next.exact ? '同じ大きさは' : '近い大きさは'} ${next.text} です。`,
      valueIndex === undefined ? undefined : [{ start: valueIndex, end: valueIndex + raw.length, text: next.text, exact: next.exact }]);
  };
  const px = sizes(value);
  if (/^(?:padding|margin)(?:-|$)|^(?:row-|column-)?gap$/.test(prop)) {
    // 2px までの微調整と、画面の骨組みになる大きな余白は対象にしない
    if (px.some((size) => size > 2 && size <= 32)) suggest('raw-space', '余白', scale.space);
  } else if (prop === 'font-size') {
    if (px.some((size) => size > 0)) suggest('raw-font-size', '文字の大きさ', scale.text);
  } else if (/^border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius$/.test(prop)) {
    if (px.some((size) => size > 0)) suggest('raw-radius', '角丸', scale.radius);
  }
  checkDuration(prop, value, index, valueIndex, report);
}

function checkDuration(prop: string, value: string, index: number, valueIndex: number | undefined, report: Report) {
  if (!/^(?:transition|animation)(?:-duration)?$/.test(prop)) return;
  const bare = value.replace(/(?:var|calc|cubic-bezier|steps|linear)\((?:[^()]|\([^()]*\))*\)/g, '');
  const found = /(?<![\w.-])(\d*\.?\d+)m?s\b/.exec(bare);
  if (!found || Number(found[1]) === 0) return;
  const ms = Number(found[1]) * (found[0].endsWith('ms') ? 1 : 1000);
  const next = ms <= 140 ? 'var(--tl-duration-fast)'
    : ms <= 260 ? 'var(--tl-duration)'
    : `calc(var(--tl-duration) * ${Math.round(ms / 20) / 10})`;
  report('raw-duration', index, `${prop} に長さを直接書いています：${found[0]}`, `${next} にすると、動きを減らす設定で止まります。`,
    // url() の中を省いた値なので、位置が確かなときだけ直す
    valueIndex === undefined || value.includes('url()') ? undefined : [{ start: valueIndex + value.indexOf(found[0]), end: valueIndex + value.indexOf(found[0]) + found[0].length, text: next, exact: false }]);
}

function checkStyles(css: string, scale: Scale, report: Report) {
  const rules = parseCss(css);
  const reducesMotion = css.includes('prefers-reduced-motion');
  // 別の書き方で枠を出しているかは、同じファイルの :focus-visible を見て判断する
  const showsFocus = rules.some(
    ({ selectors, declarations }) =>
      /:focus(?:-visible|-within)?(?![\w-])/.test(selectors.at(-1) ?? '') &&
      declarations.some(({ prop, value }) => /^(?:outline(?!-offset)|box-shadow|border)/.test(prop) && !/^(?:0|none)\b/.test(value)),
  );
  for (const { selectors, at, declarations } of rules) {
    // 印刷と強制カラーでは、決まった色や大きさを書くのが正しい
    const special = at.some((item) => /\bprint\b|forced-colors/.test(item));
    const selector = selectors.join(' ');
    for (const declaration of declarations) {
      const { prop, value, index } = declaration;
      if (special) continue;
      if (/^outline(?:-style|-width)?$/.test(prop) && /^(?:0|none)(?:px)?$/.test(value)) {
        const harmless = showsFocus || /:not\(:focus-visible\)|\[tabindex=['"]?-1/.test(selector);
        const replaced = declarations.some((item) => /^(?:box-shadow|border(?:-color)?)$/.test(item.prop) && /:focus/.test(selector));
        if (!harmless && !replaced) {
          report('focus-removed', index, `${selectors.at(-1) ?? ''} でフォーカスの枠を消しています。`,
            ':focus-visible に outline: var(--tl-focus-width) solid var(--tl-focus) を付けてください。');
        }
        continue;
      }
      if (reducesMotion && /^(?:transition|animation)/.test(prop)) continue;
      checkDeclaration(declaration, scale, report);
    }
  }
}

// ---------- タグ ----------

/** import した部品の、手元での名前 → 元の名前。 */
function importedComponents(code: string, isLibrary: (specifier: string) => boolean): Map<string, string> {
  const names = new Map<string, string>();
  for (const [, list, specifier] of code.matchAll(/import\s+(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    if (!isLibrary(specifier!)) continue;
    for (const item of list!.split(',')) {
      const [, name, alias] = /^\s*(\w+)(?:\s+as\s+(\w+))?\s*$/.exec(item) ?? [];
      if (name && Object.hasOwn(USAGE, name)) names.set(alias ?? name, name);
    }
  }
  return names;
}

interface TagContext {
  names: ReadonlyMap<string, string>;
  scale: Scale;
  elements: boolean;
  deprecations: readonly Deprecation[];
}

function checkTags(text: string, { names, scale, elements, deprecations }: TagContext, report: Report) {
  const label = (component: string) =>
    elements ? `<${tagName(component)}${component === 'IconButton' ? ' icon-only' : ''}>` : `<${component}>`;
  const wrapsNative = text.includes('<tl-field');

  for (const tag of readTags(text)) {
    const { attributes, spread, index } = tag;
    const has = (...keys: string[]) => keys.some((key) => attributes.has(key));
    const element = tag.name.startsWith('tl-');
    const byContent = LABELED_BY_CONTENT.has(tag.name);
    const named = spread || has('arialabel')
      || (byContent ? !/^\s*(?:<\/|$)/.test(text.slice(tag.end, tag.end + 200)) : tag.name !== 'tl-button' && has('label'))
      || (!element && has('arialabelledby', 'title'));
    const component = names.get(tag.name) ?? ELEMENTS.get(tag.name);

    if (component) {
      for (const item of deprecations) if (item.component === component) checkDeprecated(item, tag, report);
      const iconOnly = component === 'IconButton' || (component === 'Button' && has('icononly') && attributes.get('icononly')!.value !== 'false');
      const emptyLabel = component === 'IconButton' && attributes.get('label')?.value === '' && !attributes.get('label')!.dynamic;
      if (iconOnly && (!named || emptyLabel)) {
        report('icon-button-label', index, `${label(component)} に読み上げ用の名前がありません。`,
          `${element || component === 'Button' ? 'aria-label' : 'label'}="削除" のように、操作の名前を付けてください。`);
      }
      // id があれば、外の <label for> と結び付いている場合がある
      if (FIELDS.has(component) && !named && !has('id')) {
        report('field-label', index, `<${tag.name}> にラベルがありません。`,
          byContent ? `<${tag.name}>同意する</${tag.name}> のように、タグの中に書いてください。`
            : has('placeholder') ? 'placeholder の内容を label に移してください。' : 'label="お名前" のように付けてください。');
      }
      if (component === 'Link') checkLinkText(text, tag, report);
      if (component === 'Button') checkButtonText(text, tag, report);
      if (component === 'ConfirmDialog') {
        const confirm = attributes.get('confirmlabel');
        if (confirm && !confirm.dynamic && VAGUE_BUTTON.test(confirm.value ?? '')) reportButtonText(confirm.index, confirm.value!, report);
      }
      checkErrorText(component, text, tag, report);
    } else if (tag.name === 'button' || tag.name === 'select' || tag.name === 'textarea' || tag.name === 'input') {
      const type = attributes.get('type');
      const known = type && !type.dynamic ? INPUTS[type.value ?? ''] : undefined;
      if (tag.name === 'button') checkButtonText(text, tag, report);
      const better = tag.name === 'button' ? 'Button' : tag.name === 'select' ? 'Select' : tag.name === 'textarea' ? 'Textarea' : known === undefined ? 'TextInput' : known;
      const hidden = attributes.get('hidden') ?? attributes.get('popover');
      if (better && !hidden && !(wrapsNative && tag.name !== 'button')) {
        report('native-control', index, `<${tag.name}${type?.value && !type.dynamic && tag.name === 'input' ? ` type="${type.value}"` : ''}> を直接使っています。`, `${label(better)} が使えます。`);
      }
    } else if (tag.name === 'img') {
      if (!spread && !has('alt')) report('img-alt', index, '<img> に alt がありません。', '内容を短く書いてください。飾りの画像なら alt="" にします。');
    } else if (tag.name === 'a') checkLinkText(text, tag, report);

    const click = attributes.get('onclick') ?? attributes.get('(click)');
    if (PASSIVE.has(tag.name) && click && !spread && !has('role', 'ariahidden') && !/stopPropagation|preventDefault/.test(`${click.name}${click.value}`) && !/\.(?:stop|self)$/.test(click.name)) {
      report('click-target', index, `<${tag.name}> に、押したときの処理を付けています。`, `操作なら ${label('Button')}、移動なら ${label('Link')} を使ってください。`);
    }
    const tabindex = attributes.get('tabindex');
    if (tabindex && Number(tabindex.value) > 0) {
      report('tab-order', tabindex.index, `tabindex に ${tabindex.value} を指定しています。`, '0 にして、並べる順番で調整してください。');
    }
    const style = attributes.get('style');
    if (style?.value) checkInlineStyle(style.value, style.dynamic, style.index, scale, report);
  }
}

const kebab = (name: string) => name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

function checkDeprecated({ prop, value, to, since, use }: Deprecation, { name, index, attributes }: Tag, report: Report) {
  const element = name.startsWith('tl-');
  const write = (key: string) => (element ? kebab(key) : key);
  if (!prop) {
    report('deprecated', index, `<${name}> は廃止予定です（${since} から）。`, use);
    return;
  }
  const attribute = attributes.get(prop.toLowerCase());
  if (!attribute || (value !== undefined && (attribute.dynamic || attribute.value !== value))) return;
  const at = value === undefined ? attribute.index + attribute.name.indexOf(write(prop)) : attribute.valueIndex;
  const old = value ?? write(prop);
  // `:variant` や `@change` のような書き方でも、名前の部分だけを替える
  const fixable = to !== undefined && at !== undefined && (value !== undefined || attribute.name.includes(old));
  report('deprecated', attribute.index, `<${name}> の ${write(prop)}${value === undefined ? '' : `="${value}"`} は廃止予定です（${since} から）。`, use,
    fixable ? [{ start: at, end: at + old.length, text: value === undefined ? write(to) : to, exact: true }] : undefined);
}

function checkLinkText(text: string, tag: Tag, report: Report) {
  const { name, end, attributes, spread } = tag;
  if (spread || attributes.has('arialabel')) return;
  const content = plainContent(text, tag);
  if (content && VAGUE.test(content)) {
    report('link-text', end, `<${name}> の文字が「${content}」だけです。`, '「料金表を見る」のように、行き先を入れてください。');
  }
}

/** タグの中に、文字だけが書かれているときの、その文字。 */
const plainContent = (text: string, { end }: Tag) => /^([^<>{}]*)<\//.exec(text.slice(end, end + 200))?.[1]?.trim();

// ---------- 言葉 ----------

const reportButtonText = (index: number, text: string, report: Report) =>
  report('button-text', index, `ボタンの文字が「${text}」だけです。`, '「削除する」「変更を保存」のように、押すと起きることを書いてください。');

function checkButtonText(text: string, tag: Tag, report: Report) {
  const content = plainContent(text, tag);
  if (content && VAGUE_BUTTON.test(content)) reportButtonText(tag.end, content, report);
}

const reportErrorText = (index: number, text: string, report: Report) =>
  report('error-text', index, `エラーの文が「${text}」だけです。`, '「金額を 1 円以上で入力してください」「保存できませんでした。もう一度お試しください。」のように、直し方を書いてください。');

function checkErrorText(component: string, text: string, tag: Tag, report: Report) {
  const vague = (key: string) => {
    const attribute = tag.attributes.get(key);
    return attribute && !attribute.dynamic && VAGUE_ERROR.test(attribute.value?.trim() ?? '') ? attribute : undefined;
  };
  for (const key of ['error', 'errorlabel']) {
    const found = vague(key);
    if (found) reportErrorText(found.index, found.value!.trim(), report);
  }
  if (component !== 'Alert' || tag.spread) return;
  // 題名が短くても、中身に続きがあればよい
  const content = plainContent(text, tag);
  const closed = text.slice(tag.end - 2, tag.end) === '/>';
  const title = vague('title') ?? vague('heading');
  if (title && (closed || content === '')) reportErrorText(title.index, title.value!.trim(), report);
  else if (!tag.attributes.has('title') && !tag.attributes.has('heading') && content && VAGUE_ERROR.test(content)) reportErrorText(tag.end, content, report);
}

/** `toast({ variant: 'danger', title: 'エラーが発生しました' })` のように、説明のない通知。 */
function checkMessages(code: string, report: Report) {
  for (const { index, 0: all, 1: body } of code.matchAll(/\btoast\(\s*\{([^{}]*)\}/g)) {
    const title = /\btitle\s*:\s*(?:'([^'\n]*)'|"([^"\n]*)")/.exec(body!);
    const value = (title?.[1] ?? title?.[2])?.trim();
    if (value && VAGUE_ERROR.test(value) && !/\bdescription\b|\.\.\./.test(body!)) {
      reportErrorText(index + all.indexOf(body!) + title!.index, value, report);
    }
  }
}

interface Phrase {
  text: string;
  index: number;
}

const TEXT_KEYS = /^(?:label|title|heading|description|placeholder|error|empty|alt|arialabel|\w+label)$/;
const JAPANESE = /[ぁ-んァ-ヶ一-龠]/;

/** 画面に出ると分かる言葉だけを集める。識別子・処理・比較に使う文字列は含めない。 */
function readPhrases(markup: string, code: string): Phrase[] {
  const phrases: Phrase[] = [];
  const add = (text: string | undefined | null, index: number) => {
    if (text && JAPANESE.test(text)) phrases.push({ text, index });
  };
  for (const { attributes } of readTags(markup)) {
    for (const [key, { value, dynamic, index, valueIndex }] of attributes) if (!dynamic && TEXT_KEYS.test(key)) add(value, valueIndex ?? index);
  }
  // タグの間の文字。コードの一部かもしれない記号を含むものは見送る
  for (const { 1: text, index } of markup.matchAll(/>([^<>{}=;'"`]+)(?=<[/A-Za-z!]|\{)/g)) add(text, index + 1);
  for (const match of code.matchAll(/\b(?:label|title|heading|description|placeholder|\w+Label)\s*:\s*(?:'([^'\n]*)'|"([^"\n]*)")/g)) {
    add(match[1] ?? match[2], match.index + match[0].length - 1 - (match[1] ?? match[2])!.length);
  }
  return phrases;
}

const count = (text: string, word: string) => text.split(word).length - 1;
/** `use` の一部として書かれたもの（ユーザー の中の ユーザ）を除いて探す。 */
const withoutWord = (text: string, word: string) => text.replaceAll(word, '\0'.repeat(word.length));
/** 他社のサービスの名前が入る文は、その会社の呼び方に合わせることがある。 */
const BRAND = /Google|Apple|Microsoft|GitHub|Facebook|LINE|Yahoo/i;

function checkTerms(pages: ReadonlyArray<{ path: string; items: Phrase[] }>, terms: TermList, reporter: (path: string) => Report) {
  const all = pages.flatMap(({ path, items }) => items.map((item) => ({ ...item, path })));
  const reports = new Map<string, Report>();
  const flag = (use: string, avoid: string, why: string, skip?: RegExp) => {
    for (const { text, index, path } of all) {
      if (skip?.test(text)) continue;
      const rest = use.includes(avoid) ? withoutWord(text, use) : text;
      const at = rest.indexOf(avoid);
      if (at < 0) continue;
      if (!reports.has(path)) reports.set(path, reporter(path));
      reports.get(path)!('term', index + at, `「${avoid}」と書いています。${why}`, `「${use}」にそろえてください。`);
    }
  };
  for (const [use, avoid] of Object.entries(terms)) for (const word of avoid) flag(use, word, 'letforge.json の terms で決めた言葉と違います。');

  const decided = new Set(Object.entries(terms).flat(2));
  for (const [long, short] of SYNONYMS) {
    if (decided.has(long) || decided.has(short)) continue;
    const texts = all.filter(({ text }) => !BRAND.test(text)).map(({ text }) => text);
    const total = (word: string, other: string) => texts.reduce((sum, text) => sum + count(other.includes(word) ? withoutWord(text, other) : text, word), 0);
    const [a, b] = [total(long, short), total(short, long)];
    if (a === 0 || b === 0) continue;
    const [use, avoid] = a >= b ? [long, short] : [short, long];
    flag(use, avoid, `ほかの画面では「${use}」です。`, BRAND);
  }
}

const UNITLESS = /^(?:opacity|z-index|flex|order|line-height|font-weight)/;

function checkInlineStyle(value: string, dynamic: boolean, index: number, scale: Scale, report: Report) {
  const each = (prop: string, content: string) => {
    if (/^outline(?:-style|-width)?$/.test(prop) && /^(?:0|none)(?:px)?$/.test(content)) {
      report('focus-removed', index, 'style でフォーカスの枠を消しています。', 'style の outline を消してください。');
    } else checkDeclaration({ prop, value: content, index }, scale, report);
  };
  if (!dynamic) {
    for (const [, prop, content] of value.matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) each(prop!.toLowerCase(), content!.trim());
    return;
  }
  // { padding: 8, color: '#fff' } のうち、値がそのまま書かれたもの
  for (const [, key, quoted, double, number] of value.matchAll(/(?<=[{,]\s*)['"]?([\w-]+)['"]?\s*:\s*(?:'([^']*)'|"([^"]*)"|(-?[\d.]+))(?=\s*[,}])/g)) {
    const prop = key!.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
    each(prop, quoted ?? double ?? (number === '0' || UNITLESS.test(prop) ? number! : `${number}px`));
  }
}

function checkDocument(text: string, report: Report) {
  for (const { name, index, attributes } of readTags(text)) {
    if (name === 'html' && !attributes.get('lang')?.value) report('page-lang', index, '<html> に lang がありません。', '<html lang="ja"> と書いてください。');
    if (name === 'meta' && attributes.get('name')?.value === 'viewport') {
      const content = attributes.get('content')?.value ?? '';
      const found = /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.\d+)?(?![\d.])/.exec(content)?.[0];
      if (found) report('page-zoom', index, `viewport の ${found} で、拡大を制限しています。`, 'content="width=device-width, initial-scale=1" にしてください。');
    }
  }
}

// ---------- 色の組み合わせ ----------

function checkContrast(
  sources: readonly TokenSource[],
  { theme, modes, tokensPath }: { theme: string; modes: ReadonlyArray<'light' | 'dark'>; tokensPath: string },
  reporter: (path: string) => Report,
) {
  const themes = new Set([theme]);
  for (const { path, css } of sources) {
    if (path === tokensPath) continue;
    for (const { selectors, declarations } of parseCss(css)) {
      if (!declarations.some(({ prop }) => prop.startsWith('--tl-'))) continue;
      for (const [, name] of selectors.join(' ').matchAll(/\[data-theme=['"]?(\w+)/g)) themes.add(name!);
    }
  }

  interface Context { theme: string; mode: string; tokens: Map<string, TokenValue> }
  const contexts: Context[] = [...themes].flatMap((name) =>
    modes.map((mode) => ({ theme: name, mode, tokens: resolveTokens(sources, { 'data-theme': name, 'data-mode': mode }) })),
  );
  const groups = new Map<string, { name: string; token: TokenValue; lines: string[] }>();
  for (const { theme: name, mode, tokens } of contexts) {
    for (const { fg, bg, min, ratio } of failingPairs(tokens)) {
      // 原本はすべて基準を満たすので、利用者が書いた側を指摘する
      const [subject, other] = tokens.get(fg)!.path === tokensPath && tokens.get(bg)!.path !== tokensPath ? [bg, fg] : [fg, bg];
      const token = tokens.get(subject)!;
      const key = `${token.path}:${token.index}`;
      const group = groups.get(key) ?? { name: subject, token, lines: [] };
      group.lines.push(`${other} と ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1（${name}・${mode === 'dark' ? '暗い' : '明るい'}表示、基準 ${min}:1）`);
      groups.set(key, group);
    }
  }
  for (const { name, token, lines } of groups.values()) {
    const applied = contexts.filter(({ tokens }) => {
      const current = tokens.get(name);
      return current?.path === token.path && current.index === token.index;
    });
    const near = nearestPassing(name, applied.map(({ tokens }) => tokens));
    // 1 色で両立できないときは、明るさごとに近い色を示す
    const split = near ? [] : (['light', 'dark'] as const).flatMap((mode) => {
      const own = applied.filter((item) => item.mode === mode);
      const color = own.length > 0 && own.length < applied.length && (failingPairs(own[0]!.tokens).some(({ fg, bg }) => fg === name || bg === name)
        ? nearestPassing(name, own.map(({ tokens }) => tokens))
        : token.value);
      return color ? [`${mode === 'dark' ? '暗い' : '明るい'}表示では ${color}`] : [];
    });
    reporter(token.path)('token-contrast', token.index,
      `${name}: ${token.value} のコントラストが足りません。${lines.slice(0, 3).join('、')}${lines.length > 3 ? `、ほか ${lines.length - 3} 組` : ''}`,
      near ? `基準を満たす近い色は ${near} です。`
        : split.length === 2 ? `${split.join('、')} が基準を満たします。:root[data-mode='dark'] などで分けて指定してください。`
        : '組になる色（--tl-on-* など）も一緒に上書きしてください。');
  }
}
