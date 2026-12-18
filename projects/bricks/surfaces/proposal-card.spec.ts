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
  template: `<bx-proposal-card [surface]="surface()" [labels]="labels()" (answered)="answers.push($event)" />`,
})
class CardHost {
  readonly surface = signal<unknown>(proposal());
  readonly labels = signal<Partial<ProposalLabels>>({});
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
