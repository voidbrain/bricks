import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxRiver, type RiverBatch, type RiverTrain } from './river';

// F-033-T28 (found by NERV F-181-T31): a past batch in no landed train shows under a day line for its day, in time
// order among the train groups, and a past band leaves out hours left.
function past(id: string, day: string | undefined, start: number, train?: string): RiverBatch {
  return {
    id,
    label: id.toUpperCase(),
    queue: 'Queue A',
    zone: 'past',
    done: 10,
    total: 10,
    hoursLeft: 0,
    status: 'done',
    steps: [],
    start,
    day,
    train,
  };
}

const running: RiverBatch = {
  id: 'r1',
  label: 'R1',
  queue: 'Queue A',
  zone: 'running',
  done: 2,
  total: 10,
  hoursLeft: 8,
  status: 'running',
  steps: [],
};

const trains: readonly RiverTrain[] = [
  { id: 't1', label: 'Train #1', state: 'passed', prs: [], landed: true, day: 'Mon 14' },
];

function make(batches: readonly RiverBatch[]) {
  const fixture = TestBed.createComponent(BxRiver);
  fixture.componentRef.setInput('queues', ['Queue A']);
  fixture.componentRef.setInput('batches', batches);
  fixture.componentRef.setInput('trains', trains);
  fixture.componentRef.setInput('nowLabel', 'now 16:40');
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const pastZone = (el: HTMLElement) => el.querySelector('[data-zone="past"]')!;

describe('BxRiver past batches in no train (F-033-T28)', () => {
  it('draws a day line with the date for a past batch of a day no train carried', () => {
    const el = make([past('in-train', 'Mon 14', 1, 't1'), past('lone', 'Tue 15', 2), running]);
    const lines = [...pastZone(el).querySelectorAll('.bx-rv-dayline')].map((l) =>
      l.textContent?.trim(),
    );
    expect(lines).toEqual(['Mon 14', 'Tue 15']);
    expect(pastZone(el).querySelector('.bx-rv-dayline bx-icon')).not.toBeNull();
  });

  it('puts the batch after the day line of its day, after the train groups of earlier days', () => {
    const el = make([past('lone', 'Tue 15', 2), past('in-train', 'Mon 14', 1, 't1'), running]);
    const order = [
      ...pastZone(el).querySelectorAll('.bx-rv-dayline, [data-train-id], bx-batch-band'),
    ].map((n) => n.getAttribute('data-batch-id') ?? n.getAttribute('data-train-id') ?? 'day');
    expect(order).toEqual(['day', 't1', 'day', 'lone']);
  });

  it('draws no second day line for a batch of the day of a train before it', () => {
    const el = make([past('same-day', 'Mon 14', 2), past('in-train', 'Mon 14', 1, 't1'), running]);
    expect(pastZone(el).querySelectorAll('.bx-rv-dayline')).toHaveLength(1);
    expect(pastZone(el).querySelector('[data-batch-id="same-day"]')).not.toBeNull();
  });

  it('keeps a past batch with no day in the past row, as before', () => {
    const el = make([past('nodate', undefined, 1), running]);
    expect(pastZone(el).querySelectorAll('.bx-rv-dayline')).toHaveLength(0);
    expect(pastZone(el).querySelector('[data-batch-id="nodate"]')).not.toBeNull();
  });

  it('leaves hours left out of a past band, and keeps them on a running one', () => {
    const el = make([past('lone', 'Tue 15', 2), running]);
    const meta = (id: string) =>
      el.querySelector(`[data-batch-id="${id}"] .bx-bb-meta`)?.textContent ?? '';
    expect(meta('lone')).not.toContain('h left');
    expect(meta('lone')).toContain('10/10');
    expect(
      el.querySelector('[data-batch-id="lone"] .bx-bb')?.getAttribute('aria-label'),
    ).not.toContain('h left');
    expect(meta('r1')).toContain('8 h left');
  });
});
