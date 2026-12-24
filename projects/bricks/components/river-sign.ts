import { Component, input } from '@angular/core';
import type { LineBox } from './river-lines';
import type { LinePoint } from './river-returns';

/** F-033-T63: the radius of the pause sign on a quiet queue's line, and the room it keeps from anything else. */
export const SIGN = 8;
const ROOM = 3;
/** How far apart the places tried are. */
const STEP = 2;

/** The corners of a path as the river draws its lines: `M`, `L` and `Q` with absolute coordinates. */
const pointsOf = (d: string): LinePoint[] =>
  [...d.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);

function distance([x, y]: LinePoint, [ax, ay]: LinePoint, [bx, by]: LinePoint): number {
  const [dx, dy] = [bx - ax, by - ay];
  const all = dx * dx + dy * dy;
  const t = all ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / all)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/**
 * Where a sign stands on the line `d`: as near to the line's end (the card before) as it can be with no other line
 * and no text on it; with no such place, where it has the most room.
 */
export function signPlace(
  d: string,
  others: readonly string[],
  texts: readonly LineBox[] = [],
): LinePoint | null {
  const way = pointsOf(d).reverse();
  if (way.length < 2) return null;
  const lines = others.map(pointsOf);
  const room = (at: LinePoint) =>
    Math.min(
      ...lines.flatMap((l) => l.slice(1).map((p, i) => distance(at, l[i]!, p))),
      ...texts.map((t) =>
        Math.hypot(
          Math.max(t.left - at[0], 0, at[0] - t.right),
          Math.max(t.top - at[1], 0, at[1] - t.bottom),
        ),
      ),
      Infinity,
    );
  const all = way.slice(1).reduce((sum, p, i) => sum + distanceOf(way[i]!, p), 0);
  const inset = Math.min(SIGN + ROOM, all / 2);
  let best: { readonly at: LinePoint; readonly room: number } | null = null;
  let gone = 0;
  for (const [i, end] of way.slice(1).entries()) {
    const start = way[i]!;
    const long = distanceOf(start, end);
    for (let s = Math.max(0, Math.ceil((inset - gone) / STEP) * STEP); s <= long; s += STEP) {
      if (gone + s > all - inset && best) break;
      const part = long ? s / long : 0;
      const at: LinePoint = [
        start[0] + (end[0] - start[0]) * part,
        start[1] + (end[1] - start[1]) * part,
      ];
      const free = room(at);
      if (free >= SIGN + ROOM) return at;
      if (!best || free > best.room) best = { at, room: free };
    }
    gone += long;
  }
  return best?.at ?? way[0]!;
}

function distanceOf(a: LinePoint, b: LinePoint): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

/** A pause sign on the line `key` of a quiet queue, and the queue's word. */
export interface RiverSign {
  readonly key: string;
  readonly at: LinePoint;
  readonly text: string;
}

/** The pause signs of `bx-river`'s quiet queues, over all its lines: a named picture each. */
@Component({
  selector: 'svg[bxRiverSigns]',
  template: `
    @for (s of signs(); track s.key) {
      <svg:g
        class="bx-rv-sign"
        role="img"
        [attr.aria-label]="s.text"
        [attr.data-sign]="s.key"
        [attr.transform]="'translate(' + s.at[0] + ' ' + s.at[1] + ')'"
      >
        <svg:circle [attr.r]="radius" />
        <svg:path d="M -2.5 -3 V 3 M 2.5 -3 V 3" />
      </svg:g>
    }
  `,
  styles: `
    /* Over the lines that go back too. */
    :host {
      z-index: 2;
    }
    .bx-rv-sign {
      fill: var(--bx-surface);
      stroke: var(--bx-text-muted);
      stroke-width: calc(var(--bx-line-width) * 1.5);
      stroke-linecap: round;
    }
  `,
})
export class BxRiverSigns {
  readonly signs = input.required<readonly RiverSign[]>();
  protected readonly radius = SIGN;
}
