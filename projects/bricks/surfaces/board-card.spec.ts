import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxBoardCard,
  BxSurface,
  applyBoardOps,
  boardSurfaceSchemaV2,
  validateSurfaceResult,
  type BoardLabels,
  type BoardOp,
  type BoardSurface,
} from './public-api';

// F-021-T07: an invented planning board.
const board = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-board-card',
  props: {
    title: 'Release plan',
    readOnly: false,
    items: [
      { id: 'g1', kind: 'group', x: 0, y: 0, w: 400, h: 200, label: 'Week 1' },
      {
        id: 'a',
        kind: 'box',
        x: 20,
        y: 40,
        w: 120,
        h: 60,
        label: 'Draft',
        group: 'g1',
        by: 'owner',
      },
      { id: 'b', kind: 'box', x: 220, y: 40, w: 120, h: 60, label: 'Review', group: 'g1' },
      { id: 'n', kind: 'note', x: 20, y: 260, w: 160, h: 80, label: 'Ask the owner', by: 'agent' },
    ],
    links: [{ id: 'l1', from: 'a', to: 'b', label: 'then', by: 'agent' }],
    ...props,
  },
});
const props = () => (validateSurfaceResult(board()) as { surface: BoardSurface }).surface.props;

describe('board surface validation (F-021-T07)', () => {
  it('accepts a board and returns only the named fields', () => {
    const r = validateSurfaceResult(board());
    expect(r.ok && r.surface).toEqual(board());
  });

  const item = (patch: Record<string, unknown>) => ({
    items: [
      ...board().props.items,
      { id: 'x', kind: 'box', x: 0, y: 0, w: 80, h: 40, label: 'X', ...patch },
    ],
  });
  it.each([
    [
      'too many items',
      {
        items: Array.from({ length: 201 }, (_, i) => ({
          id: `i${i}`,
          kind: 'box',
          x: 0,
          y: 0,
          w: 40,
          h: 40,
          label: '',
        })),
      },
    ],
    ['a repeated id', item({ id: 'a' })],
    ['an unknown kind', item({ kind: 'circle' })],
    ['a size below 20', item({ w: 10 })],
    ['a place out of range', item({ x: 20001 })],
    ['a label over 200 characters', item({ label: 'x'.repeat(201) })],
    ['a group that is not a group item', item({ group: 'b' })],
    ['a group inside a group', item({ kind: 'group', group: 'g1' })],
    ['a link to a missing item', { links: [{ id: 'l1', from: 'a', to: 'zz' }] }],
    ['a link to itself', { links: [{ id: 'l1', from: 'a', to: 'a' }] }],
    ['a link id used by an item', { links: [{ id: 'a', from: 'a', to: 'b' }] }],
    ['an html key', item({ html: '<b>' })],
    ['readOnly as text', { readOnly: 'no' }],
  ])('rejects %s', (_, patch) => {
    expect(validateSurfaceResult(board(patch)).ok).toBe(false);
  });
});

describe('applyBoardOps (F-021-T07)', () => {
  it('adds, connects, moves, groups and labels, keeping who made each item and link', () => {
    const ops: BoardOp[] = [
      {
        op: 'add',
        by: 'agent',
        item: { id: 'c', kind: 'box', x: 420, y: 40, w: 120, h: 60, label: 'Ship' },
      },
      { op: 'connect', by: 'agent', link: { id: 'l2', from: 'b', to: 'c' } },
      { op: 'move', by: 'owner', id: 'n', x: 200, y: 300 },
      { op: 'group', by: 'owner', ids: ['c'], group: 'g1' },
      { op: 'label', by: 'owner', id: 'l2', label: 'after review' },
      { op: 'group', by: 'owner', ids: ['a'], group: null },
    ];
    const r = applyBoardOps(props(), ops);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const c = r.props.items.find((i) => i.id === 'c')!;
    expect(c).toMatchObject({ group: 'g1', by: 'agent' });
    expect(r.props.items.find((i) => i.id === 'n')).toMatchObject({ x: 200, y: 300, by: 'agent' });
    expect(r.props.items.find((i) => i.id === 'a')!.group).toBeUndefined();
    expect(r.props.links.find((l) => l.id === 'l2')).toEqual({
      id: 'l2',
      from: 'b',
      to: 'c',
      label: 'after review',
      by: 'agent',
    });
  });

  it.each([
    ['an unknown operation', [{ op: 'delete', by: 'agent', id: 'a' }]],
    ['no author', [{ op: 'move', id: 'a', x: 1, y: 1 }]],
    ['a move of a missing item', [{ op: 'move', by: 'agent', id: 'zz', x: 1, y: 1 }]],
    [
      'a link to a missing item',
      [{ op: 'connect', by: 'agent', link: { id: 'l9', from: 'a', to: 'zz' } }],
    ],
    [
      'a repeated id',
      [
        {
          op: 'add',
          by: 'agent',
          item: { id: 'a', kind: 'note', x: 0, y: 0, w: 40, h: 40, label: '' },
        },
      ],
    ],
    ['markup in an operation', [{ op: 'label', by: 'agent', id: 'a', label: 'x', html: '<b>' }]],
    [
      'too many operations',
      Array.from({ length: 101 }, () => ({ op: 'move', by: 'agent', id: 'a', x: 1, y: 1 })),
    ],
  ])('refuses %s and changes nothing', (_, ops) => {
    const before = props();
    const r = applyBoardOps(before, ops as unknown as BoardOp[]);
    expect(r.ok).toBe(false);
    expect(before).toEqual(props());
  });
});

@Component({
  imports: [BxBoardCard],
  template: `<bx-board-card [surface]="surface()" [labels]="labels()" author="owner" (changed)="ops.push($event)" />`,
})
class Host {
  readonly surface = signal<unknown>(board());
  readonly labels = signal<Partial<BoardLabels>>({});
  readonly ops: BoardOp[] = [];
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const node = (id: string) => el.querySelector<SVGGElement>(`[data-board-id="${id}"]`)!;
  const key = async (target: Element, k: string, init: KeyboardEventInit = {}) => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
    );
    await fixture.whenStable();
  };
  const button = (name: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === name,
    )!;
  return { fixture, el, node, key, button, host: fixture.componentInstance };
}

describe('bx-board-card (F-021-T07)', () => {
  it('draws boxes, notes, groups and arrows, each named for a screen reader, and lists the connections', async () => {
    const { el, node } = await render();
    expect(node('a').getAttribute('aria-label')).toBe('Box: Draft, in Week 1');
    expect(node('n').getAttribute('aria-label')).toBe('Note: Ask the owner');
    expect(node('a').getAttribute('tabindex')).toBe('0');
    expect(el.querySelectorAll('line.bx-board-card-link')).toHaveLength(1);
    expect(el.querySelector('.bx-board-card-connections')?.textContent).toContain(
      'Draft → Review: then',
    );
  });

  it('moves an item by arrow keys and emits the move, attributed', async () => {
    const { node, key, host } = await render();
    await key(node('a'), 'ArrowRight');
    await key(node('a'), 'ArrowDown', { shiftKey: true });
    expect(host.ops).toEqual([
      { op: 'move', by: 'owner', id: 'a', x: 30, y: 40 },
      { op: 'move', by: 'owner', id: 'a', x: 30, y: 90 },
    ]);
    expect(node('a').querySelector('rect')!.getAttribute('x')).toBe('30');
  });

  it('connects by keys: Space selects one item, C on another connects them', async () => {
    const { el, node, key, host } = await render();
    await key(node('b'), ' ');
    expect(node('b').getAttribute('aria-pressed')).toBe('true');
    await key(node('n'), 'c');
    expect(host.ops.at(-1)).toMatchObject({
      op: 'connect',
      by: 'owner',
      link: { from: 'b', to: 'n' },
    });
    expect(el.querySelectorAll('line.bx-board-card-link')).toHaveLength(2);
  });

  it('groups the selected items, labels by Enter, adds a box and a note', async () => {
    const { el, node, key, button, host, fixture } = await render();
    await key(node('n'), ' ');
    button('Group').click();
    await fixture.whenStable();
    expect(host.ops.slice(-2).map((o) => o.op)).toEqual(['add', 'group']);
    await key(node('n'), 'Enter');
    const field = el.querySelector<HTMLInputElement>('input.bx-board-card-label-field')!;
    expect(document.activeElement).toBe(field);
    field.value = 'Ask today';
    field.dispatchEvent(new Event('input'));
    await key(field, 'Enter');
    expect(host.ops.at(-1)).toEqual({ op: 'label', by: 'owner', id: 'n', label: 'Ask today' });
    button('Add box').click();
    button('Add note').click();
    await fixture.whenStable();
    expect(host.ops.slice(-2).map((o) => o.op === 'add' && o.item.kind)).toEqual(['box', 'note']);
  });

  it('moves between the toolbar buttons by ArrowRight, Home and End, past a disabled one (B-095)', async () => {
    const { el, button, key } = await render();
    expect(el.querySelector('[role="toolbar"]')!.getAttribute('aria-label')).toBe('Release plan');
    button('Add note').focus();
    await key(button('Add note'), 'ArrowRight');
    expect(document.activeElement).toBe(button('Zoom in'));
    await key(button('Zoom in'), 'End');
    expect(document.activeElement).toBe(button('Reset view'));
    await key(button('Reset view'), 'Home');
    expect(document.activeElement).toBe(button('Add box'));
  });

  it('zooms and pans from buttons and keys', async () => {
    const { el, button, key, fixture } = await render();
    const view = () => el.querySelector('svg.bx-board-card-board')!.getAttribute('viewBox');
    const start = view();
    button('Zoom in').click();
    await fixture.whenStable();
    expect(view()).not.toBe(start);
    button('Reset view').click();
    await fixture.whenStable();
    expect(view()).toBe(start);
    await key(el.querySelector('svg.bx-board-card-board')!, 'ArrowLeft');
    expect(view()).not.toBe(start);
  });

  it('is read-only on request: no edit controls, keys change nothing', async () => {
    const { el, node, key, host, fixture } = await render();
    host.surface.set(board({ readOnly: true }));
    await fixture.whenStable();
    expect([...el.querySelectorAll('button')].map((b) => b.textContent?.trim())).not.toContain(
      'Add box',
    );
    await key(node('a'), 'ArrowRight');
    await key(node('a'), ' ');
    expect(host.ops).toEqual([]);
    expect(node('a').getAttribute('aria-pressed')).toBeNull();
  });

  it('takes Italian labels, shows hostile text as text and a fallback for another payload', async () => {
    const { el, host, fixture } = await render();
    host.labels.set({ addBox: 'Aggiungi riquadro', box: 'Riquadro' });
    host.surface.set(board({ title: '<img src=x onerror=alert(1)>' }));
    await fixture.whenStable();
    expect(el.textContent).toContain('Aggiungi riquadro');
    expect(el.querySelector('[data-board-id="a"]')!.getAttribute('aria-label')).toContain(
      'Riquadro',
    );
    expect(el.querySelector('img')).toBeNull();
    host.surface.set({ version: 1, component: 'nerv-choice-card', props: {} });
    await fixture.whenStable();
    expect(el.textContent).toContain('Invalid surface');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" (answered)="answers.push($event)" />`,
})
class RendererHost {
  readonly surface = board();
  readonly answers: unknown[] = [];
}

describe('bx-surface board (F-021-T07)', () => {
  it('renders the board card and emits its operations with the component', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('[data-board-id="b"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }),
    );
    expect(fixture.componentInstance.answers).toEqual([
      { component: 'nerv-board-card', answer: { op: 'move', by: 'owner', id: 'b', x: 220, y: 30 } },
    ]);
  });
});

// F-054-T01, T02: version 2 of the board, with a free text label and a project card.
const boardV2 = (patch: Record<string, unknown> = {}) => {
  const b = board(patch);
  return {
    ...b,
    version: 2,
    props: {
      ...b.props,
      items: [
        ...b.props.items,
        { id: 't', kind: 'text', x: 20, y: 360, w: 160, h: 40, label: 'Core' },
        {
          id: 'p',
          kind: 'project',
          x: 220,
          y: 260,
          w: 200,
          h: 100,
          label: 'Relay',
          icon: '📡',
          description: 'Sends the morning notes',
        },
      ],
    },
  };
};
const propsV2 = () => (validateSurfaceResult(boardV2()) as { surface: BoardSurface }).surface.props;

describe('board surface version 2 (F-054-T01, T02)', () => {
  it('has a version 2 schema with the new kinds and fields', () => {
    expect(boardSurfaceSchemaV2.properties.version).toEqual({ const: 2 });
    const item = boardSurfaceSchemaV2.properties.props.properties.items.items;
    expect(item.properties.kind.enum).toEqual([
      'box',
      'note',
      'group',
      'text',
      'project',
      'ellipse',
      'line',
      'image',
      'stroke',
    ]);
    expect(Object.keys(item.properties)).toEqual(expect.arrayContaining(['icon', 'description']));
  });

  it('accepts text and project items on a version 2 board, and keeps version 1 frozen', () => {
    const r = validateSurfaceResult(boardV2());
    expect(r.ok && r.surface).toEqual(boardV2());
    expect(validateSurfaceResult({ ...boardV2(), version: 1 }).ok).toBe(false);
    expect(
      validateSurfaceResult({ ...board(), component: 'nerv-status-card', version: 2 }).ok,
    ).toBe(false);
  });

  it.each([
    ['an icon on a box', { kind: 'box', icon: '📡' }],
    ['a description on a text', { kind: 'text', description: 'x' }],
    ['an icon over 16 characters', { kind: 'project', icon: 'x'.repeat(17) }],
    ['a description over 500 characters', { kind: 'project', description: 'x'.repeat(501) }],
  ])('rejects %s', (_, patch) => {
    const b = boardV2();
    b.props.items.push({ id: 'x', x: 0, y: 0, w: 80, h: 40, label: 'X', ...patch } as never);
    expect(validateSurfaceResult(b).ok).toBe(false);
  });

  it('resizes any item and describes a project card; version 1 refuses both', () => {
    const ops: BoardOp[] = [
      { op: 'resize', by: 'owner', id: 'a', w: 180, h: 90 },
      { op: 'describe', by: 'agent', id: 'p', description: 'Sends the evening notes' },
    ];
    const r = applyBoardOps(propsV2(), ops, 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.props.items.find((i) => i.id === 'a')).toMatchObject({ w: 180, h: 90 });
    expect(r.props.items.find((i) => i.id === 'p')!.description).toBe('Sends the evening notes');
    expect(applyBoardOps(props(), [ops[0]!]).ok).toBe(false);
  });

  it.each([
    ['a size below 20', { op: 'resize', by: 'owner', id: 'a', w: 10, h: 40 }],
    ['a resize of a missing item', { op: 'resize', by: 'owner', id: 'zz', w: 40, h: 40 }],
    ['a description of a box', { op: 'describe', by: 'owner', id: 'a', description: 'x' }],
    [
      'a project card added to a version 1 board',
      {
        op: 'add',
        by: 'owner',
        item: { id: 'q', kind: 'project', x: 0, y: 0, w: 40, h: 40, label: '' },
      },
    ],
  ])('refuses %s', (what, op) => {
    const r = what.includes('version 1')
      ? applyBoardOps(props(), [op])
      : applyBoardOps(propsV2(), [op], 2);
    expect(r.ok).toBe(false);
  });
});

describe('bx-board-card version 2 (F-054-T01, T02)', () => {
  async function renderV2() {
    const r = await render();
    r.fixture.componentInstance.surface.set(boardV2());
    await r.fixture.whenStable();
    return r;
  }

  it('names a text label and a project card by their words, and draws the project icon and description', async () => {
    const { node } = await renderV2();
    expect(node('t').getAttribute('aria-label')).toBe('Text: Core');
    expect(node('p').getAttribute('aria-label')).toBe('Project: Relay');
    expect(node('p').getAttribute('aria-description')).toBe('Sends the morning notes');
    expect(node('p').querySelector('.bx-board-card-project-icon')!.textContent).toBe('📡');
    expect(node('p').querySelector('.bx-board-card-project-description')!.textContent).toBe(
      'Sends the morning notes',
    );
  });

  it('resizes by Alt with arrow keys, describes a project card by D, adds a text and a project', async () => {
    const { el, node, key, button, host, fixture } = await renderV2();
    await key(node('a'), 'ArrowRight', { altKey: true });
    await key(node('a'), 'ArrowDown', { altKey: true, shiftKey: true });
    expect(host.ops).toEqual([
      { op: 'resize', by: 'owner', id: 'a', w: 130, h: 60 },
      { op: 'resize', by: 'owner', id: 'a', w: 130, h: 110 },
    ]);
    expect(node('a').querySelector('rect')!.getAttribute('width')).toBe('130');
    await key(node('p'), 'd');
    const field = el.querySelector<HTMLInputElement>('input.bx-board-card-label-field')!;
    expect(field.value).toBe('Sends the morning notes');
    field.value = 'Sends notes';
    field.dispatchEvent(new Event('input'));
    await key(field, 'Enter');
    expect(host.ops.at(-1)).toEqual({
      op: 'describe',
      by: 'owner',
      id: 'p',
      description: 'Sends notes',
    });
    button('Add text').click();
    button('Add project').click();
    await fixture.whenStable();
    expect(host.ops.slice(-2).map((o) => o.op === 'add' && o.item.kind)).toEqual([
      'text',
      'project',
    ]);
  });

  it('shows a resize handle on a selected item only, and no version 2 controls on a version 1 board', async () => {
    const { el, node, key, button, fixture, host } = await renderV2();
    expect(el.querySelector('.bx-board-card-handle')).toBeNull();
    await key(node('a'), ' ');
    expect(el.querySelector('[data-handle-for="a"]')).not.toBeNull();
    host.surface.set(board());
    await fixture.whenStable();
    expect(button('Add text')).toBeUndefined();
    await key(node('a'), ' ');
    expect(el.querySelector('.bx-board-card-handle')).toBeNull();
    await key(node('a'), 'ArrowRight', { altKey: true });
    expect(host.ops.filter((o) => o.op === 'resize')).toEqual([]);
  });
});

describe('board arrows (F-054-T03)', () => {
  const withArrow = (link: Record<string, unknown>) => ({
    ...boardV2(),
    props: { ...boardV2().props, links: [{ id: 'l1', from: 'a', to: 'b', ...link }] },
  });

  it('accepts a style and sides on a version 2 board only', () => {
    const ok = withArrow({ style: 'dashed', fromSide: 'e', toSide: 'w' });
    expect(validateSurfaceResult(ok).ok).toBe(true);
    expect(validateSurfaceResult({ ...ok, version: 1 }).ok).toBe(false);
    expect(validateSurfaceResult(withArrow({ style: 'wavy' })).ok).toBe(false);
    expect(validateSurfaceResult(withArrow({ toSide: 'up' })).ok).toBe(false);
  });

  it('sets a style and a side by the arrow operation and clears a side with null', () => {
    const r = applyBoardOps(
      propsV2(),
      [
        { op: 'arrow', by: 'owner', id: 'l1', style: 'dotted', toSide: 'w' },
        { op: 'arrow', by: 'owner', id: 'l1', fromSide: 'e' },
        { op: 'arrow', by: 'owner', id: 'l1', toSide: null },
      ],
      2,
    );
    expect(r.ok && r.props.links[0]).toEqual({
      id: 'l1',
      from: 'a',
      to: 'b',
      label: 'then',
      style: 'dotted',
      fromSide: 'e',
      by: 'agent',
    });
  });

  it.each([
    ['an arrow operation that changes nothing', { op: 'arrow', by: 'owner', id: 'l1' }],
    ['an arrow operation on an item', { op: 'arrow', by: 'owner', id: 'a', style: 'dashed' }],
    ['an unknown side', { op: 'arrow', by: 'owner', id: 'l1', toSide: 'up' }],
  ])('refuses %s', (_, op) => {
    expect(applyBoardOps(propsV2(), [op], 2).ok).toBe(false);
    expect(
      applyBoardOps(props(), [{ op: 'arrow', by: 'owner', id: 'l1', style: 'dashed' }]).ok,
    ).toBe(false);
  });

  it('draws the line pattern, tells the style in the connections list and sets style and sides from its selects', async () => {
    const { el, fixture, host } = await render();
    host.surface.set(withArrow({ style: 'dashed' }));
    await fixture.whenStable();
    const line = el.querySelector('line.bx-board-card-link')!;
    expect(line.getAttribute('stroke-dasharray')).toBe('8 5');
    const item = el.querySelector('.bx-board-card-connections li')!;
    expect(item.querySelector('legend')!.textContent!.trim()).toBe('Draft → Review, dashed');
    const [style, from] = [...item.querySelectorAll('select')];
    style!.value = 'dotted';
    style!.dispatchEvent(new Event('change'));
    from!.value = 'e';
    from!.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.ops).toEqual([
      { op: 'arrow', by: 'owner', id: 'l1', style: 'dotted' },
      { op: 'arrow', by: 'owner', id: 'l1', fromSide: 'e' },
    ]);
    expect(line.getAttribute('x1')).toBe('140');
    expect(line.getAttribute('y1')).toBe('70');
  });
});

describe('board ellipses, lines and lasso (F-054-T05)', () => {
  const withShapes = () => {
    const b = boardV2();
    return {
      ...b,
      props: {
        ...b.props,
        items: [
          ...b.props.items,
          { id: 'o', kind: 'ellipse', x: 460, y: 40, w: 120, h: 80, label: 'Cloud' },
          { id: 'r', kind: 'line', x: 460, y: 200, w: -100, h: 0, label: '', style: 'dashed' },
        ],
      },
    };
  };
  const shapeProps = () =>
    (validateSurfaceResult(withShapes()) as { surface: BoardSurface }).surface.props;

  it('accepts an ellipse and a line drawn either way, with a style, on a version 2 board only', () => {
    const r = validateSurfaceResult(withShapes());
    expect(r.ok && r.surface).toEqual(withShapes());
    expect(validateSurfaceResult({ ...withShapes(), version: 1 }).ok).toBe(false);
    const item = boardSurfaceSchemaV2.properties.props.properties.items.items;
    expect(item.properties.style.enum).toEqual(['solid', 'dashed', 'dotted']);
  });

  it.each([
    ['a line shorter than 20', { id: 'x', kind: 'line', x: 0, y: 0, w: 10, h: -10, label: '' }],
    ['a negative size on a box', { id: 'x', kind: 'box', x: 0, y: 0, w: -40, h: 40, label: '' }],
    [
      'a style on an ellipse',
      { id: 'x', kind: 'ellipse', x: 0, y: 0, w: 40, h: 40, label: '', style: 'solid' },
    ],
    [
      'an unknown line style',
      { id: 'x', kind: 'line', x: 0, y: 0, w: 40, h: 0, label: '', style: 'wavy' },
    ],
  ])('rejects %s', (_, item) => {
    const b = withShapes();
    b.props.items.push(item as never);
    expect(validateSurfaceResult(b).ok).toBe(false);
  });

  it('refuses a link to a line', () => {
    const b = withShapes();
    expect(
      validateSurfaceResult({
        ...b,
        props: { ...b.props, links: [{ id: 'k', from: 'a', to: 'r' }] },
      }).ok,
    ).toBe(false);
    expect(
      applyBoardOps(
        shapeProps(),
        [{ op: 'connect', by: 'owner', link: { id: 'k', from: 'o', to: 'r' } }],
        2,
      ).ok,
    ).toBe(false);
  });

  it('moves a line, moves its end either way by resize and sets its style by the arrow operation', () => {
    const r = applyBoardOps(
      shapeProps(),
      [
        { op: 'move', by: 'owner', id: 'r', x: 500, y: 220 },
        { op: 'resize', by: 'owner', id: 'r', w: -60, h: -80 },
        { op: 'arrow', by: 'agent', id: 'r', style: 'dotted' },
        { op: 'resize', by: 'owner', id: 'o', w: 150, h: 90 },
      ],
      2,
    );
    expect(r.ok && r.props.items.find((i) => i.id === 'r')).toMatchObject({
      x: 500,
      y: 220,
      w: -60,
      h: -80,
      style: 'dotted',
    });
    expect(r.ok && r.props.items.find((i) => i.id === 'o')).toMatchObject({ w: 150, h: 90 });
  });

  it.each([
    ['a line end too near its start', { op: 'resize', by: 'owner', id: 'r', w: 5, h: 5 }],
    ['a negative size on an ellipse', { op: 'resize', by: 'owner', id: 'o', w: -40, h: 40 }],
    ['a side on a line', { op: 'arrow', by: 'owner', id: 'r', style: 'solid', toSide: 'n' }],
    ['a line without a style', { op: 'arrow', by: 'owner', id: 'r', fromSide: 'e' }],
  ])('refuses %s', (_, op) => {
    expect(applyBoardOps(shapeProps(), [op], 2).ok).toBe(false);
  });

  it('draws an ellipse and a styled line named in words; adds both, moves a line end by Alt with arrows, S steps its style', async () => {
    const { el, node, key, button, host, fixture } = await render();
    host.surface.set(withShapes());
    await fixture.whenStable();
    expect(node('o').getAttribute('aria-label')).toBe('Ellipse: Cloud');
    expect(node('o').querySelector('ellipse')!.getAttribute('rx')).toBe('60');
    expect(node('r').getAttribute('aria-label')).toBe('Line, dashed');
    const stroke = node('r').querySelector('line.bx-board-card-stroke')!;
    expect(stroke.getAttribute('stroke-dasharray')).toBe('8 5');
    expect(stroke.getAttribute('x2')).toBe('360');
    await key(node('r'), 'ArrowUp', { altKey: true });
    await key(node('r'), 's');
    expect(host.ops).toEqual([
      { op: 'resize', by: 'owner', id: 'r', w: -100, h: -10 },
      { op: 'arrow', by: 'owner', id: 'r', style: 'dotted' },
    ]);
    expect(node('r').getAttribute('aria-label')).toBe('Line, dotted');
    await key(node('r'), 'ArrowRight');
    expect(host.ops.at(-1)).toEqual({ op: 'move', by: 'owner', id: 'r', x: 470, y: 200 });
    button('Add ellipse').click();
    button('Add line').click();
    await fixture.whenStable();
    expect(host.ops.slice(-2).map((o) => o.op === 'add' && o.item.kind)).toEqual([
      'ellipse',
      'line',
    ]);
    const lasso = el.querySelector<HTMLButtonElement>('bx-icon-button button')!;
    expect(lasso.getAttribute('aria-label') ?? lasso.textContent).toContain('Lasso');
    expect(lasso.getAttribute('aria-pressed')).toBe('false');
    lasso.click();
    await fixture.whenStable();
    expect(lasso.getAttribute('aria-pressed')).toBe('true');
  });
});

// F-080-T01: an invented picture on a version 2 board.
describe('board image item (F-080-T01)', () => {
  const photo = {
    id: 'p',
    kind: 'image',
    x: 10,
    y: 20,
    w: 120,
    h: 90,
    label: '',
    imageUrl: '/images/bed.png',
    alt: 'Photo of the garden bed',
  };
  const v2 = (items: unknown[] = [photo]) => ({
    version: 2,
    component: 'nerv-board-card',
    props: { title: 'Garden', readOnly: false, items, links: [] },
  });
  const v2Props = () => (validateSurfaceResult(v2()) as { surface: BoardSurface }).surface.props;

  it('accepts an image item in version 2 and keeps its source and alt text', () => {
    const r = validateSurfaceResult(v2());
    expect(r.ok && r.surface).toEqual(v2());
  });

  it.each([
    ['version 1', { ...v2(), version: 1 }],
    ['no alt text', v2([{ ...photo, alt: undefined }])],
    ['an empty alt text', v2([{ ...photo, alt: '' }])],
    ['no source', v2([{ ...photo, imageUrl: undefined }])],
    ['an absolute source', v2([{ ...photo, imageUrl: 'https://example.test/a.png' }])],
    [
      'a source that leads elsewhere by a backslash',
      v2([{ ...photo, imageUrl: '/\\evil.test/a.png' }]),
    ],
    ['a `src` in place of the address', v2([{ ...photo, imageUrl: undefined, src: '/a.png' }])],
    ['a data source', v2([{ ...photo, imageUrl: 'data:image/png;base64,AAAA' }])],
    [
      'a source on a box',
      v2([
        { ...photo, kind: 'box' },
        { ...photo, id: 'q', alt: undefined },
      ]),
    ],
    ['an alt text on a note', v2([{ ...photo, id: 'q', kind: 'note', imageUrl: undefined }])],
    ['a size under 20', v2([{ ...photo, w: 10 }])],
  ])('rejects %s', (_, surface) => {
    expect(validateSurfaceResult(JSON.parse(JSON.stringify(surface))).ok).toBe(false);
  });

  it('takes the consumer pattern for the source', () => {
    const surface = v2([{ ...photo, imageUrl: 'data:image/png;base64,AAAA' }]);
    expect(validateSurfaceResult(surface, { imageUrlPattern: /^data:image\// }).ok).toBe(true);
  });

  it('removes an image with its links, and only an image', () => {
    const base = v2Props();
    const withBox = {
      ...base,
      items: [
        ...base.items,
        { id: 'b', kind: 'box' as const, x: 0, y: 0, w: 40, h: 40, label: '' },
      ],
      links: [{ id: 'k', from: 'p', to: 'b' }],
    };
    const r = applyBoardOps(withBox, [{ op: 'remove', by: 'owner', id: 'p' }], 2);
    expect(r.ok && r.props.items.map((i) => i.id)).toEqual(['b']);
    expect(r.ok && r.props.links).toEqual([]);
    expect(applyBoardOps(withBox, [{ op: 'remove', by: 'owner', id: 'b' }], 2).ok).toBe(false);
    expect(applyBoardOps(withBox, [{ op: 'remove', by: 'owner', id: 'p' }], 1).ok).toBe(false);
  });

  it('refuses a label on an image: its alt text is its name', () => {
    const r = applyBoardOps(v2Props(), [{ op: 'label', by: 'agent', id: 'p', label: 'Bed 2' }], 2);
    expect(r).toEqual({
      ok: false,
      reason: 'Invalid operation: an image item has an alt text, not a label.',
    });
  });

  it('adds and moves an image like any item; version 1 refuses it', () => {
    const added = applyBoardOps(
      { ...v2Props(), items: [] },
      [{ op: 'add', by: 'agent', item: photo as never }],
      2,
    );
    expect(added.ok && added.props.items).toEqual([{ ...photo, by: 'agent' }]);
    const moved = applyBoardOps(
      v2Props(),
      [
        { op: 'move', by: 'owner', id: 'p', x: 40, y: 50 },
        { op: 'resize', by: 'owner', id: 'p', w: 200, h: 100 },
      ],
      2,
    );
    expect(moved.ok && moved.props.items[0]).toMatchObject({ x: 40, y: 50, w: 200, h: 100 });
    expect(
      applyBoardOps(
        { ...v2Props(), items: [] },
        [{ op: 'add', by: 'agent', item: photo as never }],
        1,
      ).ok,
    ).toBe(false);
  });

  it('is in the version 2 JSON schema and not in version 1', () => {
    const item = boardSurfaceSchemaV2.properties.props.properties.items.items;
    expect(item.properties.kind.enum).toContain('image');
    expect(item.properties).toHaveProperty('imageUrl');
    expect(item.properties).toHaveProperty('alt');
    expect(new RegExp(item.properties.imageUrl.pattern).test('/images/bed.png')).toBe(true);
    expect(new RegExp(item.properties.imageUrl.pattern).test('//evil.test/a.png')).toBe(false);
  });

  it('draws the picture named by its alt text and moves by keyboard', async () => {
    const { el, node, key, host, fixture } = await render();
    host.surface.set(v2());
    await fixture.whenStable();
    expect(node('p').getAttribute('aria-label')).toBe('Image: Photo of the garden bed');
    expect(node('p').querySelector('image')!.getAttribute('href')).toBe('/images/bed.png');
    expect(el.querySelector('.bx-board-card-toolbar')!.textContent).not.toContain('image');
    await key(node('p'), 'ArrowRight');
    expect(host.ops).toEqual([{ op: 'move', by: 'owner', id: 'p', x: 20, y: 20 }]);
  });

  it('opens no label editor on a picture, and tells it by its alt text in the Connections list', async () => {
    const { el, node, key, host, fixture } = await render();
    const box = { id: 'b', kind: 'box', x: 200, y: 20, w: 40, h: 40, label: 'Bed' };
    const surface = v2([photo, box]);
    host.surface.set({
      ...surface,
      props: { ...surface.props, links: [{ id: 'k', from: 'p', to: 'b' }] as never },
    });
    await fixture.whenStable();
    expect(el.textContent).toContain('Photo of the garden bed → Bed');
    const fields = el.querySelectorAll('input').length;
    await key(node('p'), 'Enter');
    expect(el.querySelectorAll('input').length).toBe(fields);
    await key(node('b'), 'Enter');
    expect(el.querySelectorAll('input').length).toBe(fields + 1);
  });

  // F-080-T02
  it('refuses a picture with a label of its own, on a surface and in an added item', () => {
    const labelled = { ...photo, label: 'Bed 2' };
    const reason = 'Invalid surface props: an image item has an alt text, not a label.';
    expect(validateSurfaceResult(v2([labelled]))).toMatchObject({ ok: false, reason });
    expect(
      applyBoardOps(
        { ...v2Props(), items: [] },
        [{ op: 'add', by: 'agent', item: labelled as never }],
        2,
      ),
    ).toEqual({ ok: false, reason });
  });

  describe('removed by the owner (F-080-T02)', () => {
    const surface = (readOnly = false) => {
      const box = { id: 'b', kind: 'box', x: 200, y: 20, w: 40, h: 40, label: 'Bed' };
      const s = v2([photo, box]);
      const links = [{ id: 'k', from: 'p', to: 'b', color: 'green' }];
      return { ...s, props: { ...s.props, readOnly, links } };
    };
    const open = async (readOnly = false) => {
      const r = await render();
      r.host.surface.set(surface(readOnly));
      await r.fixture.whenStable();
      document.body.append(r.el);
      const removers = () => [
        ...r.el.querySelectorAll<HTMLButtonElement>('.bx-board-card-connections button'),
      ];
      return { ...r, removers };
    };
    type Opened = Awaited<ReturnType<typeof open>>;
    const expectRemoved = ({ el, node, host }: Opened) => {
      expect(host.ops).toEqual([{ op: 'remove', by: 'owner', id: 'p' }]);
      expect(node('p')).toBeNull();
      expect(node('b')).not.toBeNull();
      expect(el.querySelectorAll('.bx-board-card-link')).toHaveLength(0);
      expect(document.activeElement).toBe(el.querySelector('svg.bx-board-card-board'));
    };

    it.each(['Delete', 'Backspace'])(
      '%s on the focused picture takes it and its arrows off',
      async (k) => {
        const r = await open();
        r.node('p').focus();
        await r.key(r.node('p'), k);
        expectRemoved(r);
      },
    );

    it('a button named after its alt text in the Connections list does the same', async () => {
      const r = await open();
      expect(r.removers().map((b) => b.getAttribute('aria-label'))).toEqual([
        'Remove image: Photo of the garden bed',
      ]);
      r.removers()[0]!.focus();
      r.removers()[0]!.click();
      await r.fixture.whenStable();
      expectRemoved(r);
      expect(r.removers()).toEqual([]);
    });

    it('a removed picture is no longer selected', async () => {
      const r = await open();
      await r.key(r.node('p'), ' ');
      await r.key(r.node('p'), 'Delete');
      expect(r.button('Group').disabled).toBe(true);
    });

    it('takes no other item off', async () => {
      const r = await open();
      await r.key(r.node('b'), 'Delete');
      await r.key(r.node('b'), 'Backspace');
      expect(r.host.ops).toEqual([]);
      expect(r.node('b')).not.toBeNull();
    });

    it('neither shows nor works on a read-only board', async () => {
      const r = await open(true);
      expect(r.el.querySelector('.bx-board-card-connections-panel')).not.toBeNull();
      expect(r.removers()).toEqual([]);
      await r.key(r.node('p'), 'Delete');
      expect(r.host.ops).toEqual([]);
      expect(r.node('p')).not.toBeNull();
    });
  });
});
