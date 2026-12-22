import { TestBed } from '@angular/core/testing';
import {
  BxBoardCard,
  applyBoardOps,
  boardSurfaceSchemaV2,
  validateSurfaceResult,
  type BoardOp,
  type BoardSurface,
} from './public-api';

// F-054-T06: an invented map of parts, its arrows coloured by kind.
const map = (props: Record<string, unknown> = {}) => ({
  version: 2,
  component: 'nerv-board-card',
  props: {
    title: 'Map of parts',
    readOnly: false,
    items: [
      { id: 'a', kind: 'box', x: 0, y: 0, w: 100, h: 40, label: 'Rules' },
      { id: 'b', kind: 'box', x: 200, y: 0, w: 100, h: 40, label: 'Screens' },
      { id: 'c', kind: 'box', x: 400, y: 0, w: 100, h: 40, label: 'Garden' },
      { id: 'l', kind: 'line', x: 0, y: 90, w: 300, h: 0, label: '' },
    ],
    links: [
      { id: 'ab', from: 'a', to: 'b', color: 'green' },
      { id: 'bc', from: 'b', to: 'c', color: 'orange', style: 'dashed' },
      { id: 'ca', from: 'c', to: 'a' },
    ],
    legend: [{ color: 'green', label: 'Rules for each part' }],
    ...props,
  },
});
const props = () => (validateSurfaceResult(map()) as { surface: BoardSurface }).surface.props;
const link = (patch: Record<string, unknown>) =>
  map({ links: [{ id: 'ab', from: 'a', to: 'b', ...patch }], legend: [] });

describe('board arrow colours (F-054-T06)', () => {
  it('accepts named colours and a legend on a version 2 board, and returns them', () => {
    const r = validateSurfaceResult(map());
    expect(r.ok && r.surface).toEqual(map());
  });

  it('leaves a board without colours as it was: no legend is added', () => {
    const old = map({ links: [{ id: 'ab', from: 'a', to: 'b' }] });
    delete (old.props as Record<string, unknown>)['legend'];
    const r = validateSurfaceResult(old);
    expect(r.ok && r.surface).toEqual(old);
  });

  it.each([
    ['a free colour', link({ color: '#ff0000' })],
    ['a token name', link({ color: 'var(--bx-ok)' })],
    ['an unknown name', link({ color: 'brown' })],
    ['a legend for an unknown colour', map({ legend: [{ color: 'brown', label: 'x' }] })],
    ['an empty legend text', map({ legend: [{ color: 'green', label: '' }] })],
    [
      'a legend text over 80 characters',
      map({ legend: [{ color: 'green', label: 'x'.repeat(81) }] }),
    ],
    [
      'one colour twice in the legend',
      map({
        legend: [
          { color: 'green', label: 'x' },
          { color: 'green', label: 'y' },
        ],
      }),
    ],
    [
      'a colour on a line item',
      map({ items: [{ ...map().props.items[3], color: 'green' }], links: [] }),
    ],
  ])('refuses %s', (_, surface) => {
    expect(validateSurfaceResult(surface).ok).toBe(false);
  });

  it('keeps version 1 and the wiring board without colours or a legend', () => {
    const v1 = { ...map(), version: 1 };
    v1.props.items = v1.props.items.slice(0, 3);
    expect(
      validateSurfaceResult({ ...v1, props: { ...v1.props, links: [], legend: undefined } }).ok,
    ).toBe(false);
    const plain = { title: 'Map', readOnly: false, items: v1.props.items, links: [] };
    expect(validateSurfaceResult({ ...v1, props: plain }).ok).toBe(true);
    const op = { op: 'legend', by: 'owner', color: 'green', label: 'x' };
    for (const version of [1, 'wiring'] as const)
      expect(applyBoardOps(plain as BoardSurface['props'], [op], version).ok).toBe(false);
  });

  it('names the same colours in the schema', () => {
    const p = boardSurfaceSchemaV2.properties.props.properties as unknown as {
      links: { items: { properties: { color: { enum: string[] } } } };
      legend: { items: { properties: { color: { enum: string[] } } } };
    };
    const names = [
      'green',
      'orange',
      'blue',
      'violet',
      'neutral',
      'red',
      'teal',
      'pink',
      'yellow',
      'lime',
      'strong',
    ];
    expect(p.links.items.properties.color.enum).toEqual(names);
    expect(p.legend.items.properties.color.enum).toEqual(names);
  });

  it('sets a colour by the arrow operation and takes it off with null', () => {
    const set = applyBoardOps(props(), [{ op: 'arrow', by: 'owner', id: 'ca', color: 'blue' }], 2);
    expect(set.ok && set.props.links[2]).toEqual({ id: 'ca', from: 'c', to: 'a', color: 'blue' });
    const off = applyBoardOps(props(), [{ op: 'arrow', by: 'owner', id: 'ab', color: null }], 2);
    expect(off.ok && off.props.links[0]).toEqual({ id: 'ab', from: 'a', to: 'b' });
  });

  it('sets, changes and takes off what a colour means', () => {
    const r = applyBoardOps(
      props(),
      [
        { op: 'legend', by: 'owner', color: 'orange', label: 'Shared screens' },
        { op: 'legend', by: 'owner', color: 'green', label: 'Rules' },
      ],
      2,
    );
    expect(r.ok && r.props.legend).toEqual([
      { color: 'green', label: 'Rules' },
      { color: 'orange', label: 'Shared screens' },
    ]);
    const off = applyBoardOps(
      props(),
      [{ op: 'legend', by: 'owner', color: 'green', label: null }],
      2,
    );
    expect(off.ok && off.props.legend).toEqual([]);
  });

  it.each([
    ['a free colour', { op: 'arrow', by: 'owner', id: 'ab', color: 'rgb(1,2,3)' }],
    [
      'a colour on a line item',
      { op: 'arrow', by: 'owner', id: 'l', style: 'solid', color: 'red' },
    ],
    ['a legend without a text', { op: 'legend', by: 'owner', color: 'green' }],
    ['a legend for an unknown colour', { op: 'legend', by: 'owner', color: 'brown', label: 'x' }],
  ])('refuses an operation with %s', (_, op) => {
    expect(applyBoardOps(props(), [op], 2).ok).toBe(false);
  });
});

describe('bx-board-card arrow colours (F-054-T06)', () => {
  function mount(surface: unknown) {
    const f = TestBed.createComponent(BxBoardCard);
    f.componentRef.setInput('surface', surface);
    const ops: BoardOp[] = [];
    f.componentInstance.changed.subscribe((o) => ops.push(o));
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const texts = (s: string) => [...el.querySelectorAll(s)].map((e) => e.textContent!.trim());
    const line = (id: string) => el.querySelector<SVGLineElement>(`line[data-link-id="${id}"]`)!;
    const choose = (select: HTMLSelectElement, value: string) => {
      select.value = value;
      select.dispatchEvent(new Event('change'));
      f.detectChanges();
    };
    return { f, el, ops, texts, line, choose };
  }

  it('draws a coloured arrow and its head in one theme token, and an uncoloured one as before', () => {
    const { el, line } = mount(map());
    expect(line('ab').style.getPropertyValue('--bx-board-arrow')).toBe('var(--bx-series-green)');
    const head = (id: string) =>
      el.querySelector<SVGElement>(line(id).getAttribute('marker-end')!.slice(4, -1))!;
    expect(head('ab').style.getPropertyValue('--bx-board-arrow')).toBe('var(--bx-series-green)');
    expect(line('ca').getAttribute('data-color')).toBeNull();
    expect(line('ca').style.getPropertyValue('--bx-board-arrow')).toBe('');
    expect(head('ca').style.getPropertyValue('--bx-board-arrow')).toBe('');
  });

  it('shows a legend of the colours in use: the board text, or the colour name', () => {
    const { texts, el } = mount(
      map({
        legend: [
          { color: 'green', label: 'Rules for each part' },
          { color: 'violet', label: 'Not drawn yet' },
        ],
      }),
    );
    expect(texts('.bx-board-card-legend li')).toEqual(['Rules for each part', 'orange']);
    expect(el.querySelector('.bx-board-card-legend')!.getAttribute('aria-label')).toBe('Legend');
    // The orange arrow is dashed, so its sample is.
    const samples = [...el.querySelectorAll('.bx-board-card-swatch')];
    expect(samples.map((s) => s.getAttribute('data-style'))).toEqual(['solid', 'dashed']);
    expect(
      mount(map({ links: [], legend: [] })).el.querySelector('.bx-board-card-legend'),
    ).toBeNull();
  });

  it('draws an arrow to a group frame, on its side, with its words', () => {
    const surface = map({
      items: [
        ...map().props.items.slice(0, 1),
        { id: 'g', kind: 'group', x: 200, y: 100, w: 300, h: 200, label: 'Projects' },
      ],
      links: [{ id: 'ag', from: 'a', to: 'g', color: 'red', label: 'gives rules to', toSide: 'n' }],
      legend: [],
    });
    const { line, texts } = mount(surface);
    expect([line('ag').getAttribute('x2'), line('ag').getAttribute('y2')]).toEqual(['350', '100']);
    expect(texts('.bx-board-card-link-label')).toEqual(['gives rules to']);
    expect(texts('.bx-board-card-connection-text')).toEqual([
      'Rules → Projects: gives rules to, solid, red',
    ]);
  });

  it("lists the legend in the board's own order", () => {
    const legend = [
      { color: 'orange', label: 'Second kind' },
      { color: 'green', label: 'First kind' },
    ];
    expect(mount(map({ legend })).texts('.bx-board-card-legend li')).toEqual([
      'Second kind',
      'First kind',
    ]);
  });

  it('says the meaning of each arrow in the connections list', () => {
    expect(mount(map()).texts('.bx-board-card-connection-text')).toEqual([
      'Rules → Screens, solid, Rules for each part',
      'Screens → Garden, dashed, orange',
      'Garden → Rules, solid',
    ]);
  });

  it('shows the list on a read-only board with colours, and keeps it hidden without', () => {
    const coloured = mount(map({ readOnly: true })).el;
    expect(coloured.querySelector('details .bx-board-card-connections')!.textContent).toContain(
      'Rules → Screens, solid, Rules for each part',
    );
    expect(coloured.querySelector('select, input')).toBeNull();
    const plain = mount(
      map({ readOnly: true, links: [{ id: 'ab', from: 'a', to: 'b' }], legend: [] }),
    ).el;
    expect(plain.querySelector('details')).toBeNull();
    expect(plain.querySelector('.bx-board-card-connections.bx-sr-only')).not.toBeNull();
  });

  it('sets a colour and its meaning from the list', () => {
    const { el, ops, choose, texts, f } = mount(map());
    const colour = (n: number) =>
      el.querySelectorAll('fieldset')[n]!.querySelector<HTMLSelectElement>('[data-field="color"]')!;
    expect([...colour(2).options].map((o) => o.textContent!.trim())).toEqual([
      'None',
      'green',
      'orange',
      'blue',
      'violet',
      'neutral',
      'red',
      'teal',
      'pink',
      'yellow',
      'lime',
      'strong',
    ]);
    choose(colour(2), 'blue');
    choose(colour(0), '');
    const meaning = el.querySelector<HTMLInputElement>('input[data-legend="blue"]')!;
    meaning.value = ' Calls home ';
    meaning.dispatchEvent(new Event('change'));
    f.detectChanges();
    expect(texts('.bx-board-card-legend li')).toEqual(['Calls home', 'orange']);
    const again = el.querySelector<HTMLInputElement>('input[data-legend="blue"]')!;
    again.value = '';
    again.dispatchEvent(new Event('change'));
    expect(ops).toEqual([
      { op: 'arrow', by: 'owner', id: 'ca', color: 'blue' },
      { op: 'arrow', by: 'owner', id: 'ab', color: null },
      { op: 'legend', by: 'owner', color: 'blue', label: 'Calls home' },
      { op: 'legend', by: 'owner', color: 'blue', label: null },
    ]);
  });

  it('draws right-angle paths on a board with the diagram look, and straight lines without (F-054-T07)', () => {
    const { el, texts } = mount(map({ look: 'diagram' }));
    expect(el.querySelector('line.bx-board-card-link')).toBeNull();
    const path = el.querySelector('path[data-link-id="bc"]')!;
    expect(path.getAttribute('d')).toMatch(/^M300 [\dLQ .]*L400 \d+$/);
    expect(path.getAttribute('data-style')).toBe('dashed');
    expect(path.getAttribute('marker-end')).toContain('-orange');
    expect(texts('.bx-board-card-connection-text')).toHaveLength(3);
    expect(mount(map()).el.querySelector('path.bx-board-card-link')).toBeNull();
  });

  it('refuses an unknown look, and any on version 1 (F-054-T07)', () => {
    expect(validateSurfaceResult(map({ look: 'diagram' })).ok).toBe(true);
    expect(validateSurfaceResult(map({ look: 'fancy' })).ok).toBe(false);
    const v1 = { title: 'Map', readOnly: false, items: [], links: [], look: 'diagram' };
    expect(validateSurfaceResult({ version: 1, component: 'nerv-board-card', props: v1 }).ok).toBe(
      false,
    );
  });

  // F-054-T08
  const diagram = (props: Record<string, unknown> = {}) =>
    map({
      look: 'diagram',
      items: [
        { id: 'g', kind: 'group', x: -22, y: 100, w: 400, h: 140, label: 'Shared parts' },
        { id: 'a', kind: 'project', x: 0, y: 0, w: 120, h: 56, label: 'Rules', color: 'green' },
        {
          id: 'b',
          kind: 'project',
          x: 0,
          y: 160,
          w: 120,
          h: 56,
          label: 'Screens',
          description: 'Shared buttons',
        },
      ],
      links: [{ id: 'ab', from: 'a', to: 'b', color: 'green' }],
      ...props,
    });

  it('takes a named colour for a project card only (F-054-T08)', () => {
    expect(validateSurfaceResult(diagram()).ok).toBe(true);
    const item = (patch: Record<string, unknown>) =>
      map({ items: [{ ...map().props.items[0]!, ...patch }], links: [], legend: [] });
    expect(validateSurfaceResult(item({ kind: 'project', color: 'pink' })).ok).toBe(true);
    expect(validateSurfaceResult(item({ kind: 'project', color: '#fff' })).ok).toBe(false);
    expect(validateSurfaceResult(item({ kind: 'note', color: 'pink' })).ok).toBe(false);
  });

  it('draws a card in its colour (F-054-T08)', () => {
    const { el } = mount(diagram());
    const colour = (id: string) =>
      el
        .querySelector<SVGGElement>(`[data-board-id="${id}"]`)!
        .style.getPropertyValue('--bx-board-item');
    expect(colour('a')).toBe('var(--bx-series-green)');
    expect(colour('b')).toBe('');
  });

  it('puts a group title where no arrow or card is (F-054-T08)', () => {
    const { el } = mount(diagram());
    const x = Number(el.querySelector('.bx-board-card-group text')!.getAttribute('x'));
    const arrow = Number(
      /^M(\d+)/.exec(el.querySelector('path[data-link-id]')!.getAttribute('d')!)![1],
    );
    // Without an arrow the title starts at the left edge; this one runs through it. Clear of it by 8 units at least.
    expect(x).toBeGreaterThanOrEqual(arrow + 8);
    const old = diagram({ links: [], legend: [] });
    delete (old.props as Record<string, unknown>)['look'];
    expect(mount(old).el.querySelector('.bx-board-card-group text')!.getAttribute('x')).toBe('-14');
  });

  it('gives the diagram look its own shape, at a size that can be read (F-054-T08)', () => {
    const svg = (s: unknown) =>
      mount(s).el.querySelector<SVGSVGElement>('svg.bx-board-card-board')!;
    const look = svg(diagram());
    expect(look.classList.contains('bx-board-card-diagram')).toBe(true);
    const [, , w, h] = look.getAttribute('viewBox')!.split(' ').map(Number);
    expect(look.style.aspectRatio).toBe(`${w} / ${h}`);
    expect(look.style.minBlockSize).toBe(`${Math.round(h! * 0.7)}px`);
    expect(look.getAttribute('preserveAspectRatio')).toBe('xMidYMid slice');
    const plain = svg(map());
    expect(plain.style.aspectRatio).toBe('');
    expect(plain.getAttribute('preserveAspectRatio')).toBeNull();
  });

  it('routes the arrows after a pause in the arrow keys, not at each key (F-054-T07)', () => {
    vi.useFakeTimers();
    const { el, f } = mount(diagram());
    const path = () => el.querySelector('path[data-link-id]')!.getAttribute('d');
    const before = path();
    const item = el.querySelector<SVGGElement>('[data-board-id="b"]')!;
    for (let i = 0; i < 3; i++) {
      item.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      vi.advanceTimersByTime(100);
      f.detectChanges();
      expect(path()).toBe(before);
    }
    expect(el.querySelector('[data-board-id="b"] rect')!.getAttribute('y')).toBe('190');
    vi.advanceTimersByTime(200);
    f.detectChanges();
    expect(path()).toMatch(/ 190$/);
    vi.useRealTimers();
  });

  it('opens centred on the top card where the frame shows only a part of the board (F-054-T07)', () => {
    let measured: (width: number) => void = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(done: (e: { contentRect: { width: number } }[]) => void) {
          measured = (width) => done([{ contentRect: { width } }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const wide = diagram();
    wide.props.items = wide.props.items.map((i) => ({ ...i, x: i.id === 'b' ? 3000 : 0 }));
    const { el, f } = mount(wide);
    const left = () => {
      const [x, , w] = el
        .querySelector('svg.bx-board-card-board')!
        .getAttribute('viewBox')!
        .split(' ');
      return { x: Number(x), w: Number(w) };
    };
    const all = left();
    measured(4000);
    f.detectChanges();
    expect(left()).toEqual(all);
    measured(350);
    f.detectChanges();
    // The first card's middle is nearer the edge than half the 500 units shown: the view stops at the board's edge.
    expect(left().x).toBe(all.x - (all.w - 500) / 2);
    vi.unstubAllGlobals();
  });
});
