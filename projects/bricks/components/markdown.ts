/** A run of text in a Markdown block: plain, bold, italic, code or a link (http, https or mailto only). */
export type MarkdownInline =
  | { kind: 'text' | 'strong' | 'em' | 'code'; text: string }
  | { kind: 'link'; text: string; href: string };

/** Column alignment in a Markdown table (`:---`, `:---:`, `---:` or plain `---`). */
export type MarkdownAlign = 'start' | 'center' | 'end' | 'none';

/** A Markdown block: a heading (level 1 to 6), a paragraph, a list (bullets or numbers), a fenced code block or a table. */
export type MarkdownBlock =
  | { kind: 'heading'; level: number; inlines: MarkdownInline[] }
  | { kind: 'paragraph'; inlines: MarkdownInline[] }
  | { kind: 'list'; ordered: boolean; items: MarkdownInline[][] }
  | { kind: 'code'; text: string }
  | {
      kind: 'table';
      header: MarkdownInline[][];
      align: MarkdownAlign[];
      rows: MarkdownInline[][][];
    };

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
const ALIGN_CELL = /^:?-+:?$/;

function isBlockStart(line: string): boolean {
  return (
    line.trim() === '' ||
    /^#{1,6}\s/.test(line) ||
    line.trimStart().startsWith('```') ||
    BULLET.test(line) ||
    NUMBER.test(line)
  );
}

/** Splits one table line into trimmed cells in one linear pass, keeping `\|` and pipes in code as text. */
function splitTableRow(line: string): { cells: string[]; hasPipe: boolean } {
  const trimmed = line.trim();
  if (!trimmed) return { cells: [], hasPipe: false };
  const start = trimmed[0] === '|' ? 1 : 0;
  let hasPipe = start === 1;
  const lastTick = trimmed.lastIndexOf('`');
  const cells: string[] = [];
  let cell = '';
  let inCode = false;
  let codeStart = -1;
  let endedWithPipe = false;

  for (let i = start; i < trimmed.length; i++) {
    const ch = trimmed[i]!;
    if (ch === '\\' && trimmed[i + 1] === '|') {
      cell += '|';
      i++;
    } else if (ch === '|' && !inCode) {
      hasPipe = true;
      cells.push(cell.trim());
      cell = '';
      if (i === trimmed.length - 1) endedWithPipe = true;
    } else {
      if (ch === '`') {
        if (!inCode && i + 1 < lastTick) {
          inCode = true;
          codeStart = i;
        } else if (inCode && i > codeStart + 1) {
          inCode = false;
        }
      }
      cell += ch;
    }
  }
  if (!endedWithPipe && trimmed.length > start) cells.push(cell.trim());
  return { cells, hasPipe };
}

function parseTableAlign(line: string): MarkdownAlign[] | null {
  const { cells, hasPipe } = splitTableRow(line);
  if (!hasPipe || !cells.length) return null;
  const align: MarkdownAlign[] = [];
  for (const cell of cells) {
    if (!ALIGN_CELL.test(cell)) return null;
    const start = cell.startsWith(':');
    const end = cell.endsWith(':');
    align.push(start && end ? 'center' : start ? 'start' : end ? 'end' : 'none');
  }
  return align;
}

function tableStart(
  lines: readonly string[],
  i: number,
): { header: string[]; align: MarkdownAlign[] } | null {
  if (i + 1 >= lines.length) return null;
  const align = parseTableAlign(lines[i + 1]!);
  if (!align) return null;
  const header = splitTableRow(lines[i]!);
  if (!header.hasPipe || header.cells.length !== align.length) return null;
  return { header: header.cells, align };
}

/**
 * Markdown read into blocks for a template to draw as text: headings (`#`), paragraphs (lines joined), bullet and
 * numbered lists, fenced code (```; an unclosed fence is text), GitHub-style tables (header, dash row with optional
 * `:---`/`:---:`/`---:` alignment, body rows), and inside them `**bold**`, `*italic*` or `_italic_` (not inside a
 * word), `` `code` `` and `[text](https://…)`. Nothing is HTML: raw tags stay text, and a link that is not http,
 * https or mailto stays text.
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
      const table = tableStart(lines, i);
      if (table) {
        const rows: MarkdownInline[][][] = [];
        for (i += 2; i < lines.length && !isBlockStart(lines[i]!); i++) {
          const cells = splitTableRow(lines[i]!).cells.slice(0, table.align.length);
          while (cells.length < table.align.length) cells.push('');
          rows.push(cells.map(inlines));
        }
        blocks.push({
          kind: 'table',
          header: table.header.map(inlines),
          align: table.align,
          rows,
        });
      } else {
        const text: string[] = [];
        for (; i < lines.length && !isBlockStart(lines[i]!) && !tableStart(lines, i); i++)
          text.push(lines[i]!.trim());
        blocks.push({ kind: 'paragraph', inlines: inlines(text.join(' ')) });
      }
    }
  }
  return blocks;
}
