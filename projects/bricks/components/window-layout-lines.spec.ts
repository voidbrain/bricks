import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { BxWindow, BxWindowLayout, type WindowRect } from './window-layout';

@Component({
  imports: [BxWindowLayout, BxWindow],
  template: `
    <div style="height: 600px">
      <bx-window-layout label="Windows" [(layout)]="layout" [minWidth]="100" [minHeight]="100">
        @for (id of ['a', 'b', 'c']; track id) {
          <ng-template [bxWindow]="id" [bxWindowTitle]="id"></ng-template>
        }
      </bx-window-layout>
    </div>
  `,
})
class Host {
  // In px of a 1000 × 600 area: a 0–400 × 0–300, b 400–900 × 0–300, c 150–350 × 400–550.
  readonly layout = signal<readonly WindowRect[]>([
    { id: 'a', x: 0, y: 0, width: 0.4, height: 0.5 },
    { id: 'b', x: 0.4, y: 0, width: 0.5, height: 0.5 },
    { id: 'c', x: 0.15, y: 400 / 600, width: 0.2, height: 0.25 },
  ]);
}

function setup() {
  const f = TestBed.createComponent(Host);
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const layout = f.debugElement.query((d) => d.componentInstance instanceof BxWindowLayout)
    .componentInstance as BxWindowLayout;
  layout.measure(1000, 600);
  f.detectChanges();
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
  const win = (id: string) => el.querySelector(`.bx-wl-window[data-window-id="${id}"]`)!;
  /** Drags the title bar, or an edge, of `id` by (dx, dy) px and keeps holding it. */
  const drag = (id: string, part: string, dx: number, dy: number) => {
    const at = win(id).querySelector(part === 'title' ? '.bx-wl-name' : `[data-edge="${part}"]`)!;
    send(at, 'pointerdown', 0, 0);
    send(at, 'pointermove', dx, dy);
    return (type: string) => send(at, type, dx, dy);
  };
  /** The lines on screen, such as `x 400` (px of the area). */
  const lines = () =>
    [...el.querySelectorAll<HTMLElement>('.bx-wl-line')]
      .map((l) => {
        const axis = l.getAttribute('data-axis')!;
        const at = parseFloat(l.style.getPropertyValue('--at')) / 100;
        return `${axis} ${Math.round(at * (axis === 'x' ? 1000 : 600))}`;
      })
      .sort();
  return { f, el, win, drag, lines, send };
}

afterEach(() => TestBed.resetTestingModule());

describe('BxWindowLayout: snap lines while dragging (F-095-T01)', () => {
  it('draws a line for each edge of a moved window that has snapped, across the area', () => {
    const { el, drag, lines } = setup();
    expect(lines()).toEqual([]);
    // c's right edge at 395 snaps to 400, its bottom at 605 to the area's 600; its left and top are on nothing.
    drag('c', 'title', 45, 55);
    expect(lines()).toEqual(['x 400', 'y 600']);
    const line = el.querySelector('.bx-wl-line')!;
    expect(line.getAttribute('aria-hidden')).toBe('true');
  });

  it('both edges get one when both lie on something', () => {
    const { drag, lines } = setup();
    // b back to its own place: left on a's right edge; right (900) on nothing; top on the area, bottom on a's.
    drag('b', 'title', 5, 5);
    expect(lines()).toEqual(['x 400', 'y 0', 'y 300']);
  });

  it('an edge that is near but not snapped has none', () => {
    const { drag, lines } = setup();
    drag('c', 'title', 30, 0);
    expect(lines()).toEqual([]);
  });

  it('a resized edge has one only where it snapped, not for a neighbour that moves along', () => {
    const { drag, lines } = setup();
    const drop = drag('c', 'right', 45, 0);
    expect(lines()).toEqual(['x 400']);
    drop('pointerup');
    // a and b share this edge and move together, onto nothing.
    drag('a', 'right', -100, 0);
    expect(lines()).toEqual([]);
  });

  it('they go away on release and on a cancelled drag', () => {
    for (const end of ['pointerup', 'pointercancel']) {
      const { drag, lines } = setup();
      const finish = drag('c', 'title', 45, 55);
      expect(lines()).toHaveLength(2);
      finish(end);
      expect(lines()).toEqual([]);
      TestBed.resetTestingModule();
    }
  });

  it('moving by keys shows none', () => {
    const { f, win, lines } = setup();
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown'])
      win('c').dispatchEvent(new KeyboardEvent('keydown', { key, altKey: true, bubbles: true }));
    f.detectChanges();
    expect(lines()).toEqual([]);
  });
});
