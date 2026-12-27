import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';
import { BxDialog } from './dialog';

// jsdom ships a <dialog> element but not showModal/close; give it the two methods the component calls so the
// open/close contract can be unit-tested. The browser suite checks the real focus trap, Escape and backdrop.
const proto = HTMLDialogElement.prototype;
if (typeof proto.showModal !== 'function') {
  proto.showModal = function (this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  };
  proto.show = function (this: HTMLDialogElement): void {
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

@Component({
  imports: [BxDialog],
  template: `
    <button type="button" class="opener" (click)="open.set(true)">Open</button>
    <button type="button" class="outside">Another card</button>
    <bx-dialog
      side
      [(open)]="open"
      heading="Step detail"
      resizeLabel="Resize the detail"
      (closed)="closedCount.set(closedCount() + 1)"
      (sideWidth)="widths.push($event)"
    >
      <input class="field" />
    </bx-dialog>
  `,
})
class SideHost {
  readonly open = signal(false);
  readonly closedCount = signal(0);
  readonly widths: number[] = [];
}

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
  it('stays open when the close event of the time before comes late', () => {
    const { fixture, dialog } = setup();
    const host = fixture.componentInstance;
    host.open.set(true);
    fixture.detectChanges();
    // The browser sends `close` at the next frame: here the host opened it again before that.
    dialog().dispatchEvent(new Event('close'));
    fixture.detectChanges();
    expect(host.open()).toBe(true);
    expect(dialog().open).toBe(true);
    expect(host.closedCount()).toBe(0);
  });

  it('renders a native dialog labelled by its heading, with body and actions projected', () => {
    const { fixture, el, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const heading = el.querySelector('.bx-dialog-heading')!;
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
    expect(el.querySelector('.bx-dialog-heading')).toBeNull();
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
    const ids = Array.from(el.querySelectorAll('.bx-dialog-heading')).map((node) => node.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });
});

describe('BxDialog side sheet (F-006-T21)', () => {
  function setupSide() {
    const fixture = TestBed.createComponent(SideHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const dialog = () => el.querySelector('dialog')!;
    const handle = () => el.querySelector<HTMLElement>('[role="separator"]')!;
    const open = () => {
      el.querySelector<HTMLButtonElement>('.opener')!.focus();
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
    };
    const key = (target: HTMLElement, name: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
      );
      fixture.detectChanges();
    };
    return { fixture, el, dialog, handle, open, key };
  }

  it('opens non-modally (show, not showModal) so the page stays usable', () => {
    const { dialog, open } = setupSide();
    let modal = 0;
    const original = proto.showModal;
    proto.showModal = function (this: HTMLDialogElement): void {
      modal++;
      original.call(this);
    };
    try {
      open();
    } finally {
      proto.showModal = original;
    }
    expect(dialog().open).toBe(true);
    expect(modal).toBe(0);
    expect(dialog().classList.contains('bx-dialog-side')).toBe(true);
  });

  it('Escape closes it, emits closed once and returns focus to the opener', () => {
    const { fixture, el, dialog, open, key } = setupSide();
    open();
    el.querySelector<HTMLInputElement>('.field')!.focus();
    key(el.querySelector<HTMLInputElement>('.field')!, 'Escape');
    expect(dialog().open).toBe(false);
    expect(fixture.componentInstance.open()).toBe(false);
    expect(fixture.componentInstance.closedCount()).toBe(1);
    expect(document.activeElement).toBe(el.querySelector('.opener'));
  });

  it('has a named vertical resize handle that the arrow keys widen and narrow, within limits', () => {
    const { dialog, handle, open, key } = setupSide();
    open();
    expect(handle().getAttribute('aria-label')).toBe('Resize the detail');
    expect(handle().getAttribute('aria-orientation')).toBe('vertical');
    expect(handle().tabIndex).toBe(0);
    const start = Number(handle().getAttribute('aria-valuenow'));
    expect(start).toBeGreaterThan(0);
    key(handle(), 'ArrowLeft');
    expect(Number(handle().getAttribute('aria-valuenow'))).toBe(start + 16);
    expect(dialog().style.getPropertyValue('--bx-dialog-side-width')).toBe(`${start + 16}px`);
    key(handle(), 'ArrowLeft');
    key(handle(), 'ArrowRight');
    expect(Number(handle().getAttribute('aria-valuenow'))).toBe(start + 16);
    key(handle(), 'Home');
    expect(handle().getAttribute('aria-valuenow')).toBe(handle().getAttribute('aria-valuemin'));
    key(handle(), 'ArrowRight');
    expect(handle().getAttribute('aria-valuenow')).toBe(handle().getAttribute('aria-valuemin'));
    key(handle(), 'End');
    expect(handle().getAttribute('aria-valuenow')).toBe(handle().getAttribute('aria-valuemax'));
  });

  it('F-006-T26: tells its host its width when it opens and on every change of the handle, once a change', () => {
    const { fixture, handle, open, key } = setupSide();
    const widths = fixture.componentInstance.widths;
    expect(widths).toEqual([]);
    open();
    const start = Number(handle().getAttribute('aria-valuenow'));
    expect(widths).toEqual([start]);
    key(handle(), 'ArrowLeft');
    expect(widths).toEqual([start, start + 16]);
    key(handle(), 'Home');
    key(handle(), 'Home');
    expect(widths).toEqual([start, start + 16, Number(handle().getAttribute('aria-valuemin'))]);
  });

  it('F-006-T26: opening again tells the width again, even unchanged', () => {
    const { fixture, open } = setupSide();
    const widths = fixture.componentInstance.widths;
    open();
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    open();
    expect(widths.length).toBe(2);
    expect(widths[1]).toBe(widths[0]);
  });

  it('F-006-T26: a modal dialog does not tell a width', () => {
    const { fixture } = setup();
    const dialog = fixture.debugElement.query(By.directive(BxDialog)).componentInstance as BxDialog;
    const widths: number[] = [];
    dialog.sideWidth.subscribe((w) => widths.push(w));
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(widths).toEqual([]);
  });

  // F-056-T05: the handle is wider than the edge it moves.
  it('a press on the handle beside the edge does not move the edge; a drag moves it as far as the pointer', () => {
    const { fixture, handle, open } = setupSide();
    open();
    const el = handle();
    let held = false;
    el.setPointerCapture = () => (held = true);
    el.hasPointerCapture = () => held;
    const width = () => Number(el.getAttribute('aria-valuenow'));
    const start = width();
    const at = (type: string, clientX: number) => {
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX, button: 0, pointerId: 1 }));
      fixture.detectChanges();
    };
    at('pointerdown', -start - 9);
    at('pointermove', -start - 9);
    expect(width()).toBe(start);
    at('pointermove', -start - 39);
    expect(width()).toBe(start + 30);
  });

  it('a modal dialog has no resize handle and ignores Escape keydown (the browser cancel closes it)', () => {
    const { fixture, el, dialog } = setup();
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(el.querySelector('[role="separator"]')).toBeNull();
    expect(dialog().classList.contains('bx-dialog-side')).toBe(false);
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(dialog().open).toBe(true);
  });
});
