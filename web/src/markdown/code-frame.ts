// Shiki transformer that turns a fenced block into the design's code frame.
//
// Fence meta (after the language):
//   title="WordCount.java"   header with the file name, language and a Copy button
//   showLineNumbers          line-number gutter
//   {10} or {2,5-7}          highlighted lines
//
// Example: ```java title="WordCount.java" showLineNumbers {10}

interface Meta {
  title?: string;
  lineNumbers: boolean;
  highlight: Set<number>;
}

function parseMeta(raw: string): Meta {
  const title = /title=(?:"([^"]*)"|'([^']*)')/.exec(raw);
  const highlight = new Set<number>();
  const ranges = /\{([\d,\s-]+)\}/.exec(raw);
  if (ranges) {
    for (const part of ranges[1].split(',')) {
      const [from, to] = part.trim().split('-').map(Number);
      if (!from) continue;
      for (let n = from; n <= (to || from); n++) highlight.add(n);
    }
  }
  return { title: title?.[1] ?? title?.[2], lineNumbers: /\bshowLineNumbers\b/.test(raw), highlight };
}

const el = (tagName: string, properties: Record<string, unknown>, children: any[] = []) => ({
  type: 'element',
  tagName,
  properties,
  children,
});
const text = (value: string) => ({ type: 'text', value });

const COPY_ICON = el('svg', { width: 14, height: 14, viewBox: '0 0 14 14', ariaHidden: 'true' }, [
  el('rect', { x: 4.5, y: 4.5, width: 7.5, height: 7.5, rx: 1.5, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }),
  el('path', {
    d: 'M9.5 2.5V2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1h.5',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.2,
  }),
]);

export function codeFrame() {
  return {
    name: 'its:code-frame',
    pre(this: any, node: any) {
      const meta = parseMeta(this.options.meta?.__raw ?? '');
      // Colors come from CSS tokens so the block follows the light/dark theme.
      delete node.properties.style;
      node.properties.class = ['code', meta.lineNumbers ? 'has-lines' : ''].filter(Boolean).join(' ');
    },
    code(node: any) {
      // Lines are display:block in CSS; the newline text nodes between them would double the spacing.
      node.children = node.children.filter((child: any) => !(child.type === 'text' && child.value === '\n'));
    },
    line(this: any, node: any, line: number) {
      const meta = parseMeta(this.options.meta?.__raw ?? '');
      if (meta.highlight.has(line)) node.properties.class = `${node.properties.class ?? 'line'} hl`;
    },
    root(this: any, root: any) {
      const meta = parseMeta(this.options.meta?.__raw ?? '');
      if (!meta.title) return;
      const pre = root.children.find((child: any) => child.tagName === 'pre');
      const head = el('div', { class: 'code-head' }, [
        el('span', { class: 'code-title' }, [text(meta.title)]),
        el('div', { class: 'code-tools' }, [
          el('span', { class: 'code-lang' }, [text(this.options.lang ?? '')]),
          el('button', { type: 'button', class: 'code-copy', dataCopy: '' }, [
            COPY_ICON,
            el('span', { dataCopyLabel: '' }, [text('Copy')]),
          ]),
        ]),
      ]);
      root.children = [el('figure', { class: 'code-frame' }, [head, pre])];
    },
  };
}
