import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxIcon } from '@voidbrain/bricks/components';
import { BxEmptyState } from './empty-state';

@Component({
  imports: [BxEmptyState, BxIcon],
  template: `
    <bx-empty-state
      [title]="title()"
      [hint]="hint()"
      [actionLabel]="actionLabel()"
      (action)="acted.set(acted() + 1)"
    >
      @if (icon()) {
        <bx-icon bx-empty-state-icon name="search" />
      }
    </bx-empty-state>
  `,
})
class Host {
  readonly title = signal('No relays yet');
  readonly hint = signal('Pair a relay to see it here.');
  readonly actionLabel = signal('Pair a relay');
  readonly icon = signal(true);
  readonly acted = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('BxEmptyState (F-003-T05)', () => {
  it('shows a title and a hint', () => {
    const { el } = setup();
    expect(el.querySelector('.bx-empty-state-title')?.textContent).toContain('No relays yet');
    expect(el.querySelector('.bx-empty-state-hint')?.textContent).toContain(
      'Pair a relay to see it here.',
    );
  });

  it('the hint is optional', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.hint.set('');
    fixture.detectChanges();
    expect(el.querySelector('.bx-empty-state-hint')).toBeNull();
  });

  it('projects an icon or illustration into the icon slot, decorative by default', () => {
    const { fixture, el } = setup();
    const icon = el.querySelector('.bx-empty-state-icon bx-icon svg')!;
    expect(icon).not.toBeNull();
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    fixture.componentInstance.icon.set(false);
    fixture.detectChanges();
    expect(el.querySelector('.bx-empty-state-icon bx-icon')).toBeNull();
    // ng-content leaves comment anchors; no element child means the slot is empty (:empty hides it).
    expect(el.querySelector('.bx-empty-state-icon')?.children.length).toBe(0);
  });

  it('shows an action button only when a label is given, and emits action on press', () => {
    const { fixture, el } = setup();
    const button = el.querySelector<HTMLButtonElement>('bx-button button')!;
    expect(button.textContent).toContain('Pair a relay');
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.acted()).toBe(1);
    fixture.componentInstance.actionLabel.set('');
    fixture.detectChanges();
    expect(el.querySelector('bx-button')).toBeNull();
  });

  it('takes the action label as an input so a project can translate it', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.actionLabel.set('Relais koppeln');
    fixture.detectChanges();
    expect(el.querySelector('bx-button button')?.textContent).toContain('Relais koppeln');
  });

  it('the action button is reachable by keyboard', () => {
    const { el } = setup();
    const button = el.querySelector<HTMLButtonElement>('bx-button button')!;
    expect(button.getAttribute('tabindex')).not.toBe('-1');
    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it('renders title and hint as text, never markup', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.title.set('<img src=x onerror=alert(1)>');
    fixture.componentInstance.hint.set('<b>pair</b>');
    fixture.detectChanges();
    expect(el.querySelector('.bx-empty-state-title img')).toBeNull();
    expect(el.querySelector('.bx-empty-state-title')?.textContent).toContain(
      '<img src=x onerror=alert(1)>',
    );
    expect(el.querySelector('.bx-empty-state-hint b')).toBeNull();
    expect(el.querySelector('.bx-empty-state-hint')?.textContent).toContain('<b>pair</b>');
  });
});
