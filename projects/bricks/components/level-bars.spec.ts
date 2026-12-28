import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxBatchBand, type BatchBandItem } from './batch-band';
import { BxLevelBars, type BxLevel } from './level-bars';
import { BxRiver } from './river';
import { BxStepCard, STEP_CARD_SIZES, type StepCardItem } from './step-card';

const LEVEL: BxLevel = { value: 2, label: 'Model tier: middle' };
const ITEM: StepCardItem = {
  id: 'S-1',
  title: 'Write the guide',
  categoryIcon: 'code',
  categoryLabel: 'Code',
};
const BATCH: BatchBandItem = {
  id: 'q1-7',
  label: 'Q1·7',
  queue: 'Queue 1',
  done: 1,
  total: 2,
  hoursLeft: 3,
  status: 'running',
  steps: [{ id: 'S-1' }],
};

function make(type: new () => unknown, inputs: Record<string, unknown>): HTMLElement {
  const fixture = TestBed.createComponent(type);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}
const drawn = (el: Element) => [
  el.querySelectorAll('rect').length,
  el.querySelectorAll('rect[data-on]').length,
];
const words = (el: Element | null) => el?.textContent?.replace(/\s+/g, ' ').trim();

describe('BxLevelBars (F-102-T01)', () => {
  it('fills the first bars, and says the level in words beside them and on hover', () => {
    const el = make(BxLevelBars, { level: LEVEL });
    expect(drawn(el)).toEqual([3, 2]);
    expect(el.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(words(el.querySelector('.bx-sr-only'))).toBe('Model tier: middle');
    expect(el.getAttribute('title')).toBe('Model tier: middle');
  });

  it('takes another number of bars, and keeps a value inside it', () => {
    expect(drawn(make(BxLevelBars, { level: { value: 4, max: 5, label: 'x' } }))).toEqual([5, 4]);
    expect(drawn(make(BxLevelBars, { level: { value: 9, label: 'x' } }))).toEqual([3, 3]);
    expect(drawn(make(BxLevelBars, { level: { value: -1, label: 'x' } }))).toEqual([3, 0]);
    expect(drawn(make(BxLevelBars, { level: { value: NaN, max: NaN, label: 'x' } }))).toEqual([
      3, 0,
    ]);
    expect(drawn(make(BxLevelBars, { level: { value: 1, max: 900, label: 'x' } }))[0]).toBe(5);
  });

  it('leaves the words to the text beside it when silent', () => {
    const el = make(BxLevelBars, { level: LEVEL, silent: true });
    expect(drawn(el)).toEqual([3, 2]);
    expect(el.querySelector('.bx-sr-only')).toBeNull();
  });
});

describe('a level on the step card (F-102-T01)', () => {
  const sizes: Record<string, unknown>[] = [
    ...STEP_CARD_SIZES.map((size) => ({ size })),
    { size: 'row', twoLines: true },
    { size: 'row', plain: true },
  ];
  for (const inputs of sizes)
    it(`${JSON.stringify(inputs)}: bars after the category icon, and in the name`, () => {
      const el = make(BxStepCard, { ...inputs, item: { ...ITEM, level: LEVEL } });
      const bars = el.querySelector('bx-level-bars');
      if (inputs['size'] === 'bar') {
        expect(bars).toBeNull();
        return;
      }
      expect(drawn(bars!)).toEqual([3, 2]);
      expect(bars!.previousElementSibling?.tagName.toLowerCase()).toBe('bx-icon');
      const button = el.querySelector('.bx-sc-btn')!;
      const name = button.getAttribute('aria-label') ?? words(button)!;
      expect(name.split('Model tier: middle').length, name).toBe(2);
    });

  it('a card without a level is as before', () => {
    for (const inputs of sizes) {
      const el = make(BxStepCard, { ...inputs, item: ITEM });
      expect(el.querySelector('bx-level-bars'), JSON.stringify(inputs)).toBeNull();
    }
  });
});

describe('a level on the batch band (F-102-T01)', () => {
  const level = { value: 3, label: 'strong tier · model-x' };

  it('has a line of its own with its words, folded and stacked, and leaves the head as it is', () => {
    for (const stacked of [false, true]) {
      const el = make(BxBatchBand, { batch: { ...BATCH, level }, stacked });
      const line = el.querySelector('.bx-bb-level')!;
      expect(words(line)).toBe('strong tier · model-x');
      expect(drawn(line)).toEqual([3, 3]);
      expect(el.querySelector('.bx-bb-head bx-level-bars')).toBeNull();
      const plain = make(BxBatchBand, { batch: BATCH, stacked });
      expect(plain.querySelector('.bx-bb-level')).toBeNull();
      expect(el.querySelector('.bx-bb')!.getAttribute('aria-label')).toBe(
        plain.querySelector('.bx-bb')!.getAttribute('aria-label'),
      );
    }
  });

  it('zoomed out has no line and says it in its name', () => {
    const el = make(BxBatchBand, { batch: { ...BATCH, level }, genes: true });
    expect(el.querySelector('.bx-bb-level')).toBeNull();
    expect(el.querySelector('.bx-bb')!.getAttribute('aria-label')).toContain(
      'strong tier · model-x',
    );
  });
});

describe('a level on a pool chip (F-102-T01)', () => {
  it('stands on the chip, in its words and its title; a chip without one is as before', () => {
    const el = make(BxRiver, {
      queues: ['Queue 1'],
      batches: [],
      nowLabel: '09:15',
      pool: [
        {
          id: 'g1',
          label: 'today',
          steps: [
            { id: 'S-1', title: 'Write the guide', meta: '2 h', level: LEVEL },
            { id: 'S-2', title: 'Read it', meta: '1 h' },
          ],
        },
      ],
      openGroups: ['g1'],
    });
    const [with_, without] = [...el.querySelectorAll('.bx-rv-chip')];
    expect(drawn(with_!)).toEqual([3, 2]);
    expect(words(with_!)).toBe('S-1 Write the guide 2 h Model tier: middle');
    expect(with_!.getAttribute('title')).toBe('S-1 Write the guide · 2 h · Model tier: middle');
    expect(without!.querySelector('bx-level-bars')).toBeNull();
    expect(without!.getAttribute('title')).toBe('S-2 Read it · 1 h');
  });
});
