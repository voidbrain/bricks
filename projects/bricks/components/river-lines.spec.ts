import { describe, expect, it } from 'vitest';
import { routeLines, type LineBox } from './river-lines';

// B-040 (𖣂 NERV owner 2026-12-11 on the river: "overlapping, weid start end point, no arrows"): each line starts on
// the prerequisite card's bottom edge, ends on the dependent card's top edge, runs in the gutters between columns and
// rows, never over a card, and no two lines share a path.
const box = (left: number, top: number, width = 100, height = 40): LineBox => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});

// Two queue columns 100 px wide with a 12 px gutter, three cards each with 8 px between them, and a pool chip below.
const cards = new Map<string, LineBox>([
  ['a1', box(0, 0)],
  ['a2', box(0, 48)],
  ['a3', box(0, 96)],
  ['b1', box(112, 0)],
  ['b2', box(112, 48)],
  ['b3', box(112, 96)],
  ['S-1', box(40, 160, 60, 20)],
]);
const gutters = [-6, 106, 218];
const links = [
  { from: 'a1', to: 'b2' },
  { from: 'a1', to: 'b3' },
  { from: 'a1', to: 'a3' },
  { from: 'b1', to: 'a2' },
  { from: 'b3', to: 'a2' },
  { from: 'b2', to: 'S-1' },
  { from: 'a1', to: 'gone' },
];

type Point = readonly [number, number];
const points = (d: string): Point[] =>
  [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const segments = (p: readonly Point[]) => p.slice(1).map((q, i) => [p[i]!, q] as const);
const inside = (s: readonly [Point, Point], b: LineBox) => {
  const [[x1, y1], [x2, y2]] = s;
  return (
    Math.max(x1, x2) > b.left + 0.5 &&
    Math.min(x1, x2) < b.right - 0.5 &&
    Math.max(y1, y2) > b.top + 0.5 &&
    Math.min(y1, y2) < b.bottom - 0.5
  );
};
const overlap = (a: readonly [Point, Point], b: readonly [Point, Point]) => {
  const [[ax1, ay1], [ax2, ay2]] = a;
  const [[bx1, by1], [bx2, by2]] = b;
  const run = (p1: number, p2: number, q1: number, q2: number) =>
    Math.min(Math.max(p1, p2), Math.max(q1, q2)) - Math.max(Math.min(p1, p2), Math.min(q1, q2));
  if (ax1 === ax2 && bx1 === bx2 && Math.abs(ax1 - bx1) < 0.5) return run(ay1, ay2, by1, by2) > 0.5;
  if (ay1 === ay2 && by1 === by2 && Math.abs(ay1 - by1) < 0.5) return run(ax1, ax2, bx1, bx2) > 0.5;
  return false;
};

describe('routeLines (B-040)', () => {
  const paths = routeLines(links, cards, gutters);

  it('starts each line on the bottom edge of the card it needs and ends it on the top edge of the dependent card', () => {
    expect(paths.length).toBe(links.length);
    links.forEach((l, i) => {
      if (l.to === 'gone') return expect(paths[i]).toBeNull();
      const p = points(paths[i]!);
      const from = cards.get(l.from)!;
      const to = cards.get(l.to)!;
      const [x1, y1] = p[0]!;
      const [x2, y2] = p.at(-1)!;
      expect(y1).toBe(from.bottom);
      expect(x1).toBeGreaterThan(from.left);
      expect(x1).toBeLessThan(from.right);
      expect(y2).toBe(to.top);
      expect(x2).toBeGreaterThan(to.left);
      expect(x2).toBeLessThan(to.right);
      // the last leg comes down onto the card, so the arrowhead points at it
      expect(p.at(-2)![0]).toBe(x2);
      expect(p.at(-2)![1]).toBeLessThan(y2);
    });
  });

  it('runs straight lines in the gutters, never over a card', () => {
    for (const d of paths) {
      if (!d) continue;
      for (const s of segments(points(d))) {
        expect(s[0][0] === s[1][0] || s[0][1] === s[1][1]).toBe(true);
        for (const [id, b] of cards) expect(inside(s, b), `${d} crosses ${id}`).toBe(false);
      }
    }
  });

  it('spreads lines so no two share a path', () => {
    const drawn = paths.filter((d): d is string => d !== null).map((d) => segments(points(d)));
    drawn.forEach((a, i) =>
      drawn.slice(i + 1).forEach((b) => {
        for (const s of a) for (const t of b) expect(overlap(s, t)).toBe(false);
      }),
    );
  });
});
