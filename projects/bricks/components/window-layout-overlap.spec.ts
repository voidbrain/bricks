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
  readonly layout = signal<readonly WindowRect[]>([]);
}

/** Windows in px of a 1000 × 600 area: x, y, width, height. */
function setup(places: Record<string, [number, number, number, number]>) {
  const f = TestBed.createComponent(Host);
  f.componentInstance.layout.set(
    Object.entries(places).map(([id, [x, y, width, height]]) => ({
      id,
      x: x / 1000,
      y: y / 600,
      width: width / 1000,
      height: height / 600,
    })),
  );
  document.body.appendChild(f.nativeElement);
  f.detectChanges();
  const el = f.nativeElement as HTMLElement;
  const layout = f.debugElement.query((d) => d.componentInstance instanceof BxWindowLayout)
    .componentInstance as BxWindowLayout;
  layout.measure(1000, 600);
  f.detectChanges();
  const win = (id: string) => el.querySelector<HTMLElement>(`[data-window-id="${id}"]`)!;
  const resize = (id: string, edge: string, dx: number, dy: number) => {
    const at = win(id).querySelector(`[data-edge="${edge}"]`)!;
    for (const [type, x, y] of [
      ['pointerdown', 0, 0],
      ['pointermove', dx, dy],
      ['pointerup', dx, dy],
    ] as const) {
      const init = { bubbles: true, cancelable: true, button: 0, clientX: x, clientY: y };
      at.dispatchEvent(new PointerEvent(type, init));
      f.detectChanges();
    }
  };
  const place = (id: string) => {
    const r = f.componentInstance.layout().find((w) => w.id === id)!;
    return [r.x * 1000, r.y * 600, r.width * 1000, r.height * 600].map(Math.round);
  };
  const focus = (id: string) => {
    win(id).focus();
    f.detectChanges();
  };
  const layers = () => ['a', 'b', 'c'].map((id) => win(id).style.zIndex);
  const frame = () => el.querySelector<HTMLElement>('.bx-wl-frame')!.style.zIndex;
  return { resize, place, focus, layers, frame };
}

afterEach(() => TestBed.resetTestingModule());

describe('BxWindowLayout: windows that overlap (B-134)', () => {
  it('a resize holds beside a window that overlapped before', () => {
    const { resize, place } = setup({
      a: [0, 0, 400, 300],
      b: [200, 100, 400, 300],
      c: [800, 400, 200, 200],
    });
    resize('a', 'bottom-right', 100, 100);
    expect(place('a')).toEqual([0, 0, 500, 400]);
    resize('b', 'right', -60, 0);
    expect(place('b')).toEqual([200, 100, 340, 300]);
  });

  it('a resize stops at a window it newly meets, on each edge, instead of going back', () => {
    const start = {
      a: [300, 200, 200, 200],
      b: [700, 0, 300, 600],
      c: [0, 0, 100, 600],
    } satisfies Record<string, [number, number, number, number]>;
    const first = setup(start);
    first.resize('a', 'bottom-right', 300, 150);
    expect(first.place('a')).toEqual([300, 200, 400, 350]);
    TestBed.resetTestingModule();
    const second = setup(start);
    second.resize('a', 'left', -250, 0);
    expect(second.place('a')).toEqual([100, 200, 400, 200]);
  });

  it('a neighbour on the same edge stops with it, so no gap opens between them', () => {
    const { resize, place } = setup({
      a: [0, 0, 300, 400],
      b: [300, 0, 500, 200],
      c: [500, 200, 300, 400],
    });
    resize('a', 'right', 280, 0);
    expect(place('a')).toEqual([0, 0, 500, 400]);
    expect(place('b')).toEqual([500, 0, 300, 200]);
  });

  it('the last active window lies above the ones it overlaps, with its frame', () => {
    const { focus, layers, frame } = setup({
      a: [0, 0, 400, 300],
      b: [200, 100, 400, 300],
      c: [300, 200, 400, 300],
    });
    expect(layers()).toEqual(['0', '0', '0']);
    focus('a');
    expect(layers()).toEqual(['1', '0', '0']);
    expect(frame()).toBe('1');
    focus('b');
    expect(layers()).toEqual(['1', '2', '0']);
    focus('a');
    expect(layers()).toEqual(['2', '1', '0']);
    expect(frame()).toBe('2');
  });

  it('windows that do not overlap have no layer', () => {
    const { focus, layers } = setup({
      a: [0, 0, 400, 300],
      b: [400, 0, 400, 300],
      c: [0, 300, 400, 300],
    });
    focus('b');
    expect(layers()).toEqual(['', '', '']);
  });
});
