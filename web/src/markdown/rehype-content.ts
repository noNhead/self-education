// Post-processing of rendered Markdown, run after syntax highlighting:
// - heading ids (one slugger for all levels) and "#" anchors on h2/h3
// - depth-layer headings ("## Junior: …") get a level badge in place of the prefix; "### Junior" becomes a badge
// - tables wrapped in a scroll box, so wide tables scroll instead of the page
// - ```mermaid blocks turned into <pre class="mermaid"> for the client-side renderer
// - an image alone in a paragraph, with a title, becomes a figure with a caption
import GithubSlugger from 'github-slugger';
import { visit } from 'unist-util-visit';

const el = (tagName: string, properties: Record<string, unknown>, children: any[] = []) => ({
  type: 'element',
  tagName,
  properties,
  children,
});

function textOf(node: any): string {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

const hasClass = (node: any, name: string) => {
  const cls = node.properties?.className;
  return Array.isArray(cls) ? cls.includes(name) : typeof cls === 'string' && cls.split(' ').includes(name);
};

// Layer prefixes are English in every language (docs/content-format.md, "Depth layers").
const LAYER_PREFIX = /^(Junior|Middle|Senior):\s*/;

/** "Junior: the essentials" → badge "Junior" + "The essentials"; the colon stays for screen readers and the TOC text. */
function markLayer(node: any) {
  const first = node.children[0];
  const match = first?.type === 'text' ? LAYER_PREFIX.exec(first.value) : null;
  if (!match) return;
  const level = match[1].toLowerCase();
  const rest = first.value.slice(match[0].length);
  first.value = rest.charAt(0).toUpperCase() + rest.slice(1);
  node.properties.dataLayer = level;
  node.children.unshift(
    el('span', { className: ['level-badge'], dataLevel: level }, [
      { type: 'text', value: match[1] },
      el('span', { className: ['sr-only'] }, [{ type: 'text', value: ': ' }]),
    ]),
  );
}

/** A heading that is only a level name ("### Senior" under "In interviews") becomes a badge. */
function markLevelGroup(node: any) {
  const match = /^(Junior|Middle|Senior)$/.exec(textOf(node).trim());
  if (!match) return;
  const level = match[1].toLowerCase();
  node.properties.dataLayer = level;
  node.children = [el('span', { className: ['level-badge'], dataLevel: level }, node.children)];
}

export function rehypeContent() {
  return (tree: any) => {
    const slugger = new GithubSlugger();

    // Files start with "# Title" so they read well on GitHub; the site renders the title itself.
    const first = tree.children.find((node: any) => node.type === 'element');
    if (first?.tagName === 'h1') tree.children.splice(tree.children.indexOf(first), 1);

    visit(tree, 'element', (node: any, index: number | undefined, parent: any) => {
      if (/^h[1-6]$/.test(node.tagName)) {
        if (typeof node.properties.id !== 'string') node.properties.id = slugger.slug(textOf(node));
        if (node.tagName === 'h2') markLayer(node);
        if (node.tagName === 'h3') markLevelGroup(node);
        if (node.tagName === 'h2' || node.tagName === 'h3') {
          // Empty link; the "#" is drawn by CSS so it stays out of the heading text and the table of contents.
          node.children.push(
            el('a', { className: ['h-anchor'], href: `#${node.properties.id}`, ariaLabel: 'Link to this section' }),
          );
        }
        return;
      }

      if (parent == null || index == null) return;

      if (node.tagName === 'table') {
        parent.children[index] = el('div', { className: ['table-wrap'] }, [node]);
        return 'skip';
      }

      if (node.tagName === 'pre') {
        const code = node.children.find((child: any) => child.tagName === 'code');
        if (code && hasClass(code, 'language-mermaid')) {
          parent.children[index] = el('figure', { className: ['diagram'] }, [
            el('pre', { className: ['mermaid'] }, [{ type: 'text', value: textOf(code) }]),
          ]);
          return 'skip';
        }
      }

      if (node.tagName === 'p') {
        const meaningful = node.children.filter((child: any) => !(child.type === 'text' && !child.value.trim()));
        const img = meaningful.length === 1 && meaningful[0].tagName === 'img' ? meaningful[0] : undefined;
        if (img?.properties.title) {
          const caption = String(img.properties.title);
          delete img.properties.title;
          parent.children[index] = el('figure', { className: ['figure'] }, [
            img,
            el('figcaption', {}, [{ type: 'text', value: caption }]),
          ]);
          return 'skip';
        }
      }
    });
  };
}
