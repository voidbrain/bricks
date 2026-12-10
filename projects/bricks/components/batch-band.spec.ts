import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BATCH_BAND_STATUSES, BxBatchBand, type BatchBandItem } from './batch-band';

// F-033-T01: one batch as a band, and zoomed out as a strip of genes (NERV docs/design/batch-river.md, layout A).
const batch: BatchBandItem = {
  id: 'q1-7',
  label: 'Q1·7',
  queue: 'Queue 1',
  done: 6,
  total: 10,
  hoursLeft: 9.5,
  status: 'running',
  steps: [
    { id: 'S-1', area: { area: 'core', colorSlot: 'series-blue', pattern: 'solid' } },
    {
      id: 'S-2',
      area: { area: 'web', colorSlot: 'series-green', pattern: 'stripe' },
      category: { area: 'docs', colorSlot: 'info', pattern: 'solid' },
    },
    { id: 'S-3', waiting: true },
  ],
};

function make(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(BxBatchBand);
  fixture.componentRef.setInput('batch', batch);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}
const button = (el: HTMLElement) => el.querySelector('button') as HTMLButtonElement;

describe('BxBatchBand', () => {
  it('lists its four statuses', () => {
    expect(BATCH_BAND_STATUSES).toEqual(['running', 'waiting', 'done', 'blocked']);
  });

  it('shows the queue, the label, steps done of total, hours left and the status as a word', () => {
    const { el } = make({});
    const text = button(el).textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('Q1·7');
    expect(text).toContain('Queue 1');
    expect(text).toContain('6/10 done');
    expect(text).toContain('9.5 h left');
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('running');
    expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe('accent');
    expect(el.getAttribute('data-status')).toBe('running');
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, Queue 1, running, 6/10 done, 9.5 h left',
    );
  });

  it('draws progress as a decorative meter of steps done', () => {
    const { el } = make({});
    const meter = el.querySelector('bx-meter')!;
    expect(meter.getAttribute('aria-hidden')).toBe('true');
    expect(meter.getAttribute('aria-valuenow')).toBe('6');
    expect(meter.getAttribute('aria-valuemax')).toBe('10');
  });

  it('takes its words as inputs (Italian)', () => {
    const { el } = make({
      statusLabels: { running: 'in corso' },
      doneLabel: 'fatti',
      hoursLeftLabel: 'h rimaste',
    });
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('in corso');
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, Queue 1, in corso, 6/10 fatti, 9.5 h rimaste',
    );
  });

  it('marks each status with a tone and a word, never colour alone', () => {
    for (const [status, tone] of [
      ['waiting', 'warn'],
      ['done', 'ok'],
      ['blocked', 'danger'],
    ] as const) {
      const { el } = make({ batch: { ...batch, status } });
      expect(el.getAttribute('data-status')).toBe(status);
      expect(el.querySelector('bx-badge')?.getAttribute('data-tone')).toBe(tone);
      expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe(status);
    }
  });

  it('emits the batch on a click (a native button, so Enter does the same)', () => {
    const { fixture, el } = make({});
    const seen: BatchBandItem[] = [];
    fixture.componentInstance.open.subscribe((b) => seen.push(b));
    button(el).click();
    expect(seen).toEqual([batch]);
    expect(button(el).getAttribute('type')).toBe('button');
  });

  it('zoomed out, shows one cell per step coloured by area, the waiting cell hatched', () => {
    const { el } = make({ genes: true });
    expect(el.querySelector('bx-meter')).toBeNull();
    const cells = [...el.querySelectorAll<HTMLElement>('.bx-bb-cell')];
    expect(cells.length).toBe(3);
    expect(cells[0]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-series-blue)');
    expect(cells[1]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-series-green)');
    expect(cells[1]!.getAttribute('data-pattern')).toBe('stripe');
    expect(cells[2]!.getAttribute('data-waiting')).toBe('true');
    expect(cells[0]!.getAttribute('data-waiting')).toBeNull();
    expect(el.querySelector('.bx-bb-genes')?.getAttribute('aria-hidden')).toBe('true');
    expect(el.querySelector('bx-badge')?.textContent?.trim()).toBe('running');
    // B-013 (deliberate change): zoomed out the queue is not shown, so it follows the shown status in the name.
    expect(button(el).getAttribute('aria-label')).toBe(
      'Q1·7, running, Queue 1, 6/10 done, 9.5 h left',
    );
  });

  // B-013: axe's label-content-name-mismatch (wcag21a) compares the name with the visible text, punctuation dropped:
  // the name must contain the text as the DOM gives it, in both zooms.
  it('has a name that contains its visible text, as axe compares them', () => {
    const plain = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
    for (const genes of [false, true]) {
      const { el } = make({ genes });
      expect(plain(button(el).getAttribute('aria-label')!)).toContain(
        plain(button(el).textContent!),
      );
    }
  });

  it('colours the cells by category when asked', () => {
    const { el } = make({ genes: true, colourBy: 'category' });
    const cells = [...el.querySelectorAll<HTMLElement>('.bx-bb-cell')];
    expect(cells[1]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-info)');
    expect(cells[0]!.style.getPropertyValue('--bx-bb-cell-bg')).toBe('var(--bx-text-muted)');
  });
});
