import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { iconPaths } from '@voidbrain/bricks/foundations';
import type { RiverBatch, RiverTrain } from './river';
import { BxTrainPanel } from './train-panel';

// F-033-T37 (for 𖣂 NERV:B-356-T01): a train's detail beside the river, opened from its head (bx-river's trainOpen).
const train: RiverTrain = {
  id: 't-1478',
  label: 'Train #1478',
  state: 'running',
  started: '22:10',
  expectedMerge: 'about 22:40',
  prs: [
    {
      projectMark: '📡',
      label: '#1473',
      title: 'Queue B batch 6',
      state: 'passed',
      href: 'https://example.test/pr/1473',
    },
    {
      projectMark: '📡',
      label: '#1476',
      title: 'Records',
      state: 'running',
      href: 'https://example.test/pr/1476',
      checksDone: 4,
      checksTotal: 6,
    },
    { label: '#1477', state: 'failed' },
  ],
};
const carried: readonly RiverBatch[] = [
  {
    id: 'b6',
    label: 'B·6',
    queue: 'Queue B',
    zone: 'past',
    done: 4,
    total: 4,
    status: 'done',
    hoursLeft: 0,
    steps: [],
  },
  {
    id: 'a12',
    label: 'A·12',
    queue: 'Queue A',
    zone: 'past',
    done: 3,
    total: 3,
    status: 'done',
    hoursLeft: 0,
    steps: [],
  },
];

function make(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(BxTrainPanel);
  fixture.componentRef.setInput('train', train);
  fixture.componentRef.setInput('project', '📡 Relay');
  fixture.componentRef.setInput('batches', carried);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  let closed = 0;
  fixture.componentInstance.closed.subscribe(() => closed++);
  return { fixture, el: fixture.nativeElement as HTMLElement, closed: () => closed };
}
const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

describe('BxTrainPanel (F-033-T37)', () => {
  it('is a region named by the train, with its project, checks and merge time in words', () => {
    const { el } = make();
    const region = el.querySelector('section[role="region"]')!;
    const heading = el.querySelector('h2')!;
    expect(region.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(flat(heading)).toBe('Train #1478');
    expect(flat(el.querySelector('.bx-tp-project'))).toBe('📡 Relay');
    const facts = [...el.querySelectorAll('.bx-tp-facts > div')].map((d) => flat(d));
    expect(facts).toEqual(['Checks running', 'Started 22:10', 'Merge about 22:40']);
  });

  it('lists each PR as a link opening a new tab, with its state icon, title and state in words', () => {
    const { el } = make();
    const rows = [...el.querySelectorAll('.bx-tp-pr')];
    expect(rows.map((r) => flat(r))).toEqual([
      '📡 #1473 opens in a new tab Queue B batch 6 · passed',
      '📡 #1476 opens in a new tab Records · checks 4 of 6',
      '#1477 · failed',
    ]);
    const links = [...el.querySelectorAll<HTMLAnchorElement>('.bx-tp-pr a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://example.test/pr/1473',
      'https://example.test/pr/1476',
    ]);
    for (const a of links) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener');
      expect(a.querySelector('.bx-sr-only')?.textContent?.trim()).toBe('opens in a new tab');
    }
    const icon = (r: Element) =>
      [...r.querySelectorAll('bx-icon.bx-tp-state path')].map((p) => p.getAttribute('d'));
    expect(rows.map(icon)).toEqual([iconPaths('check'), iconPaths('circle'), iconPaths('error')]);
  });

  it('lists the batches it carried', () => {
    const { el } = make();
    expect([...el.querySelectorAll('.bx-tp-batch')].map((b) => flat(b))).toEqual([
      'B·6 Queue B',
      'A·12 Queue A',
    ]);
    expect(make({ batches: [] }).el.querySelector('.bx-tp-batches')).toBeNull();
  });

  // B-126 (for 𖣂 NERV:F-238-T10): the panel drew neither the CI jobs nor the reruns it was given.
  it('names each CI job with its state in words, a failed one as a link to its run, and the reruns', () => {
    const jobs: RiverTrain['jobs'] = [
      { name: 'lint', state: 'passed', href: 'https://example.test/run/1' },
      {
        name: 'browser',
        state: 'failed',
        detail: 'focus ring',
        href: 'https://example.test/run/2',
      },
      { name: 'unit', state: 'cancelled' },
    ];
    const { fixture, el } = make({ train: { ...train, jobs, reruns: 2 } });
    const rows = () => [...el.querySelectorAll('.bx-tp-job')].map((r) => flat(r));
    expect(rows()).toEqual([
      'lint · passed',
      'browser opens in a new tab · failed focus ring',
      'unit · cancelled with no runner',
    ]);
    const links = [...el.querySelectorAll('.bx-tp-job a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['https://example.test/run/2']);
    expect(links[0]!.getAttribute('target')).toBe('_blank');
    expect(links[0]!.getAttribute('rel')).toBe('noopener');
    const facts = () => [...el.querySelectorAll('.bx-tp-facts > div')].map((d) => flat(d));
    expect(facts()).toEqual(['Checks running', '2 reruns', 'Started 22:10', 'Merge about 22:40']);
    expect([...el.querySelectorAll('h3')].map((h) => flat(h))).toEqual([
      'CI jobs',
      'Pull requests',
      'Batches',
    ]);
    fixture.componentRef.setInput('train', { ...train, jobs, reruns: 1 });
    fixture.componentRef.setInput('labels', {
      jobs: 'Lavori CI',
      jobStates: { failed: 'fallito' },
      rerun: 'riesecuzione',
    });
    fixture.detectChanges();
    expect(facts()[1]).toBe('1 riesecuzione');
    expect(rows()[1]).toBe('browser opens in a new tab · fallito focus ring');
    expect(flat(el.querySelector('h3'))).toBe('Lavori CI');
    // Given neither, it says neither.
    fixture.componentRef.setInput('train', train);
    fixture.detectChanges();
    expect(rows()).toEqual([]);
    expect(facts()).toHaveLength(3);
  });

  it('emits closed from its Close button and from Escape', () => {
    const { el, closed } = make();
    const close = el.querySelector<HTMLButtonElement>('bx-icon-button button')!;
    expect(close.getAttribute('aria-label') ?? flat(close)).toBe('Close');
    close.click();
    expect(closed()).toBe(1);
    el.querySelector('a')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(closed()).toBe(2);
  });

  // F-033-T39 (for 𖣂 NERV:B-356-T01): a host that focuses Close on open must not cover the facts with its tooltip.
  it('shows the Close tooltip on keyboard focus, not on focus by script', async () => {
    const { fixture, el } = make();
    const close = el.querySelector<HTMLButtonElement>('bx-icon-button button')!;
    const tip = el.querySelector<HTMLElement>('.bx-icon-button-tip')!;
    document.body.append(el);
    close.focus();
    await fixture.whenStable();
    expect(tip.hasAttribute('hidden')).toBe(true);
    close.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', bubbles: true }));
    await fixture.whenStable();
    expect(tip.hasAttribute('hidden')).toBe(false);
    el.remove();
  });

  it('takes every word from labels, in Italian too', () => {
    const { el } = make({
      labels: {
        close: 'Chiudi',
        checks: 'Controlli',
        started: 'Partito',
        merge: 'Unione',
        prs: 'Pull request',
        batches: 'Lotti',
        newTab: 'si apre in una nuova scheda',
        checksOf: 'controlli {done} di {total}',
        states: { passed: 'superati', running: 'in corso', failed: 'falliti' },
      },
    });
    expect([...el.querySelectorAll('.bx-tp-facts > div')].map((d) => flat(d))).toEqual([
      'Controlli in corso',
      'Partito 22:10',
      'Unione about 22:40',
    ]);
    expect([...el.querySelectorAll('h3')].map((h) => flat(h))).toEqual(['Pull request', 'Lotti']);
    expect([...el.querySelectorAll('.bx-tp-pr')].map((r) => flat(r))).toEqual([
      '📡 #1473 si apre in una nuova scheda Queue B batch 6 · superati',
      '📡 #1476 si apre in una nuova scheda Records · controlli 4 di 6',
      '#1477 · falliti',
    ]);
    expect(
      el.querySelector('bx-icon-button button')!.getAttribute('aria-label') ??
        flat(el.querySelector('bx-icon-button button')),
    ).toBe('Chiudi');
  });
});

// NERV:F-261: the dock's bar already names the panel, frames it and closes it.
describe('BxTrainPanel in a dock (F-107-T01)', () => {
  it('docked, it draws no title, no Close and no region of its own; the project, facts and PRs stay', () => {
    const { el } = make({ docked: true });
    expect(el.querySelector('h2')).toBeNull();
    expect(el.querySelector('[role="region"]')).toBeNull();
    expect(el.querySelector('[aria-labelledby]')).toBeNull();
    expect(el.querySelector('bx-icon-button')).toBeNull();
    expect(el.textContent).not.toContain('Train #1478');
    expect(flat(el.querySelector('.bx-tp-project'))).toBe('📡 Relay');
    expect(el.querySelectorAll('.bx-tp-facts > div')).toHaveLength(3);
    expect(el.querySelectorAll('.bx-tp-pr')).toHaveLength(3);
  });

  it('docked with no project, it draws no empty head', () => {
    const { el } = make({ docked: true, project: '' });
    expect(el.querySelector('.bx-tp-head')).toBeNull();
  });

  it('docked, it leaves Escape to the dock: nothing closes twice', () => {
    const { el, closed } = make({ docked: true });
    const key = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    el.querySelector('ul')!.dispatchEvent(key);
    expect(closed()).toBe(0);
    expect(key.defaultPrevented).toBe(false);
  });
});
