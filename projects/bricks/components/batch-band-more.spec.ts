import { inputBinding, outputBinding, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxBatchBand } from './batch-band';
import { BxRiver } from './river';

// F-086-T01 (for 𖣂 NERV:F-238-T02): under its note a band says more in the host's words, never cut, with a link.
const batch = {
  id: 'q1-7',
  label: 'Q1·7',
  queue: 'Queue 1',
  done: 10,
  total: 10,
  hoursLeft: 0,
  status: 'done',
  note: 'Steps finished',
  steps: [{ id: 'S-1', state: 'done' }],
};
const more = '1 waiting for review · 1 checks 9/14 · Train #78';
const href = 'https://git.example.test/pull/78';

function draw(component: Type<unknown>, inputs: Record<string, unknown>) {
  const opened: unknown[] = [];
  const fixture = TestBed.createComponent(component, {
    bindings: [
      ...Object.entries(inputs).map(([name, value]) => inputBinding(name, () => value)),
      outputBinding('noteLinkOpen', (b) => opened.push(b)),
    ],
  });
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, opened };
}
const band = (fields: object, inputs: Record<string, unknown> = {}) =>
  draw(BxBatchBand, { batch: { ...batch, ...fields }, ...inputs });
const flat = (n: Element | null) => n?.textContent?.replace(/\s+/g, ' ').trim();

describe('BxBatchBand second line (F-086-T01)', () => {
  it('stands under the note, whole: it wraps and has no ellipsis', () => {
    const { el } = band({ noteMore: more });
    const line = el.querySelector('.bx-bb-more')!;
    expect(flat(line)).toBe(more);
    expect(line.previousElementSibling?.classList.contains('bx-bb-note')).toBe(true);
    expect(getComputedStyle(line).whiteSpace).not.toBe('nowrap');
    expect(getComputedStyle(line).textOverflow).not.toBe('ellipsis');
    expect(line.querySelector('a, button')).toBeNull();
  });

  it('leaves the one-line note as it was, and draws nothing, without one', () => {
    const { el } = band({});
    expect(el.querySelector('.bx-bb-more')).toBeNull();
    expect(flat(el.querySelector('.bx-bb-note-text'))).toBe('Steps finished');
    const note = band({ noteMore: more }).el.querySelector('.bx-bb-note-text')!;
    expect(getComputedStyle(note).textOverflow).toBe('ellipsis');
  });

  it('links to the address in a new tab, and says so to screen readers, in English and Italian', () => {
    const { el } = band({ noteMore: more, noteLink: { label: 'Train #78', href } });
    const a = el.querySelector('.bx-bb-more a')!;
    expect(a.getAttribute('href')).toBe(href);
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener');
    expect(flat(a)).toBe('Train #78 opens in a new tab');
    expect(flat(a.querySelector('.bx-sr-only'))).toBe('opens in a new tab');
    const it = band(
      { noteMore: '1 in attesa di revisione', noteLink: { label: 'Treno #78', href } },
      { labels: { newTab: 'si apre in una nuova scheda' } },
    ).el;
    expect(flat(it.querySelector('.bx-bb-more'))).toBe(
      '1 in attesa di revisione Treno #78 si apre in una nuova scheda',
    );
  });

  it('without an address its link is a button that emits the batch', () => {
    const { el, opened } = band({ noteMore: more, noteLink: { label: 'Open the train' } });
    const button = el.querySelector<HTMLButtonElement>('.bx-bb-more button')!;
    expect(button.type).toBe('button');
    expect(flat(button)).toBe('Open the train');
    button.click();
    expect(opened).toEqual([{ ...batch, noteMore: more, noteLink: { label: 'Open the train' } }]);
  });

  it('is gone where the note is: zoomed out, and stacked unless the host keeps the note', () => {
    const shown = (inputs: Record<string, unknown>) =>
      band({ noteMore: more }, inputs).el.querySelector('.bx-bb-more') !== null;
    expect(shown({ genes: true })).toBe(false);
    expect(shown({ stacked: true })).toBe(false);
    expect(shown({ stacked: true, stackedNote: true })).toBe(true);
  });
});

describe('BxRiver passes the second line on (F-086-T01)', () => {
  const river = (noteLink: object) =>
    draw(BxRiver, {
      queues: ['Queue 1'],
      batches: [{ ...batch, zone: 'running', dependsOn: [], noteMore: more, noteLink }],
      nowLabel: 'now 16:40',
      labels: { newTab: 'si apre in una nuova scheda' },
    });

  it("draws it in its band, with the river's new-tab words", () => {
    const { el } = river({ label: 'Train #78', href });
    expect(flat(el.querySelector('bx-batch-band .bx-bb-more'))).toBe(
      `${more} Train #78 si apre in una nuova scheda`,
    );
  });

  it("emits the link's batch", () => {
    const { el, opened } = river({ label: 'Open the train' });
    el.querySelector<HTMLButtonElement>('bx-batch-band .bx-bb-more button')!.click();
    expect(opened).toEqual([expect.objectContaining({ id: 'q1-7' })]);
  });
});
