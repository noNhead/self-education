// GitHub alerts: a blockquote whose first line is [!NOTE], [!TIP], [!IMPORTANT], [!WARNING] or [!CAUTION]
// becomes the design's alert box. GitHub renders the same syntax natively, so lessons read the same there.
import { visit } from 'unist-util-visit';

const ICONS: Record<string, string> = {
  note: '<circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 7.2v4M8 4.8v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  tip: '<path d="M8 1.5a4.5 4.5 0 0 0-2.6 8.2V11h5.2V9.7A4.5 4.5 0 0 0 8 1.5zM6 13h4M6.8 14.5h2.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  important: '<path d="M2 2.5h12v8.5H8.5L5 14v-3H2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 4.8v3.2M8 9.6v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  warning: '<path d="M8 1.8L14.7 13.5H1.3z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 6.2v3.4M8 11.6v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  caution: '<path d="M5.2 1.5h5.6l3.7 3.7v5.6l-3.7 3.7H5.2l-3.7-3.7V5.2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 4.8v3.6M8 10.8v.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
};

const LABELS: Record<string, string> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
  caution: 'Caution',
};

export function remarkAlerts() {
  return (tree: any) => {
    visit(tree, 'blockquote', (node: any) => {
      const first = node.children[0];
      const head = first?.type === 'paragraph' ? first.children[0] : undefined;
      if (head?.type !== 'text') return;
      const match = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\r?\n|$)/i.exec(head.value);
      if (!match) return;
      const type = match[1].toLowerCase();
      head.value = head.value.slice(match[0].length);
      if (!head.value && first.children.length === 1) node.children.shift();
      node.data = { hName: 'div', hProperties: { className: ['alert', `alert-${type}`], role: 'note' } };
      node.children.unshift({
        type: 'html',
        value: `<p class="alert-title"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${ICONS[type]}</svg><span data-alert-label="${type}">${LABELS[type]}</span></p>`,
      });
    });
  };
}
