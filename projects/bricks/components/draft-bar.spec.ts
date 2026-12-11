import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxDraftBar, DRAFT_BAR_STATES } from './draft-bar';

function make(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(BxDraftBar);
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}
const buttons = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].map((b) => b.textContent?.trim());

describe('BxDraftBar', () => {
  it('lists its five states', () => {
    expect(DRAFT_BAR_STATES).toEqual(['idle', 'saving', 'waiting', 'done', 'error']);
  });

  it('shows the draft with Commit and Drop, and emits them', () => {
    const { fixture, el } = make({
      hasDraft: true,
      draftText: '3 moves',
      commitTestId: 'c',
      dropTestId: 'd',
    });
    expect(el.textContent).toContain('3 moves');
    expect(buttons(el)).toEqual(['Commit', 'Drop draft']);
    const seen: string[] = [];
    fixture.componentInstance.commit.subscribe(() => seen.push('commit'));
    fixture.componentInstance.dropDraft.subscribe(() => seen.push('drop'));
    (el.querySelector('[data-testid="c"] button') as HTMLButtonElement).click();
    (el.querySelector('[data-testid="d"] button') as HTMLButtonElement).click();
    expect(seen).toEqual(['commit', 'drop']);
  });

  it('offers Re-apply instead of Commit on a conflict', () => {
    const { fixture, el } = make({ hasDraft: true, conflict: true, reapplyLabel: 'Riapplica' });
    expect(buttons(el)).toEqual(['Riapplica', 'Drop draft']);
    let fired = false;
    fixture.componentInstance.reapply.subscribe(() => (fired = true));
    (el.querySelector('button') as HTMLButtonElement).click();
    expect(fired).toBe(true);
  });

  it('announces each state in a polite status note; done links every PR; error can be an alert', () => {
    const note = (inputs: Record<string, unknown>) =>
      make(inputs).el.querySelector('[role="status"]') as HTMLElement;
    expect(note({ state: 'saving', savingText: 'Saving…' }).textContent).toContain('Saving…');
    expect(note({ state: 'waiting', waitingText: 'Waiting for CI' }).textContent).toContain(
      'Waiting for CI',
    );
    const done = note({
      state: 'done',
      prUrls: ['https://example.test/pr/1', 'https://example.test/pr/2'],
      prLabel: 'PR',
    });
    expect([...done.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      'https://example.test/pr/1',
      'https://example.test/pr/2',
    ]);
    expect(note({ state: 'error', errorText: 'Failed' }).textContent).toContain('Failed');
    const { el } = make({ state: 'error', errorText: 'Failed', errorAlert: true });
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Failed');
    expect(note({ state: 'idle', idleNote: 'Nothing pending' }).textContent).toContain(
      'Nothing pending',
    );
  });

  it('compact hides the actions while busy; showActions false hides them; Commit is disabled on request', () => {
    expect(buttons(make({ compact: true, hasDraft: true, busy: true }).el)).toEqual([]);
    expect(buttons(make({ hasDraft: true, showActions: false }).el)).toEqual([]);
    const { el } = make({ hasDraft: true, commitDisabled: true, commitTestId: 'c' });
    expect((el.querySelector('[data-testid="c"] button') as HTMLButtonElement).disabled).toBe(true);
  });

  it('compact: nothing when idle with no draft; inline state and actions otherwise', () => {
    expect(make({ compact: true }).el.textContent?.trim()).toBe('');
    const { el } = make({ compact: true, hasDraft: true, draftText: '2 moves', barTestId: 'bar' });
    const bar = el.querySelector('[data-testid="bar"]') as HTMLElement;
    expect(bar.getAttribute('role')).toBe('status');
    expect(bar.textContent).toContain('2 moves');
    expect(buttons(el)).toEqual(['Commit', 'Drop draft']);
  });
});
