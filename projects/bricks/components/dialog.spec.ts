import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxDialog } from './dialog';

// jsdom ships a <dialog> element but not showModal/close; give it the two methods the component calls so the
// open/close contract can be unit-tested. The browser suite checks the real focus trap, Escape and backdrop.
const proto = HTMLDialogElement.prototype;
if (typeof proto.showModal !== 'function') {
  proto.showModal = function (this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement): void {
    if (!this.open) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

@Component({
  imports: [BxDialog],
  template: `
    <button type="button" class="opener" (click)="open.set(true)">Open</button>
    <bx-dialog
      [(open)]="open"
      [heading]="heading()"
      [label]="label()"
      [dismissible]="dismissible()"
      (closed)="closedCount.set(closedCount() + 1)"
    >
      <p class="body-text">Reset the relay to its defaults?</p>
      <input class="field" />
      <button bx-dialog-actions type="button" class="action">Confirm</button>
    </bx-dialog>
  `,
})
class Host {
  readonly open = signal(false);
  readonly heading = signal('Confirm reset');
  readonly label = signal('');
  readonly dismissible = signal(false);
  readonly closedCount = signal(0);
}

@Component({
  imports: [BxDialog],
  template: `
    <bx-dialog heading="First" [open]="true"><p>A</p></bx-dialog>
    <bx-dialog heading="Second" [open]="true"><p>B</p></bx-dialog>
  `,
})
class PairHost {}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const dialog = () => el.querySelector('dialog')!;
  const opener = () => el.querySelector<HTMLButtonElement>('.opener')!;
  const click = (target: HTMLElement) =>
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  return { fixture, el, dialog, opener, click };
}

describe('BxDialog (F-003-T04)', () => {
  it('renders a native dialog labelled by its heading, with body and actions projected', () => {
    const { fixture, el, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const heading = el.querySelector('.heading')!;
    expect(dialog().tagName).toBe('DIALOG');
    expect(dialog().open).toBe(true);
    expect(dialog().getAttribute('aria-labelledby')).toBe(heading.id);
    expect(heading.textContent).toContain('Confirm reset');
    expect(el.querySelector('.body-text')!.textContent).toContain('Reset the relay');
    expect(el.querySelector('.action')!.textContent).toContain('Confirm');
  });

  it('the open model drives the native dialog open and closed', () => {
    const { fixture, dialog } = setup();
    expect(dialog().open).toBe(false);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(dialog().open).toBe(true);
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(dialog().open).toBe(false);
  });

  it('returns focus to the opener on close and emits closed once', () => {
    const { fixture, el, dialog, opener } = setup();
    opener().focus();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    el.querySelector<HTMLInputElement>('.field')!.focus();
    expect(document.activeElement).not.toBe(opener());
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(document.activeElement).toBe(opener());
    expect(fixture.componentInstance.closedCount()).toBe(1);
    expect(dialog().open).toBe(false);
  });

  it('does not block the native Escape (cancel) and handles the close it causes', () => {
    const { fixture, dialog, opener } = setup();
    opener().focus();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const cancel = new Event('cancel', { cancelable: true });
    dialog().dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(false);
    dialog().close();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.componentInstance.closedCount()).toBe(1);
    expect(document.activeElement).toBe(opener());
  });

  it('a backdrop click closes only when dismissible', () => {
    const { fixture, dialog, click } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    click(dialog());
    fixture.detectChanges();
    expect(dialog().open).toBe(true);
    expect(fixture.componentInstance.closedCount()).toBe(0);

    fixture.componentInstance.dismissible.set(true);
    fixture.detectChanges();
    click(dialog());
    fixture.detectChanges();
    expect(dialog().open).toBe(false);
    expect(fixture.componentInstance.closedCount()).toBe(1);
  });

  it('a click inside the dialog box does not close it even when dismissible', () => {
    const { fixture, el, dialog, click } = setup();
    fixture.componentInstance.dismissible.set(true);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    click(el.querySelector('.body-text')!);
    fixture.detectChanges();
    expect(dialog().open).toBe(true);
    expect(fixture.componentInstance.closedCount()).toBe(0);
  });

  it('names the dialog by label when there is no heading', () => {
    const { fixture, el, dialog } = setup();
    fixture.componentInstance.heading.set('');
    fixture.componentInstance.label.set('Relay settings');
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(dialog().getAttribute('aria-label')).toBe('Relay settings');
    expect(dialog().hasAttribute('aria-labelledby')).toBe(false);
    expect(el.querySelector('.heading')).toBeNull();
  });

  it('opening does not emit closed', () => {
    const { fixture } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(fixture.componentInstance.closedCount()).toBe(0);
  });

  it('two instances generate distinct heading ids', () => {
    const fixture = TestBed.createComponent(PairHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const ids = Array.from(el.querySelectorAll('.heading')).map((node) => node.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
});
