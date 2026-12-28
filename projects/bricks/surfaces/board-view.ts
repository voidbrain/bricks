import type { BoardItem } from '@voidbrain/bricks/contract';
import { itemBox } from './board-shapes';

/**
 * The board engine's view, shared by the sketch board (`bx-board-card`) and the wiring board (`bx-wiring-board`,
 * F-043-T03): the zoom steps, the extent a board opens on, and the SVG viewBox for a zoom and a pan.
 */
export const ZOOMS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
/** The zoom a board opens at: 1. */
export const ZOOM_START = 3;
/** The margin around a board's items, in board units. */
const MARGIN = 40;

export interface Extent {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The items' extent with a margin, at least 400 by 240 from the origin. */
export function boardExtent(
  items: readonly BoardItem[],
  points: readonly { x: number; y: number }[] = [],
): Extent {
  const boxes = [...items.map(itemBox), ...points.map((p) => ({ ...p, w: 0, h: 0 }))];
  const x0 = Math.min(0, ...boxes.map((i) => i.x)) - MARGIN;
  const y0 = Math.min(0, ...boxes.map((i) => i.y)) - MARGIN;
  const x1 = Math.max(400, ...boxes.map((i) => i.x + i.w)) + MARGIN;
  const y1 = Math.max(240, ...boxes.map((i) => i.y + i.h)) + MARGIN;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** The viewBox of an extent at a zoom step, centred, moved by a pan in board units. */
export function boardViewBox(e: Extent, zoomAt: number, pan: { x: number; y: number }): string {
  const z = ZOOMS[zoomAt]!;
  const w = e.w / z;
  const h = e.h / z;
  const r = (v: number) => Math.round(v * 100) / 100;
  return `${r(e.x + (e.w - w) / 2 + pan.x)} ${r(e.y + (e.h - h) / 2 + pan.y)} ${r(w)} ${r(h)}`;
}

/**
 * F-054-T07: how far a board drawn no smaller than `scale` opens from its middle, in board units, so that a frame too
 * narrow for all of it shows its top card in the middle; 0 when the whole width shows.
 */
export function openingShift(
  e: Extent,
  items: readonly BoardItem[],
  frame: number,
  scale: number,
): number {
  const middle = e.x + e.w / 2;
  const off = (i: BoardItem) => i.x + i.w / 2 - middle;
  const [top] = items
    .filter((i) => !['group', 'line', 'stroke'].includes(i.kind))
    .sort((a, b) => a.y - b.y || Math.abs(off(a)) - Math.abs(off(b)));
  const hidden = (e.w - frame / scale) / 2;
  if (!top || !frame || hidden <= 0) return 0;
  return Math.max(-hidden, Math.min(hidden, off(top)));
}
