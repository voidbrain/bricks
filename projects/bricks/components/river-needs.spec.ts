import { describe, expect, it } from 'vitest';
import type { LineBox } from './river-lines';
import {
  NEED_APART,
  TIGHT,
  impliedNeeds,
  routeNeeds,
  throughNeeds,
  type RiverNeed,
} from './river-needs';
import type { LinePoint } from './river-returns';

// B-106 (the owner of 𖣂 NERV 2026-12-22, "train / metro style lateral"): one line for each batch waited for.
const WIDE = 208;
const TALL = 86;

/** Cards in columns with `gap` between them: `[id, column, row]`. */
function plan(gap: number, cards: readonly (readonly [string, number, number])[], columns = 4) {
  const cols = Array.from({ length: columns }, (_, c) => ({
    left: 56 + c * (WIDE + gap),
    right: 56 + c * (WIDE + gap) + WIDE,
  }));
  const columnOf = new Map(cards.map(([id, column]) => [id, column]));
  const boxes = new Map(
    cards.map(([id, column, row]): [string, LineBox] => {
      const top = 100 + row * (TALL + 20);
      return [id, { ...cols[column]!, top, bottom: top + TALL }];
    }),
  );
  const route = (needs: readonly RiverNeed[], taken: readonly (readonly LinePoint[])[] = []) =>
    routeNeeds(needs, boxes, columnOf, cols, [], taken);
  return { boxes, cols, route };
}
const runs = (way: readonly LinePoint[]) => way.slice(1).map((p, i) => [way[i]!, p] as const);

/** Four queues of five batches one after the other, each waiting on two others before it. */
const live = Array.from({ length: 20 }, (_, i) => [`${i}`, i % 4, i] as const);
const needsOf = live.flatMap(([, , i]) =>
  [3, 6].flatMap((by) => (i >= by ? [{ from: `${i - by}`, to: `${i}` }] : [])),
);

describe('impliedNeeds (B-106)', () => {
  const need = (from: string, to: string) => ({ from, to });
  it('leaves out a need that the order of a queue or other needs say already', () => {
    const follows = [need('a1', 'a2'), need('a2', 'a3')];
    expect(impliedNeeds([need('a1', 'b1'), need('b1', 'c1'), need('a1', 'c1')], [])).toEqual([
      need('a1', 'b1'),
      need('b1', 'c1'),
    ]);
    expect(impliedNeeds([need('a1', 'b2'), need('a2', 'b2')], follows)).toEqual([need('a2', 'b2')]);
    expect(impliedNeeds([need('a1', 'a3')], follows)).toEqual([]);
  });

  it('keeps one of two equal needs, and ends when needs go in a circle', () => {
    expect(impliedNeeds([need('a', 'b'), need('b', 'a')], []).length).toBe(2);
  });
});

describe('throughNeeds (B-106-T03)', () => {
  const need = (from: string, to: string) => ({ from, to });
  it('names the last batch on the way of a need with no line of its own', () => {
    const follows = [need('c1', 'c2'), need('a1', 'a2')];
    const needs = [need('b1', 'a2'), need('c2', 'a2'), need('c1', 'a2')];
    const drawn = impliedNeeds(needs, follows);
    expect(drawn).toEqual([need('b1', 'a2'), need('c2', 'a2')]);
    expect(throughNeeds(needs, drawn, follows)).toEqual([{ ...need('c1', 'a2'), through: 'c2' }]);
  });
});

describe('routeNeeds (B-106)', () => {
  it("goes from the side of the card waited for to the side of the one that waits, never over a card's face", () => {
    for (const gap of [26, 36, 40]) {
      const { boxes, route } = plan(gap, live);
      const ways = route(needsOf);
      expect(ways.filter(Boolean).length, `${gap}`).toBeGreaterThan(10);
      ways.forEach((way, i) => {
        if (!way) return;
        const [from, to] = [boxes.get(needsOf[i]!.from)!, boxes.get(needsOf[i]!.to)!];
        expect([from.left, from.right]).toContain(way[0]![0]);
        expect([to.left, to.right]).toContain(way.at(-1)![0]);
        expect(way.at(-1)![1]).toBeGreaterThan(to.top);
        expect(way.at(-1)![1]).toBeLessThan(to.bottom);
        for (const [a, b] of runs(way))
          for (const box of boxes.values())
            expect(
              Math.max(a[0], b[0]) > box.left &&
                Math.min(a[0], b[0]) < box.right &&
                Math.max(a[1], b[1]) > box.top &&
                Math.min(a[1], b[1]) < box.bottom,
            ).toBe(false);
      });
    }
  });

  // B-120: the grey arrowhead at the bottom edge of a batch that another follows is about 10 px high.
  it('runs no line through the arrowhead under a card that another follows', () => {
    const { boxes, cols } = plan(40, live);
    const columnOf = new Map(live.map(([id, column]) => [id, column]));
    const followed = new Set(live.filter(([, , i]) => i < 16).map(([id]) => id));
    const ways = routeNeeds(needsOf, boxes, columnOf, cols, [], [], undefined, followed);
    expect(ways.filter(Boolean).length).toBeGreaterThan(10);
    const through = ways.flatMap((way) =>
      runs(way ?? []).flatMap(([a, b]) =>
        [...followed].filter((id) => {
          const box = boxes.get(id)!;
          const middle = (box.left + box.right) / 2;
          return (
            a[1] === b[1] &&
            Math.min(a[0], b[0]) < middle + 5 &&
            Math.max(a[0], b[0]) > middle - 5 &&
            a[1] > box.bottom &&
            a[1] < box.bottom + 11
          );
        }),
      ),
    );
    expect(through).toEqual([]);
  });

  it('keeps two lines side by side at least 10 px apart, and off the lines that go back', () => {
    const { cols, route } = plan(40, live);
    const x = cols[0]!.right + 20;
    const back: LinePoint[] = [
      [cols[0]!.right, 110],
      [x, 110],
      [x, 1500],
      [cols[1]!.left, 1500],
    ];
    const ways = route(needsOf, [back]);
    const all = [
      ...runs(back).map((run) => ({ from: '', run })),
      ...ways.flatMap((w, i) => (w ? runs(w).map((run) => ({ from: needsOf[i]!.from, run })) : [])),
    ].map(({ from, run: [a, b] }) => {
      const upright = a[0] === b[0] ? 1 : 0;
      const [p, q] = [a[upright]!, b[upright]!];
      return {
        from,
        upright,
        at: a[1 - upright]!,
        low: Math.min(p, q),
        high: Math.max(p, q),
      };
    });
    const near = all.flatMap((a, i) =>
      all
        .slice(i + 1)
        .filter(
          (b) =>
            a.from !== b.from &&
            a.upright === b.upright &&
            Math.abs(a.at - b.at) < NEED_APART &&
            a.low < b.high &&
            b.low < a.high,
        ),
    );
    expect(near).toEqual([]);
  });

  it('is one way to all that wait for the same batch until it splits', () => {
    const { route } = plan(40, [
      ['a', 0, 0],
      ['b', 1, 2],
      ['c', 1, 4],
      ['d', 3, 3],
    ]);
    const ways = route(['b', 'c', 'd'].map((to) => ({ from: 'a', to })));
    expect(ways.every(Boolean)).toBe(true);
    const [first] = ways;
    for (const way of ways) {
      expect(way![0]).toEqual(first![0]);
      expect(way![1]![0]).toBe(first![1]![0]);
    }
  });

  it('finds a way beside two lines that go back in the least gap, when it may stand closer', () => {
    const { boxes, cols } = plan(
      26,
      [
        ['a', 0, 0],
        ['b', 1, 2],
      ],
      2,
    );
    const need = [{ from: 'a', to: 'b' }];
    const columnOf = new Map([
      ['a', 0],
      ['b', 1],
    ]);
    const back = [8, 16].map((x): LinePoint[] => [
      [cols[0]!.right + x, 0],
      [cols[0]!.right + x, 900],
    ]);
    expect(routeNeeds(need, boxes, columnOf, cols, [], back)).toEqual([null]);
    expect(routeNeeds(need, boxes, columnOf, cols, [], back, TIGHT)[0]).not.toBeNull();
  });

  it('gives null, for the words, where a gap has no room left', () => {
    const cards = Array.from({ length: 12 }, (_, i) => [`${i}`, i < 6 ? 0 : 1, i % 6] as const);
    const needs = Array.from({ length: 5 }, (_, i) => ({ from: `${i}`, to: `${11 - i}` }));
    const ways = plan(26, cards, 2).route(needs);
    expect(ways.some((w) => w === null)).toBe(true);
    expect(ways.some(Boolean)).toBe(true);
    // No gap at all: none is drawn.
    expect(
      plan(8, cards, 2)
        .route(needs)
        .every((w) => w === null),
    ).toBe(true);
  });

  it('gives a line to a batch whose place in a gap two earlier lines could take', () => {
    // Measured in 𖣂 NERV with four queues, 46 px apart: two lines went down beside q1-b3, 17 and 27 px from it, and
    // q1-b2 had no way left to q2-b3 in the same gap.
    const cols = [56, 308, 560, 812].map((left) => ({ left, right: left + 206 }));
    const cards: readonly (readonly [string, number, number, number])[] = [
      ['q1-b1', 0, 332, 470],
      ['q2-b1', 1, 332, 470],
      ['q3-b1', 2, 332, 470],
      ['q4-b1', 3, 332, 470],
      ['q1-b2', 0, 519, 631],
      ['q2-b2', 1, 639, 751],
      ['q3-b2', 2, 639, 751],
      ['q4-b2', 3, 639, 783],
      ['q1-b3', 0, 824, 966],
      ['q2-b3', 1, 974, 1112],
    ];
    const boxes = new Map(
      cards.map(([id, c, top, bottom]): [string, LineBox] => [id, { ...cols[c]!, top, bottom }]),
    );
    const columnOf = new Map(cards.map(([id, c]) => [id, c]));
    const heads = cols.map((c): LineBox => ({ ...c, top: 282, bottom: 311 }));
    const needs = [
      { from: 'q3-b1', to: 'q4-b2' },
      { from: 'q2-b1', to: 'q4-b2' },
      { from: 'q4-b1', to: 'q1-b3' },
      { from: 'q3-b1', to: 'q1-b3' },
      { from: 'q4-b1', to: 'q2-b3' },
      { from: 'q1-b2', to: 'q2-b3' },
    ];
    const followed = new Set(['q1-b1', 'q2-b1', 'q3-b1', 'q4-b1', 'q1-b2', 'q2-b2']);
    const ways = routeNeeds(needs, boxes, columnOf, cols, heads, [], undefined, followed);
    expect(needs.filter((_, i) => !ways[i])).toEqual([]);
  });

  it("goes above a card, not round it, when only a carried step's arrowhead stands in the gap behind it", () => {
    // B-106-T02: 28 px apart, the one track left in the second gap is 10 px beside the carried step's line, 9 px from
    // the tip of its arrowhead at b2; the need went under b2 and up to c2 from below.
    const cols = [56, 292, 528].map((left) => ({ left, right: left + 208 }));
    const cards: readonly (readonly [string, number, number, number])[] = [
      ['a1', 0, 100.6, 186.6],
      ['b1', 1, 100.6, 186.6],
      ['c1', 2, 100.6, 186.6],
      ['b2', 1, 226.6, 340.6],
      ['c2', 2, 226.6, 340.6],
    ];
    const boxes = new Map(
      cards.map(([id, c, top, bottom]): [string, LineBox] => [id, { ...cols[c]!, top, bottom }]),
    );
    const columnOf = new Map(cards.map(([id, c]) => [id, c]));
    const tip: LinePoint = [500, 246.6];
    const carried: LinePoint[] = [[528, 120.6], [519, 120.6], [519, 246.6], tip];
    const route = (taken: readonly (readonly LinePoint[])[]) =>
      routeNeeds([{ from: 'a1', to: 'c2' }], boxes, columnOf, cols, [], taken)[0]!;
    // Without the carried step it enters at the usual place, 20 px down.
    expect(route([]).at(-1)).toEqual([528, 247]);
    const way = route([carried]);
    expect(Math.max(...way.map(([, y]) => y))).toBeLessThan(tip[1]);
    expect(way.at(-1)![0]).toBe(528);
    expect(way.at(-1)![1]).toBeGreaterThan(boxes.get('c2')!.top + 8);
    expect(tip[1] - way.at(-1)![1]).toBeGreaterThanOrEqual(NEED_APART);
  });
});
