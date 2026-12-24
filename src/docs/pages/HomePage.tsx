import { Alert, Badge, Button, Card, Checkbox, IconSetProvider, Pagination, ProgressBar, Switch, TextInput } from '../../components';
import { CodeBlock } from '../CodeBlock';
import { CATEGORIES, ENTRIES } from '../registry';
import { FORMATS, ICON_SETS, THEMES, useSettings } from '../state';

const FORMAT_NOTES = {
  modules: 'Button.tsx と Button.module.css の組。クラス名はビルド時に固有になり、Vite なら設定なしで動きます。',
  layer: 'クラス名は .tl-button の形で、すべて @layer trellislet の中にあります。普通に書いた CSS が必ず勝ちます。',
  elements: '<tl-button> として使います。HTML・Vue・Svelte・React のどこでも動き、スタイルは外と混ざりません。',
};

const INSTALL = {
  modules: `import './trellislet/theme/tokens.css';
import { Button } from './trellislet/components/Button';

<Button variant="primary">保存する</Button>`,
  layer: `import './trellislet/theme/tokens.css';
import { Button } from './trellislet/react-layer/Button';

<Button className="wide">保存する</Button>

/* 自分の CSS。!important なしで上書きできる */
.wide { min-width: 12rem; }`,
  elements: `import './trellislet/theme/tokens.css';
import './trellislet/web-components/tl-button';

<tl-button variant="primary">保存する</tl-button>`,
};

/** data-theme と data-mode を要素に付け、ページの中で全パターンを同時に見せる。 */
function ThemeSample({ theme, label, mode }: { theme: string; label: string; mode: 'light' | 'dark' }) {
  const name = `${label} / ${mode === 'dark' ? 'ダーク' : 'ライト'}`;
  return (
    <div className="dx-sample" data-theme={theme} data-mode={mode} role="group" aria-label={name}>
      <div className="dx-sample-head">
        <strong>{name}</strong>
        <Badge variant="success" dot>
          稼働中
        </Badge>
      </div>
      <TextInput size="sm" aria-label="プロジェクト名" defaultValue="trellis-web" />
      <div className="dx-row">
        <Switch size="sm" label="公開" defaultChecked />
        <Checkbox size="sm" label="通知" defaultChecked />
      </div>
      <ProgressBar size="sm" value={64} label="利用量" showValue />
      <div className="dx-row">
        <Button size="sm">保存</Button>
        <Button size="sm" variant="outline">
          複製
        </Button>
        <Button size="sm" variant="danger">
          削除
        </Button>
      </div>
    </div>
  );
}

export function HomePage() {
  const { format, iconSet, set } = useSettings();
  const elements = ENTRIES.filter((entry) => entry.element).length;
  return (
    <article className="dx-article">
      <header className="dx-title dx-title-home">
        <h1>コピーして持ち出せる UI 部品集</h1>
        <p>
          {ENTRIES.length} 種の部品を、外部ライブラリなしで書いています。同じ見た目のまま 3 つの形式から選び、必要なファイルだけを自分のプロジェクトに置いて使います。
        </p>
      </header>

      <section aria-labelledby="formats">
        <h2 id="formats">形式を選ぶ</h2>
        <div className="dx-grid">
          {FORMATS.map((item) => (
            <Card
              key={item.value}
              title={item.label}
              footer={
                <Button
                  size="sm"
                  variant={format === item.value ? 'primary' : 'outline'}
                  aria-pressed={format === item.value}
                  onClick={() => set({ format: item.value })}
                >
                  {format === item.value ? '表示中' : 'この形式で見る'}
                </Button>
              }
            >
              {FORMAT_NOTES[item.value]}
              {item.value === 'elements' && ` ${elements} 種の部品が対応しています。`}
            </Card>
          ))}
        </div>
        <CodeBlock code={INSTALL[format]} label={`使い方：${FORMATS.find(({ value }) => value === format)?.label}`} />
      </section>

      <section aria-labelledby="themes">
        <h2 id="themes">{THEMES.length} テーマ × ライト / ダーク</h2>
        <p className="dx-muted">
          <code>data-theme</code> と <code>data-mode</code> を付けた要素の内側だけが切り替わります。下の {THEMES.length * 2} 面は同じ部品です。
        </p>
        <div className="dx-samples">
          {THEMES.flatMap((theme) =>
            (['light', 'dark'] as const).map((mode) => (
              <ThemeSample key={theme.value + mode} theme={theme.value} label={theme.label} mode={mode} />
            )),
          )}
        </div>
      </section>

      <section aria-labelledby="icons">
        <h2 id="icons">{ICON_SETS.length} 種のアイコンセット</h2>
        <p className="dx-muted">
          部品が使うアイコンを、<code>IconSetProvider</code>（Web Components では <code>setIcons()</code>）でまとめて差し替えられます。Glyphlet の 4 セットを同梱しています。
        </p>
        <div className="dx-samples">
          {ICON_SETS.map((item) => (
            <IconSetProvider key={item.value} icons={item.icons}>
              <div className="dx-sample" role="group" aria-label={`アイコン ${item.label}`}>
                <div className="dx-sample-head">
                  <strong>{item.label}</strong>
                  <Button size="sm" variant={iconSet === item.value ? 'primary' : 'outline'} aria-pressed={iconSet === item.value} onClick={() => set({ iconSet: item.value })}>
                    {iconSet === item.value ? '使用中' : '使う'}
                  </Button>
                </div>
                <Alert size="sm" variant="success" title="保存しました" onClose={() => {}} />
                <Alert size="sm" variant="warning" title="期限が近づいています" />
                <Alert size="sm" variant="danger" title="送信できませんでした" />
                <Checkbox size="sm" label="内容を確認した" defaultChecked />
                <Pagination size="sm" pageCount={3} />
              </div>
            </IconSetProvider>
          ))}
        </div>
      </section>

      <section aria-labelledby="all">
        <h2 id="all">部品の一覧</h2>
        {CATEGORIES.map((category) => (
          <div key={category} className="dx-index">
            <h3>{category}</h3>
            <ul>
              {ENTRIES.filter((entry) => entry.category === category).map((entry) => (
                <li key={entry.id}>
                  <a href={`#/components/${entry.id}`}>{entry.name}</a> <span className="dx-muted">{entry.jp}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </article>
  );
}
