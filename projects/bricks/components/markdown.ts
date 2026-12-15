/** A run of text in a Markdown block: plain, bold, italic, code or a link (http, https or mailto only). */
export type MarkdownInline =
  | { kind: 'text' | 'strong' | 'em' | 'code'; text: string }
  | { kind: 'link'; text: string; href: string };

/** A Markdown block: a heading (level 1 to 6), a paragraph, a list (bullets or numbers) or a fenced code block. */
export type MarkdownBlock =
  | { kind: 'heading'; level: number; inlines: MarkdownInline[] }
  | { kind: 'paragraph'; inlines: MarkdownInline[] }
  | { kind: 'list'; ordered: boolean; items: MarkdownInline[][] }
  | { kind: 'code'; text: string };

const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|_(.+?)_|`(.+?)`|\[([^\]]+)\]\(([^)\s]+)\)/g;

function inlines(text: string): MarkdownInline[] {
  const out: MarkdownInline[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    last = m.index + m[0].length;
    if (m[1] !== undefined) out.push({ kind: 'strong', text: m[1] });
    else if (m[2] !== undefined || m[3] !== undefined)
      out.push({ kind: 'em', text: (m[2] ?? m[3])! });
    else if (m[4] !== undefined) out.push({ kind: 'code', text: m[4] });
    else if (/^(https?:|mailto:)/i.test(m[6]!))
      out.push({ kind: 'link', text: m[5]!, href: m[6]! });
    else out.push({ kind: 'text', text: m[0] });
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBER = /^\s*\d+[.)]\s+(.*)$/;

/**
 * Markdown read into blocks for a template to draw as text: headings (`#`), paragraphs (lines joined), bullet and
 * numbered lists, fenced code (```), and inside them `**bold**`, `*italic*` or `_italic_`, `` `code` `` and
 * `[text](https://…)`. Nothing is HTML: raw tags stay text, and a link that is not http, https or mailto stays text.
 */
export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (line.trim() === '') {
      i++;
    } else if (line.trimStart().startsWith('```')) {
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i]!.trimStart().startsWith('```'); i++)
        code.push(lines[i]!);
      blocks.push({ kind: 'code', text: code.join('\n') });
      i++;
    } else if (/^#{1,6}\s/.test(line)) {
      const [, hashes, text] = /^(#+)\s+(.*?)\s*#*\s*$/.exec(line)!;
      blocks.push({ kind: 'heading', level: hashes!.length, inlines: inlines(text!) });
      i++;
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const ordered = !BULLET.test(line);
      const pattern = ordered ? NUMBER : BULLET;
      const items: MarkdownInline[][] = [];
      for (; i < lines.length && pattern.test(lines[i]!); i++)
        items.push(inlines(pattern.exec(lines[i]!)![1]!));
      blocks.push({ kind: 'list', ordered, items });
    } else {
      const text: string[] = [];
      for (
        ;
        i < lines.length &&
        lines[i]!.trim() !== '' &&
        !/^(#{1,6}\s|\s*```)/.test(lines[i]!) &&
        !BULLET.test(lines[i]!) &&
        !NUMBER.test(lines[i]!);
        i++
      )
        text.push(lines[i]!.trim());
      blocks.push({ kind: 'paragraph', inlines: inlines(text.join(' ')) });
    }
  }
  return blocks;
}
