import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { BxWindow, BxWindowLayout, BxWindowMessage, type WindowRect } from './window-layout';

@Component({
  imports: [BxWindowLayout, BxWindow, BxWindowMessage],
  template: `
    <button class="outside">Outside</button>
    <div style="height: 600px">
      <bx-window-layout label="Windows" [(layout)]="layout">
        @for (id of open(); track id) {
          <ng-template
            [bxWindow]="id"
            [bxWindowTitle]="'Shell ' + id"
            [bxWindowState]="id === 'c' ? null : state"
            [bxWindowActions]="id === 'c' ? null : actions"
          >
            <input [class]="'typed-' + id" />
            <p [class]="'text-' + id">{{ id }}</p>
          </ng-template>
          <ng-template #state>
            <span class="badge">working</span><span bxWindowMessage>Running the tests</span>
          </ng-template>
          <ng-template #actions>
            <button class="close" (click)="close(id)">Close {{ id }}</button>
          </ng-template>
        }
      </bx-window-layout>
    </div>
  `,
})
class Host {
  readonly open = signal(['a', 'b', 'c']);
  readonly layout = signal<readonly WindowRect[]>([
    { id: 'a', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'b', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'c', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ]);
  close(id: string): void {
    this.open.update((all) => all.filter((x) => x !== id));
  }
}

function setup(width = 1000) {
  const f = TestBed.createComponent(Host);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const layout = f.debugElement.query((d) => d.componentInstance instanceof BxWindowLayout)
    .componentInstance as BxWindowLayout;
  layout.measure(width, 600);
  f.detectChanges();
  const win = (id: string) =>
    el.querySelector<HTMLElement>(`.bx-wl-window[data-window-id="${id}"]`)!;
  const current = () =>
    [...el.querySelectorAll('[aria-current]')].map((w) => w.getAttribute('data-window-id'));
  return { f, el, layout, win, current };
}

afterEach(() => TestBed.resetTestingModule());

const press = (target: Element, type: string, x: number, y: number) =>
  target.dispatchEvent(
    new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y }),
  );

describe('BxWindowLayout: the active window (F-095-T04)', () => {
  it('marks nothing before the first click or focus', () => {
    const { el, current } = setup();
    expect(current()).toEqual([]);
    expect(el.querySelector('.bx-wl-frame')).toBeNull();
    expect(el.querySelector('.bx-wl-marked')).toBeNull();
  });

  it('marks the window last focused in, anywhere inside it, with a frame at its place', () => {
    const { f, el, win, current } = setup();
    el.querySelector<HTMLInputElement>('.typed-b')!.focus();
    f.detectChanges();
    expect(current()).toEqual(['b']);
    expect(win('b').getAttribute('aria-current')).toBe('true');
    const frame = el.querySelector<HTMLElement>('.bx-wl-frame')!;
    expect([frame.style.left, frame.style.top, frame.style.width, frame.style.height]).toEqual([
      '50%',
      '0%',
      '50%',
      '50%',
    ]);
    expect(frame.getAttribute('aria-hidden')).toBe('true');
    win('a').focus();
    f.detectChanges();
    expect(current()).toEqual(['a']);
  });

  it('a press on a title bar takes the focus into its window: where it was last, else on its frame', () => {
    const { f, el, win, current } = setup();
    const typed = el.querySelector<HTMLInputElement>('.typed-b')!;
    typed.focus();
    press(win('c').querySelector('.bx-wl-name')!, 'pointerdown', 0, 0);
    f.detectChanges();
    expect(document.activeElement).toBe(win('c'));
    expect(current()).toEqual(['c']);
    press(win('b').querySelector('.bx-wl-name')!, 'pointerdown', 0, 0);
    f.detectChanges();
    expect(document.activeElement).toBe(typed);
    expect(current()).toEqual(['b']);
  });

  it('a press on a title bar never gives the focus back to a button in it', () => {
    const { win } = setup();
    win('b').querySelector<HTMLElement>('.close')!.focus();
    win('c').focus();
    press(win('b').querySelector('.bx-wl-name')!, 'pointerdown', 0, 0);
    expect(document.activeElement).toBe(win('b'));
  });

  it('a press on the title bar of the window whose Close has the focus takes the focus off it', () => {
    const { el, win } = setup();
    const typed = el.querySelector<HTMLInputElement>('.typed-b')!;
    win('b').querySelector<HTMLElement>('.close')!.focus();
    press(win('b').querySelector('.bx-wl-name')!, 'pointerdown', 0, 0);
    expect(document.activeElement).toBe(win('b'));
    typed.focus();
    win('b').querySelector<HTMLElement>('.close')!.focus();
    press(win('b').querySelector('.bx-wl-name')!, 'pointerdown', 0, 0);
    expect(document.activeElement).toBe(typed);
    // Where the focus is in the content already, it stays.
    press(win('b').querySelector('.bx-wl-name')!, 'pointerdown', 0, 0);
    expect(document.activeElement).toBe(typed);
  });

  it('show(id) under tabs selects the tab of a window added in the same turn, and leaves an unknown id (F-095-T06)', () => {
    const { f, el, layout } = setup(400);
    const shown = () => el.querySelector('[role="tab"][aria-selected="true"]')!.textContent!.trim();
    expect(shown()).toBe('Shell a');
    f.componentInstance.open.update((all) => [...all, 'd']);
    layout.show('d');
    f.detectChanges();
    f.detectChanges();
    expect(shown()).toBe('Shell d');
    layout.show('nowhere');
    f.detectChanges();
    f.detectChanges();
    expect(shown()).toBe('Shell d');
  });

  it('show(id) on a wide area gives the window the focus and the mark (F-095-T06)', () => {
    const { f, layout, win, current } = setup();
    f.componentInstance.open.update((all) => [...all, 'd']);
    f.componentInstance.layout.update((all) => [
      ...all.filter((r) => r.id !== 'c'),
      { id: 'c', x: 0.5, y: 0.5, width: 0.25, height: 0.5 },
      { id: 'd', x: 0.75, y: 0.5, width: 0.25, height: 0.5 },
    ]);
    layout.show('d');
    f.detectChanges();
    f.detectChanges();
    expect(current()).toEqual(['d']);
    expect(document.activeElement).toBe(win('d'));
  });

  it('show(id) does not mark a window that cannot take the focus, as behind a modal dialog (F-095-T06)', () => {
    const { f, el, layout, win, current } = setup();
    el.querySelector<HTMLInputElement>('.typed-a')!.focus();
    f.detectChanges();
    win('b').focus = () => undefined;
    layout.show('b');
    f.detectChanges();
    f.detectChanges();
    expect(current()).toEqual(['a']);
  });

  it('stays marked while the focus is elsewhere on the page', () => {
    const { f, el, win, current } = setup();
    win('a').focus();
    el.querySelector<HTMLElement>('.outside')!.focus();
    f.detectChanges();
    expect(current()).toEqual(['a']);
  });

  it('marks none when the active window goes away and nothing in a window gets the focus', () => {
    const { f, el, win, current } = setup();
    win('a').focus();
    el.querySelector<HTMLElement>('.outside')!.focus();
    f.componentInstance.close('a');
    f.detectChanges();
    expect(current()).toEqual([]);
    expect(document.activeElement?.className).toBe('outside');
    // The same window opened again is not marked by itself.
    f.componentInstance.open.set(['a', 'b', 'c']);
    f.detectChanges();
    expect(current()).toEqual([]);
  });

  it('has no mark under tabs', () => {
    const { f, el } = setup(500);
    el.querySelector<HTMLInputElement>('.typed-a')!.focus();
    f.detectChanges();
    expect(el.querySelector('[aria-current], .bx-wl-frame')).toBeNull();
  });
});

describe('BxWindowLayout: the end of the title bar (F-095-T02)', () => {
  it("draws the page's state and actions in the title bar, and nothing where none is given", () => {
    const { win } = setup();
    const bar = win('a').querySelector('.bx-wl-title')!;
    expect(bar.querySelector('.bx-wl-name')!.textContent!.trim()).toBe('Shell a');
    expect(bar.querySelector('.bx-wl-state .badge')!.textContent).toBe('working');
    expect(bar.querySelector('.bx-wl-actions .close')).not.toBeNull();
    expect(win('c').querySelector('.bx-wl-state, .bx-wl-actions')).toBeNull();
  });

  it("is no <header>, which a page's own style for page headers would reach", () => {
    const { el } = setup();
    expect(el.querySelector('header')).toBeNull();
  });

  it('a press on a control there starts no drag; the rest of the bar does', () => {
    const { f, el, win } = setup();
    const before = f.componentInstance.layout();
    const close = win('b').querySelector('.close')!;
    press(close, 'pointerdown', 700, 10);
    press(close, 'pointermove', 500, 200);
    press(close, 'pointerup', 500, 200);
    f.detectChanges();
    expect(f.componentInstance.layout()).toBe(before);
    press(win('b').querySelector('.badge')!, 'pointerdown', 700, 10);
    f.detectChanges();
    expect(el.querySelector('.bx-wl-dragging')).not.toBeNull();
  });

  it('the Alt keys do not act from a control there', () => {
    const { f, win } = setup();
    const before = f.componentInstance.layout();
    win('b')
      .querySelector('.close')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true }),
      );
    f.detectChanges();
    expect(f.componentInstance.layout()).toBe(before);
  });

  it('closing a window leaves the others where they are and gives the focus to the next one', () => {
    const { f, win, current } = setup();
    const places = ['b', 'c'].map((id) => win(id).getAttribute('style'));
    const close = win('a').querySelector<HTMLElement>('.close')!;
    close.focus();
    close.click();
    f.detectChanges();
    expect(['b', 'c'].map((id) => win(id).getAttribute('style'))).toEqual(places);
    expect(document.activeElement).toBe(win('b'));
    f.detectChanges();
    expect(current()).toEqual(['b']);
  });

  it('closing the last window gives the focus to the area', () => {
    const { f, el, win } = setup();
    f.componentInstance.open.set(['a']);
    f.detectChanges();
    const close = win('a').querySelector<HTMLElement>('.close')!;
    close.focus();
    close.click();
    f.detectChanges();
    expect(document.activeElement).toBe(el.querySelector('.bx-wl-area'));
  });

  it('a closed window that keeps its place in the layout does not hold the others off it', () => {
    const { f, win } = setup();
    f.componentInstance.close('a');
    f.detectChanges();
    const bar = win('b').querySelector('.bx-wl-name')!;
    press(bar, 'pointerdown', 600, 10);
    press(bar, 'pointermove', 100, 10);
    press(bar, 'pointerup', 100, 10);
    f.detectChanges();
    const at = (id: string) => f.componentInstance.layout().find((r) => r.id === id)!;
    expect(at('b').x).toBe(0);
    expect(at('a')).toEqual({ id: 'a', x: 0, y: 0, width: 0.5, height: 1 });
  });

  it('under tabs the same content stands above the shown window, and closing keeps a tab selected and focused', () => {
    const { f, el } = setup(500);
    const tab = () => el.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')!;
    el.querySelectorAll<HTMLElement>('[role="tab"]')[1]!.click();
    f.detectChanges();
    const panel = el.querySelector('[role="tabpanel"]:not([hidden])')!;
    const strip = panel.querySelector('.bx-wl-strip')!;
    expect(strip.querySelector('.badge')).not.toBeNull();
    expect(strip.compareDocumentPosition(panel.querySelector('.text-b')!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const close = strip.querySelector<HTMLElement>('.close')!;
    close.focus();
    close.click();
    f.detectChanges();
    expect(tab().textContent!.trim()).toBe('Shell c');
    expect(document.activeElement).toBe(tab());
    expect(el.querySelector('[role="tabpanel"]:not([hidden]) .bx-wl-strip')).toBeNull();
  });
});
