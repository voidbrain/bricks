import type { BoardItem, BoardLink, BoardSide } from '@voidbrain/bricks/contract';

/** Gap between arrow ends that share a card side (F-054-T04), in board units. */
export const SPREAD_GAP = 12;

export interface Point {
  x: number;
  y: number;
}

/** The midpoint of an item's side. */
export function sideMidpoint(i: BoardItem, side: BoardSide): Point {
  if (side === 'n') return { x: i.x + i.w / 2, y: i.y };
  if (side === 's') return { x: i.x + i.w / 2, y: i.y + i.h };
  if (side === 'e') return { x: i.x + i.w, y: i.y + i.h / 2 };
  return { x: i.x, y: i.y + i.h / 2 };
}

/** The side of an item whose midpoint is nearest a point: where a dragged arrow end snaps. */
export function nearestSide(i: BoardItem, p: Point): BoardSide {
  const sides: BoardSide[] = ['n', 's', 'e', 'w'];
  const d = (s: BoardSide) => {
    const m = sideMidpoint(i, s);
    return (m.x - p.x) ** 2 + (m.y - p.y) ** 2;
  };
  return sides.reduce((best, s) => (d(s) < d(best) ? s : best));
}

/** Where a line from `from`'s centre to `to`'s centre leaves `to`'s rectangle. */
function edgePoint(from: Point, to: BoardItem): Point {
  const cx = to.x + to.w / 2;
  const cy = to.y + to.h / 2;
  const dx = from.x - cx;
  const dy = from.y - cy;
  if (!dx && !dy) return { x: cx, y: cy };
  const t = Math.min(
    dx ? to.w / 2 / Math.abs(dx) : Infinity,
    dy ? to.h / 2 / Math.abs(dy) : Infinity,
  );
  return { x: cx + dx * t, y: cy + dy * t };
}

const centre = (i: BoardItem): Point => ({ x: i.x + i.w / 2, y: i.y + i.h / 2 });

/**
 * Each link's start and tip. An end with a side meets that side; ends sharing a side are spread evenly along it,
 * SPREAD_GAP apart and centred on the midpoint, ordered by where their other ends lie so they do not cross (F-054-T04).
 * An end with no side aims at the other end (a centre, or the other end's side point) and stops at the item's edge.
 */
export function linkEnds(
  items: readonly BoardItem[],
  links: readonly BoardLink[],
): Map<string, { start: Point; tip: Point }> {
  const byId = new Map(items.map((i) => [i.id, i]));
  type End = { link: BoardLink; end: 'from' | 'to'; side: BoardSide; other: Point };
  const shared = new Map<string, End[]>();
  for (const link of links)
    for (const end of ['from', 'to'] as const) {
      const side = end === 'from' ? link.fromSide : link.toSide;
      if (!side) continue;
      const otherItem = byId.get(end === 'from' ? link.to : link.from)!;
      const otherSide = end === 'from' ? link.toSide : link.fromSide;
      const other = otherSide ? sideMidpoint(otherItem, otherSide) : centre(otherItem);
      const key = `${end === 'from' ? link.from : link.to} ${side}`;
      shared.set(key, [...(shared.get(key) ?? []), { link, end, side, other }]);
    }
  const fixed = new Map<string, Point>();
  for (const [key, ends] of shared) {
    const item = byId.get(key.slice(0, key.lastIndexOf(' ')))!;
    const side = ends[0]!.side;
    const along = side === 'n' || side === 's' ? 'x' : 'y';
    const mid = sideMidpoint(item, side);
    const sorted = [...ends].sort((a, b) => a.other[along] - b.other[along]);
    sorted.forEach((e, n) => {
      const offset = (n - (sorted.length - 1) / 2) * SPREAD_GAP;
      fixed.set(`${e.link.id} ${e.end}`, { ...mid, [along]: mid[along] + offset });
    });
  }
  const result = new Map<string, { start: Point; tip: Point }>();
  for (const link of links) {
    const from = byId.get(link.from)!;
    const to = byId.get(link.to)!;
    const fixedStart = fixed.get(`${link.id} from`);
    const fixedTip = fixed.get(`${link.id} to`);
    const start = fixedStart ?? edgePoint(fixedTip ?? centre(to), from);
    const tip = fixedTip ?? edgePoint(fixedStart ?? centre(from), to);
    result.set(link.id, { start, tip });
  }
  return result;
}

/**
 * Where a wiring board's pad sits (F-043-T03): on its side of the part, a side's pads spread evenly along it in their
 * order; undefined when the part has no such pad.
 */
export function padPoint(i: BoardItem, padId: string): Point | undefined {
  const pad = i.pads?.find((p) => p.id === padId);
  if (!pad) return undefined;
  const same = i.pads!.filter((p) => p.side === pad.side);
  const at = (length: number) => Math.round((length * (same.indexOf(pad) + 1)) / (same.length + 1));
  if (pad.side === 'w') return { x: i.x, y: i.y + at(i.h) };
  if (pad.side === 'e') return { x: i.x + i.w, y: i.y + at(i.h) };
  if (pad.side === 'n') return { x: i.x + at(i.w), y: i.y };
  return { x: i.x + at(i.w), y: i.y + i.h };
}
