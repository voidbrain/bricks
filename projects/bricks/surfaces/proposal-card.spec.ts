import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxProposalCard,
  BxSurface,
  proposalAnswer,
  validateSurfaceResult,
  type ProposalAnswer,
  type ProposalLabels,
} from './public-api';
import type { ProposalDecision } from '@voidbrain/bricks/contract';

// An invented proposal.
const proposal = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-proposal-card',
  props: {
    title: 'Move Garden sensors first',
    summary: 'The relay waits for hardware, so the sensors step can run tonight.',
    diff: [
      { kind: 'remove', text: '1. Relay pairing' },
      { kind: 'add', text: '1. Garden sensors' },
      { kind: 'same', text: '2. Docs pass' },
    ],
    ...props,
  },
});

describe('proposal surface validation (F-021-T04)', () => {
  it('accepts a proposal with a diff, or with a preview, and returns only the named fields', () => {
    const r = validateSurfaceResult(proposal());
    expect(r.ok && r.surface).toEqual(proposal());
    const withPreview = { ...proposal(), props: { title: 'T', summary: 'S', preview: 'New text' } };
    const p = validateSurfaceResult(withPreview);
    expect(p.ok && p.surface).toEqual(withPreview);
  });

  it.each([
    ['no summary', { summary: '' }],
    ['a long summary', { summary: 'x'.repeat(1001) }],
    ['an unknown line kind', { diff: [{ kind: 'moved', text: 'x' }] }],
    [
      'too many diff lines',
      { diff: Array.from({ length: 201 }, () => ({ kind: 'same', text: 'x' })) },
    ],
    ['an empty diff', { diff: [] }],
    ['a long preview', { diff: undefined, preview: 'x'.repeat(4001) }],
    ['an extra line key', { diff: [{ kind: 'add', text: 'x', html: '<b>' }] }],
    ['an extra prop', { decision: 'accept' }],
  ])('rejects %s', (_, props) => {
    // JSON drops a key set to undefined, as a model's payload would not carry it
    const payload: unknown = JSON.parse(JSON.stringify(proposal(props)));
    expect(validateSurfaceResult(payload).ok).toBe(false);
  });
});

describe('proposalAnswer (F-021-T04)', () => {
  it('answers a decision, a date only to postpone, and an optional reason, or null', () => {
    expect(proposalAnswer('accept', '', '')).toEqual({
      decision: 'accept',
      until: null,
      reason: null,
    });
    expect(proposalAnswer('decline', '', '  Not now ')).toEqual({
      decision: 'decline',
      until: null,
      reason: 'Not now',
    });
    expect(proposalAnswer('postpone', '2026-12-20', '')).toEqual({
      decision: 'postpone',
      until: '2026-12-20',
      reason: null,
    });
    expect(proposalAnswer('reevaluate', '', '')).toEqual({
      decision: 'reevaluate',
      until: null,
      reason: null,
    });
    expect(proposalAnswer('postpone', '', '')).toBeNull();
    expect(proposalAnswer('postpone', '2026-02-30', '')).toBeNull();
    expect(proposalAnswer('postpone', 'tomorrow', '')).toBeNull();
    expect(proposalAnswer(null, '', '')).toBeNull();
    expect(proposalAnswer('accept', '', 'x'.repeat(501))).toBeNull();
  });
});

@Component({
  imports: [BxProposalCard],
  template: `<bx-proposal-card
    [surface]="surface()"
    [labels]="labels()"
    [before]="before()"
    [after]="after()"
    [unavailable]="unavailable()"
    (answered)="answers.push($event)"
  />`,
})
class CardHost {
  readonly surface = signal<unknown>(proposal());
  readonly labels = signal<Partial<ProposalLabels>>({});
  readonly before = signal<string | null>(null);
  readonly after = signal<string | null>(null);
  readonly unavailable = signal<Partial<Record<ProposalDecision, string>>>({});
  readonly answers: ProposalAnswer[] = [];
}

async function card() {
  const fixture = TestBed.createComponent(CardHost);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const send = () => el.querySelector<HTMLButtonElement>('bx-button.bx-proposal-card-send button')!;
  const decide = async (value: string) => {
    el.querySelector<HTMLInputElement>(`input[type=radio][value="${value}"]`)!.click();
    await fixture.whenStable();
  };
  return { fixture, el, host: fixture.componentInstance, send, decide };
}

describe('proposal card (F-021-T04)', () => {
  it('shows the summary and the diff with words, not colour alone, and four decisions as radios', async () => {
    const { el } = await card();
    expect(el.querySelector('.bx-proposal-card-summary')?.textContent?.trim()).toBe(
      'The relay waits for hardware, so the sensors step can run tonight.',
    );
    const lines = [...el.querySelectorAll('.bx-proposal-card-diff li')];
    expect(
      lines.map((l) => l.className.replace('bx-proposal-card-line bx-proposal-card-', '').trim()),
    ).toEqual(['remove', 'add', 'same']);
    expect(lines[0]!.textContent?.replace(/\s+/g, ' ').trim()).toBe('Removed: 1. Relay pairing');
    expect(lines[1]!.textContent?.replace(/\s+/g, ' ').trim()).toBe('Added: 1. Garden sensors');
    expect(
      [...el.querySelectorAll('fieldset input[type=radio]')].map(
        (r) => (r as HTMLInputElement).value,
      ),
    ).toEqual(['accept', 'decline', 'postpone', 'reevaluate']);
  });

  it('emits Accept, and Postpone only with a date, with the optional reason', async () => {
    const { fixture, el, host, send, decide } = await card();
    expect(send().disabled).toBe(true);
    await decide('accept');
    send().click();
    // one answer per surface (F-089-T01): the next one is for a new payload
    host.surface.set(proposal());
    await fixture.whenStable();
    await decide('postpone');
    const date = el.querySelector<HTMLInputElement>('input[type=date]')!;
    expect(date.disabled).toBe(false);
    expect(send().disabled).toBe(true);
    date.value = '2026-12-20';
    date.dispatchEvent(new Event('input'));
    const reason = el.querySelector<HTMLTextAreaElement>('textarea')!;
    reason.value = 'After the hardware arrives';
    reason.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    send().click();
    expect(host.answers).toEqual([
      { decision: 'accept', until: null, reason: null },
      { decision: 'postpone', until: '2026-12-20', reason: 'After the hardware arrives' },
    ]);
  });

  it('takes Italian labels, shows hostile text as text and a fallback for another payload', async () => {
    const { fixture, el, host, send } = await card();
    host.labels.set({ accept: 'Accetta', send: 'Invia', added: 'Aggiunto' });
    host.surface.set(proposal({ summary: '<img src=x onerror=alert(1)>' }));
    await fixture.whenStable();
    expect(send().textContent?.trim()).toBe('Invia');
    expect(el.textContent).toContain('Accetta');
    expect(
      el.querySelector('.bx-proposal-card-diff li.bx-proposal-card-add')?.textContent,
    ).toContain('Aggiunto');
    expect(el.querySelector('img')).toBeNull();
    host.surface.set({
      version: 1,
      component: 'nerv-status-card',
      props: { title: 'T', detail: 'D', status: 'ok' },
    });
    await fixture.whenStable();
    expect(el.querySelector('fieldset')).toBeNull();
    expect(el.textContent).toContain('Invalid surface');
  });
});

const rows = (el: HTMLElement) =>
  [...el.querySelectorAll('.bx-proposal-card-diff li')].map((l) =>
    l.textContent?.replace(/\s+/g, ' ').trim(),
  );
const numbered = (n: number, edit?: [number, string]) =>
  Array.from({ length: n }, (_, i) => (edit && edit[0] === i + 1 ? edit[1] : `line ${i + 1}`)).join(
    '\n',
  );

describe('proposal card line diff from two texts (F-089-T01)', () => {
  it('shows the changed lines with three around them and counts the lines left out in words', async () => {
    const { fixture, el, host } = await card();
    host.before.set(numbered(20));
    host.after.set(numbered(20, [10, 'line ten']));
    await fixture.whenStable();
    expect(rows(el)).toEqual([
      '6 lines left out',
      'line 7',
      'line 8',
      'line 9',
      'Removed: line 10',
      'Added: line ten',
      'line 11',
      'line 12',
      'line 13',
      '7 lines left out',
    ]);
  });

  it('says one line left out in the singular and shows what is not left out in Italian words', async () => {
    const { fixture, el, host } = await card();
    host.labels.set({ omitted: '{n} righe omesse', omittedOne: '1 riga omessa' });
    host.before.set(numbered(5));
    host.after.set(numbered(5, [5, 'x']));
    await fixture.whenStable();
    expect(rows(el)![0]).toBe('1 riga omessa');
    host.before.set(numbered(20));
    host.after.set(numbered(20, [20, 'x']));
    await fixture.whenStable();
    expect(rows(el)![0]).toBe('16 righe omesse');
  });

  it('shows a line over 500 characters in pieces, each marked as going on but the last', async () => {
    const { fixture, el, host } = await card();
    host.before.set('a'.repeat(1200));
    host.after.set('b'.repeat(1200));
    await fixture.whenStable();
    const removed = el.querySelector('.bx-proposal-card-diff li.bx-proposal-card-remove')!;
    expect([...removed.querySelectorAll('code')].map((c) => c.textContent!.length)).toEqual([
      500, 500, 200,
    ]);
    expect(removed.querySelectorAll('.bx-proposal-card-more').length).toBe(2);
    expect(removed.querySelector('.bx-proposal-card-more')?.textContent?.trim()).toBe('continues');
  });

  it('counts a final line break as a change', async () => {
    const { fixture, el, host } = await card();
    host.before.set('one\ntwo');
    host.after.set('one\ntwo\n');
    await fixture.whenStable();
    expect(rows(el)).toEqual(['one', 'two', 'Added: empty line']);
  });

  it('shows nothing changed when the two texts are the same, and ignores the surface lines when it has two texts', async () => {
    const { fixture, el, host } = await card();
    expect(rows(el)).toHaveLength(3);
    host.before.set('same');
    host.after.set('same');
    await fixture.whenStable();
    expect(rows(el)).toEqual(['No changes']);
  });
});

describe('proposal card with one answer not possible (F-089-T01)', () => {
  it('disables that answer and reads the reason with it', async () => {
    const { fixture, el, host } = await card();
    host.unavailable.set({ accept: 'The review is not done' });
    await fixture.whenStable();
    const accept = el.querySelector<HTMLInputElement>('input[type=radio][value="accept"]')!;
    expect(accept.disabled).toBe(true);
    expect(el.querySelector<HTMLInputElement>('input[type=radio][value="decline"]')!.disabled).toBe(
      false,
    );
    const described = accept.getAttribute('aria-describedby')!;
    expect(el.querySelector(`#${described}`)?.textContent?.trim()).toBe('The review is not done');
  });

  it('takes back a choice already made when it becomes not possible', async () => {
    const { fixture, el, host, send, decide } = await card();
    await decide('accept');
    expect(send().disabled).toBe(false);
    host.unavailable.set({ accept: 'The review is not done' });
    await fixture.whenStable();
    expect(el.querySelector<HTMLInputElement>('input[type=radio][value="accept"]')!.checked).toBe(
      false,
    );
    expect(send().disabled).toBe(true);
    host.unavailable.set({});
    await fixture.whenStable();
    expect(send().disabled).toBe(true);
  });
});

describe('proposal card answers once per surface (F-089-T01)', () => {
  it('emits one answer on a double click, and again for a new surface', async () => {
    const { fixture, host, send, decide } = await card();
    await decide('accept');
    const button = send();
    button.click();
    button.click();
    await fixture.whenStable();
    expect(host.answers).toHaveLength(1);
    expect(send().disabled).toBe(true);
    host.surface.set(proposal());
    await fixture.whenStable();
    await decide('decline');
    send().click();
    expect(host.answers.map((a) => a.decision)).toEqual(['accept', 'decline']);
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" (answered)="answers.push($event)" />`,
})
class RendererHost {
  readonly surface = proposal();
  readonly answers: unknown[] = [];
}

describe('bx-surface proposal (F-021-T04)', () => {
  it('renders the proposal card and emits the answer with its component', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLInputElement>('input[type=radio][value="reevaluate"]')!.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('bx-button.bx-proposal-card-send button')!.click();
    expect(fixture.componentInstance.answers).toEqual([
      {
        component: 'nerv-proposal-card',
        answer: { decision: 'reevaluate', until: null, reason: null },
      },
    ]);
  });
});
