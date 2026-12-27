import { describe, expect, it } from 'vitest';
import * as api from './public-api';
import type { LineBox } from './river-lines';
import { NEED_APART, impliedNeeds, routeNeeds, throughNeeds } from './river-needs';

// B-106-T06: the gap a river that scrolls sideways keeps (`--bx-river-gap-lines`) holds three lines side by side.
const GAP = 46;
const WIDE = 206;

/** Three columns; `[id, column, row]`. Where each line runs down between columns `gap - 1` and `gap`, from the left. */
function uprights(
  cards: readonly (readonly [string, number, number])[],
  needs: readonly (readonly [string, string])[],
  gap: number,
) {
  const cols = [0, 1, 2].map((c) => ({
    left: 56 + c * (WIDE + GAP),
    right: 56 + c * (WIDE + GAP) + WIDE,
  }));
  const boxes = new Map(
    cards.map(([id, column, row]): [string, LineBox] => {
      const top = 100 + row * 106;
      return [id, { ...cols[column]!, top, bottom: top + 86 }];
    }),
  );
  const ways = routeNeeds(
    needs.map(([from, to]) => ({ from, to })),
    boxes,
    new Map(cards.map(([id, column]) => [id, column])),
    cols,
    [],
    [],
  );
  const [left, right] = [cols[gap - 1]!.right, cols[gap]!.left];
  return ways.map((way) => {
    const x = way?.slice(1).find((p, i) => p[0] === way[i]![0] && p[0] > left && p[0] < right)?.[0];
    return x === undefined ? null : x - left;
  });
}

describe('three lines in the gap of a river that scrolls (B-106-T06)', () => {
  // Two start beside the gap; the third comes from a column further and takes its track from the other edge.
  for (const [name, near, far, to] of [
    ['to the right', 1, 0, 2],
    ['to the left', 1, 2, 0],
  ] as const)
    it(`finds room for a third line ${name}, each 10 px from the next`, () => {
      const at = uprights(
        [
          ['a', near, 0],
          ['b', near, 1],
          ['c', far, 2],
          ['z', to, 4],
          ['x', to, 5],
          ['y', to, 6],
        ],
        [
          ['a', 'x'],
          ['b', 'y'],
          ['c', 'z'],
        ],
        Math.max(near, to),
      );
      expect(at).not.toContain(null);
      const [p, q, r] = (at as number[]).sort((m, n) => m - n);
      expect(q! - p!).toBeGreaterThanOrEqual(NEED_APART);
      expect(r! - q!).toBeGreaterThanOrEqual(NEED_APART);
    });
});

describe('the rule for a wait without a line of its own (B-106-T06)', () => {
  it('is exported, so a host says in words what the lines say', () => {
    const exported: Readonly<Record<string, unknown>> = { ...api };
    expect(exported['impliedNeeds']).toBe(impliedNeeds);
    expect(exported['throughNeeds']).toBe(throughNeeds);
  });
});
