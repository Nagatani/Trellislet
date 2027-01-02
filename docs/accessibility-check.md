# アクセシビリティの確かめ方

部品ごとの状況は、[ショーケース](https://nagatani.github.io/Trellislet/)の各部品のページ「アクセシビリティの確認」に出ます。

| 種類 | 対象 | 分かること |
| --- | --- | --- |
| 自動（CI で毎回） | 全部品 | 名前・役割・状態の属性、色のコントラスト、押せる範囲。開いた状態、エラー、使えない状態も含む |
| 手動（人が記録する） | 記録のある部品だけ | 実際の読み上げで、内容と操作が分かるか |

[WCAG 2.2 の達成基準ごとの受け持ち](wcag.md)も参照してください。

自動の検査で見つかるのは、問題の一部だけです。通っても、WCAG などへの準拠は保証しません。

## 自動の検査

```sh
npm run test:a11y                         # 全部品
npm run test:a11y -- --only button,modal  # 一部だけ
```

実際のブラウザで見本を開き、[axe-core](https://github.com/dequelabs/axe-core) で調べます。Chrome が必要です。
場面は見た目の検査と同じで、部品や props を足すと対象も増えます。

「人の確認が要る」と出たものは、画面で確かめ、問題がなければ `visual/a11y.ts` の `REVIEWED` に理由を書きます。

## 手動の確認

使えない人が出やすい順に進めます。

1. 入力：TextInput、Select、Combobox、DatePicker、Checkbox、RadioGroup、Switch、FileUpload
2. 重ねて出す面：Modal、Drawer、ConfirmDialog、Menu、Popover、Toast
3. 表：DataTable、LedgerTable
4. そのほか

### 組み合わせ

| 読み上げソフト | ブラウザ | 始め方 |
| --- | --- | --- |
| VoiceOver（macOS） | Safari | `⌘ F5` |
| [NVDA](https://www.nvda.jp/)（Windows） | Chrome か Edge | `Ctrl + Alt + N` |

### 手順

ショーケースの部品のページを開き、画面を見ずに、次を順に確かめます。

1. `Tab` で部品へ移る。**名前・役割・今の値**が読まれるか
2. 説明とエラーがある部品は、Props で `description` と `error` を入れる。欄に移ったとき、両方が読まれるか
3. ページの「キーボード操作」にある操作をすべて行う。**変わった結果**が読まれるか
4. 開く部品は、開いたことと中身が読まれるか。閉じたあと、元のボタンに戻るか
5. `disabled`・`required`・`loading` を切り替える。状態が読まれるか
6. 表は、表の移動の操作（VoiceOver は `VO + 矢印`、NVDA は `Ctrl + Alt + 矢印`）で、見出しとセルが結び付いて読まれるか

どれか 1 つでも分からなければ `problem` とし、Issue を作ります。

### 記録

`src/guidelines/verification.ts` の `MANUAL_CHECKS` に加えます。

```ts
Select: [
  {
    reader: 'VoiceOver', environment: 'macOS 27 / Safari 27', format: 'react',
    date: '2027-01-10', commit: '44cd287', result: 'ok',
  },
],
```

- **実際に確かめた人だけが書きます。** コードを読んだ結果や、自動の検査の結果は書きません。
- 形式ごとに記録します。React 版で確かめても、Web Components 版は未確認のままです。
- 部品の操作や ARIA 属性を変えたら、その部品の記録を消して未確認に戻します。
