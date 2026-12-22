import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { BxFloatingPanel, clampFloatingPanel } from './floating-panel';

// F-056-T01 (owner 2026-12-13, for 🗿 Clay and 🗺️ OpenBando): a panel dragged by its title bar, minimised by a click on
// it, its place and state kept under the caller's storage key.
@Component({
  imports: [BxFloatingPanel],
  template: `
    <bx-floating-panel heading="Layers" [storageKey]="key" [x]="40" [y]="30" [(minimized)]="min">
      <button type="button" bx-floating-panel-actions>Tips</button>
      <p>Body</p>
    </bx-floating-panel>
  `,
})
class Host {
  key = 'bx-test-panel';
  readonly min = signal(false);
}

function render() {
  const f = TestBed.createComponent(Host);
  f.detectChanges();
  const el: HTMLElement = f.nativeElement;
  const panel = el.querySelector<HTMLElement>('bx-floating-panel')!;
  const title = panel.querySelector<HTMLButtonElement>('.bx-fp-title')!;
  return { f, el, panel, title };
}

const pointer = (type: string, x: number, y: number) =>
  new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, pointerId: 1 });

describe('bx-floating-panel (F-056-T01)', () => {
  afterEach(() => localStorage.clear());

  it('names itself by its heading; the title bar button says whether the panel is open', () => {
    const { panel, title } = render();
    expect(panel.querySelector('[role="group"]')?.getAttribute('aria-labelledby')).toBe(title.id);
    expect(title.textContent?.trim()).toBe('Layers');
    expect(title.getAttribute('aria-expanded')).toBe('true');
    expect(panel.querySelector('.bx-fp-body')?.textContent?.trim()).toBe('Body');
    expect(panel.querySelector('.bx-fp-actions [bx-floating-panel-actions]')).not.toBeNull();
    expect(title.contains(panel.querySelector('[bx-floating-panel-actions]'))).toBe(false);
    expect(panel.style.left).toBe('40px');
    expect(panel.style.top).toBe('30px');
  });

  it('a click on the title bar minimises the panel and another restores it', () => {
    const { f, panel, title } = render();
    title.click();
    f.detectChanges();
    expect(f.componentInstance.min()).toBe(true);
    expect(title.getAttribute('aria-expanded')).toBe('false');
    expect(panel.querySelector<HTMLElement>('.bx-fp-body')!.hidden).toBe(true);
    title.click();
    f.detectChanges();
    expect(f.componentInstance.min()).toBe(false);
  });

  it('a drag on the title bar moves the panel and is not a click', () => {
    const { f, panel, title } = render();
    title.dispatchEvent(pointer('pointerdown', 100, 100));
    title.dispatchEvent(pointer('pointermove', 150, 130));
    title.dispatchEvent(pointer('pointerup', 150, 130));
    title.click();
    f.detectChanges();
    expect(panel.style.left).toBe('90px');
    expect(panel.style.top).toBe('60px');
    expect(f.componentInstance.min()).toBe(false);
  });

  // F-056-T05: a quick first move leaves the title bar before the panel follows; the press must already hold the pointer.
  it('holds the pointer from the press on, so a quick first move is not lost', () => {
    const { title } = render();
    const held: number[] = [];
    title.setPointerCapture = (id) => held.push(id);
    title.dispatchEvent(pointer('pointerdown', 100, 100));
    expect(held).toEqual([1]);
  });

  // F-056-T04: no click follows a pointercancel, so the next one is the keyboard's (Enter or Space on the button).
  it('after a cancelled drag, the next key on the title bar minimises the panel', () => {
    const { f, panel, title } = render();
    title.dispatchEvent(pointer('pointerdown', 100, 100));
    title.dispatchEvent(pointer('pointermove', 150, 130));
    title.dispatchEvent(pointer('pointercancel', 150, 130));
    title.click();
    f.detectChanges();
    expect(panel.style.left).toBe('90px');
    expect(f.componentInstance.min()).toBe(true);
  });

  it('the title button names the body it controls and tells that arrow keys move the panel (F-056-T04)', () => {
    const { panel, title } = render();
    const body = panel.querySelector('.bx-fp-body')!;
    expect(body.id).not.toBe('');
    expect(title.getAttribute('aria-controls')).toBe(body.id);
    const hintId = title.getAttribute('aria-describedby');
    expect(hintId).toBeTruthy();
    expect(panel.querySelector(`#${hintId}`)?.textContent?.trim()).toBe(
      'Arrow keys move the panel, with Shift in larger steps.',
    );
  });

  it('a press that moves less than 4 px is still a click', () => {
    const { f, title } = render();
    title.dispatchEvent(pointer('pointerdown', 100, 100));
    title.dispatchEvent(pointer('pointermove', 102, 101));
    title.dispatchEvent(pointer('pointerup', 102, 101));
    title.click();
    f.detectChanges();
    expect(f.componentInstance.min()).toBe(true);
  });

  it('arrow keys on the focused title bar move it 10 px, 50 px with Shift', () => {
    const { f, panel, title } = render();
    title.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    title.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true }),
    );
    f.detectChanges();
    expect(panel.style.left).toBe('50px');
    expect(panel.style.top).toBe('80px');
  });

  it('keeps its place and minimised state under the storage key and restores them', () => {
    const first = render();
    first.title.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    first.title.click();
    first.f.detectChanges();
    expect(JSON.parse(localStorage.getItem('bx-test-panel')!)).toEqual({
      x: 30,
      y: 30,
      minimized: true,
    });
    first.f.destroy();
    const again = render();
    expect(again.panel.style.left).toBe('30px');
    expect(again.f.componentInstance.min()).toBe(true);
  });

  it('ignores a stored value it cannot read', () => {
    localStorage.setItem('bx-test-panel', '{not json');
    const { panel } = render();
    expect(panel.style.left).toBe('40px');
  });

  it('clamps a place inside its area, so a shrunk window keeps the panel in view', () => {
    expect(
      clampFloatingPanel(
        { x: 900, y: 700 },
        { width: 200, height: 100 },
        { width: 800, height: 600 },
      ),
    ).toEqual({
      x: 600,
      y: 500,
    });
    expect(
      clampFloatingPanel(
        { x: -20, y: -5 },
        { width: 200, height: 100 },
        { width: 800, height: 600 },
      ),
    ).toEqual({
      x: 0,
      y: 0,
    });
    // An unmeasured area (0 wide) leaves the place as it is.
    expect(
      clampFloatingPanel({ x: 900, y: 700 }, { width: 200, height: 100 }, { width: 0, height: 0 }),
    ).toEqual({
      x: 900,
      y: 700,
    });
  });
});
