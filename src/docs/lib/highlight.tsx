import type { ReactNode } from 'react';

/** 色分けだけが目的の簡易字句解析。TSX・CSS・HTML を同じ規則で扱う。 */
const TOKEN = new RegExp(
  [
    /(?<comment>\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->)/,
    /(?<string>'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")/,
    /(?<tag><\/?[A-Za-z][\w.-]*|\/?>(?=\s|$|<))/,
    /(?<keyword>(?<![\w-])(?:import|export|from|const|let|return|function|class|extends|interface|type|if|else|for|of|new|this|static|override|protected|private|declare|default|typeof|true|false|null|undefined|as)(?![\w-])|@[\w-]+)/,
    /(?<token>--[\w-]+)/,
  ]
    .map((part) => part.source)
    .join('|'),
  'g',
);

export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const kind = Object.entries(match.groups ?? {}).find(([, text]) => text !== undefined)?.[0];
    out.push(
      code.slice(last, match.index),
      <span key={match.index} className={`dx-code-${kind}`}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  out.push(code.slice(last));
  return out;
}
