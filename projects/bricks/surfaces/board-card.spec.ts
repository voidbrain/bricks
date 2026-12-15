import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxBoardCard,
  BxSurface,
  applyBoardOps,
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
    expect(el.querySelectorAll('line.link')).toHaveLength(1);
    expect(el.querySelector('.connections')?.textContent).toContain('Draft → Review: then');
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
    expect(el.querySelectorAll('line.link')).toHaveLength(2);
  });

  it('groups the selected items, labels by Enter, adds a box and a note', async () => {
    const { el, node, key, button, host, fixture } = await render();
    await key(node('n'), ' ');
    button('Group').click();
    await fixture.whenStable();
    expect(host.ops.slice(-2).map((o) => o.op)).toEqual(['add', 'group']);
    await key(node('n'), 'Enter');
    const field = el.querySelector<HTMLInputElement>('input.label-field')!;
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

  it('zooms and pans from buttons and keys', async () => {
    const { el, button, key, fixture } = await render();
    const view = () => el.querySelector('svg.board')!.getAttribute('viewBox');
    const start = view();
    button('Zoom in').click();
    await fixture.whenStable();
    expect(view()).not.toBe(start);
    button('Reset view').click();
    await fixture.whenStable();
    expect(view()).toBe(start);
    await key(el.querySelector('svg.board')!, 'ArrowLeft');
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

// F-043-T03: an invented wiring diagram on board format version 2.
const wiring = {
  version: 2,
  component: 'nerv-board-card',
  props: {
    title: 'Wiring',
    readOnly: false,
    items: [
      {
        id: 'fc',
        kind: 'box',
        x: 0,
        y: 0,
        w: 120,
        h: 80,
        label: 'Controller',
        pads: [{ id: 'tx', label: 'TX', side: 'right', tone: 'ok' }],
      },
      {
        id: 'rx',
        kind: 'box',
        x: 300,
        y: 0,
        w: 120,
        h: 80,
        label: 'Receiver',
        tone: 'danger',
        pads: [{ id: 'in', label: 'IN', side: 'left' }],
      },
    ],
    links: [{ id: 'w1', from: 'fc', to: 'rx', fromPad: 'tx', toPad: 'in', tone: 'warn' }],
  },
};

describe('bx-board-card wiring, board version 2 (F-043-T03)', () => {
  it('draws labelled pads, a wire from pad to pad and a tone per box, pad and wire, named for screen readers', async () => {
    const { el, node, host, fixture } = await render();
    host.surface.set(wiring);
    await fixture.whenStable();
    const pads = [...el.querySelectorAll('.pad')];
    expect(pads.map((p) => p.textContent?.trim())).toEqual(['TX', 'IN']);
    expect(pads[0].getAttribute('data-tone')).toBe('ok');
    expect(node('rx').getAttribute('data-tone')).toBe('danger');
    expect(node('rx').getAttribute('aria-label')).toBe('Box: Receiver, danger, pads IN');
    const wire = el.querySelector('line.link')!;
    expect(wire.getAttribute('data-tone')).toBe('warn');
    expect([wire.getAttribute('x1'), wire.getAttribute('y1')]).toEqual(['120', '40']);
    expect([wire.getAttribute('x2'), wire.getAttribute('y2')]).toEqual(['300', '40']);
    expect(el.querySelector('.connections')?.textContent).toContain('Controller TX → Receiver IN');
  });

  it('keeps the wire on its pads when a box moves', async () => {
    const { el, node, key, host, fixture } = await render();
    host.surface.set(wiring);
    await fixture.whenStable();
    await key(node('rx'), 'ArrowDown');
    const wire = el.querySelector('line.link')!;
    expect([wire.getAttribute('x2'), wire.getAttribute('y2')]).toEqual(['300', '50']);
    expect(host.ops).toEqual([{ op: 'move', by: 'owner', id: 'rx', x: 300, y: 10 }]);
  });
});

// F-080-T01: an invented mood board with one picture.
const mood = {
  version: 2,
  component: 'nerv-board-card',
  props: {
    title: 'Mood',
    readOnly: false,
    items: [
      {
        id: 'pic',
        kind: 'image',
        x: 0,
        y: 0,
        w: 160,
        h: 120,
        label: 'Morning light',
        imageUrl: '/media/ridge.jpg',
        alt: 'A ridge at dawn',
      },
    ],
    links: [],
  },
};

describe('bx-board-card image item, board version 2 (F-080-T01)', () => {
  it('draws the picture in its box, named by its alt text and caption', async () => {
    const { node, host, fixture } = await render();
    host.surface.set(mood);
    await fixture.whenStable();
    const picture = node('pic').querySelector('image.picture')!;
    expect(picture.getAttribute('href')).toBe('/media/ridge.jpg');
    expect([picture.getAttribute('width'), picture.getAttribute('height')]).toEqual(['156', '116']);
    expect(node('pic').getAttribute('aria-label')).toBe('Image: A ridge at dawn, Morning light');
    expect(node('pic').querySelector('foreignObject')).toBeNull();
  });

  it('moves the image by arrow keys and emits the move', async () => {
    const { node, key, host, fixture } = await render();
    host.surface.set(mood);
    await fixture.whenStable();
    await key(node('pic'), 'ArrowRight');
    expect(host.ops).toEqual([{ op: 'move', by: 'owner', id: 'pic', x: 10, y: 0 }]);
    expect(node('pic').querySelector('image')!.getAttribute('x')).toBe('12');
  });

  it('shows the fallback for an image whose source is not allowed', async () => {
    const { el, host, fixture } = await render();
    const bad = structuredClone(mood);
    bad.props.items[0]!.imageUrl = 'https://x.example/a.jpg';
    host.surface.set(bad);
    await fixture.whenStable();
    expect(el.querySelector('image')).toBeNull();
    expect(el.textContent).toContain('Invalid surface');
  });
});
