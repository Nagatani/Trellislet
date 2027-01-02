/** 検査に使う、小さなタグの読み取り。JSX と、Vue などのテンプレートを含む HTML を同じ形にそろえる。 */
export interface Attribute {
  /** 元の書き方。 */
  name: string;
  /** 文字列ならその中身、`{...}` なら式。値がなければ null。 */
  value: string | null;
  /** 式で書かれているか。 */
  dynamic: boolean;
  index: number;
  /** 引用符の中に直接書かれた値の始まり。 */
  valueIndex?: number;
}

export interface Tag {
  name: string;
  index: number;
  /** 開始タグの直後の位置。 */
  end: number;
  attributes: Map<string, Attribute>;
  /** `{...props}` などがあり、すべての属性は分からない。 */
  spread: boolean;
}

/** `aria-label` `ariaLabel` `:aria-label` を同じ名前にする。 */
const normalize = (name: string) =>
  name
    .replace(/^(?:v-bind:|v-on:|bind:|on:|[:.?@])/, (prefix) => (/^(?:v-on:|on:|@)$/.test(prefix) ? 'on' : ''))
    .replace(/[.|].*$/, '')
    .replaceAll('-', '')
    .toLowerCase();

/** `open` の位置の `{` に対応する `}` の次の位置。見つからなければ -1。 */
function closeBrace(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    const char = text[i]!;
    if (char === '"' || char === "'" || char === '`') {
      const pattern = char === '`' ? /`(?:[^`\\]|\\[\s\S])*`/y : char === '"' ? /"(?:[^"\\\n]|\\.)*"/y : /'(?:[^'\\\n]|\\.)*'/y;
      pattern.lastIndex = i;
      const match = pattern.exec(text);
      if (match) i += match[0].length - 1;
    } else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

function readTag(text: string, name: string, index: number, from: number): Tag | null {
  const tag: Tag = { name, index, end: from, attributes: new Map(), spread: false };
  let at = from;
  while (at < text.length) {
    at += /^\s*/.exec(text.slice(at, at + 2000))![0].length;
    if (text.startsWith('/>', at)) return { ...tag, end: at + 2 };
    if (text[at] === '>') return { ...tag, end: at + 1 };
    if (text[at] === '{' || text.startsWith('${', at)) {
      at = closeBrace(text, text.indexOf('{', at));
      if (at < 0) return null;
      tag.spread = true;
      continue;
    }
    const raw = /^[^\s=/>{}"'`<]+/.exec(text.slice(at, at + 200))?.[0];
    if (!raw) return null;
    const attribute: Attribute = { name: raw, value: null, dynamic: /^(?:v-bind:|:|\.)/.test(raw), index: at };
    at += raw.length;
    const equals = /^\s*=\s*/.exec(text.slice(at, at + 100))?.[0];
    if (equals) {
      at += equals.length;
      const quote = text[at];
      if (quote === '"' || quote === "'") {
        const end = text.indexOf(quote, at + 1);
        if (end < 0) return null;
        attribute.value = text.slice(at + 1, end);
        attribute.valueIndex = at + 1;
        attribute.dynamic ||= attribute.value.includes('${') || attribute.value.includes('{{');
        at = end + 1;
      } else if (quote === '{' || text.startsWith('${', at)) {
        const open = text.indexOf('{', at);
        const end = closeBrace(text, open);
        if (end < 0) return null;
        const inner = text.slice(open + 1, end - 1).trim();
        const literal = /^(?:'([^']*)'|"([^"]*)"|`([^`$]*)`)$/.exec(inner);
        attribute.value = literal ? (literal[1] ?? literal[2] ?? literal[3])! : inner;
        attribute.dynamic = !literal;
        if (literal) attribute.valueIndex = text.indexOf(attribute.value, open + 2);
        at = end;
      } else {
        attribute.value = /^[^\s>]*/.exec(text.slice(at, at + 2000))![0];
        at += attribute.value.length;
      }
    }
    if (raw === 'v-bind') tag.spread = true;
    tag.attributes.set(normalize(raw), attribute);
  }
  return null;
}

/** 開始タグを順に返す。型引数の `<T>` など、タグとして読めないものは飛ばす。 */
export function readTags(text: string): Tag[] {
  const tags: Tag[] = [];
  for (const match of text.matchAll(/<([A-Za-z][\w.-]*)(?=[\s/>])/g)) {
    const tag = readTag(text, match[1]!, match.index, match.index + match[0].length);
    if (!tag) continue;
    // `Ref<Button>` のような型引数。JSX の文字の直後にも見えるので、属性がないときだけ除く
    if (tag.attributes.size === 0 && !tag.spread && /[\w$]/.test(text[match.index - 1] ?? '')) continue;
    tags.push(tag);
  }
  return tags;
}
