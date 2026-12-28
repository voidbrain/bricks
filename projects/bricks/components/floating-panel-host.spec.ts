import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BxFloatingPanel } from './floating-panel';

// F-056-T06 (for 🏚️ OpenBando:F-059-T01): the page sets and reads the panel's place and size after load.
@Component({
  imports: [BxFloatingPanel],
  template: `
    <bx-floating-panel
      heading="Layers"
      [storageKey]="key()"
      [(x)]="x"
      [(y)]="y"
      [(width)]="width"
      [(height)]="height"
      resizable
    >
      <p>Body</p>
    </bx-floating-panel>
  `,
})
class Host {
  readonly key = signal('');
  readonly x = signal<number | undefined>(undefined);
  readonly y = signal<number | undefined>(undefined);
  readonly width = signal<number | undefined>(undefined);
  readonly height = signal<number | undefined>(undefined);
}

const pointer = (type: string, x: number, y: number) =>
  new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 1 });

function render() {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  const panel = (f.nativeElement as HTMLElement).querySelector<HTMLElement>('bx-floating-panel')!;
  const title = panel.querySelector<HTMLButtonElement>('.bx-fp-title')!;
  return { f, host: f.componentInstance, panel, title };
}

/** An area of 300 x 200 px with a panel of 100 x 50 px in it (jsdom measures nothing). */
function measure(panel: HTMLElement, panelSize = { width: 100, height: 50 }) {
  Object.defineProperty(panel, 'offsetWidth', { configurable: true, get: () => panelSize.width });
  Object.defineProperty(panel, 'offsetHeight', { configurable: true, get: () => panelSize.height });
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    get: () => 300,
  });
  Object.defineProperty(document.documentElement, 'clientHeight', {
    configurable: true,
    get: () => 200,
  });
  return panelSize;
}

describe('bx-floating-panel place and size set by the page (F-056-T06)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    delete (document.documentElement as unknown as Record<string, unknown>)['clientWidth'];
    delete (document.documentElement as unknown as Record<string, unknown>)['clientHeight'];
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('with no value the panel is at its default place and natural size, and the page is told nothing', () => {
    const { f, host, panel } = render();
    expect(panel.style.left).toBe('16px');
    expect(panel.style.top).toBe('16px');
    expect(panel.style.width).toBe('');
    expect(panel.style.height).toBe('');
    expect(host.x()).toBeUndefined();
    expect(host.width()).toBeUndefined();
    f.detectChanges();
  });

  it('goes to a place the page sets after load at once, and back to the default with no value', () => {
    const { f, host, panel } = render();
    host.x.set(70);
    host.y.set(80);
    f.detectChanges();
    expect(panel.style.left).toBe('70px');
    expect(panel.style.top).toBe('80px');
    host.x.set(undefined);
    host.y.set(undefined);
    f.detectChanges();
    expect(panel.style.left).toBe('16px');
    expect(panel.style.top).toBe('16px');
  });

  it('tells the page the place after a drag and after an arrow key', () => {
    const { f, host, title } = render();
    title.dispatchEvent(pointer('pointerdown', 100, 100));
    title.dispatchEvent(pointer('pointermove', 150, 130));
    expect(host.x()).toBeUndefined();
    title.dispatchEvent(pointer('pointerup', 150, 130));
    f.detectChanges();
    expect([host.x(), host.y()]).toEqual([66, 46]);
    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    f.detectChanges();
    expect([host.x(), host.y()]).toEqual([76, 46]);
  });

  it('tells the page the place shown when it moves the panel back inside its area', () => {
    const { f, host, panel } = render();
    measure(panel);
    host.x.set(900);
    host.y.set(700);
    f.detectChanges();
    expect(panel.style.left).toBe('200px');
    expect(panel.style.top).toBe('150px');
    expect([host.x(), host.y()]).toEqual([200, 150]);
  });

  it('setting the place the page already has changes nothing and loops nowhere', () => {
    const { f, host, panel } = render();
    host.x.set(40);
    host.y.set(30);
    f.detectChanges();
    const first = panel.style.left;
    host.x.set(40);
    f.detectChanges();
    expect(panel.style.left).toBe(first);
    expect([host.x(), host.y()]).toEqual([40, 30]);
  });

  it('with no storage key it stores nothing; with one, a place the page sets after load is kept', () => {
    const none = render();
    none.host.x.set(55);
    none.f.detectChanges();
    none.title.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(localStorage.length).toBe(0);
    none.f.destroy();

    const kept = TestBed.createComponent(Host);
    kept.componentInstance.key.set('bx-test-t06');
    localStorage.setItem('bx-test-t06', JSON.stringify({ x: 5, y: 6, minimized: false }));
    kept.detectChanges();
    const panel = (kept.nativeElement as HTMLElement).querySelector<HTMLElement>(
      'bx-floating-panel',
    )!;
    expect(panel.style.left).toBe('5px');
    kept.componentInstance.x.set(90);
    kept.componentInstance.y.set(91);
    kept.detectChanges();
    expect(panel.style.left).toBe('90px');
    expect(JSON.parse(localStorage.getItem('bx-test-t06')!)).toEqual({
      x: 90,
      y: 91,
      minimized: false,
    });
  });

  it('takes a width and a height from the page, and the natural size again with no value', () => {
    const { f, host, panel } = render();
    host.width.set(240);
    host.height.set(180);
    f.detectChanges();
    expect(panel.style.width).toBe('240px');
    expect(panel.style.height).toBe('180px');
    host.width.set(undefined);
    host.height.set(undefined);
    f.detectChanges();
    expect(panel.style.width).toBe('');
    expect(panel.style.height).toBe('');
  });

  it('keeps a size the page sets inside the area, and tells the page what is shown', () => {
    const { f, host, panel } = render();
    measure(panel);
    host.width.set(900);
    host.height.set(700);
    f.detectChanges();
    expect(panel.style.width).toBe('300px');
    expect(panel.style.height).toBe('200px');
    expect([host.width(), host.height()]).toEqual([300, 200]);
  });

  it('a minimised panel keeps only its title bar, and has the height the page set again when it opens', () => {
    const { f, host, panel, title } = render();
    host.height.set(180);
    f.detectChanges();
    title.click();
    f.detectChanges();
    expect(panel.style.height).toBe('');
    expect(host.height()).toBe(180);
    title.click();
    f.detectChanges();
    expect(panel.style.height).toBe('180px');
  });

  it('is no resize when the panel narrows while the reader drags it, and the page is told no size', () => {
    let notify: () => void = () => undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    const { f, host, panel, title } = render();
    const size = measure(panel);
    title.dispatchEvent(pointer('pointerdown', 100, 20));
    title.dispatchEvent(pointer('pointermove', 180, 20));
    size.width = 80;
    notify();
    title.dispatchEvent(pointer('pointerup', 180, 20));
    f.detectChanges();
    expect(host.x()).toBe(96);
    expect([host.width(), host.height()]).toEqual([undefined, undefined]);
  });

  it('keeps its place while it is not shown', () => {
    let notify: () => void = () => undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    const { f, host, panel } = render();
    host.x.set(900);
    f.detectChanges();
    // Hidden it has no size, and no area of its own to be moved into.
    measure(panel, { width: 0, height: 0 });
    notify();
    f.detectChanges();
    expect(host.x()).toBe(900);
    expect(panel.style.left).toBe('900px');
  });

  it('tells the page a size the reader drew once, when the resize ends', () => {
    let notify: () => void = () => undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    const { f, host, panel } = render();
    const size = measure(panel);
    panel.dispatchEvent(pointer('pointerdown', 99, 49));
    size.width = 180;
    size.height = 120;
    notify();
    notify();
    f.detectChanges();
    expect(host.width()).toBeUndefined();
    window.dispatchEvent(pointer('pointerup', 99, 49));
    f.detectChanges();
    expect([host.width(), host.height()]).toEqual([180, 120]);
    window.dispatchEvent(pointer('pointerup', 99, 49));
    f.detectChanges();
    expect([host.width(), host.height()]).toEqual([180, 120]);
  });
});
