import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { inkPaths, strokeShape, touchedStrokes, withPoint } from './board-ink';
import {
  BOARD_LIMITS,
  BxBoardCard,
  applyBoardOps,
  boardSurfaceSchemaV2,
  validateSurfaceResult,
  type BoardItem,
  type BoardOp,
  type BoardPoint,
  type BoardSurface,
} from './public-api';

// F-082-T01: an invented version 2 board with one stroke of the owner's and one of a model's.
const stroke = {
  id: 's',
  kind: 'stroke',
  x: 100,
  y: 50,
  w: 40,
  h: 20,
  label: '',
  points: [
    { x: 0, y: 0 },
    { x: 20, y: 20 },
    { x: 40, y: 10, pressure: 0.5 },
  ],
  by: 'owner',
};
const box = { id: 'a', kind: 'box', x: 0, y: 150, w: 120, h: 60, label: 'Draft' };
const sketch = (items: unknown[] = [stroke, box], more: Record<string, unknown> = {}) => ({
  version: 2,
  component: 'nerv-board-card',
  props: { title: 'Sketch', readOnly: false, items, links: [], ...more },
});
const props = () => (validateSurfaceResult(sketch()) as { surface: BoardSurface }).surface.props;

describe('board stroke item (F-082-T01)', () => {
  it('is accepted in version 2 with its points and read back as it was', () => {
    const r = validateSurfaceResult(JSON.parse(JSON.stringify(sketch())));
    expect(r.ok && r.surface).toEqual(sketch());
    const dot = { ...stroke, w: 0, h: 0, points: [{ x: 0, y: 0 }] };
    expect(validateSurfaceResult(sketch([dot])).ok).toBe(true);
  });

  it.each([
    ['version 1', { ...sketch(), version: 1 }],
    ['no points', sketch([{ ...stroke, points: undefined }])],
    ['an empty list of points', sketch([{ ...stroke, points: [] }])],
    [
      'too many points',
      sketch([
        {
          ...stroke,
          points: Array.from({ length: BOARD_LIMITS.strokePoints + 1 }, () => ({ x: 1, y: 1 })),
        },
      ]),
    ],
    ['a point outside its box', sketch([{ ...stroke, points: [{ x: 41, y: 0 }] }])],
    ['a point that is no number', sketch([{ ...stroke, points: [{ x: '1', y: 0 }] }])],
    ['a pressure over 1', sketch([{ ...stroke, points: [{ x: 1, y: 0, pressure: 2 }] }])],
    ['an unknown key on a point', sketch([{ ...stroke, points: [{ x: 1, y: 0, tilt: 2 }] }])],
    ['a negative size', sketch([{ ...stroke, w: -40 }])],
    ['points on a box', sketch([{ ...box, points: stroke.points }])],
    ['a link to a stroke', sketch(undefined, { links: [{ id: 'k', from: 'a', to: 's' }] })],
  ])('rejects %s', (_, surface) => {
    expect(validateSurfaceResult(JSON.parse(JSON.stringify(surface))).ok).toBe(false);
  });

  it('is added, moved, labelled and removed by operations, never resized; the wiring board refuses it', () => {
    const add = { op: 'add', by: 'agent', item: { ...stroke, id: 't' } };
    const r = applyBoardOps(
      props(),
      [
        add,
        { op: 'move', by: 'owner', id: 't', x: 5, y: 6 },
        { op: 'label', by: 'owner', id: 't', label: 'Roof' },
        { op: 'remove', by: 'owner', id: 's' },
      ],
      2,
    );
    expect(r.ok && r.props.items).toEqual([
      box,
      { ...stroke, id: 't', x: 5, y: 6, label: 'Roof', by: 'agent' },
    ]);
    expect(
      applyBoardOps(props(), [{ op: 'resize', by: 'owner', id: 's', w: 80, h: 40 }], 2).ok,
    ).toBe(false);
    expect(applyBoardOps({ ...props(), items: [] }, [add], 'wiring').ok).toBe(false);
    expect(applyBoardOps({ ...props(), items: [] }, [add], 1).ok).toBe(false);
  });

  it('is in the version 2 JSON schema, with the limit of points the code checks', () => {
    const { properties } = boardSurfaceSchemaV2.properties.props.properties.items.items;
    expect(properties.kind.enum).toContain('stroke');
    expect(properties.points.maxItems).toBe(BOARD_LIMITS.strokePoints);
  });
});

describe('board ink (F-082-T01)', () => {
  it('drops a point too near the last one and one past the size limit', () => {
    const one = withPoint([], { x: 10.04, y: 5 });
    expect(one).toEqual([{ x: 10, y: 5 }]);
    expect(withPoint(one, { x: 10.4, y: 5.2 })).toBe(one);
    expect(withPoint(one, { x: 10 + BOARD_LIMITS.maxSize + 1, y: 5 })).toBe(one);
    expect(withPoint(one, { x: 14, y: 5 })).toHaveLength(2);
  });

  it('thins a long stroke instead of ending it: the board takes it whole', () => {
    let points: readonly BoardPoint[] = [];
    for (let n = 0; n <= 2500; n++) points = withPoint(points, { x: n, y: n % 7 });
    expect(points.length).toBeLessThanOrEqual(BOARD_LIMITS.strokePoints);
    expect(points[0]!.x).toBe(0);
    expect(points.at(-1)!.x).toBe(2500);
    const item = { id: 'x', kind: 'stroke', label: '', ...strokeShape(points) };
    expect(validateSurfaceResult(sketch([item])).ok).toBe(true);
  });

  it('keeps the points from the top left corner of the stroke', () => {
    expect(
      strokeShape([
        { x: 30.3, y: 10 },
        { x: 10.1, y: 40.7, pressure: 0.4 },
      ]),
    ).toEqual({
      x: 10.1,
      y: 10,
      w: 20.2,
      h: 30.7,
      points: [
        { x: 20.2, y: 0 },
        { x: 0, y: 30.7, pressure: 0.4 },
      ],
    });
  });

  it('draws one path without pressure, one per piece with it, and a tap as a dot', () => {
    const line = [
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 9, y: 5 },
    ];
    expect(inkPaths(line, { x: 10, y: 20 })).toEqual([{ d: 'M10 20L15 25L19 25', width: 3 }]);
    expect(inkPaths(line.map((p, i) => ({ ...p, pressure: i / 2 })))).toEqual([
      { d: 'M0 0L5 5', width: 3 },
      { d: 'M5 5L9 5', width: 5 },
    ]);
    expect(inkPaths([{ x: 1, y: 2 }])).toEqual([{ d: 'M1 2L1 2', width: 3 }]);
  });

  it('finds the strokes the eraser touches, also when it jumps across one, and nothing else', () => {
    const items = [stroke, box] as BoardItem[];
    expect(touchedStrokes(items, { x: 122, y: 72 }, { x: 122, y: 72 })).toEqual(['s']);
    expect(touchedStrokes(items, { x: 110, y: 0 }, { x: 110, y: 200 })).toEqual(['s']);
    expect(touchedStrokes(items, { x: 100, y: 80 }, { x: 100, y: 180 })).toEqual([]);
  });
});

@Component({
  imports: [BxBoardCard],
  template: `<bx-board-card [surface]="surface()" (changed)="ops.push($event)" />`,
})
class Host {
  readonly surface = signal<unknown>(sketch());
  readonly ops: BoardOp[] = [];
}

async function render(surface: unknown = sketch()) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.surface.set(surface);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const board = el.querySelector<SVGSVGElement>('svg.bx-board-card-board')!;
  const node = (id: string) => el.querySelector<SVGGElement>(`[data-board-id="${id}"]`);
  const key = async (target: Element, k: string, init: KeyboardEventInit = {}) => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
    );
    await fixture.whenStable();
  };
  const tool = (name: string) =>
    el.querySelector<HTMLButtonElement>(`bx-icon-button button[aria-label^="${name}"]`)!;
  return { fixture, el, board, node, key, tool, host: fixture.componentInstance };
}

describe('bx-board-card pen, eraser and undo (F-082-T01)', () => {
  it('draws a stroke named for a screen reader, with no resize handle', async () => {
    const { el, node, key } = await render();
    expect(node('s')!.getAttribute('aria-label')).toBe('Stroke 1');
    expect(node('s')!.querySelectorAll('.bx-board-card-stroke')).toHaveLength(2);
    await key(node('s')!, ' ');
    expect(node('s')!.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.bx-board-card-handle')).toBeNull();
  });

  it('takes one tool at a time by its button or its key, and puts it down by the same key or Escape', async () => {
    const { board, node, key, tool, fixture } = await render();
    const on = () =>
      ['Lasso', 'Pen', 'Eraser'].filter((n) => tool(n).getAttribute('aria-pressed') === 'true');
    tool('Lasso').click();
    await fixture.whenStable();
    expect(on()).toEqual(['Lasso']);
    await key(board, 'p');
    expect(on()).toEqual(['Pen']);
    await key(node('a')!, 'E');
    expect(on()).toEqual(['Eraser']);
    await key(board, 'e');
    expect(on()).toEqual([]);
    tool('Pen').click();
    await fixture.whenStable();
    await key(board, 'Escape');
    expect(on()).toEqual([]);
    await key(board, 'p', { ctrlKey: true });
    expect(on()).toEqual([]);
  });

  it('removes the focused stroke by Delete, and no other item', async () => {
    const { board, node, key, host } = await render();
    await key(node('a')!, 'Delete');
    expect(host.ops).toEqual([]);
    await key(node('s')!, 'Delete');
    expect(host.ops).toEqual([{ op: 'remove', by: 'owner', id: 's' }]);
    expect(node('s')).toBeNull();
    expect(document.activeElement).toBe(board);
  });

  it("undoes the author's own last stroke, by button or Control with Z, never another's", async () => {
    const items = [stroke, { ...stroke, id: 's2' }, { ...stroke, id: 'm', by: 'agent' }];
    const { el, board, node, key, host, fixture } = await render(sketch(items));
    [...el.querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Undo stroke')!
      .click();
    await fixture.whenStable();
    await key(board, 'z', { ctrlKey: true });
    await key(board, 'z', { metaKey: true });
    expect(host.ops).toEqual([
      { op: 'remove', by: 'owner', id: 's2' },
      { op: 'remove', by: 'owner', id: 's' },
    ]);
    expect(node('m')).not.toBeNull();
  });

  it('has no pen on a read-only board nor on version 1', async () => {
    const { board, node, key, tool, host, fixture } = await render(
      sketch(undefined, { readOnly: true }),
    );
    expect(node('s')!.getAttribute('role')).toBe('img');
    expect(tool('Pen')).toBeNull();
    await key(board, 'p');
    await key(board, 'z', { ctrlKey: true });
    expect(board.getAttribute('data-tool')).toBeNull();
    expect(host.ops).toEqual([]);
    host.surface.set({ ...sketch([box]), version: 1 });
    await fixture.whenStable();
    expect(tool('Pen')).toBeNull();
  });
});
