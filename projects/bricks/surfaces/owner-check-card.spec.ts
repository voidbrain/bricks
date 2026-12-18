import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxOwnerCheckCard,
  BxSurface,
  ownerCheckAnswer,
  validateSurfaceResult,
  type OwnerCheckAnswer,
  type OwnerCheckLabels,
} from './public-api';

// An invented owner check.
const check = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-owner-check-card',
  props: {
    title: 'Relay answers on the network',
    commands: ['ping -c 1 relay.example.test', 'curl -s http://relay.example.test/health'],
    expected: 'One reply, then {"ok":true}.',
    ...props,
  },
});

describe('owner check surface validation (F-021-T05)', () => {
  it('accepts a check and returns only the named fields', () => {
    const r = validateSurfaceResult(check());
    expect(r.ok && r.surface).toEqual(check());
  });

  it.each([
    ['no commands', { commands: [] }],
    ['too many commands', { commands: Array.from({ length: 11 }, () => 'ls') }],
    ['an empty command', { commands: [''] }],
    ['a long command', { commands: ['x'.repeat(501)] }],
    ['a command that is not text', { commands: [{ text: 'ls' }] }],
    ['no expected result', { expected: '' }],
    ['an extra prop', { result: 'pass' }],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(check(props)).ok).toBe(false);
  });
});

describe('ownerCheckAnswer (F-021-T05)', () => {
  it('answers pass or fail with an optional note, or null', () => {
    expect(ownerCheckAnswer('pass', '')).toEqual({ result: 'pass', note: null });
    expect(ownerCheckAnswer('fail', '  No reply  ')).toEqual({ result: 'fail', note: 'No reply' });
    expect(ownerCheckAnswer(null, 'x')).toBeNull();
    expect(ownerCheckAnswer('pass', 'x'.repeat(1001))).toBeNull();
  });
});

@Component({
  imports: [BxOwnerCheckCard],
  template: `<bx-owner-check-card
    [surface]="surface()"
    [labels]="labels()"
    (answered)="answers.push($event)"
    (copied)="copies.push($event)"
  />`,
})
class CardHost {
  readonly surface = signal<unknown>(check());
  readonly labels = signal<Partial<OwnerCheckLabels>>({});
  readonly answers: OwnerCheckAnswer[] = [];
  readonly copies: string[] = [];
}

async function card() {
  const fixture = TestBed.createComponent(CardHost);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const send = () =>
    el.querySelector<HTMLButtonElement>('bx-button.bx-owner-check-card-send button')!;
  return { fixture, el, host: fixture.componentInstance, send };
}

describe('owner check card (F-021-T05)', () => {
  it('lists the commands as code with a named Copy button each, then the expected result', async () => {
    const { el, host } = await card();
    const commands = [...el.querySelectorAll('ol.bx-owner-check-card-commands li')];
    expect(commands.map((c) => c.querySelector('code')?.textContent)).toEqual([
      'ping -c 1 relay.example.test',
      'curl -s http://relay.example.test/health',
    ]);
    const copy = commands[1]!.querySelector<HTMLButtonElement>(
      'bx-button.bx-owner-check-card-copy button',
    )!;
    expect(copy.getAttribute('aria-label')).toBe('Copy command 2');
    copy.click();
    expect(host.copies).toEqual(['curl -s http://relay.example.test/health']);
    expect(el.querySelector('.bx-owner-check-card-expected')?.textContent?.trim()).toBe(
      'One reply, then {"ok":true}.',
    );
  });

  it('emits Pass or Fail with the note, once a result is picked', async () => {
    const { fixture, el, host, send } = await card();
    expect(send().disabled).toBe(true);
    el.querySelector<HTMLInputElement>('input[type=radio][value="fail"]')!.click();
    const note = el.querySelector<HTMLTextAreaElement>('textarea')!;
    note.value = 'The health call timed out';
    note.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    send().click();
    expect(host.answers).toEqual([{ result: 'fail', note: 'The health call timed out' }]);
  });

  it('takes Italian labels, shows hostile text as text and a fallback for another payload', async () => {
    const { fixture, el, host, send } = await card();
    host.labels.set({
      pass: 'Riuscito',
      fail: 'Fallito',
      send: 'Invia',
      copyCommand: 'Copia il comando {n}',
    });
    host.surface.set(check({ expected: '<img src=x onerror=alert(1)>' }));
    await fixture.whenStable();
    expect(send().textContent?.trim()).toBe('Invia');
    expect(el.textContent).toContain('Riuscito');
    expect(
      el.querySelector('bx-button.bx-owner-check-card-copy button')?.getAttribute('aria-label'),
    ).toBe('Copia il comando 1');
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
  readonly surface = check();
  readonly answers: unknown[] = [];
}

describe('bx-surface owner check (F-021-T05)', () => {
  it('renders the owner check card and emits the answer with its component', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLInputElement>('input[type=radio][value="pass"]')!.click();
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('bx-button.bx-owner-check-card-send button')!.click();
    expect(fixture.componentInstance.answers).toEqual([
      { component: 'nerv-owner-check-card', answer: { result: 'pass', note: null } },
    ]);
  });
});
