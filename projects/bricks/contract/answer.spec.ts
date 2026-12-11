import { describe, expect, it } from 'vitest';
import { validateSurfaceAnswer } from './answer';
import type { Surface } from './surface';

const today = '2026-03-10';

const choice: Surface = {
  version: 1,
  component: 'nerv-choice-card',
  props: {
    title: 'Relay',
    prompt: 'Which relay?',
    multiple: false,
    allowOther: false,
    options: [
      { id: 'north', label: 'North' },
      { id: 'south', label: 'South' },
    ],
  },
};
const order: Surface = {
  version: 1,
  component: 'nerv-order-card',
  props: {
    title: 'Order',
    prompt: 'Put them in order',
    items: [
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
      { id: 'c', label: 'C' },
    ],
  },
};
const proposal: Surface = {
  version: 1,
  component: 'nerv-proposal-card',
  props: { title: 'Rename', summary: 'Rename the relay' },
};
const check: Surface = {
  version: 1,
  component: 'nerv-owner-check-card',
  props: { title: 'Check', commands: ['relay status'], expected: 'ok' },
};
const form: Surface = {
  version: 1,
  component: 'nerv-form-card',
  props: {
    title: 'Dose',
    fields: [
      { kind: 'number', id: 'ml', label: 'Water', required: true, unit: 'mL', min: 0, max: 50 },
      { kind: 'text', id: 'note', label: 'Note', required: false, maxLength: 10 },
      { kind: 'date', id: 'day', label: 'Day', required: false, min: '2026-01-01' },
    ],
  },
};
const board: Surface = {
  version: 1,
  component: 'nerv-board-card',
  props: {
    title: 'Board',
    readOnly: false,
    items: [{ id: 'n1', kind: 'note', label: 'One', x: 0, y: 0, w: 120, h: 60, by: 'owner' }],
    links: [],
  },
};
const status: Surface = {
  version: 1,
  component: 'nerv-status-card',
  props: { title: 'Relay', detail: 'Up', status: 'ok' },
};

const ok = (surface: Surface, answer: unknown) =>
  validateSurfaceAnswer(surface, answer, { today }).ok;

describe('validateSurfaceAnswer (F-036-T01)', () => {
  it('accepts the answers the card builders give, with their component', () => {
    expect(validateSurfaceAnswer(choice, { optionIds: ['north'], other: null }, { today })).toEqual(
      {
        ok: true,
        answer: { component: 'nerv-choice-card', answer: { optionIds: ['north'], other: null } },
      },
    );
    expect(ok(order, { order: ['c', 'a', 'b'] })).toBe(true);
    expect(ok(proposal, { decision: 'postpone', until: today, reason: null })).toBe(true);
    expect(ok(proposal, { decision: 'approve', until: null, reason: 'fine' })).toBe(true);
    expect(ok(check, { result: 'pass', note: null })).toBe(true);
    expect(ok(form, { values: { ml: 12.5, note: 'ok', day: '2026-02-01' } })).toBe(true);
    expect(ok(form, { values: { ml: 0, note: null, day: null } })).toBe(true);
    expect(ok(board, { op: 'move', by: 'owner', id: 'n1', x: 10, y: 20 })).toBe(true);
  });

  it('rejects an unknown option id', () => {
    expect(ok(choice, { optionIds: ['west'], other: null })).toBe(false);
    expect(ok(choice, { optionIds: ['north', 'north'], other: null })).toBe(false);
    expect(ok(choice, { optionIds: [], other: 'west' })).toBe(false);
  });

  it('rejects a reordered list with a missing, repeated or unknown id', () => {
    expect(ok(order, { order: ['c', 'a'] })).toBe(false);
    expect(ok(order, { order: ['c', 'a', 'a'] })).toBe(false);
    expect(ok(order, { order: ['c', 'a', 'd'] })).toBe(false);
  });

  it('rejects a past date, and a day that is not a real calendar day', () => {
    expect(ok(proposal, { decision: 'postpone', until: '2026-03-09', reason: null })).toBe(false);
    expect(ok(proposal, { decision: 'postpone', until: '2026-02-30', reason: null })).toBe(false);
    expect(ok(proposal, { decision: 'postpone', until: null, reason: null })).toBe(false);
    expect(ok(form, { values: { ml: 1, note: null, day: '2025-12-31' } })).toBe(false);
  });

  it('rejects an extra field, in the answer or among the form values', () => {
    expect(ok(choice, { optionIds: ['north'], other: null, extra: 1 })).toBe(false);
    expect(ok(check, { result: 'pass', note: null, by: 'x' })).toBe(false);
    expect(ok(form, { values: { ml: 1, note: null, day: null, extra: 'x' } })).toBe(false);
  });

  it('rejects wrong types, values out of bounds and a missing required value', () => {
    expect(ok(form, { values: { ml: '12', note: null, day: null } })).toBe(false);
    expect(ok(form, { values: { ml: 51, note: null, day: null } })).toBe(false);
    expect(ok(form, { values: { ml: null, note: null, day: null } })).toBe(false);
    expect(ok(form, { values: { ml: 1, note: 'far too long', day: null } })).toBe(false);
    expect(ok(check, { result: 'maybe', note: null })).toBe(false);
    expect(ok(proposal, { decision: 'approve', until: null, reason: 'x'.repeat(501) })).toBe(false);
    expect(ok(board, { op: 'move', by: 'owner', id: 'n9', x: 0, y: 0 })).toBe(false);
    expect(ok(order, null)).toBe(false);
  });

  it('rejects an answer to a surface that takes none', () => {
    expect(validateSurfaceAnswer(status, {}, { today })).toEqual({
      ok: false,
      reason: 'nerv-status-card takes no answer.',
    });
  });
});
