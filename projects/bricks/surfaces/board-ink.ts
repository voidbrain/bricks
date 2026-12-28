import { BOARD_LIMITS, type BoardItem, type BoardPoint } from '@voidbrain/bricks/contract';
import type { Point } from './board-lines';

/** A stroke's width without pen pressure, in board units; pressure draws it from 1 to 5. */
const INK_WIDTH = 3;
/** The pen keeps a point only this far from the one before, in board units. */
const INK_STEP = 1;
/** How near the eraser passes to take a stroke, in board units. */
const ERASER = 6;

const tenth = (v: number) => Math.round(v * 10) / 10;

function span(values: readonly number[]): { min: number; size: number } {
  const min = Math.min(...values);
  return { min, size: tenth(Math.max(...values) - min) };
}

/**
 * F-082-T01: a stroke being drawn with one more point, or the same list when the point adds nothing: too near the last
 * one, or past the board's limits. A stroke at its most points drops every second one, so a long stroke never ends early.
 */
export function withPoint(points: readonly BoardPoint[], p: BoardPoint): readonly BoardPoint[] {
  const { place, maxSize, strokePoints } = BOARD_LIMITS;
  const next = { ...p, x: tenth(p.x), y: tenth(p.y) };
  const last = points.at(-1);
  if (last && Math.hypot(next.x - last.x, next.y - last.y) < INK_STEP) return points;
  const kept = points.length < strokePoints ? points : points.filter((_, i) => i % 2 === 0);
  const all = [...kept, next];
  const fits =
    Math.max(Math.abs(next.x), Math.abs(next.y)) <= place &&
    span(all.map((q) => q.x)).size <= maxSize &&
    span(all.map((q) => q.y)).size <= maxSize;
  return fits ? all : points;
}

/** A drawn stroke's place, size and points as the board format keeps them: points from the box's top left corner. */
export function strokeShape(
  drawn: readonly BoardPoint[],
): Required<Pick<BoardItem, 'x' | 'y' | 'w' | 'h' | 'points'>> {
  const { min: x, size: w } = span(drawn.map((p) => p.x));
  const { min: y, size: h } = span(drawn.map((p) => p.y));
  return { x, y, w, h, points: drawn.map((p) => ({ ...p, x: tenth(p.x - x), y: tenth(p.y - y) })) };
}

/** The SVG paths of a stroke drawn from `at`: one, or with pen pressure one per piece, each with its own width. */
export function inkPaths(
  points: readonly BoardPoint[],
  at: Point = { x: 0, y: 0 },
): { d: string; width: number }[] {
  const place = (p: Point) => `${tenth(at.x + p.x)} ${tenth(at.y + p.y)}`;
  const path = (ps: readonly Point[]) =>
    // A tap is a line to itself, which its round ends draw as a dot.
    `M${place(ps[0]!)}${(ps.length > 1 ? ps.slice(1) : ps).map((p) => `L${place(p)}`).join('')}`;
  const width = (p: BoardPoint) =>
    p.pressure === undefined ? INK_WIDTH : tenth(1 + 4 * p.pressure);
  if (points.length < 2 || points.every((p) => p.pressure === undefined))
    return [{ d: path(points), width: width(points[0]!) }];
  return points.slice(1).map((p, i) => ({ d: path([points[i]!, p]), width: width(p) }));
}

/** How far a point is from the piece of line between two others. */
function distance(p: Point, a: Point, b: Point): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const long = dx * dx + dy * dy;
  const t = long ? Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / long)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** Whether the pieces a–b and c–d cross. */
function cross(a: Point, b: Point, c: Point, d: Point): boolean {
  const side = (p: Point, q: Point, r: Point) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** The ids of the strokes the eraser touches on its way from one point to the next. */
export function touchedStrokes(items: readonly BoardItem[], from: Point, to: Point): string[] {
  return items
    .filter((i) => {
      const points = (i.points ?? []).map((p) => ({ x: i.x + p.x, y: i.y + p.y }));
      return points.some((a, n) => {
        const b = points[n + 1] ?? a;
        return (
          cross(from, to, a, b) ||
          Math.min(
            distance(from, a, b),
            distance(to, a, b),
            distance(a, from, to),
            distance(b, from, to),
          ) <= ERASER
        );
      });
    })
    .map((i) => i.id);
}
