import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { BxWindow, BxWindowLayout, type WindowRect } from './window-layout';

const START: readonly WindowRect[] = [
  { id: 'a', x: 0, y: 0, width: 0.3, height: 0.5 },
  { id: 'b', x: 0.5, y: 0, width: 0.3, height: 0.5 },
];

@Component({
  imports: [BxWindowLayout, BxWindow],
  template: `
    <bx-window-layout
      label="Windows"
      [(layout)]="layout"
      [minWidth]="100"
      [minHeight]="100"
      [snap]="0"
    >
      <ng-template bxWindow="a" bxWindowTitle="a"></ng-template>
      <ng-template bxWindow="b" bxWindowTitle="b"></ng-template>
    </bx-window-layout>
  `,
})
class Host {
  readonly layout = signal(START);
}

function setup() {
  const f = TestBed.createComponent(Host);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const area = f.debugElement.query((d) => d.componentInstance instanceof BxWindowLayout)
    .componentInstance as BxWindowLayout;
  area.measure(1000, 600);
  f.detectChanges();
  const send = (at: Element, type: string, pointerId: number, x: number, y: number, more = {}) => {
    const init = { bubbles: true, cancelable: true, button: 0, pointerId, clientX: x, clientY: y };
    at.dispatchEvent(new PointerEvent(type, { ...init, ...more }));
    f.detectChanges();
  };
  const win = (id: string) =>
    el.querySelector<HTMLElement>(`.bx-wl-window[data-window-id="${id}"]`)!;
  const title = (id: string) => win(id).querySelector('.bx-wl-name')!;
  const edge = (id: string) => win(id).querySelector('[data-edge="right"]')!;
  const drawn = () => ['a', 'b'].map((id) => win(id).getAttribute('style'));
  const at = (id: string) => f.componentInstance.layout().find((r) => r.id === id)!;
  return { f, el, send, title, edge, drawn, at };
}

afterEach(() => TestBed.resetTestingModule());

describe('BxWindowLayout: a drag has one pointer (B-137)', () => {
  it('another pointer that moves or lifts changes nothing; the first one still drops the window', () => {
    const { f, send, title, drawn, at } = setup();
    send(title('a'), 'pointerdown', 1, 100, 10);
    send(title('a'), 'pointermove', 1, 150, 110);
    const held = drawn();
    send(document.body, 'pointermove', 2, 600, 500);
    expect(drawn()).toEqual(held);
    send(document.body, 'pointerup', 2, 600, 500);
    send(document.body, 'pointercancel', 2, 0, 0);
    expect(drawn()).toEqual(held);
    expect(f.componentInstance.layout()).toBe(START);
    send(document.body, 'pointerup', 1, 200, 160);
    expect(at('a').x).toBeCloseTo(0.1);
    expect(at('a').y).toBeCloseTo(0.25);
  });

  it('a cancelled drag puts the window back, moved or resized', () => {
    const { f, el, send, title, edge, drawn } = setup();
    const before = drawn();
    for (const part of [title('a'), edge('a')]) {
      send(part, 'pointerdown', 1, 300, 10);
      send(part, 'pointermove', 1, 350, 110);
      expect(drawn()).not.toEqual(before);
      send(document.body, 'pointercancel', 1, 0, 0);
      expect(drawn()).toEqual(before);
      expect(f.componentInstance.layout()).toBe(START);
      expect(el.querySelector('.bx-wl-dragging')).toBeNull();
    }
    send(document.body, 'pointermove', 1, 500, 300);
    expect(drawn()).toEqual(before);
  });

  it('a second finger starts no drag of its own while the first one holds a window', () => {
    const { send, title, at } = setup();
    send(title('a'), 'pointerdown', 1, 100, 10, { isPrimary: true });
    send(title('b'), 'pointerdown', 2, 600, 10);
    send(title('b'), 'pointermove', 2, 700, 210);
    send(title('b'), 'pointerup', 2, 700, 210);
    send(title('a'), 'pointerup', 1, 150, 110, { isPrimary: true });
    expect(at('b')).toEqual(START[1]);
    expect(at('a').x).toBeCloseTo(0.05);
  });

  it('a new first press takes over from a drag whose end the page never saw', () => {
    const { send, title, at } = setup();
    send(title('a'), 'pointerdown', 1, 100, 10, { isPrimary: true });
    send(title('a'), 'pointermove', 1, 150, 310, { isPrimary: true });
    send(title('b'), 'pointerdown', 7, 600, 10, { isPrimary: true });
    send(title('b'), 'pointerup', 7, 650, 10, { isPrimary: true });
    expect(at('a')).toEqual(START[0]);
    expect(at('b').x).toBeCloseTo(0.55);
  });
});
