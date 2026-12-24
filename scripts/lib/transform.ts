/** CSS Modules 版の原本から、@layer 版と Web Components 用の CSS を作る純粋関数。 */

export const toKebab = (text: string) =>
  text.replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();

/** `Button` + `root` → `tl-button`、`Button` + `iconBox` → `tl-button__icon-box` */
export function className(component: string, local: string): string {
  const base = `tl-${toKebab(component)}`;
  return local === 'root' ? base : `${base}__${toKebab(local)}`;
}

const CLASS_IN_SELECTOR = /\.(-?[A-Za-z_][\w-]*)/g;

/** セレクタ部分だけを順に渡す。宣言の中の `0.5rem` やコメントには触れない。 */
function mapSelectors(css: string, map: (selector: string) => string): string {
  return css.replace(/(\/\*[\s\S]*?\*\/)|([^{};/]+)(?=\{)/g, (all, comment: string | undefined) =>
    comment ?? (all.trimStart().startsWith('@') ? all : map(all)),
  );
}

export function classesInCss(css: string): Set<string> {
  const found = new Set<string>();
  mapSelectors(css, (selector) => {
    for (const [, name] of selector.matchAll(CLASS_IN_SELECTOR)) found.add(name!);
    return selector;
  });
  return found;
}

export function prefixCss(css: string, component: string): string {
  return mapSelectors(css, (selector) =>
    selector.replace(CLASS_IN_SELECTOR, (_, name: string) => `.${className(component, name)}`),
  );
}

export function toLayeredCss(css: string, component: string): string {
  const body = prefixCss(css, component).trim().replace(/^(?=.)/gm, '  ');
  return `@layer trellislet {\n${body}\n}\n`;
}

export function toLayeredTsx(tsx: string, component: string): string {
  return tsx
    .replace(`import styles from './${component}.module.css';`, `import './${component}.css';`)
    .replace(/\{styles\.(\w+)\}/g, (_, name: string) => `"${className(component, name)}"`)
    .replace(/\bstyles\.(\w+)/g, (_, name: string) => `'${className(component, name)}'`);
}

/** TSX と CSS のクラスが過不足なく対応しているかを調べ、問題を文章で返す。 */
export function findClassProblems(tsx: string, css: string, component: string): string[] {
  const used = new Set([...tsx.matchAll(/\bstyles\.(\w+)/g)].map((match) => match[1]!));
  const defined = classesInCss(css);
  const problems = [
    ...[...used].filter((name) => !defined.has(name)).map((name) => `.${name} が CSS にない`),
    ...[...defined].filter((name) => !used.has(name)).map((name) => `.${name} が TSX で使われていない`),
  ];
  if (/\bstyles\[/.test(tsx)) problems.push('styles[...] による動的な参照は変換できない');
  return problems.map((problem) => `${component}: ${problem}`);
}

const REGION = /\/\/ #region styles: ([\w, ]+)\n[\s\S]*?\/\/ #endregion/;

/** `// #region styles: Field, TextInput` の中身を、原本の CSS で埋める。 */
export function fillStyleRegion(source: string, readCss: (component: string) => string): string {
  return source.replace(REGION, (_, names: string) => {
    const css = names
      .split(',')
      .map((name) => name.trim())
      .map((name) => prefixCss(readCss(name), name).trim())
      .join('\n\n');
    return [
      `// #region styles: ${names}`,
      '// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。',
      `const styles = /* css */ \`\n${css}\n\`;`,
      '// #endregion',
    ].join('\n');
  });
}

/** Web Components 版が、CSS にないクラスを使っていないかを調べる。 */
export function findElementClassProblems(source: string, file: string): string[] {
  const region = source.match(REGION)?.[0] ?? '';
  const defined = classesInCss(region.slice(region.indexOf('`') + 1));
  const used = new Set(source.replace(region, '').match(/\btl-[a-z-]+__[a-z-]+/g));
  return [...used].filter((name) => !defined.has(name)).map((name) => `${file}: .${name} が CSS にない`);
}
