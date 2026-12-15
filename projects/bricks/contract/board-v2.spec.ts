import { describe, expect, it } from 'vitest';
import {
  applyBoardOpsV2,
  boardSurfaceSchemaV2,
  padPoint,
  upgradeBoard,
  validateSurfaceResult,
  type BoardSurface,
  type BoardSurfaceV2,
} from './public-api';

// F-043-T03: an invented wiring diagram, board format version 2.
const wiring = (patch: Record<string, unknown> = {}) => ({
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
        pads: [
          { id: 'tx', label: 'TX', side: 'right' },
          { id: 'gnd', label: 'GND', side: 'right', tone: 'info' },
        ],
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
    ...patch,
  },
});
const v2 = () => (validateSurfaceResult(wiring()) as { surface: BoardSurfaceV2 }).surface.props;

describe('board format version 2 (F-043-T03)', () => {
  it('accepts pads, pad-to-pad wires and tones, and returns only the named fields', () => {
    const r = validateSurfaceResult(wiring());
    expect(r.ok && r.surface).toEqual(wiring());
    expect(boardSurfaceSchemaV2.properties.version.const).toBe(2);
  });

  it.each([
    [
      'a wire to a pad its item lacks',
      { links: [{ id: 'w1', from: 'fc', to: 'rx', fromPad: 'tx', toPad: 'out' }] },
    ],
    ['an unknown tone', { links: [{ id: 'w1', from: 'fc', to: 'rx', tone: 'pink' }] }],
    [
      'two pads with one id on an item',
      {
        items: [
          {
            id: 'fc',
            kind: 'box',
            x: 0,
            y: 0,
            w: 120,
            h: 80,
            label: 'C',
            pads: [
              { id: 'p', label: 'A', side: 'left' },
              { id: 'p', label: 'B', side: 'left' },
            ],
          },
        ],
        links: [],
      },
    ],
    [
      'a pad on an unknown side',
      {
        items: [
          {
            id: 'a',
            kind: 'box',
            x: 0,
            y: 0,
            w: 40,
            h: 40,
            label: 'A',
            pads: [{ id: 'p', label: 'P', side: 'middle' }],
          },
        ],
        links: [],
      },
    ],
  ])('refuses %s', (_, patch) => {
    expect(validateSurfaceResult(wiring(patch)).ok).toBe(false);
  });

  it('keeps version 1 as it was: no pads or tones there, and version 2 only for the board', () => {
    const v1 = { ...wiring(), version: 1 };
    expect(validateSurfaceResult(v1).ok).toBe(false);
    const status = {
      version: 2,
      component: 'nerv-status-card',
      props: { title: 'x', state: 'ok' },
    };
    expect(validateSurfaceResult(status).ok).toBe(false);
  });

  it('opens a version 1 board as version 2 with the same items and links', () => {
    const v1: BoardSurface = {
      version: 1,
      component: 'nerv-board-card',
      props: {
        title: 'Plan',
        readOnly: false,
        items: [
          { id: 'a', kind: 'box', x: 0, y: 0, w: 40, h: 40, label: 'A' },
          { id: 'b', kind: 'box', x: 90, y: 0, w: 40, h: 40, label: 'B' },
        ],
        links: [{ id: 'l', from: 'a', to: 'b' }],
      },
    };
    const up = upgradeBoard(v1);
    expect(up.version).toBe(2);
    expect(up.props).toEqual(v1.props);
    expect(upgradeBoard(up)).toBe(up);
  });

  it('adds and removes pads, wires and tones by operations, all or nothing', () => {
    const r = applyBoardOpsV2(v2(), [
      { op: 'pad', by: 'agent', id: 'rx', pad: { id: 'gnd', label: 'GND', side: 'left' } },
      {
        op: 'connect',
        by: 'agent',
        link: { id: 'w2', from: 'fc', to: 'rx', fromPad: 'gnd', toPad: 'gnd' },
      },
      { op: 'tone', by: 'agent', id: 'fc', tone: 'ok' },
      { op: 'tone', by: 'agent', id: 'fc', pad: 'tx', tone: 'danger' },
      { op: 'tone', by: 'agent', id: 'rx', tone: null },
      { op: 'disconnect', by: 'owner', id: 'w1' },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const fc = r.props.items.find((i) => i.id === 'fc')!;
    const rx = r.props.items.find((i) => i.id === 'rx')!;
    expect(fc.tone).toBe('ok');
    expect(fc.pads?.find((p) => p.id === 'tx')?.tone).toBe('danger');
    expect(rx.tone).toBeUndefined();
    expect(rx.pads?.map((p) => p.id)).toEqual(['in', 'gnd']);
    expect(r.props.links.map((l) => l.id)).toEqual(['w2']);
    // Removing a pad removes the wires on it.
    const u = applyBoardOpsV2(r.props, [{ op: 'unpad', by: 'owner', id: 'rx', pad: 'gnd' }]);
    expect(u.ok && u.props.links).toEqual([]);
    // A wire to a missing pad refuses the whole batch.
    const bad = applyBoardOpsV2(v2(), [
      { op: 'tone', by: 'agent', id: 'fc', tone: 'ok' },
      { op: 'connect', by: 'agent', link: { id: 'w3', from: 'fc', to: 'rx', fromPad: 'nope' } },
    ]);
    expect(bad.ok).toBe(false);
  });

  it('places a pad on its side, spread evenly, so a wire follows its box', () => {
    const [fc] = v2().items;
    expect(padPoint(fc, 'tx')).toEqual({ x: 120, y: 80 / 3 });
    expect(padPoint(fc, 'gnd')).toEqual({ x: 120, y: (2 * 80) / 3 });
    expect(padPoint({ ...fc, x: 50 }, 'tx')).toEqual({ x: 170, y: 80 / 3 });
    expect(padPoint(fc, 'none')).toBeUndefined();
  });
});
