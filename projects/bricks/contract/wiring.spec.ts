import {
  BOARD_OP_KINDS_WIRING,
  applyBoardOps,
  boardProps,
  wiringBoardSchema,
  type BoardSurface,
} from './surface';

// F-043-T03: an invented flight controller wired to one ESC.
const wiring = (patch: Record<string, unknown> = {}): BoardSurface['props'] => ({
  title: 'Quad wiring',
  readOnly: false,
  items: [
    {
      id: 'fc',
      kind: 'box',
      x: 0,
      y: 0,
      w: 160,
      h: 120,
      label: 'Flight controller',
      pads: [
        { id: 'm1', label: 'M1', side: 'e' },
        { id: 'gnd', label: 'GND', side: 'e' },
        { id: 'bat', label: 'VBAT', side: 'w' },
      ],
    },
    {
      id: 'esc',
      kind: 'box',
      x: 300,
      y: 0,
      w: 140,
      h: 120,
      label: 'ESC',
      pads: [
        { id: 's1', label: 'S1', side: 'w' },
        { id: 'gnd', label: 'GND', side: 'w' },
      ],
    },
  ],
  links: [{ id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 's1' }],
  ...patch,
});

describe('wiring board rules (F-043-T03)', () => {
  it('accepts pads on parts and wires from pad to pad, and returns them unchanged', () => {
    expect(boardProps(wiring(), 'wiring')).toEqual(wiring());
  });

  it('keeps pads and pad ends off the sketch board of either version', () => {
    expect(() => boardProps(wiring(), 2)).toThrow();
    expect(() => boardProps(wiring({ links: [] }), 1)).toThrow();
  });

  it('refuses a wire without its two pads, a pad not on its part, a duplicate pad id and a pad on a note', () => {
    const items = wiring().items;
    expect(() =>
      boardProps(wiring({ links: [{ id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1' }] }), 'wiring'),
    ).toThrow(/toPad/);
    expect(() =>
      boardProps(
        wiring({ links: [{ id: 'w1', from: 'fc', to: 'esc', fromPad: 's1', toPad: 's1' }] }),
        'wiring',
      ),
    ).toThrow(/pad 's1' is not on item 'fc'/);
    expect(() =>
      boardProps(
        wiring({
          items: [
            { ...items[0]!, pads: [...items[0]!.pads!, { id: 'm1', label: 'M1b', side: 'n' }] },
            items[1],
          ],
        }),
        'wiring',
      ),
    ).toThrow(/pad id/);
    expect(() =>
      boardProps(
        wiring({
          items: [
            ...items,
            {
              id: 'n',
              kind: 'note',
              x: 0,
              y: 200,
              w: 160,
              h: 80,
              label: 'Check',
              pads: [{ id: 'p', label: 'P', side: 'n' }],
            },
          ],
        }),
        'wiring',
      ),
    ).toThrow(/only a part/);
    expect(() =>
      boardProps(
        wiring({
          items: [
            {
              ...items[0]!,
              pads: [{ id: 'x', label: 'X', side: 'left' }],
            },
            items[1],
          ],
          links: [],
        }),
        'wiring',
      ),
    ).toThrow(/pad side/);
  });

  it('takes only the wiring kinds of operation, through the one applyBoardOps', () => {
    expect(BOARD_OP_KINDS_WIRING).toEqual([
      'add',
      'move',
      'label',
      'resize',
      'connect',
      'pad',
      'unpad',
      'disconnect',
    ]);
    const r = applyBoardOps(
      wiring(),
      [{ op: 'group', by: 'owner', ids: ['fc'], group: null }],
      'wiring',
    );
    expect(r.ok).toBe(false);
    // The sketch board never takes the wiring operations.
    const sketch = wiring({ items: [], links: [] });
    expect(applyBoardOps(sketch, [{ op: 'disconnect', by: 'owner', id: 'w1' }], 2).ok).toBe(false);
  });

  it('adds and removes a pad, wires two pads and removes the wire, all or nothing', () => {
    const r = applyBoardOps(
      wiring(),
      [
        { op: 'pad', by: 'agent', id: 'esc', pad: { id: 'vin', label: 'VIN', side: 's' } },
        {
          op: 'connect',
          by: 'agent',
          link: { id: 'w2', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 'gnd' },
        },
        { op: 'disconnect', by: 'agent', id: 'w1' },
        { op: 'unpad', by: 'agent', id: 'fc', pad: 'm1' },
      ],
      'wiring',
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.props.items[1]!.pads!.map((p) => p.id)).toEqual(['s1', 'gnd', 'vin']);
    expect(r.props.items[0]!.pads!.map((p) => p.id)).toEqual(['gnd', 'bat']);
    expect(r.props.links).toEqual([
      { id: 'w2', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 'gnd', by: 'agent' },
    ]);
  });

  it('refuses removing a wired pad, a pad that is not there and a wire that is not there', () => {
    const fail = (op: Record<string, unknown>) => {
      const r = applyBoardOps(wiring(), [op], 'wiring');
      return r.ok ? '' : r.reason;
    };
    expect(fail({ op: 'unpad', by: 'owner', id: 'fc', pad: 'm1' })).toMatch(/pad 'm1' is not on/);
    expect(fail({ op: 'unpad', by: 'owner', id: 'fc', pad: 'nope' })).toMatch(/no pad 'nope'/);
    expect(fail({ op: 'disconnect', by: 'owner', id: 'nope' })).toMatch(/no item or link/);
    expect(
      fail({ op: 'pad', by: 'owner', id: 'fc', pad: { id: 'm1', label: 'M', side: 'n' } }),
    ).toMatch(/pad id/);
  });

  it('has a schema that names the pads and the wire ends', () => {
    const p = wiringBoardSchema.properties;
    expect(p.items.items.properties.pads.items.required).toEqual(['id', 'label', 'side']);
    expect(p.items.items.properties.kind.enum).toEqual(['box', 'note']);
    expect(p.links.items.required).toEqual(['id', 'from', 'to', 'fromPad', 'toPad']);
  });

  it('F-090-T02: a wire may carry a kind of the five and a warning, kept as given; the sketch board takes neither', () => {
    const wire = { id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 's1' };
    for (const kind of ['plus', 'ground', 'signal', 'motor', 'unsure']) {
      const board = wiring({ links: [{ ...wire, kind, warning: 'Check it' }] });
      expect(boardProps(board, 'wiring')).toEqual(board);
    }
    const refuse = (patch: object) => () =>
      boardProps(wiring({ links: [{ ...wire, ...patch }] }), 'wiring');
    expect(refuse({ kind: 'hot' })).toThrow(/wire kind/);
    expect(refuse({ warning: '' })).toThrow(/warning/);
    expect(refuse({ warning: 'x'.repeat(201) })).toThrow(/warning/);
    const plain = { ...wiring(), items: wiring().items.map(({ pads: _, ...i }) => i) };
    const link = { id: 'w1', from: 'fc', to: 'esc' };
    expect(() => boardProps({ ...plain, links: [{ ...link, kind: 'plus' }] }, 2)).toThrow();
    expect(() => boardProps({ ...plain, links: [{ ...link, warning: 'x' }] }, 2)).toThrow();
    const schema = wiringBoardSchema.properties.links.items.properties;
    expect(schema).toMatchObject({
      kind: { enum: ['plus', 'ground', 'signal', 'motor', 'unsure'] },
      warning: { type: 'string', minLength: 1, maxLength: 200 },
    });
  });
});
