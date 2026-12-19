import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxApprovalCard } from './approval-card';

@Component({
  imports: [BxApprovalCard],
  template: `
    <bx-approval-card
      [heading]="heading()"
      [headingLevel]="level()"
      [effect]="effect()"
      [approveLabel]="approveLabel()"
      [rejectLabel]="rejectLabel()"
      (approved)="approved.set(approved() + 1)"
      (rejected)="rejected.set(rejected() + 1)"
    >
      <p class="body">Relay south asks to reset to its defaults.</p>
    </bx-approval-card>
  `,
})
class Host {
  readonly heading = signal('Clear relay queue');
  readonly level = signal<unknown>(2);
  readonly effect = signal('This clears the queue and pairings.');
  readonly approveLabel = signal('Approve');
  readonly rejectLabel = signal('Reject');
  readonly approved = signal(0);
  readonly rejected = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('BxApprovalCard (F-003-T05)', () => {
  it('is a card region named by its heading, with the body slot projected', () => {
    const { el } = setup();
    const card = el.querySelector('bx-card section.bx-card')!;
    expect(card.getAttribute('role')).toBe('region');
    const heading = el.querySelector('bx-card .bx-card-title')!;
    expect(heading.textContent).toContain('Clear relay queue');
    expect(card.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(el.querySelector('.body')?.textContent).toContain('Relay south asks to reset');
  });

  it('takes a heading level for the page outline and falls back to 2 for anything else', () => {
    const { fixture, el } = setup();
    expect(el.querySelector('bx-card h2.bx-card-title')).not.toBeNull();
    fixture.componentInstance.level.set(3);
    fixture.detectChanges();
    expect(el.querySelector('bx-card h3.bx-card-title')).not.toBeNull();
    fixture.componentInstance.level.set(9);
    fixture.detectChanges();
    expect(el.querySelector('bx-card h2.bx-card-title')).not.toBeNull();
    fixture.componentInstance.level.set('4');
    fixture.detectChanges();
    expect(el.querySelector('bx-card h4.bx-card-title')).not.toBeNull();
  });

  it('shows the what-will-happen text and omits it when empty', () => {
    const { fixture, el } = setup();
    expect(el.querySelector('.bx-approval-card-effect')?.textContent).toContain(
      'This clears the queue and pairings.',
    );
    fixture.componentInstance.effect.set('');
    fixture.detectChanges();
    expect(el.querySelector('.bx-approval-card-effect')).toBeNull();
  });

  it('emits approved on the approve button only, and rejected on the reject button only', () => {
    const { fixture, el } = setup();
    const buttons = el.querySelectorAll<HTMLButtonElement>('.bx-approval-card-actions button');
    expect(buttons.length).toBe(2);
    buttons[0]!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.approved()).toBe(1);
    expect(fixture.componentInstance.rejected()).toBe(0);
    buttons[1]!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.approved()).toBe(1);
    expect(fixture.componentInstance.rejected()).toBe(1);
  });

  it('never acts itself: after a decision the card and both buttons stay as they were', () => {
    const { fixture, el } = setup();
    const before = el.querySelector('bx-card')!.innerHTML;
    el.querySelectorAll<HTMLButtonElement>('.bx-approval-card-actions button')[0]!.click();
    fixture.detectChanges();
    expect(el.querySelector('bx-card')!.innerHTML).toBe(before);
    for (const button of el.querySelectorAll<HTMLButtonElement>(
      '.bx-approval-card-actions button',
    )) {
      expect(button.disabled).toBe(false);
    }
    expect(el.querySelector('.bx-approval-card-effect')).not.toBeNull();
  });

  it('takes the button labels as inputs so a project can translate them', () => {
    const { fixture, el } = setup();
    const buttons = el.querySelectorAll('.bx-approval-card-actions button');
    expect(buttons[0]!.textContent).toContain('Approve');
    expect(buttons[1]!.textContent).toContain('Reject');
    fixture.componentInstance.approveLabel.set('Freigeben');
    fixture.componentInstance.rejectLabel.set('Ablehnen');
    fixture.detectChanges();
    expect(el.querySelectorAll('.bx-approval-card-actions button')[0]!.textContent).toContain(
      'Freigeben',
    );
    expect(el.querySelectorAll('.bx-approval-card-actions button')[1]!.textContent).toContain(
      'Ablehnen',
    );
  });

  it('both buttons are reachable by keyboard', () => {
    const { el } = setup();
    for (const button of el.querySelectorAll<HTMLButtonElement>(
      '.bx-approval-card-actions button',
    )) {
      expect(button.getAttribute('tabindex')).not.toBe('-1');
      button.focus();
      expect(document.activeElement).toBe(button);
    }
  });

  it('renders heading and effect as text, never markup', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.heading.set('<img src=x onerror=alert(1)>');
    fixture.componentInstance.effect.set('<b>clears</b>');
    fixture.detectChanges();
    expect(el.querySelector('bx-card .bx-card-title img')).toBeNull();
    expect(el.querySelector('bx-card .bx-card-title')?.textContent).toContain(
      '<img src=x onerror=alert(1)>',
    );
    expect(el.querySelector('.bx-approval-card-effect b')).toBeNull();
    expect(el.querySelector('.bx-approval-card-effect')?.textContent).toContain('<b>clears</b>');
  });
});
