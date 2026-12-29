import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { BxWindow, BxWindowLayout, type WindowRect } from './window-layout';

@Component({
  imports: [BxWindowLayout, BxWindow],
  template: `
    <button type="button" class="under" (click)="clicks.set(clicks() + 1)">Ping</button>
    <bx-window-layout
      label="Windows"
      [overPage]="overPage()"
      [windowButtons]="true"
      [minWidth]="100"
      [minHeight]="100"
      [(layout)]="layout"
      [(maximized)]="maximized"
      [(minimized)]="minimized"
    >
      <ng-template bxWindow="a" bxWindowTitle="Signal">
        <p class="body-a">42 ms</p>
      </ng-template>
      <ng-template bxWindow="b" bxWindowTitle="Beacon">
        <p class="body-b">Channel 4</p>
      </ng-template>
    </bx-window-layout>
  `,
})
class Host {
  readonly overPage = signal(false);
  readonly clicks = signal(0);
  readonly layout = signal<readonly WindowRect[]>([
    { id: 'a', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'b', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ]);
  readonly maximized = signal<string | null>(null);
  readonly minimized = signal<readonly string[]>([]);
}

function setup(width = 1000) {
  const f = TestBed.createComponent(Host);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const hostEl = el.querySelector<HTMLElement>('bx-window-layout')!;
  const layout = f.debugElement.query((d) => d.componentInstance instanceof BxWindowLayout)
    .componentInstance as BxWindowLayout;
  layout.measure(width, 600);
  f.detectChanges();
  const win = (id: string) =>
    el.querySelector<HTMLElement>(`.bx-wl-window[data-window-id="${id}"]`)!;
  const area = () => el.querySelector<HTMLElement>('.bx-wl-area')!;
  const send = (target: Element, type: string, x: number, y: number) => {
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        clientX: x,
        clientY: y,
      }),
    );
    f.detectChanges();
  };
  return { f, host: f.componentInstance, el, hostEl, win, area, send };
}

afterEach(() => TestBed.resetTestingModule());

describe('BxWindowLayout: overPage (F-095-T07)', () => {
  it('is off by default and leaves host and area taking pointer events', () => {
    const { hostEl, area } = setup();
    expect(hostEl.classList).not.toContain('bx-wl-over-page');
    expect(getComputedStyle(hostEl).pointerEvents).not.toBe('none');
    expect(getComputedStyle(area()).pointerEvents).not.toBe('none');
  });

  it('when on, makes host and area let pointer events through while windows, handles and the bar keep them', () => {
    const { f, host, el, hostEl, win, area } = setup();
    host.overPage.set(true);
    f.detectChanges();
    expect(hostEl.classList).toContain('bx-wl-over-page');
    expect(getComputedStyle(hostEl).pointerEvents).toBe('none');
    expect(getComputedStyle(area()).pointerEvents).toBe('none');
    for (const id of ['a', 'b']) {
      expect(getComputedStyle(win(id)).pointerEvents).toBe('auto');
      for (const handle of win(id).querySelectorAll<HTMLElement>('.bx-wl-handle'))
        expect(getComputedStyle(handle).pointerEvents).toBe('auto');
    }
    win('b').querySelector<HTMLElement>('button[aria-label="Minimize"]')!.click();
    f.detectChanges();
    const bar = el.querySelector<HTMLElement>('.bx-wl-bar')!;
    expect(getComputedStyle(bar).pointerEvents).toBe('auto');
    expect(getComputedStyle(win('b')).pointerEvents).toBe('none');
    host.overPage.set(false);
    f.detectChanges();
    expect(hostEl.classList).not.toContain('bx-wl-over-page');
    expect(getComputedStyle(hostEl).pointerEvents).not.toBe('none');
    expect(getComputedStyle(area()).pointerEvents).not.toBe('none');
  });

  it('keeps the active frame and snap lines transparent to pointer events when on', () => {
    const { f, host, el, win, send } = setup();
    host.overPage.set(true);
    f.detectChanges();
    win('a').focus();
    f.detectChanges();
    expect(getComputedStyle(el.querySelector('.bx-wl-frame')!).pointerEvents).toBe('none');
    const title = win('a').querySelector('.bx-wl-name')!;
    send(title, 'pointerdown', 600, 10);
    // Moves left edge to 5 px, snapping to the area's 0 edge.
    send(el.querySelector('.under')!, 'pointermove', 105, 10);
    const lines = [...el.querySelectorAll('.bx-wl-line')];
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(getComputedStyle(line).pointerEvents).toBe('none');
    send(el.querySelector('.under')!, 'pointerup', 105, 10);
    expect(el.querySelector('.bx-wl-line')).toBeNull();
  });

  it('keeps a drag going over empty parts outside the host and ends it on release or cancel', () => {
    // B-137: a cancelled drag puts the window back.
    for (const [end, x] of [
      ['pointerup', 0.2],
      ['pointercancel', 0.5],
    ] as const) {
      const { f, host, el, win, send } = setup();
      host.overPage.set(true);
      f.detectChanges();
      const under = el.querySelector('.under')!;
      send(win('a').querySelector('.bx-wl-name')!, 'pointerdown', 600, 10);
      expect(el.querySelector('.bx-wl-dragging')).not.toBeNull();
      send(under, 'pointermove', 300, 10);
      expect(win('a').style.left).toBe('20%');
      send(under, end, 300, 10);
      expect(el.querySelector('.bx-wl-dragging')).toBeNull();
      expect(host.layout().find((r) => r.id === 'a')!.x).toBeCloseTo(x);
      TestBed.resetTestingModule();
    }
  });

  it('keeps keyboard moves, presets, maximize and minimize working when on', () => {
    const { f, host, el, win } = setup();
    host.overPage.set(true);
    f.detectChanges();
    win('a').focus();
    win('a').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true }),
    );
    f.detectChanges();
    expect(host.layout().find((r) => r.id === 'a')!.x).toBeCloseTo(0.5 - 16 / 1000);
    win('a').dispatchEvent(
      new KeyboardEvent('keydown', { key: '2', code: 'Digit2', altKey: true, bubbles: true }),
    );
    f.detectChanges();
    expect(host.layout().find((r) => r.id === 'a')).toMatchObject({ x: 0, width: 0.5, height: 1 });
    win('a').querySelector<HTMLElement>('button[aria-label="Maximize"]')!.click();
    f.detectChanges();
    expect(host.maximized()).toBe('a');
    win('a').focus();
    win('a').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    f.detectChanges();
    expect(host.maximized()).toBeNull();
    win('b').querySelector<HTMLElement>('button[aria-label="Minimize"]')!.click();
    f.detectChanges();
    expect(host.minimized()).toEqual(['b']);
    el.querySelector<HTMLElement>('.bx-wl-bar button')!.click();
    f.detectChanges();
    expect(host.minimized()).toEqual([]);
  });

  it('below narrowWidth, tabs keep taking presses whatever overPage says', () => {
    const { f, host, el } = setup(500);
    host.overPage.set(true);
    f.detectChanges();
    const tabs = el.querySelector<HTMLElement>('bx-tabs')!;
    expect(getComputedStyle(tabs).pointerEvents).toBe('auto');
    const second = el.querySelectorAll<HTMLElement>('[role="tab"]')[1]!;
    second.click();
    f.detectChanges();
    expect(second.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('.body-b')!.closest<HTMLElement>('[role="tabpanel"]')!.hidden).toBe(
      false,
    );
  });
});
