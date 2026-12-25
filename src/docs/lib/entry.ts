import type { ReactNode } from 'react';
import type { Lib } from '../state';
import type { Attributes } from './markup';

// 値の型は controls の定義が決めるため、ここでは縛らない
export type Values = Record<string, any>;

export type Control = {
  prop: string;
  description: string;
} & (
  | { type: 'select'; options: string[]; value: string }
  | { type: 'boolean'; value: boolean }
  | { type: 'text'; value: string }
  | { type: 'number'; value: number; min: number; max: number }
);

export interface PropDoc {
  name: string;
  type: string;
  description: string;
}

export interface Entry {
  id: string;
  name: string;
  jp: string;
  category: string;
  summary: string;
  controls: Control[];
  props?: PropDoc[];
  keys?: Array<[key: string, action: string]>;
  render: (props: Values, lib: Lib) => ReactNode;
  /** 既定値から変えた props を受け取り、使用例を返す。 */
  code: (changed: Attributes, all: Values) => string;
  imports?: string[];
  /** 例を動かすのに必要な、部品以外のファイル（拡張子なし）。 */
  files?: (all: Values) => string[];
  /** Web Components 版。`file` は web-components/ 内のファイル名。 */
  element?: { file: string; html: (changed: Attributes, all: Values) => string };
  /** 要素ではなく関数で同じことをする場合の、Web Components での書き方。 */
  elementCode?: { name: string; code: (all: Values) => string };
}

export const select = (prop: string, options: string[], value: string, description: string): Control => ({
  type: 'select', prop, options, value, description,
});
export const bool = (prop: string, description: string, value = false): Control => ({ type: 'boolean', prop, value, description });
export const text = (prop: string, value: string, description: string): Control => ({ type: 'text', prop, value, description });
export const num = (prop: string, value: number, min: number, max: number, description: string): Control => ({
  type: 'number', prop, value, min, max, description,
});
export const size = select('size', ['sm', 'md', 'lg'], 'md', '大きさ');
export const disabled = bool('disabled', '操作できない状態にする');
export const loading = bool('loading', '処理中の表示にする');

export const pick = (props: Attributes, ...names: string[]): Attributes =>
  Object.fromEntries(names.filter((name) => name in props).map((name) => [name, props[name]]));
export const omit = (props: Attributes, ...names: string[]): Attributes =>
  Object.fromEntries(Object.entries(props).filter(([name]) => !names.includes(name)));

export const useStateCode = (name: string, initial: string, body: string) =>
  `const [${name}, set${name[0]!.toUpperCase()}${name.slice(1)}] = useState(${initial});\n\n${body}`;
