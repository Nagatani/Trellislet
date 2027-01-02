// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { applyEdits, check, DEPRECATIONS, EXPERIMENTAL, maturityOf, renderGuide, RULE_IDS, tagName, USAGE, type CheckOptions, type RuleId, WRITING } from '../src/guidelines/index';

const tokens = { path: 'theme/tokens.css', text: readFileSync('src/theme/tokens.css', 'utf8') };
const run = (path: string, text: string, options: Partial<CheckOptions> = {}) => check({ files: [{ path, text }], tokens, ...options });
const ids = (path: string, text: string, options?: Partial<CheckOptions>) => run(path, text, options).map(({ rule }) => rule);
const tsx = (body: string) => `import { Alert, Button, ConfirmDialog, IconButton, TextInput, Link } from './letforge';\nexport const A = () => (<>${body}</>);`;

describe('規則ごとの検査', () => {
  const cases: Array<[rule: RuleId, path: string, bad: string, good: string]> = [
    ['icon-button-label', 'a.tsx', tsx('<IconButton icon={<X />} />'), tsx('<IconButton icon={<X />} label="閉じる" />')],
    ['icon-button-label', 'a.html', '<tl-button icon-only><svg/></tl-button>', '<tl-button icon-only aria-label="閉じる"><svg/></tl-button>'],
    ['icon-button-label', 'a.tsx', tsx('<Button iconOnly><X /></Button>'), tsx('<Button iconOnly {...rest}><X /></Button>')],
    ['field-label', 'a.tsx', tsx('<TextInput placeholder="お名前" />'), tsx('<TextInput label="お名前" />')],
    ['field-label', 'a.vue', '<template><tl-input name="a" /></template>', '<template><tl-input :label="text" /></template>'],
    ['field-label', 'a.html', '<tl-checkbox label="同意する"></tl-checkbox>', '<tl-checkbox>同意する</tl-checkbox>'],
    ['icon-button-label', 'a.html', '<tl-button icon-only title="閉じる"><svg/></tl-button>', '<tl-button title="閉じる">閉じる</tl-button>'],
    ['img-alt', 'a.html', '<img src="a.png">', '<img src="a.png" alt="">'],
    ['click-target', 'a.tsx', tsx('<div onClick={() => go()}>開く</div>'), tsx('<div onClick={(e) => e.stopPropagation()}>開く</div>')],
    ['click-target', 'a.vue', '<template><li @click="go">開く</li></template>', '<template><li role="option" @click="go">開く</li></template>'],
    ['focus-removed', 'a.css', '.a:focus { outline: none; }', '.a:focus { outline: none; } .a:focus-visible { outline: 2px solid var(--tl-focus); }'],
    ['focus-removed', 'a.css', '.a { outline: 0; }', '.a:focus:not(:focus-visible) { outline: 0; }'],
    ['focus-removed', 'a.tsx', tsx("<Button style={{ outline: 'none' }}>a</Button>"), tsx('<Button style={{ opacity: 1 }}>a</Button>')],
    ['tab-order', 'a.tsx', tsx('<Button tabIndex={2}>a</Button>'), tsx('<Button tabIndex={-1}>a</Button>')],
    ['token-unknown', 'a.css', '.a { color: var(--tl-txt); }', ':root { --tl-txt: red; } .a { color: var(--tl-txt); }'],
    ['token-unknown', 'a.tsx', "const a = 'var(--tl-colour)';", 'const a = `var(--tl-space-${n})`;'],
    ['page-lang', 'a.html', '<html><head></head></html>', '<html lang="ja"><head></head></html>'],
    ['page-zoom', 'a.html', '<meta name="viewport" content="width=device-width, user-scalable=no">', '<meta name="viewport" content="width=device-width, maximum-scale=10">'],
    ['link-text', 'a.tsx', tsx('<Link href="/a">こちら</Link>'), tsx('<Link href="/a">料金表を見る</Link>')],
    ['button-text', 'a.tsx', tsx('<Button>OK</Button>'), tsx('<Button>削除する</Button>')],
    ['button-text', 'a.tsx', tsx('<ConfirmDialog confirmLabel="はい" />'), tsx('<ConfirmDialog confirmLabel={label} cancelLabel="キャンセル" />')],
    ['button-text', 'a.html', '<tl-button>はい</tl-button>', '<tl-button>はい、削除する</tl-button>'],
    ['error-text', 'a.tsx', tsx('<TextInput label="金額" error="不正な値です" />'), tsx('<TextInput label="金額" error="金額を 1 円以上で入力してください" />')],
    ['error-text', 'a.tsx', tsx('<Alert title="エラーが発生しました" />'), tsx('<Alert title="エラーが発生しました">通信の状態を確かめてください。</Alert>')],
    ['error-text', 'a.html', '<tl-alert>エラーが発生しました。</tl-alert>', '<tl-alert heading="エラーが発生しました"><p>もう一度お試しください。</p></tl-alert>'],
    ['error-text', 'a.ts', "toast({ variant: 'danger', title: 'エラーが発生しました' });", "toast({ title: 'エラーが発生しました', description: 'もう一度お試しください。' });"],
    ['term', 'a.tsx', tsx('<p>ログインする。ログインできないとき</p><Button>サインインする</Button>'), tsx('<Button>サインインする</Button>')],
    ['term', 'a.html', '<p>ユーザーとユーザーの一覧</p><p>ユーザ名</p>', '<p>ユーザーの一覧</p><p>ユーザー名</p>'],
    ['native-control', 'a.tsx', tsx('<button type="button">a</button>'), tsx('<input type="hidden" />')],
    ['raw-color', 'a.css', '.a { background: #fff; }', '.a { background: color-mix(in srgb, var(--tl-accent) 20%, transparent); }'],
    ['raw-color', 'a.css', '.a { border: 1px solid white; }', '@media print { .a { color: black; } }'],
    ['raw-color', 'a.tsx', tsx("<p style={{ color: '#f00' }}>a</p>"), tsx('<p style={{ color }}>a</p>')],
    ['raw-space', 'a.css', '.a { padding: 8px 12px; }', '.a { padding: 1px 2px; margin: 0 auto; gap: 64px; }'],
    ['raw-space', 'a.tsx', tsx('<p style={{ padding: 8 }}>a</p>'), tsx('<p style={{ padding: 0, zIndex: 8 }}>a</p>')],
    ['raw-font-size', 'a.scss', '.a { .b { font-size: 14px; } } // 注', '.a { .b { font-size: 1.2em; } }'],
    ['raw-radius', 'a.css', '.a { border-radius: 6px; }', '.a { border-radius: 50%; }'],
    ['raw-duration', 'a.css', '.a { transition: color 0.2s ease; }', '.a { transition: color var(--tl-duration) cubic-bezier(0.2, 0, 0, 1); }'],
    ['raw-duration', 'a.css', '.a { animation: x 1s; }', '.a { animation: x 1s; } @media (prefers-reduced-motion: reduce) { .a { animation: none; } }'],
    ['deprecated', 'a.html', '<tl-button kind="old">a</tl-button>', '<tl-button kind="new">a</tl-button>'],
    ['token-contrast', 'a.css', ':root { --tl-accent: #9ad0ff; }', ".x { --tl-accent: #9ad0ff; }"],
  ];
  const deprecations = [{ component: 'Button', prop: 'kind', value: 'old', since: '9.0.0', use: '`new` を使う', to: 'new' }];
  it.each(cases)('%s（%s）', (rule, path, bad, good) => {
    expect(ids(path, bad, { deprecations })).toEqual([rule]);
    expect(ids(path, good, { deprecations })).toEqual([]);
  });

  it('すべての規則に、検査の例がある', () => {
    const covered = new Set<string>([...cases.map(([rule]) => rule), 'ignore-reason']);
    expect(RULE_IDS.filter((id) => !covered.has(id))).toEqual([]);
  });

  it('場所は 1 から数え、直し方を添える', () => {
    expect(run('a.css', '/* #fff\n */\n.a {\n  padding: 8px 13px;\n}')).toEqual([
      expect.objectContaining({ rule: 'raw-space', path: 'a.css', line: 4, column: 3, hint: '近い大きさは var(--tl-space-2) var(--tl-space-3) です。' }),
    ]);
    expect(run('a.css', '.a { color: var(--tl-text-mute); }')[0]!.hint).toContain('--tl-text-muted');
  });
});

describe('画面の言葉', () => {
  it('利用者が決めた言葉と違うものを、場所と言い換えを添えて知らせる', () => {
    const terms = { 会員: ['ユーザー', 'メンバー'], お問い合わせ: ['問い合わせ'] };
    expect(run('a.html', '<p>お問い合わせ</p>\n<p>メンバーの一覧</p>\n<p>問い合わせる</p>', { terms })).toEqual([
      expect.objectContaining({ rule: 'term', line: 2, column: 4, hint: '「会員」にそろえてください。' }),
      expect.objectContaining({ rule: 'term', line: 3, column: 4 }),
    ]);
    expect(renderGuide({ installed: [], elements: false, dir: 'src/letforge', theme: 'minimal', checkCommand: 'x check', addCommand: 'x add', terms })).toContain('「会員」を使う。「ユーザー」「メンバー」とは書かない。');
  });

  it('同じ意味の言葉は、ファイルをまたいで数え、少ないほうを知らせる。除外も効く', () => {
    const files = [
      { path: 'a.html', text: '<p>サインイン</p><p>サインインの履歴</p><p>サインインを求める</p>' },
      { path: 'b.html', text: '<p>ログイン</p>\n<!-- letforge-ignore term: 規約の引用 -->\n<p>ログイン</p>' },
    ];
    expect(check({ files, tokens }).map(({ rule, path, line }) => [rule, path, line])).toEqual([['term', 'b.html', 1]]);
  });

  it('指針のよい例は指摘せず、避ける例のうち確実に分かるものだけを指摘する', () => {
    const found = (text: string) => ids('a.tsx', tsx(`<Button>${text}</Button><Alert title="${text}" /><TextInput label="a" error="${text}" />`));
    for (const { good } of WRITING) expect(found(good), good).toEqual([]);
    expect(WRITING.filter(({ avoid }) => found(avoid).length > 0).map(({ id }) => id)).toEqual(['button', 'field-error', 'failure']);
  });
});

describe('誤って指摘しない', () => {
  it.each([
    ['ほかのライブラリの部品', 'a.tsx', "import { TextInput } from 'other-ui';\nconst a = <TextInput />;"],
    ['型引数', 'a.tsx', "import { Button } from './letforge';\nconst ref: Ref<Button> = useRef<HTMLButtonElement>(null);"],
    ['コメントの中', 'a.tsx', '/* <img src="a"> */\n// <button>\nconst a = 1;'],
    ['文字列の中の /*', 'a.tsx', 'const a = <Upload accept="image/*" />;\nconst b = "*/";'],
    ['文章の中のアポストロフィ', 'a.tsx', "const a = <p>Don't</p>;\nconst b = <p>it's https://example.com</p>;"],
    ['url() の中', 'a.css', ".a { background: url(data:image/svg+xml;fill=#fff); }"],
    ['独自の変数の宣言', 'a.css', '.a { --brand: #123456; }'],
    ['画面に出ない文字列の言葉', 'a.tsx', `${tsx('<Button>ログインする</Button>')}\nconst old = 'サインイン';\nif (text === 'サインイン') go();`],
    ['他社のサービスの呼び方', 'a.tsx', tsx('<p>ログインする</p><Button>Apple でサインイン</Button>')],
    ['エラーの一覧などの題名', 'a.tsx', tsx('<h2>エラー</h2><Alert title="エラー">{message}</Alert>')],
    ['途中に式が入るボタン', 'a.tsx', tsx('<Button>{ok} OK</Button>')],
    ['入れ子の tl-field', 'a.html', '<tl-field label="名前"><input name="a"></tl-field>'],
  ])('%s', (_, path, text) => {
    expect(ids(path, text)).toEqual([]);
  });

  it('ショーケースも、同じ規則を守っている', () => {
    const files = readdirSync('src/docs', { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.(tsx?|css)$/.test(name))
      .map((name) => ({ path: `src/docs/${name}`, text: readFileSync(`src/docs/${name}`, 'utf8') }));
    expect(check({ files, tokens }).map(({ path, line, message }) => `${path}:${line} ${message}`)).toEqual([]);
  });
});

describe('色の上書き', () => {
  it('明暗とテーマを見分け、基準を満たす近い色を示す', () => {
    const [finding, ...rest] = run('a.css', ":root[data-mode='light'] { --tl-accent: #5aa9e6; }\n:root[data-mode='dark'] { --tl-accent: #ffffff; }");
    expect(rest).toEqual([]);
    expect(finding!.message).toContain('明るい表示');
    const near = /#[\da-f]{6}/.exec(finding!.hint!)![0];
    expect(ids('a.css', `:root[data-mode='light'] { --tl-accent: ${near}; }`)).toEqual([]);
  });

  it('1 色で両立できないときは、明暗を分けるよう勧める', () => {
    const { hint } = run('a.css', ':root { --tl-text: #17171a; }')[0]!;
    const [, light, dark] = /明るい表示では (#\w+)、暗い表示では (#\w+)/.exec(hint!)!;
    expect(light).toBe('#17171a');
    expect(ids('a.css', `:root { --tl-text: ${light}; } :root[data-mode='dark'] { --tl-text: ${dark}; }`)).toEqual([]);
    expect(ids('a.css', ':root { --tl-text: #17171a; }', { modes: ['light'] })).toEqual([]);
  });

  it('最初のテーマと、名指ししたテーマだけを確かめる', () => {
    const css = "[data-theme='soft'][data-mode='light'] { --tl-text: #cccccc; }";
    expect(run('a.css', css)[0]!.message).toContain('soft');
    expect(ids('a.css', "[data-mode='light'] { --tl-text: #000; }", { theme: 'soft' })).toEqual([]);
  });

  it('導入先で書き換えた tokens.css も確かめる', () => {
    const edited = { ...tokens, text: tokens.text.replace('--tl-text-muted: #5c5c66', '--tl-text-muted: #bbbbbb') };
    const found = check({ files: [], tokens: edited });
    expect(found.map(({ rule, path }) => [rule, path])).toEqual([['token-contrast', 'theme/tokens.css']]);
  });
});

describe('除外', () => {
  it('理由があれば、同じ行と次の行に効く', () => {
    expect(ids('a.css', '/* letforge-ignore raw-color: 印刷会社の指定色 */\n.a { color: #f00; }')).toEqual([]);
    expect(ids('a.css', '.a { color: #f00; } /* letforge-ignore raw-color: 指定色 */')).toEqual([]);
    expect(ids('a.tsx', tsx('\n{/* letforge-ignore img-alt: 直後に説明がある */}\n<img src="a" />'))).toEqual([]);
    expect(ids('a.css', '/* letforge-ignore raw-color: 指定色 */\n\n.a { color: #f00; }')).toEqual(['raw-color']);
    expect(ids('a.css', '/* letforge-ignore token-contrast: ロゴ専用 */\n:root { --tl-accent: #9ad0ff; }')).toEqual([]);
  });

  it('-file はファイル全体に効く', () => {
    expect(ids('a.css', '/* letforge-ignore-file raw-color: 図版の色 */\n\n.a { color: #f00; }\n.b { color: #0f0; }')).toEqual([]);
  });

  it('理由がないものと、名前の誤りを知らせる', () => {
    expect(ids('a.css', '/* letforge-ignore raw-color */\n.a { color: #f00; }')).toEqual(['ignore-reason', 'raw-color']);
    expect(run('a.css', '/* letforge-ignore raw-colour: x */')[0]!.hint).toContain('raw-color');
  });

  it('off で規則ごと外せる', () => {
    expect(ids('a.css', '.a { color: #f00; }', { off: ['raw-color'] })).toEqual([]);
  });
});

describe('使い分けと指示書', () => {
  it('すべての部品に使い分けがあり、代わりに挙げた部品も存在する', () => {
    const internal = ['Field', 'ChartFrame', 'IconSetProvider', 'LocaleProvider'];
    const names = readdirSync('src/components').filter((name) => name.endsWith('.tsx')).map((name) => name.replace('.tsx', ''));
    expect(Object.keys(USAGE).sort()).toEqual(names.filter((name) => !internal.includes(name)).sort());
    for (const [name, { avoid = '' }] of Object.entries(USAGE)) {
      expect(existsSync(`src/web-components/${tagName(name)}.ts`), name).toBe(true);
      for (const [, other] of avoid.matchAll(/→ ([A-Z]\w+)/g)) expect(USAGE, `${name} → ${other}`).toHaveProperty(other!);
    }
  });

  const options = { installed: ['Button', 'IconButton'], dir: 'src/letforge', theme: 'soft', checkCommand: 'letforge check', addCommand: 'letforge add' };
  it('入れた部品は表に、まだの部品は追加の方法と一緒に載せる', () => {
    const guide = renderGuide({ ...options, elements: false });
    expect(guide).toContain('| `Button` | 保存や送信など');
    expect(guide).toContain('- `Modal`：');
    expect(renderGuide({ ...options, elements: true })).toContain('| `<tl-button icon-only>` |');
  });

  it('指示書に書いたトークンは、すべて存在する', () => {
    for (const [name] of renderGuide({ ...options, elements: false }).matchAll(/--tl-[\w-]*\w(?![\w*-])/g)) {
      if (name !== '--tl-on') expect(tokens.text, name).toContain(`${name}:`);
    }
  });
});

describe('機械的な直し方', () => {
  const fix = (path: string, text: string, options: Partial<CheckOptions> = {}, near = false) =>
    applyEdits(text, run(path, text, options).flatMap(({ edits = [] }) => edits.filter(({ exact }) => exact || near)));

  it('同じ大きさの寸法だけを直し、2 回目は何も変えない', () => {
    const before = '.a { padding: 8px 12px !important; margin: -8px; gap: 13px; font-size: 14px; border-radius: 999px }\n/* 8px */ .b { padding: 8px /* 8px */; }';
    const after = fix('a.css', before);
    expect(after).toContain('padding: var(--tl-space-2) var(--tl-space-3) !important; margin: calc(var(--tl-space-2) * -1); gap: 13px;');
    expect(after).toContain('/* 8px */ .b { padding: var(--tl-space-2)');
    expect(fix('a.css', after)).toBe(after);
  });

  it('近い値に替えるのは、頼んだときだけ', () => {
    const css = '.a { gap: 13px; transition: color 0.2s ease; }';
    expect(fix('a.css', css)).toBe(css);
    expect(fix('a.css', css, {}, true)).toBe('.a { gap: var(--tl-space-3); transition: color var(--tl-duration) ease; }');
  });

  const deprecations = [
    { component: 'TextInput', prop: 'helpText', since: '9.0.0', use: '`description` を使う', to: 'description' },
    { component: 'Button', prop: 'variant', value: 'main', since: '9.0.0', use: '`primary` を使う', to: 'primary' },
    { component: 'Link', since: '9.0.0', use: 'Anchor を使う' },
    { token: '--tl-gap', since: '9.0.0', use: '`--tl-space-3` を使う', to: '--tl-space-3' },
  ];

  it('廃止予定の props・値・トークンを、新しい名前に替える', () => {
    expect(fix('a.tsx', tsx('<TextInput label="a" helpText={x} /><Button variant={\'main\'}>a</Button><Button variant="main" /><Button variant={x} />'), { deprecations }))
      .toBe(tsx('<TextInput label="a" description={x} /><Button variant={\'primary\'}>a</Button><Button variant="primary" /><Button variant={x} />'));
    expect(fix('a.vue', '<template><tl-input label="a" :help-text="x" /></template>', { deprecations })).toBe('<template><tl-input label="a" :description="x" /></template>');
    expect(fix('a.css', ':root { --tl-gap: 1px; --tl-gap-x: 2px; } .a { gap: var(--tl-gap); }', { deprecations })).toBe(':root { --tl-space-3: 1px; --tl-gap-x: 2px; } .a { gap: var(--tl-space-3); }');
  });

  it('部品そのものの廃止は、代わりを示すだけにする', () => {
    expect(run('a.tsx', tsx('<Link href="/a">料金表</Link>'), { deprecations })).toEqual([expect.objectContaining({ rule: 'deprecated', hint: 'Anchor を使う' })]);
    expect(maturityOf('Link', deprecations)).toBe('deprecated');
    expect(maturityOf('Button', deprecations)).toBe('stable');
  });

  it('成熟度と廃止の一覧は、実在する部品を指す', () => {
    const names = Object.keys(USAGE);
    expect(EXPERIMENTAL.filter((name) => !names.includes(name))).toEqual([]);
    for (const { component, token, to, prop } of DEPRECATIONS) {
      if (component) expect(names).toContain(component);
      else expect(token).toMatch(/^--tl-/);
      if (component && !prop) expect(to).toBeUndefined();
    }
  });
});
