import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxPopover } from './popover';

// F-061-T02: the panel bx-toolbar-overflow and bx-filter-chip share.
@Component({
  imports: [BxPopover],
  template: `
    <button type="button" class="elsewhere">Elsewhere</button>
    <span class="parent">
      <button type="button" class="opener" aria-controls="pop-1" (click)="open.set(!open())">
        Sort
      </button>
      <bx-popover id="pop-1" label="Sort by" [end]="end()" [(open)]="open">
        <button type="button" class="inside">Newest first</button>
      </bx-popover>
    </span>
    <div role="dialog" aria-modal="true" aria-label="Rename">
      <button type="button" class="in-dialog">Save</button>
    </div>
  `,
})
class Host {
  readonly open = signal(false);
  readonly end = signal(false);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  document.body.appendChild(el);
  const pop = el.querySelector<HTMLElement>('bx-popover')!;
  const q = (s: string) => el.querySelector<HTMLButtonElement>(s)!;
  const open = () => {
    q('.opener').click();
    fixture.detectChanges();
  };
  return { fixture, el, pop, q, open };
}

describe('BxPopover', () => {
  it('is a group named by its label, hidden while closed, from the start edge or the end edge', () => {
    const { fixture, pop, open } = setup();
    expect(pop.getAttribute('role')).toBe('group');
    expect(pop.getAttribute('aria-label')).toBe('Sort by');
    expect(pop.hidden).toBe(true);
    expect(pop.hasAttribute('data-end')).toBe(false);
    open();
    expect(pop.hidden).toBe(false);
    fixture.componentInstance.end.set(true);
    fixture.detectChanges();
    expect(pop.hasAttribute('data-end')).toBe(true);
  });

  it('closes on Escape in its parent, which goes no further, with focus back on the opener', () => {
    const { fixture, el, pop, q, open } = setup();
    let heard = 0;
    el.addEventListener('keydown', () => heard++);
    open();
    q('.inside').focus();
    q('.inside').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
    expect(document.activeElement).toBe(q('.opener'));
    expect(heard).toBe(0);
    q('.opener').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(heard).toBe(1);
  });

  // F-033-T44: an open panel hid the next controls focus went to, and Escape there did not close it.
  it('closes when focus leaves its parent, and stays open while focus moves inside it', () => {
    const { fixture, pop, q, open } = setup();
    q('.opener').focus();
    open();
    q('.inside').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(false);
    // A press on its words focuses the panel, not something behind it.
    expect(pop.getAttribute('tabindex')).toBe('-1');
    q('.elsewhere').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
    expect(document.activeElement).toBe(q('.elsewhere'));
  });

  // F-033-T44: a dialog opened from the panel gives the focus back to the panel's button when it closes.
  it('stays open while focus or a click is in a modal dialog', () => {
    const { fixture, pop, q, open } = setup();
    open();
    q('.inside').focus();
    q('.in-dialog').focus();
    q('.in-dialog').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(false);
    q('.inside').focus();
    q('.elsewhere').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
  });

  it('inside a dialog, still closes when focus or a click goes elsewhere in that dialog', () => {
    const { fixture, pop, q, open } = setup();
    q('.parent').parentElement!.setAttribute('aria-modal', 'true');
    open();
    q('.inside').focus();
    q('.elsewhere').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
    open();
    q('.elsewhere').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
  });

  it('closes on a click outside its parent, not on one inside', () => {
    const { fixture, pop, q, open } = setup();
    open();
    q('.inside').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(false);
    q('.elsewhere').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
  });
});
