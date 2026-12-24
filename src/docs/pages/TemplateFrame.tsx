import type { ReactNode } from 'react';
import { useSettings, type Lib } from '../state';

/** テンプレートの見出し。中身は選択中の React 形式の部品だけで組む。 */
export function TemplateFrame({ title, summary, children }: {
  title: string;
  summary: string;
  children: (lib: Lib) => ReactNode;
}) {
  const { format, lib } = useSettings();
  return (
    <article className="dx-article dx-article-wide">
      <header className="dx-title">
        <h1>{title}</h1>
        <p>{summary}</p>
        {format === 'elements' && <p className="dx-muted">この例は React 版の部品で表示しています。</p>}
      </header>
      <lib.ToastProvider key={format} position="bottom-right">
        {children(lib)}
      </lib.ToastProvider>
    </article>
  );
}
