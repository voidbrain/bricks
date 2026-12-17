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

// Link text and target stop at the next bracket or parenthesis and are bounded, so unmatched `[` or `[a](` stay
// linear; `_` italics need a non-word character around them, so snake_case_words stay text.
const INLINE =
  /\*\*(.+?)\*\*|\*(.+?)\*|(?<!\w)_([^_]+?)_(?!\w)|`(.+?)`|\[([^[\]\n]{1,500})\]\(([^()\s]{1,2000})\)/g;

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
 * numbered lists, fenced code (```; an unclosed fence is text), and inside them `**bold**`, `*italic*` or `_italic_` (not inside a word), `` `code` `` and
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
      let end = i + 1;
      while (end < lines.length && !lines[end]!.trimStart().startsWith('```')) end++;
      if (end === lines.length) {
        // Unclosed: the fence line is text, and the notes after it are read as usual.
        blocks.push({ kind: 'paragraph', inlines: [{ kind: 'text', text: line.trim() }] });
        i++;
      } else {
        blocks.push({ kind: 'code', text: lines.slice(i + 1, end).join('\n') });
        i = end + 1;
      }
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
