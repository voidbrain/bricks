import { BOARD_LIMITS, type BoardItem } from '@voidbrain/bricks/contract';
import type { Point } from './board-lines';

/** An item's box with a positive width and height: a line's runs either way from its start (F-054-T05). */
export function itemBox(i: BoardItem): { x: number; y: number; w: number; h: number } {
  return {
    x: Math.min(i.x, i.x + i.w),
    y: Math.min(i.y, i.y + i.h),
    w: Math.abs(i.w),
    h: Math.abs(i.h),
  };
}

/** Whether a point lies inside a closed polygon (even-odd rule). */
function inside(p: Point, polygon: readonly Point[]): boolean {
  let hit = false;
  for (let n = 0, m = polygon.length - 1; n < polygon.length; m = n++) {
    const a = polygon[n]!;
    const b = polygon[m]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x)
      hit = !hit;
  }
  return hit;
}

/**
 * The ids of the items a freehand lasso encloses (F-054-T05): a line's two ends, every other item's four corners,
 * inside the closed path. A path of fewer than three points encloses nothing.
 */
export function lassoed(items: readonly BoardItem[], path: readonly Point[]): string[] {
  if (path.length < 3) return [];
  return items
    .filter((i) => {
      const b = itemBox(i);
      const points =
        i.kind === 'line'
          ? [
              { x: i.x, y: i.y },
              { x: i.x + i.w, y: i.y + i.h },
            ]
          : [
              { x: b.x, y: b.y },
              { x: b.x + b.w, y: b.y },
              { x: b.x, y: b.y + b.h },
              { x: b.x + b.w, y: b.y + b.h },
            ];
      return points.every((p) => inside(p, path));
    })
    .map((i) => i.id);
}

/** A size within the board's limits: from the least size up, or for a line's end either way (F-054-T05). */
export function clampSize(i: BoardItem, v: number): number {
  const { minSize, maxSize } = BOARD_LIMITS;
  return Math.min(maxSize, Math.max(i.kind === 'line' ? -maxSize : minSize, v));
}
