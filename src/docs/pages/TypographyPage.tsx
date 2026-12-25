import { Heading, Prose, SegmentedControl, Text } from '../../components';
import { CodeBlock } from '../CodeBlock';
import { ARTICLE } from '../entries-more';
import { TEXT_SIZES, THEMES, useSettings, type TextSize } from '../state';

const SCALE = [
  ['4xl', '表紙の題名'], ['3xl', 'h1'], ['2xl', 'h2'], ['xl', 'h3'], ['lg', 'h4、本文（--tl-text-body）'],
  ['md', '部品の中の文字'], ['sm', '補足、小さい部品'], ['xs', '注記、バッジ'], ['2xs', 'ごく小さい印'],
] as const;
const LEADINGS = [
  ['tight', '大きな見出し'], ['snug', '見出し'], ['normal', '短い文'], ['relaxed', '部品の説明文'], ['loose', '本文'],
] as const;
const DECORATIONS = ['theme', 'underline', 'bar', 'double', 'marker', 'lines'] as const;

const SETUP = `import './trellislet/theme/tokens.css';
import './trellislet/theme/base.css'; // 素の HTML にも既定の文字を付ける（任意）`;
const CUSTOM = `:root {
  --tl-text-scale: 1.0625;                  /* 全体の倍率 */
  --tl-text-body: var(--tl-text-md);        /* 本文だけ小さく */
  --tl-font: 'BIZ UDPGothic', sans-serif;   /* 書体 */
  --tl-heading-tracking: 0.04em;            /* 見出しの字間 */
  --tl-heading-line: 2px solid var(--tl-accent); /* 飾り theme の下線 */
}`;

export function TypographyPage() {
  const { textSize, set } = useSettings();
  return (
    <article className="dx-article">
      <header className="dx-title">
        <h1>タイポグラフィ</h1>
        <p>文字の大きさ、行間、字間、見出しの飾りは、すべてトークンで決まります。素の HTML も部品も、同じ値を使います。</p>
      </header>

      <section aria-labelledby="text-size">
        <h2 id="text-size">文字の大きさ</h2>
        <div className="dx-stack">
          <p className="dx-muted">
            <code>data-text-size</code> を付けた要素の内側は、文字と一緒に部品の高さも変わります。選ぶと、このサイト全体に反映します。
          </p>
          <div>
            <SegmentedControl
              label="文字の大きさ"
              options={TEXT_SIZES.map(({ value, label }) => ({ value, label: label.replace('文字 ', '') }))}
              value={textSize}
              onValueChange={(value) => set({ textSize: value as TextSize })}
            />
          </div>
          <CodeBlock code={'<html data-text-size="lg">'} label="HTML" />
          <dl className="dx-scale">
            {SCALE.map(([name, use]) => (
              <div key={name}>
                <dt>
                  <code>--tl-text-{name}</code>
                </dt>
                <dd style={{ fontSize: `var(--tl-text-${name})` }}>{use}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="leading">
        <h2 id="leading">行間</h2>
        <div className="dx-samples">
          {LEADINGS.map(([name, use]) => (
            <div key={name} className="dx-sample">
              <Text size="sm" tone="muted">
                <code>--tl-leading-{name}</code>
              </Text>
              <Text size="md" style={{ lineHeight: `var(--tl-leading-${name})` }}>
                {use}に使います。行の間が広いほど長い文を追いやすく、狭いほど一つのまとまりに見えます。
              </Text>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="decorations">
        <h2 id="decorations">見出しと文字の飾り</h2>
        <div className="dx-stack-lg">
          {DECORATIONS.map((decoration) => (
            <Heading key={decoration} level={3} decoration={decoration}>
              {decoration} の見出し
            </Heading>
          ))}
          <Text>
            文中では、<Text as="span" decoration="marker">マーカー</Text>、<Text as="span" decoration="dots">圏点</Text>、
            <Text as="span" decoration="underline">下線</Text>、<Text as="span" decoration="wavy">波線</Text>、
            <Text as="span" decoration="strike">取り消し線</Text>を使えます。
          </Text>
        </div>
      </section>

      <section aria-labelledby="by-theme">
        <h2 id="by-theme">テーマごとの見出し</h2>
        <p className="dx-muted">飾り <code>theme</code> は、書体、字間、線の形がテーマに合わせて変わります。</p>
        <div className="dx-samples">
          {THEMES.flatMap(({ value, label }) =>
            (['light', 'dark'] as const).map((mode) => (
              <div key={value + mode} className="dx-sample" data-theme={value} data-mode={mode}>
                <Heading level={3} decoration="theme" eyebrow={`${label} / ${mode === 'dark' ? 'ダーク' : 'ライト'}`}>
                  季節のお知らせ
                </Heading>
                <Text size="md">
                  受付は <Text as="span" decoration="marker">4 月 30 日まで</Text>です。
                </Text>
              </div>
            )),
          )}
        </div>
      </section>

      <section aria-labelledby="prose">
        <h2 id="prose">文章</h2>
        <p className="dx-muted">
          <a href="#/components/prose">Prose</a> で囲むと、素の HTML がまとめて整います。
        </p>
        <Prose className="dx-gap-top" dangerouslySetInnerHTML={{ __html: ARTICLE }} />
      </section>

      <section aria-labelledby="setup">
        <h2 id="setup">導入と変更</h2>
        <CodeBlock code={SETUP} label="読み込み" />
        <CodeBlock code={CUSTOM} label="自分の値に変える（CSS）" />
      </section>
    </article>
  );
}
