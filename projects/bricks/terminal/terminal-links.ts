/** One way to read an address of the screen: `line` when it ends in a line number (`:12`, `#L12`, `(12)`). */
export interface TerminalTarget {
  readonly target: string;
  readonly line?: number;
}

/**
 * F-037-T04: an address on the screen, as the program printed it. A `file` one is a full path, one that begins with
 * `~/`, or a `file:` address; a program that breaks its lines itself leaves open where a path ends, so `targets`
 * holds each reading, the longest first, and the host takes the first one that is there. A `web` one (http or https)
 * has one reading, and so has an `other` one: a link of a kind that nothing should open by itself.
 */
export interface TerminalLink {
  readonly kind: 'web' | 'file' | 'other';
  /** What the screen shows of it, as the likeliest reading. */
  readonly text: string;
  readonly targets: readonly TerminalTarget[];
}

/** A row of the screen: its characters, the column of each, and whether the emulator went on in it from the row above. */
export interface LinkRow {
  readonly chars: readonly string[];
  readonly cols: readonly number[];
  readonly wrapped: boolean;
}

interface Cell {
  readonly row: number;
  readonly col: number;
}
export interface FoundLink extends TerminalLink {
  readonly start: Cell;
  readonly end: Cell;
}

/** What a link of the program's own (OSC 8) leads to. */
export function linkOf(uri: string): TerminalLink {
  const kind = /^https?:\/\//i.test(uri) ? 'web' : /^file:\/\//i.test(uri) ? 'file' : 'other';
  return { kind, text: uri, targets: [kind === 'file' ? readTarget(uri) : { target: uri }] };
}

const START = /(?<![\p{L}\p{N}_./~:<\\-])(?:https?:\/\/|file:\/\/|~\/|\/(?=[^\s/]))/giu;
const BODY = /(?:\\ |[^\s"'`<>|\u2500-\u259f])+/uy;
/** Drawn beside the text by a program that puts it in a box. */
const EDGE_BEFORE = /^[\s|\u2500-\u259f]*/u;
const EDGE_AFTER = /[\s|\u2500-\u259f]*$/u;
const LINE = /(?::(\d+)(?:[:-]\d+)*|#L(\d+)(?:-L?\d+)?|\((\d+)(?:,\d+)?\))$/;
/** A part of an address more likely than a word of the sentence. */
const PART = /[/.\-_=&%?#~+\d]/;
/** A program breaks a word this near to the longest row around it. */
const NEARLY = 2;
const MAX_ROWS = 10;

/** Rows that the emulator joins, as one line: its text, and the place of each of its characters. */
interface Line {
  readonly text: string;
  readonly cells: readonly Cell[];
  readonly from: number;
  readonly to: number;
}

function lineOf(rows: readonly LinkRow[], first: number, end: number): Line {
  let text = '';
  const cells: Cell[] = [];
  for (let row = first; row < end; row++)
    rows[row]!.chars.forEach((char, i) => {
      text += char;
      for (let unit = 0; unit < char.length; unit++) cells.push({ row, col: rows[row]!.cols[i]! });
    });
  const to = text.length - EDGE_AFTER.exec(text)![0].length;
  return { text, cells, from: Math.min(to, EDGE_BEFORE.exec(text)![0].length), to };
}

/** Without the marks of the sentence around it. */
function trimmed(raw: string): string {
  let text = raw;
  for (let before = ''; before !== text;) {
    before = text;
    text = text.replace(/[.,;:!?*]+$/, '');
    const pair = { ')': '(', ']': '[', '}': '{' }[text.at(-1) ?? ''];
    if (pair && text.split(pair).length < text.split(text.at(-1)!).length) text = text.slice(0, -1);
  }
  return text;
}

function readTarget(text: string): TerminalTarget {
  const at = LINE.exec(text);
  const path = at ? text.slice(0, at.index) : text;
  const target = /^file:/i.test(path) ? path : path.replaceAll(/\\(.)/g, '$1');
  return at ? { target, line: Number(at[1] ?? at[2] ?? at[3]) } : { target };
}

/** A path of one part (`/help`) is a command more often than a folder. */
const isPath = (text: string): boolean =>
  /^(?:~\/[^/]|\/[^/]+\/.|file:\/\/[^/]*\/.)/i.test(text) && !text.includes('…');
const isWeb = (text: string): boolean => /^https?:\/\/[^\s/]/i.test(text) && !text.includes('…');

/** The addresses in `rows`, of a screen of `width` columns, in the order they are read. */
export function findLinks(rows: readonly LinkRow[], width: number): FoundLink[] {
  const found: FoundLink[] = [];
  let lines: Line[] = [];
  for (let row = 0; row < rows.length;) {
    let end = row + 1;
    while (rows[end]?.wrapped) end++;
    const line = lineOf(rows, row, end);
    if (line.from < line.to) lines.push(line);
    if (line.from >= line.to || end >= rows.length) {
      inParagraph(lines, width, found);
      lines = [];
    }
    row = end;
  }
  return found;
}

function inParagraph(lines: readonly Line[], width: number, found: FoundLink[]): void {
  const ends = lines.map((line) => line.cells[line.to - 1]!.col + 1);
  const longest = Math.max(...ends);
  const isFull = (i: number) => ends[i]! >= Math.max(longest - NEARLY, width * 0.8);
  /** Readings of a path from the lines above that go on at the start of this line, which may be a path of its own. */
  const above = new Map<number, TerminalTarget[]>();
  const taken = lines.map((line) => line.from);

  lines.forEach((line, i) => {
    START.lastIndex = 0;
    for (const { 0: head, index } of line.text.matchAll(START)) {
      if (index < taken[i]! || index >= line.to) continue;
      const web = /^http/i.test(head);
      const quote = line.text[index - 1] ?? '';
      const close = !web && /["'`]/.test(quote) ? line.text.indexOf(quote, index) : -1;
      const parts = [close > 0 ? line.text.slice(index, close) : bodyAt(line, index)];
      /** How many parts are shown as one; the others are only tried. */
      let shown = 1;
      let last = i;
      let split: number | undefined;
      let open = true;
      const places = [{ line: i, from: index }];
      while (close < 0 && parts.length < MAX_ROWS) {
        const here = places.at(-1)!;
        const next = lines[last + 1];
        if (!next || here.from + parts.at(-1)!.length < lines[last]!.to || !isFull(last)) break;
        const part = bodyAt(next, next.from);
        if (!part || /^(?:https?|file):/i.test(part)) break;
        last++;
        const alone = !web && next.from + part.length >= next.to;
        if (!web && /^~?\//.test(part)) split ??= parts.length;
        parts.push(part);
        places.push({ line: last, from: next.from });
        open &&= split === undefined && (PART.test(part) || alone);
        if (open) shown = parts.length;
        else if (web) break;
      }
      const readings = parts.map((_, n) => trimmed(parts.slice(0, n + 1).join('')));
      const fits = web ? isWeb : isPath;
      const own = readings
        .map((text, n) => ({ text, n }))
        .filter(({ text, n }) => fits(text) && (!web || n === shown - 1))
        .reverse();
      if (split !== undefined)
        above.set(
          places[split]!.line,
          own.filter(({ n }) => n >= split!).map(({ text }) => readTarget(text)),
        );
      const text = readings[shown - 1]!;
      const before = index === line.from ? (above.get(i) ?? []) : [];
      if (!fits(text)) continue;
      let left = text.length;
      let n = 0;
      while (n < shown - 1 && left > parts[n]!.length) left -= parts[n++]!.length;
      const { line: at, from } = places[n]!;
      for (let k = 0; k < shown; k++) taken[places[k]!.line] = places[k]!.from + parts[k]!.length;
      found.push({
        kind: web ? 'web' : 'file',
        text,
        targets: web ? [{ target: text }] : [...before, ...own.map((o) => readTarget(o.text))],
        start: line.cells[index]!,
        end: lines[at]!.cells[from + left - 1]!,
      });
    }
  });
}

function bodyAt(line: Line, from: number): string {
  BODY.lastIndex = from;
  return (BODY.exec(line.text)?.[0] ?? '').slice(0, line.to - from);
}
