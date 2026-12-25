/** Props エディタの値から、コピーできるコードを組み立てる。 */

export interface Raw {
  raw: string;
}
export const raw = (code: string): Raw => ({ raw: code });

/** Web Components の属性に JSON で書く配列。1 要素を 1 行にする。 */
export interface Json {
  json: readonly unknown[];
}
export const json = (list: readonly unknown[]): Json => ({ json: list });

type Value = string | number | boolean | Raw | Json | null | undefined;
export type Attributes = Record<string, Value>;

const WIDTH = 76;
const indent = (text: string) => text.replace(/^(?=.)/gm, '  ');
const kebab = (name: string) => name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

function element(name: string, attributes: string[], children?: string, voidStyle = ' />'): string {
  const open = [name, ...attributes].join(' ');
  const multiline = `<${open}`.length > WIDTH || attributes.some((attribute) => attribute.includes('\n'));
  const head = multiline ? `<${name}\n${indent(attributes.join('\n'))}\n` : `<${open}`;
  if (!children) return head + (multiline ? voidStyle.trim() : voidStyle);
  const inline = `${head}>${children}</${name}>`;
  if (!multiline && !children.includes('\n') && inline.length <= WIDTH) return inline;
  return `${head}>\n${indent(children)}\n</${name}>`;
}

const isPresent = ([, value]: [string, Value]) => value !== undefined && value !== null;

export function jsx(name: string, attributes: Attributes = {}, children?: string): string {
  const parts = Object.entries(attributes)
    .filter(isPresent)
    .map(([key, value]) => {
      if (value === true) return key;
      if (typeof value === 'string' && !/["\\\n]/.test(value)) return `${key}="${value}"`;
      return `${key}={${typeof value === 'object' && 'raw' in value! ? value.raw : JSON.stringify(value)}}`;
    });
  return element(name, parts, children);
}

export const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!);

export function html(tag: string, attributes: Attributes = {}, children?: string): string {
  const parts = Object.entries(attributes)
    .filter(isPresent)
    .filter(([, value]) => value !== false && value !== '')
    .map(([key, value]) => {
      if (value === true) return kebab(key);
      if (typeof value === 'object' && 'json' in value!) {
        const lines = value.json.map((item) => `  ${JSON.stringify(item).replaceAll('&', '&amp;').replaceAll("'", '&#39;')}`);
        return `${kebab(key)}='[\n${lines.join(',\n')}\n]'`;
      }
      return `${kebab(key)}="${escapeHtml(typeof value === 'object' ? value!.raw : String(value))}"`;
    });
  return element(tag, parts, children, `></${tag}>`);
}
