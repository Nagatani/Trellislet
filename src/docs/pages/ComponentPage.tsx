import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Select,
  Skeleton,
  Slider,
  Switch,
  Tabs,
  TextInput,
  useToast,
} from '../../components';
import { DownloadIcon } from '../../components/lib/icons';
import { AccessibilitySection } from '../Accessibility';
import { MATURITY_LABELS, maturityOf } from '../../guidelines/status';
import { UsageSection } from '../Usage';
import { CodeBlock, CopyButton } from '../CodeBlock';
import { collectFiles, FORMAT_DIR, type Format } from '../lib/files';
import { createZip } from '../lib/zip';
import { ENTRIES, type Control, type Entry } from '../registry';
import { FORMATS, useSettings } from '../state';

type Values = Record<string, string | number | boolean>;

function ControlInput({ control, value, onChange }: {
  control: Control;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}) {
  switch (control.type) {
    case 'boolean':
      return (
        <Switch
          size="sm"
          label={<code>{control.prop}</code>}
          description={control.description}
          checked={value as boolean}
          onCheckedChange={onChange}
        />
      );
    case 'select':
      return (
        <Select
          size="sm"
          label={<code>{control.prop}</code>}
          description={control.description}
          options={control.options.map((option) => ({ value: option, label: option || '（なし）' }))}
          value={value as string}
          onValueChange={onChange}
        />
      );
    case 'number':
      return (
        <Slider
          size="sm"
          label={<code>{control.prop}</code>}
          min={control.min}
          max={control.max}
          value={value as number}
          onValueChange={onChange}
        />
      );
    case 'text':
      return (
        <TextInput
          size="sm"
          label={<code>{control.prop}</code>}
          description={control.description}
          value={value as string}
          onValueChange={onChange}
        />
      );
  }
}

const EVENTS = ['tl-change', 'tl-input', 'tl-open', 'tl-close', 'tl-clear', 'tl-toggle', 'tl-select', 'tl-sort', 'tl-remove', 'tl-reject', 'tl-complete', 'tl-confirm', 'tl-toast'];

/** スニペットの HTML をそのまま描画する。見えているものとコピーするものが必ず一致する。 */
function ElementPreview({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [log, setLog] = useState<Array<{ id: number; text: string }>>([]);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    container.innerHTML = html;
    let id = 0;
    const record = (event: Event) => {
      const detail = JSON.stringify((event as CustomEvent).detail) ?? '';
      const text = `${event.type} ${detail === 'null' ? '' : detail}`.trim();
      setLog((prev) => [{ id: ++id, text }, ...prev].slice(0, 4));
    };
    for (const name of EVENTS) container.addEventListener(name, record);
    return () => {
      for (const name of EVENTS) container.removeEventListener(name, record);
      container.replaceChildren();
      setLog([]);
    };
  }, [html]);

  return (
    <>
      <div ref={ref} className="dx-element-preview" />
      {log.length > 0 && (
        <ol className="dx-events" aria-label="発火したイベント">
          {log.map((item) => (
            <li key={item.id}>
              <code>{item.text}</code>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

const ELEMENT_FILES: Record<string, string> = { 'tl-tab-panel': 'tl-tabs', 'tl-accordion-item': 'tl-accordion' };

/** 使用例に出てくる部品のファイル名。例をそのまま動かすのに必要なものがそろう。 */
function usedFiles(entry: Entry, format: Format, code: string): string[] {
  if (format === 'elements') {
    const tags = [...code.matchAll(/<(tl-[a-z-]+)/g)].map(([, tag]) => ELEMENT_FILES[tag!] ?? tag!);
    return [...new Set([entry.element!.file, ...tags])];
  }
  const names = [...code.matchAll(/<([A-Z]\w+)/g)].map(([, name]) => name!);
  const known = names.filter((name) => ENTRIES.some((other) => other.name === name));
  return [...new Set([entry.name, ...known])];
}

function importCode(entry: Entry, format: Format, code: string): string {
  const dir = `./trellislet/${FORMAT_DIR[format]}`;
  const own = (entry.imports ?? []).map((line) => line.replace('./trellislet/components', dir));
  const lines = usedFiles(entry, format, code)
    .filter((name) => !own.some((line) => line.includes(`${dir}/${name}'`)))
    .map((name) => (format === 'elements' ? `import '${dir}/${name}';` : `import { ${name} } from '${dir}/${name}';`));
  return ["import './trellislet/theme/tokens.css';", ...(format === 'elements' ? [] : own), ...lines].join('\n');
}

function FilesSection({ entry, format, code, extra }: { entry: Entry; format: Format; code: string; extra: string }) {
  const { toast } = useToast();
  const [sources, setSources] = useState<Record<string, string>>();
  useEffect(() => {
    let active = true;
    import('../sources').then((module) => active && setSources(module.sources));
    return () => {
      active = false;
    };
  }, []);

  const files = useMemo(() => {
    if (!sources) return [];
    const dir = FORMAT_DIR[format];
    const extension = format === 'elements' ? 'ts' : 'tsx';
    return collectFiles([...usedFiles(entry, format, code), ...extra.split(',').filter(Boolean)].map((name) => `${dir}/${name}.${extension}`), sources);
  }, [sources, entry, format, code, extra]);

  if (!sources) return <Skeleton lines={6} />;

  const download = () => {
    const bundle = Object.fromEntries(files.map((path) => [`trellislet/${path}`, sources[path] ?? '']));
    const url = URL.createObjectURL(createZip(bundle));
    const link = document.createElement('a');
    link.href = url;
    link.download = `trellislet-${entry.id}-${FORMAT_DIR[format]}.zip`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast({ variant: 'success', title: `${files.length} ファイルを書き出しました`, description: link.download });
  };
  const everything = files.map((path) => `/* ===== ${path} ===== */\n${sources[path]}`).join('\n');

  return (
    <>
      <div className="dx-section-head">
        <p className="dx-muted">
          フォルダ構成を保ったまま、次の {files.length} ファイルをプロジェクトに置きます。<code>theme/</code> は全部品で共通です。
        </p>
        <div className="dx-row">
          <CopyButton text={everything} label="全部コピー" />
          <Button size="sm" leadingIcon={<DownloadIcon />} onClick={download}>
            ZIP で書き出す
          </Button>
        </div>
      </div>
      <Tabs
        key={files[0]}
        label="必要なファイル"
        size="sm"
        items={files.map((path) => ({
          value: path,
          label: path.split('/').slice(1).join('/'),
          content: <CodeBlock tall label={path} code={sources[path] ?? ''} />,
        }))}
      />
    </>
  );
}

export function ComponentPage({ entry }: { entry: Entry }) {
  const { format, set, lib } = useSettings();
  const defaults = useMemo<Values>(
    () => Object.fromEntries(entry.controls.map((control) => [control.prop, control.value])),
    [entry],
  );
  const [values, setValues] = useState(defaults);
  const changed = Object.fromEntries(Object.entries(values).filter(([prop, value]) => value !== defaults[prop]));
  const isElement = format === 'elements';
  const { element } = entry;
  const maturity = maturityOf(entry.name);
  const unsupported = isElement && !element;
  const snippet = isElement && element ? element.html(changed, values) : entry.code(changed, values);
  const propDocs = [
    ...entry.controls.map((control) => ({
      name: control.prop,
      type:
        control.type === 'select' ? control.options.map((option) => (option ? `'${option}'` : "''")).join(' | ') : control.type === 'text' ? 'string' : control.type,
      description: control.description,
    })),
    ...(entry.props ?? []),
  ];

  return (
    <article className="dx-article">
      <header className="dx-title">
        <h1>
          {entry.name} <span>{entry.jp}</span>
        </h1>
        <p>{entry.summary}</p>
        <div className="dx-row">
          {maturity !== 'stable' && <Badge variant="warning">{MATURITY_LABELS[maturity]}</Badge>}
          <Badge variant="success">React</Badge>
          <Badge variant="success">{element ? `<${element.file}>` : entry.elementCode?.name}</Badge>
        </div>
      </header>

      <UsageSection name={entry.name} />

      {unsupported ? (
        <section aria-labelledby="usage">
          <h2 id="usage">使い方</h2>
          <p className="dx-muted">要素の代わりに関数を使います。ページで一度呼ぶと、すべての tl-* 要素に効きます。</p>
          <CodeBlock code={entry.elementCode!.code(values)} label="TypeScript" />
          <Button size="sm" variant="outline" onClick={() => set({ format: 'modules' })}>
            React (CSS Modules) で見る
          </Button>
        </section>
      ) : (
        <>
          <section aria-labelledby="preview">
            <h2 id="preview">プレビュー</h2>
            <div className="dx-playground">
              <div className="dx-canvas">
                <div className="dx-stage">
                {isElement ? (
                  <ElementPreview html={snippet} />
                ) : (
                  // 形式を変えたら状態ごと作り直す
                  <div key={format} className="dx-canvas-inner">
                    {entry.render(values, lib)}
                  </div>
                )}
                </div>
              </div>
              <div className="dx-controls" role="group" aria-label="Props エディタ">
                <div className="dx-controls-head">
                  <h3>Props</h3>
                  <Button size="sm" variant="ghost" disabled={Object.keys(changed).length === 0} onClick={() => setValues(defaults)}>
                    初期値に戻す
                  </Button>
                </div>
                {entry.controls.map((control) => (
                  <ControlInput
                    key={control.prop}
                    control={control}
                    value={values[control.prop]!}
                    onChange={(value) => setValues((prev) => ({ ...prev, [control.prop]: value }))}
                  />
                ))}
              </div>
            </div>
          </section>

          <section aria-labelledby="usage">
            <h2 id="usage">使い方</h2>
            <CodeBlock code={importCode(entry, format, snippet)} label="読み込み" />
            <CodeBlock code={snippet} label={isElement ? 'HTML' : 'TSX'} />
          </section>

          <section aria-labelledby="files">
            <h2 id="files">
              必要なファイル <small>{FORMATS.find(({ value }) => value === format)?.label}</small>
            </h2>
            <FilesSection entry={entry} format={format} code={snippet} extra={entry.files?.(values).join(',') ?? ''} />
          </section>
        </>
      )}

      {entry.keys && (
        <section aria-labelledby="keyboard">
          <h2 id="keyboard">キーボード操作</h2>
          <dl className="dx-keys">
            {entry.keys.map(([key, action]) => (
              <div key={key}>
                <dt>
                  <kbd className="dx-kbd">{key}</kbd>
                </dt>
                <dd>{action}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <AccessibilitySection name={entry.name} />

      <section aria-labelledby="props">
        <h2 id="props">Props（React）</h2>
        {isElement && element && (
          <p className="dx-muted">
            Web Components 版の属性名は kebab-case です。イベントとスロットは <code>{element.file}.ts</code> の冒頭の説明を見てください。
          </p>
        )}
        <Card size="sm">
          <dl className="dx-props">
            {propDocs.map((prop, index) => (
              <div key={index}>
                <dt>
                  <code>{prop.name}</code>
                </dt>
                <dd>
                  <code>{prop.type}</code>
                  <span>{prop.description}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </section>
    </article>
  );
}
