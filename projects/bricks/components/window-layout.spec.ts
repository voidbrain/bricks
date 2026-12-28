import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BxWindow,
  BxWindowLayout,
  type PxRect,
  type WindowRect,
  freePlace,
  presetLayout,
  resizeShared,
  snapEdge,
  snapMove,
} from './window-layout';

const AREA = { width: 1000, height: 600 };

describe('window layout math (F-037-T02)', () => {
  it('snaps a moved window to the area edge within the snap distance, not beyond it', () => {
    expect(snapMove({ x: 9, y: 30, width: 400, height: 300 }, [], AREA, 12)).toEqual({
      x: 0,
      y: 30,
      width: 400,
      height: 300,
    });
    expect(snapMove({ x: 20, y: 30, width: 400, height: 300 }, [], AREA, 12).x).toBe(20);
    // The far edges too: right edge at 990 snaps to 1000.
    expect(snapMove({ x: 590, y: 295, width: 400, height: 300 }, [], AREA, 12)).toEqual({
      x: 600,
      y: 300,
      width: 400,
      height: 300,
    });
  });

  it('snaps to a neighbour: its left edge to the other window’s right edge', () => {
    const other: PxRect = { x: 0, y: 0, width: 400, height: 600 };
    expect(snapMove({ x: 408, y: 100, width: 300, height: 300 }, [other], AREA, 12).x).toBe(400);
  });

  it('snaps only the dragged edge of a resized window, within the snap distance', () => {
    const r: PxRect = { x: 9, y: 9, width: 500, height: 300 };
    expect(snapEdge(r, 'left', [], AREA, 12)).toEqual({ x: 0, y: 9, width: 509, height: 300 });
    const other: PxRect = { x: 518, y: 0, width: 400, height: 600 };
    expect(snapEdge(r, 'right', [other], AREA, 12)).toEqual({ ...r, width: 509 });
    expect(snapEdge(r, 'bottom', [other], AREA, 12)).toEqual(r);
  });

  it('moves two windows that share an edge together when the edge is dragged, keeping the minimum size', () => {
    const rects = new Map<string, PxRect>([
      ['a', { x: 0, y: 0, width: 500, height: 600 }],
      ['b', { x: 500, y: 0, width: 500, height: 600 }],
    ]);
    const out = resizeShared(rects, 'a', 'right', 100, AREA, { width: 320, height: 200 });
    expect(out.get('a')).toEqual({ x: 0, y: 0, width: 600, height: 600 });
    expect(out.get('b')).toEqual({ x: 600, y: 0, width: 400, height: 600 });
    // b cannot go below 320 wide: the edge stops at 680.
    const far = resizeShared(rects, 'a', 'right', 400, AREA, { width: 320, height: 200 });
    expect(far.get('a')!.width).toBe(680);
    expect(far.get('b')).toEqual({ x: 680, y: 0, width: 320, height: 600 });
  });

  describe('windows below the minimum size (B-127-T01)', () => {
    const MIN = { width: 320, height: 200 };
    const row = new Map<string, PxRect>(
      [0, 1, 2, 3].map((i) => [`w${i}`, { x: i * 250, y: 0, width: 250, height: 600 }]),
    );
    const column = new Map<string, PxRect>(
      [0, 1, 2, 3].map((i) => [`w${i}`, { x: 0, y: i * 150, width: 1000, height: 150 }]),
    );
    const inside = (r: PxRect) =>
      r.x >= 0 &&
      r.y >= 0 &&
      r.x + r.width <= AREA.width + 0.01 &&
      r.y + r.height <= AREA.height + 0.01;
    const clean = (out: Map<string, PxRect>) => {
      const all = [...out.values()];
      for (const r of all) expect(inside(r)).toBe(true);
      all.forEach((a, i) =>
        all.slice(i + 1).forEach((b) => {
          const apart =
            a.x + a.width <= b.x + 0.5 ||
            b.x + b.width <= a.x + 0.5 ||
            a.y + a.height <= b.y + 0.5 ||
            b.y + b.height <= a.y + 0.5;
          expect(apart).toBe(true);
        }),
      );
    };

    it('keeps the left edge of the first window in the area, dragged either way', () => {
      for (const delta of [-100, -1, 1, 100, 400])
        clean(resizeShared(row, 'w0', 'left', delta, AREA, MIN));
    });

    it('does the same for the right edge of the last window', () => {
      for (const delta of [-400, -100, -1, 1, 100])
        clean(resizeShared(row, 'w3', 'right', delta, AREA, MIN));
    });

    it('does the same for the top and bottom edges', () => {
      for (const delta of [-300, -1, 1, 300]) {
        clean(resizeShared(column, 'w0', 'top', delta, AREA, MIN));
        clean(resizeShared(column, 'w3', 'bottom', delta, AREA, MIN));
      }
    });

    it('keeps a neighbour below the minimum that shares the edge from overlapping or leaving', () => {
      const pair = new Map<string, PxRect>([
        ['a', { x: 0, y: 0, width: 750, height: 600 }],
        ['b', { x: 750, y: 0, width: 250, height: 600 }],
      ]);
      for (const delta of [-600, -100, 100, 600])
        clean(resizeShared(pair, 'a', 'right', delta, AREA, MIN));
      for (const delta of [-600, -100, 100, 600])
        clean(resizeShared(pair, 'b', 'left', delta, AREA, MIN));
    });

    it('resizes windows at or above the minimum as before', () => {
      const two = new Map<string, PxRect>([
        ['a', { x: 0, y: 0, width: 500, height: 600 }],
        ['b', { x: 500, y: 0, width: 500, height: 600 }],
      ]);
      expect(resizeShared(two, 'a', 'right', 100, AREA, MIN).get('b')).toEqual({
        x: 600,
        y: 0,
        width: 400,
        height: 600,
      });
    });
  });

  it('a drop that would overlap moves to the nearest free place', () => {
    const other: PxRect = { x: 0, y: 0, width: 500, height: 600 };
    expect(freePlace({ x: 450, y: 0, width: 400, height: 600 }, [other], AREA)).toEqual({
      x: 500,
      y: 0,
      width: 400,
      height: 600,
    });
  });

  it('presets fill the area: one column, side by side, two by two', () => {
    expect(presetLayout('one', ['a'])).toEqual([{ id: 'a', x: 0, y: 0, width: 1, height: 1 }]);
    expect(presetLayout('side', ['a', 'b'])).toEqual([
      { id: 'a', x: 0, y: 0, width: 0.5, height: 1 },
      { id: 'b', x: 0.5, y: 0, width: 0.5, height: 1 },
    ]);
    expect(presetLayout('grid', ['a', 'b', 'c', 'd']).map((r) => [r.x, r.y])).toEqual([
      [0, 0],
      [0.5, 0],
      [0, 0.5],
      [0.5, 0.5],
    ]);
  });
});

@Component({
  imports: [BxWindowLayout, BxWindow],
  template: `
    <div [style.width.px]="width()" style="height: 600px">
      <bx-window-layout label="Terminals" [(layout)]="layout" [narrowWidth]="720">
        <ng-template bxWindow="a" bxWindowTitle="Shell A"><p class="content-a">A</p></ng-template>
        <ng-template bxWindow="b" bxWindowTitle="Shell B"><p class="content-b">B</p></ng-template>
      </bx-window-layout>
    </div>
  `,
})
class Host {
  readonly width = signal(1000);
  readonly layout = signal<readonly WindowRect[]>([
    { id: 'a', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'b', x: 0.5, y: 0, width: 0.5, height: 1 },
  ]);
}

describe('BxWindowLayout (F-037-T02)', () => {
  function setup(width = 1000) {
    const f = TestBed.createComponent(Host);
    f.componentInstance.width.set(width);
    document.body.appendChild(f.nativeElement);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const layout = f.debugElement.children[0]!.children[0]!.componentInstance as BxWindowLayout;
    layout.measure(width, 600);
    f.detectChanges();
    return { f, el };
  }

  it('draws each window named by its title at its rectangle, with its content', () => {
    const { f, el } = setup();
    const wins = [...el.querySelectorAll<HTMLElement>('.bx-wl-window')];
    expect(wins.map((w) => w.getAttribute('aria-label'))).toEqual(['Shell A', 'Shell B']);
    expect(wins[1]!.style.left).toBe('50%');
    expect(wins[1]!.querySelector('.content-b')).not.toBeNull();
    f.nativeElement.remove();
  });

  it('Alt+arrows move the focused window (snapped, never overlapping) and Alt+Shift+arrows resize it', () => {
    const { f, el } = setup();
    f.componentInstance.layout.set([{ id: 'a', x: 0.1, y: 0.1, width: 0.4, height: 0.5 }]);
    f.detectChanges();
    const a = el.querySelector<HTMLElement>('.bx-wl-window')!;
    a.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true }),
    );
    expect(f.componentInstance.layout()[0]!.x).toBeCloseTo(0.116);
    a.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        altKey: true,
        shiftKey: true,
        bubbles: true,
      }),
    );
    expect(f.componentInstance.layout()[0]!.height).toBeCloseTo(0.5 + 16 / 600);
    a.dispatchEvent(
      new KeyboardEvent('keydown', { key: '2', code: 'Digit2', altKey: true, bubbles: true }),
    );
    expect(f.componentInstance.layout()).toEqual([{ id: 'a', x: 0, y: 0, width: 1, height: 1 }]);
    f.nativeElement.remove();
  });

  it('Alt+1…3 apply the presets by physical key, so macOS Option+1 ("¡", "«" on Italian) works', () => {
    const { f, el } = setup();
    f.componentInstance.layout.set([{ id: 'a', x: 0.1, y: 0.1, width: 0.4, height: 0.5 }]);
    f.detectChanges();
    const a = el.querySelector<HTMLElement>('.bx-wl-window')!;
    a.dispatchEvent(
      new KeyboardEvent('keydown', { key: '¡', code: 'Digit1', altKey: true, bubbles: true }),
    );
    expect(f.componentInstance.layout()[0]).toEqual({ id: 'a', x: 0, y: 0, width: 1, height: 1 });
    f.nativeElement.remove();
  });

  it('below the narrow width shows one window with tabs and never emits a changed layout', () => {
    const { f, el } = setup(600);
    const before = f.componentInstance.layout();
    expect(el.querySelector('.bx-wl-window')).toBeNull();
    const tabs = [...el.querySelectorAll('[role="tab"]')].map((t) => t.textContent!.trim());
    expect(tabs).toEqual(['Shell A', 'Shell B']);
    const panel = (c: string) => el.querySelector(c)!.closest<HTMLElement>('[role="tabpanel"]')!;
    expect(panel('.content-a').hidden).toBe(false);
    expect(panel('.content-b').hidden).toBe(true);
    expect(f.componentInstance.layout()).toBe(before);
    f.nativeElement.remove();
  });
});
