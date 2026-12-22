import { describe, expect, it } from 'vitest';
import {
  foldForRoom,
  moveBefore,
  placePanels,
  repairArrangement,
  type DockRoom,
} from './dock-arrangement';

const FRESH = { width: 320, order: [], folded: {}, heights: {}, floats: {} };

describe('the dock arrangement (F-056-T05)', () => {
  it('starts 320 px wide with nothing arranged when nothing usable was kept', () => {
    for (const kept of [null, undefined, 7, 'text', [], {}, { width: 'wide', order: 'run' }])
      expect(repairArrangement(kept)).toEqual(FRESH);
  });

  it('keeps a sound arrangement as it is', () => {
    const kept = {
      width: 400,
      order: ['planned', 'run'],
      folded: { run: true },
      heights: { run: 200 },
      floats: { planned: { x: 10, y: 20, width: 370, height: 300 } },
    };
    expect(repairArrangement(JSON.parse(JSON.stringify(kept)))).toEqual(kept);
  });

  it('repairs what does not fit: sizes out of limits, names twice, values of the wrong kind', () => {
    expect(
      repairArrangement({
        width: 9000,
        order: ['run', 'run', 4, null, 'planned'],
        folded: { run: 'yes', planned: false },
        heights: { run: -5, planned: 'tall', calendar: null },
        floats: {
          run: { x: 'left', y: 3, width: 320 },
          planned: { x: 5, y: 6, width: 2, height: 1 },
          calendar: null,
        },
      }),
    ).toEqual({
      width: 560,
      order: ['run', 'planned'],
      folded: { planned: false },
      heights: { run: 80 },
      floats: { planned: { x: 5, y: 6, width: 240, height: 80 } },
    });
  });

  const PANELS = [
    { id: 'run', closable: false },
    { id: 'calendar', closable: false },
    { id: 'planned', closable: false },
  ];

  it('places panels in the order the app gives, closable ones on top', () => {
    expect(placePanels([], [...PANELS, { id: 'step', closable: true }], [])).toEqual([
      'step',
      'run',
      'calendar',
      'planned',
    ]);
  });

  it('keeps the kept order, puts a new panel after its neighbour and an opened one on top', () => {
    expect(placePanels(['planned', 'run'], PANELS, [])).toEqual(['planned', 'run', 'calendar']);
    expect(
      placePanels(
        ['run', 'calendar', 'planned', 'step'],
        [...PANELS, { id: 'step', closable: true }],
        ['step'],
      ),
    ).toEqual(['step', 'run', 'calendar', 'planned']);
  });

  it('moves a panel before another, or to the end', () => {
    expect(moveBefore(['a', 'b', 'c'], 'c', 'a')).toEqual(['c', 'a', 'b']);
    expect(moveBefore(['a', 'b', 'c'], 'a', null)).toEqual(['b', 'c', 'a']);
    expect(moveBefore(['a', 'b', 'c'], 'b', 'b')).toEqual(['a', 'b', 'c']);
  });

  const room = (id: string, more: Partial<DockRoom> = {}): DockRoom => ({
    id,
    open: true,
    closable: false,
    fill: false,
    need: 200,
    bar: 32,
    ...more,
  });

  it('folds nothing while the panels fit, or while the column is not measured', () => {
    expect([...foldForRoom([room('a'), room('b')], 408, [])]).toEqual([]);
    expect([...foldForRoom([room('a'), room('b')], 0, [])]).toEqual([]);
  });

  it('when room is short folds the others: resident ones from the top, then the filling one, then opened ones', () => {
    const all = [
      room('step', { closable: true }),
      room('batch', { closable: true }),
      room('run', { open: false }),
      room('calendar'),
      room('planned', { fill: true }),
      room('unplanned'),
    ];
    // All open they need 5 × 200 + 32 + 5 gaps of 8 = 1072.
    expect([...foldForRoom(all, 1000, ['step'])]).toEqual(['calendar']);
    expect([...foldForRoom(all, 800, ['step'])]).toEqual(['calendar', 'unplanned']);
    expect([...foldForRoom(all, 600, ['step'])]).toEqual(['calendar', 'unplanned', 'planned']);
    // The one just opened never folds, however small the column.
    expect([...foldForRoom(all, 100, ['step'])]).toEqual([
      'calendar',
      'unplanned',
      'planned',
      'batch',
    ]);
  });

  it('never folds one in use, and folds first those already folded, so moving the focus moves nothing', () => {
    const all = [room('calendar'), room('planned', { fill: true }), room('unplanned')];
    // All open they need 616.
    const before = foldForRoom(all, 500, ['calendar']);
    expect([...before]).toEqual(['unplanned']);
    expect([...foldForRoom(all, 500, ['planned'], before)]).toEqual(['unplanned']);
    expect([...foldForRoom(all, 100, ['calendar', 'unplanned'])]).toEqual(['planned']);
  });
});
