import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxBadge } from './badge';
import { BxButton } from './button';
import { BxListRow } from './list-row';

@Component({
  imports: [BxListRow, BxBadge, BxButton],
  template: `
    <bx-list-row
      label="Relay north"
      [detail]="detail()"
      [icon]="icon()"
      [interactive]="interactive()"
      [active]="active()"
      [inView]="inView()"
      (rowSelect)="picked.set(picked() + 1)"
    >
      <bx-badge bx-list-row-leading tone="ok">ok</bx-badge>
      <bx-button bx-list-row-trailing size="sm">Details</bx-button>
    </bx-list-row>
  `,
})
class Host {
  readonly detail = signal('online · 12 ms');
  readonly icon = signal('');
  readonly interactive = signal(false);
  readonly active = signal(false);
  readonly inView = signal(false);
  readonly picked = signal(0);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('BxListRow (F-003-T02)', () => {
  it('a static row shows label, secondary text and the leading and trailing slots without a button', () => {
    const { el } = setup();
    expect(el.querySelector('button.bx-list-row-main')).toBeNull();
    expect(el.querySelector('.bx-list-row-label')?.textContent).toContain('Relay north');
    expect(el.querySelector('.bx-list-row-detail')?.textContent).toContain('online · 12 ms');
    expect(el.querySelector('.bx-list-row-leading bx-badge')).not.toBeNull();
    expect(el.querySelector('.bx-list-row-trailing bx-button')).not.toBeNull();
    expect(el.querySelector('.bx-list-row-row')?.classList.contains('bx-list-row-active')).toBe(
      false,
    );
  });

  it('the secondary text and the icon are optional', () => {
    const { fixture, el } = setup();
    expect(el.querySelector('.bx-list-row-leading bx-icon')).toBeNull();
    fixture.componentInstance.detail.set('');
    fixture.detectChanges();
    expect(el.querySelector('.bx-list-row-detail')).toBeNull();
    fixture.componentInstance.icon.set('check');
    fixture.detectChanges();
    expect(el.querySelector('.bx-list-row-leading bx-icon svg')).not.toBeNull();
  });

  it('an interactive row is a button that emits select on click and reports active with aria-pressed', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.interactive.set(true);
    fixture.detectChanges();
    const button = el.querySelector<HTMLButtonElement>('button.bx-list-row-main')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('Relay north');
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.picked()).toBe(1);
    fixture.componentInstance.active.set(true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.bx-list-row-row')?.classList.contains('bx-list-row-active')).toBe(
      true,
    );
  });

  it('an interactive row is reachable by keyboard', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.interactive.set(true);
    fixture.detectChanges();
    const button = el.querySelector<HTMLButtonElement>('button.bx-list-row-main')!;
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('tabindex')).not.toBe('-1');
    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it('a trailing action is its own button and does not select the row', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.interactive.set(true);
    fixture.detectChanges();
    const trailing = el.querySelector<HTMLButtonElement>('.bx-list-row-trailing button')!;
    trailing.focus();
    expect(document.activeElement).toBe(trailing);
    trailing.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.picked()).toBe(0);
  });

  it('a static row can still show the active state', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.active.set(true);
    fixture.detectChanges();
    expect(el.querySelector('.bx-list-row-row')?.classList.contains('bx-list-row-active')).toBe(
      true,
    );
    expect(el.querySelector('button.bx-list-row-main')).toBeNull();
  });

  it('F-017-T13: inView sets aria-current="location" and a distinct in-view mark on interactive and static rows', () => {
    const { fixture, el } = setup();
    const row = el.querySelector('.bx-list-row-row')!;
    expect(row.classList.contains('bx-list-row-in-view')).toBe(false);
    expect(row.getAttribute('aria-current')).toBeNull();

    fixture.componentInstance.inView.set(true);
    fixture.detectChanges();
    expect(row.classList.contains('bx-list-row-in-view')).toBe(true);
    expect(row.classList.contains('bx-list-row-active')).toBe(false);
    expect(row.getAttribute('aria-current')).toBe('location');

    fixture.componentInstance.interactive.set(true);
    fixture.detectChanges();
    const button = el.querySelector<HTMLButtonElement>('button.bx-list-row-main')!;
    expect(row.getAttribute('aria-current')).toBeNull();
    expect(button.getAttribute('aria-current')).toBe('location');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });
});
