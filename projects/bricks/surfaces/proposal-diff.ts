/** One row of the proposal card's diff: a line that is the same, added or removed, or a run of lines left out. */
export type ProposalDiffRow =
  { kind: 'same' | 'add' | 'remove'; text: string } | { kind: 'omitted'; count: number };

/** Unchanged lines kept around a change. */
const DIFF_CONTEXT = 3;
/** A line longer than this shows in pieces. */
const DIFF_PIECE = 500;
/** Past this many cells the exact diff is not worked out: the whole old text is removed and the new one added. */
const MAX_CELLS = 4_000_000;

type Op = { kind: 'same' | 'add' | 'remove'; text: string };

/** The line operations from `a` to `b`: the common head and tail are cut off, the rest is a longest common subsequence. */
function operations(a: string[], b: string[]): Op[] {
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  )
    tail++;
  const x = a.slice(head, a.length - tail);
  const y = b.slice(head, b.length - tail);
  const ops: Op[] = a.slice(0, head).map((text) => ({ kind: 'same', text }));
  if ((x.length + 1) * (y.length + 1) > MAX_CELLS) {
    ops.push(...x.map((text): Op => ({ kind: 'remove', text })));
    ops.push(...y.map((text): Op => ({ kind: 'add', text })));
  } else {
    const w = y.length + 1;
    const lcs = new Uint32Array((x.length + 1) * w);
    for (let i = x.length - 1; i >= 0; i--) {
      for (let j = y.length - 1; j >= 0; j--) {
        lcs[i * w + j] =
          x[i] === y[j]
            ? lcs[(i + 1) * w + j + 1]! + 1
            : Math.max(lcs[(i + 1) * w + j]!, lcs[i * w + j + 1]!);
      }
    }
    let i = 0;
    let j = 0;
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) {
        ops.push({ kind: 'same', text: x[i]! });
        i++;
        j++;
      } else if (i < x.length && (j === y.length || lcs[(i + 1) * w + j]! >= lcs[i * w + j + 1]!)) {
        ops.push({ kind: 'remove', text: x[i++]! });
      } else {
        ops.push({ kind: 'add', text: y[j++]! });
      }
    }
  }
  ops.push(...a.slice(a.length - tail).map((text): Op => ({ kind: 'same', text })));
  return ops;
}

/**
 * The line diff from `before` to `after` (F-089-T01): the changed lines with {@link DIFF_CONTEXT} unchanged lines
 * around each, and a row counting the lines left out. Texts split at every line break, so a final one counts: it is an
 * empty last line. Two equal texts give no rows.
 */
export function proposalDiffRows(before: string, after: string): ProposalDiffRow[] {
  const ops = operations(before.split('\n'), after.split('\n'));
  const keep = ops.map((o) => o.kind !== 'same');
  const near = ops.map((_, i) => {
    for (
      let k = Math.max(0, i - DIFF_CONTEXT);
      k <= Math.min(ops.length - 1, i + DIFF_CONTEXT);
      k++
    ) {
      if (keep[k]) return true;
    }
    return false;
  });
  if (!keep.includes(true)) return [];
  const rows: ProposalDiffRow[] = [];
  let left = 0;
  ops.forEach((o, i) => {
    if (near[i]) {
      if (left) rows.push({ kind: 'omitted', count: left });
      left = 0;
      rows.push(o);
    } else left++;
  });
  if (left) rows.push({ kind: 'omitted', count: left });
  return rows;
}

/** A line in pieces of at most {@link DIFF_PIECE} characters; a short or empty line is one piece. */
export function linePieces(text: string): string[] {
  if (text.length <= DIFF_PIECE) return [text];
  const pieces: string[] = [];
  for (let at = 0; at < text.length; at += DIFF_PIECE) pieces.push(text.slice(at, at + DIFF_PIECE));
  return pieces;
}
