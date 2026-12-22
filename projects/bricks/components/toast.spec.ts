import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BxToast, type ToastTone } from './toast';

@Component({
  imports: [BxToast],
  template: `
    <button type="button" class="elsewhere">Elsewhere</button>
    <bx-toast
      [message]="message()"
      [tone]="tone()"
      [duration]="duration()"
      [dismissLabel]="dismissLabel()"
      (dismissed)="dismissedCount.set(dismissedCount() + 1)"
    />
  `,
})
class Host {
  readonly message = signal('Relay north joined the mesh.');
  readonly tone = signal<ToastTone>('info');
  readonly duration = signal<number | undefined>(undefined);
  readonly dismissLabel = signal('Dismiss');
  readonly dismissedCount = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const toast = () => el.querySelector<HTMLElement>('bx-toast')!;
  const dismiss = () => toast().querySelector<HTMLButtonElement>('.bx-toast-dismiss')!;
  return { fixture, el, toast, dismiss };
}

describe('BxToast (F-003-T04)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is a polite live region with the message and a named dismiss button', () => {
    const { toast, dismiss } = setup();
    expect(toast().getAttribute('role')).toBe('status');
    expect(toast().getAttribute('aria-live')).toBe('polite');
    expect(toast().textContent).toContain('Relay north joined the mesh.');
    expect(dismiss().getAttribute('aria-label')).toBe('Dismiss');
  });

  it('takes the tone as a data attribute and a matching icon', () => {
    const { fixture, toast } = setup();
    fixture.componentInstance.tone.set('danger');
    fixture.detectChanges();
    expect(toast().getAttribute('data-tone')).toBe('danger');
    expect(toast().querySelector('.bx-toast-icon svg')).not.toBeNull();
  });

  it('the dismiss button hides the toast, emits dismissed and never moves focus', () => {
    const { fixture, el, toast, dismiss } = setup();
    el.querySelector<HTMLButtonElement>('.elsewhere')!.focus();
    dismiss().click();
    fixture.detectChanges();
    expect(toast().hidden).toBe(true);
    expect(fixture.componentInstance.dismissedCount()).toBe(1);
    expect(document.activeElement).toBe(el.querySelector('.elsewhere'));
  });

  it('auto-dismisses after the duration', () => {
    vi.useFakeTimers();
    const { fixture, toast } = setup();
    fixture.componentInstance.duration.set(1000);
    fixture.detectChanges();
    expect(toast().hidden).toBe(false);
    vi.advanceTimersByTime(999);
    fixture.detectChanges();
    expect(toast().hidden).toBe(false);
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(toast().hidden).toBe(true);
    expect(fixture.componentInstance.dismissedCount()).toBe(1);
  });

  it('without a duration it stays until dismissed', () => {
    vi.useFakeTimers();
    const { fixture, toast } = setup();
    vi.advanceTimersByTime(60_000);
    fixture.detectChanges();
    expect(toast().hidden).toBe(false);
    expect(fixture.componentInstance.dismissedCount()).toBe(0);
  });

  it('a new message shows a dismissed toast again', () => {
    const { fixture, toast, dismiss } = setup();
    dismiss().click();
    fixture.detectChanges();
    expect(toast().hidden).toBe(true);
    fixture.componentInstance.message.set('A different notice.');
    fixture.detectChanges();
    expect(toast().hidden).toBe(false);
    expect(toast().textContent).toContain('A different notice.');
  });

  it('dismissLabel names the dismiss button', () => {
    const { fixture, dismiss } = setup();
    fixture.componentInstance.dismissLabel.set('Close notice');
    fixture.detectChanges();
    expect(dismiss().getAttribute('aria-label')).toBe('Close notice');
  });

  it('clears the pending timer when the duration changes', async () => {
    const { fixture } = setup();
    fixture.componentInstance.duration.set(50);
    fixture.detectChanges();
    fixture.componentInstance.duration.set(5000);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(fixture.componentInstance.dismissedCount()).toBe(0);
  });

  it('a manual dismiss before the timeout does not emit twice when the timer fires', () => {
    vi.useFakeTimers();
    const { fixture, dismiss } = setup();
    fixture.componentInstance.duration.set(1000);
    fixture.detectChanges();
    dismiss().click();
    fixture.detectChanges();
    expect(fixture.componentInstance.dismissedCount()).toBe(1);
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(fixture.componentInstance.dismissedCount()).toBe(1);
  });
});
