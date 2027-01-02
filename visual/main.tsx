/**
 * 見た目の検査で撮る画面。ショーケースの見本と Props から、部品ごとに 1 枚の一覧を作る。
 *
 * 比べる元のコミットにも、このフォルダをコピーして使う。元にもある src/docs の範囲だけを参照すること。
 */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import '../src/theme/tokens.css';
import '../src/theme/base.css';
import '../src/docs/docs.css';
import './sheet.css';
import '../src/web-components';
import * as modulesLib from '../src/components';
import * as layerLib from '../src/react-layer';
import type { Control, Entry, Values } from '../src/docs/lib/entry';
import { ENTRIES } from '../src/docs/registry';
import type { Scene, VisualApi } from './scene';

/** 既定から 1 か所だけ変えた値を、選べるものすべてについて作る。 */
function variations({ type, prop, ...control }: Control): Array<[label: string, changed: Values]> {
  const values: Array<string | number | boolean> =
    type === 'boolean' ? [!control.value]
    : type === 'select' ? (control as { options: string[] }).options.filter((option) => option !== control.value)
    : type === 'number' ? [(control as { min: number }).min, (control as { max: number }).max].filter((value) => value !== control.value)
    : control.value === '' ? ['見た目を確かめる文'] : [];
  return values.map((value) => [`${prop}=${value}`, { [prop]: value }]);
}

const defaultsOf = (entry: Entry): Values => Object.fromEntries(entry.controls.map(({ prop, value }) => [prop, value]));

function Element({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    ref.current!.innerHTML = html;
  }, [html]);
  return <div ref={ref} className="dx-element-preview" />;
}

/** 見本は hooks を使うことがあるので、1 つずつ部品として描く。 */
function Example({ entry, format, changed }: { entry: Entry; format: Scene['format']; changed: Values }) {
  const values = { ...defaultsOf(entry), ...changed };
  if (format === 'elements') return <Element html={entry.element!.html(changed, values)} />;
  return <div className="dx-canvas-inner">{entry.render(values, format === 'layer' ? (layerLib as never) : modulesLib)}</div>;
}

function Sheet({ scene, entry }: { scene: Scene; entry: Entry }) {
  const cells: Array<[string, Values]> = [['既定', {}], ...(scene.states ? entry.controls.flatMap(variations) : [])];
  const Provider = scene.format === 'layer' ? layerLib.ToastProvider : modulesLib.ToastProvider;
  const body: ReactNode = cells.map(([label, changed]) => (
    <figure key={label} className="vx-cell">
      <figcaption>{label}</figcaption>
      <Example entry={entry} format={scene.format} changed={changed} />
    </figure>
  ));
  return <Provider>{<div className="vx-sheet">{body}</div>}</Provider>;
}

/** 動きを終わらせる。Web Components の中は document から届かないので、たどって集める。 */
function freeze(scope: Document | ShadowRoot = document) {
  for (const animation of scope.getAnimations()) {
    // くり返す動きは途中で止めると、重ね合わせの端数で線のにじみ方が揺れるので、動き自体を外す
    if (animation.effect?.getComputedTiming().endTime === Infinity) animation.cancel();
    else animation.finish();
  }
  for (const element of scope.querySelectorAll('*')) {
    if (element.shadowRoot) freeze(element.shadowRoot);
    // 回転する輪は SVG 自身の動きなので、別に止める
    if (element instanceof SVGSVGElement && !element.ownerSVGElement) {
      element.pauseAnimations();
      element.setCurrentTime(0);
    }
  }
}

const root = createRoot(document.getElementById('root')!);
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
let shown = '';

window.visual = {
  entries: () => ENTRIES.map(({ id, element }) => ({ id, element: Boolean(element) })),
  async show(scene: Scene) {
    Object.assign(document.documentElement.dataset, {
      theme: scene.theme, mode: scene.mode, textSize: scene.textSize ?? 'md', density: scene.density ?? 'normal',
    });
    // テーマだけが違う場面では、描き直さずに使い回す
    const key = `${scene.id} ${scene.format} ${scene.states} ${scene.open}`;
    if (key !== shown || scene.open) {
      const entry = ENTRIES.find(({ id }) => id === scene.id)!;
      flushSync(() => root.render(null));
      flushSync(() => root.render(<Sheet scene={scene} entry={entry} />));
      shown = key;
    }
    await document.fonts.ready;
    await frame();
    // 高さの端数が次の段へ伝わると、変わっていないセルの文字までにじみ方が変わる
    const cells = [...document.querySelectorAll<HTMLElement>('.vx-cell')];
    for (const cell of cells) cell.style.minHeight = '';
    const heights = cells.map((cell) => Math.ceil(cell.getBoundingClientRect().height));
    cells.forEach((cell, index) => (cell.style.minHeight = `${heights[index]}px`));
    freeze();
    await frame();
  },
  async settle() {
    await frame();
    freeze();
    await frame();
  },
  cells() {
    const sheet = document.querySelector('.vx-sheet')!.getBoundingClientRect();
    return [...document.querySelectorAll('.vx-cell')].map((cell) => {
      const { x, y, width, height } = cell.getBoundingClientRect();
      const area = { x: x - sheet.x, y: y - sheet.y, width, height };
      return { label: cell.firstElementChild!.textContent!, ...area };
    });
  },
} satisfies VisualApi;
