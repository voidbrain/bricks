import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { BxWindow, BxWindowLayout, type WindowRect } from './window-layout';

@Component({
  imports: [BxWindowLayout, BxWindow],
  template: `
    <bx-window-layout
      label="Windows"
      [windowButtons]="buttons()"
      [labels]="{ minimize: 'Riduci' }"
      [(layout)]="layout"
      [(maximized)]="maximized"
      [(minimized)]="minimized"
    >
      @for (id of open(); track id) {
        <ng-template [bxWindow]="id" [bxWindowTitle]="'Shell ' + id" [bxWindowBadge]="badge">
          <input [class]="'typed-' + id" />
        </ng-template>
        <ng-template #badge
          ><span class="badge">working {{ id }}</span></ng-template
        >
      }
    </bx-window-layout>
  `,
})
class Host {
  readonly buttons = signal(true);
  readonly open = signal(['a', 'b', 'c']);
  readonly layout = signal<readonly WindowRect[]>([
    { id: 'a', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'b', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'c', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ]);
  readonly maximized = signal<string | null>(null);
  readonly minimized = signal<readonly string[]>([]);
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
  const button = (id: string, name: string) =>
    win(id).querySelector<HTMLElement>(`.bx-wl-title button[aria-label="${name}"]`)!;
  const bar = () => [...el.querySelectorAll<HTMLElement>('.bx-wl-bar button')];
  const press = (target: HTMLElement) => {
    target.focus();
    target.click();
    f.detectChanges();
  };
  const key = (id: string, init: KeyboardEventInit) => {
    win(id).focus();
    win(id).dispatchEvent(new KeyboardEvent('keydown', { ...init, bubbles: true }));
    f.detectChanges();
  };
  const place = (id: string) => {
    const s = win(id).style;
    return [s.left, s.top, s.width, s.height].join(' ');
  };
  const said = () => el.querySelector('[role="status"]')?.textContent?.trim();
  return { f, host: f.componentInstance, el, layout, win, button, bar, press, key, place, said };
}

afterEach(() => TestBed.resetTestingModule());

describe('BxWindowLayout: maximize and minimize (F-095-T03)', () => {
  it('has no buttons, no bar and no status until the page asks for them', () => {
    const { f, host, el } = setup();
    expect(el.querySelectorAll('.bx-wl-title button')).toHaveLength(6);
    host.buttons.set(false);
    f.detectChanges();
    expect(el.querySelectorAll('button, .bx-wl-bar, [role="status"]')).toHaveLength(0);
  });

  it('a maximized window fills the area, the others are out of reach, and its place stays', () => {
    const { host, win, button, press, place } = setup();
    const before = host.layout();
    press(button('b', 'Maximize'));
    expect(host.maximized()).toBe('b');
    expect(place('b')).toBe('0% 0% 100% 100%');
    expect(win('a').classList).toContain('bx-wl-away');
    expect(win('b').classList).not.toContain('bx-wl-away');
    expect(document.activeElement).toBe(button('b', 'Restore'));
    press(button('b', 'Restore'));
    expect(host.maximized()).toBeNull();
    expect(place('b')).toBe('50% 0% 50% 50%');
    expect(win('a').classList).not.toContain('bx-wl-away');
    expect(host.layout()).toBe(before);
  });

  it('Escape on the frame puts it back, Escape in its content does not', () => {
    const { f, host, el, button, press, key } = setup();
    press(button('b', 'Maximize'));
    el.querySelector('.typed-b')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    f.detectChanges();
    expect(host.maximized()).toBe('b');
    key('b', { key: 'Escape' });
    expect(host.maximized()).toBeNull();
  });

  it('a maximized window cannot be dragged, resized or moved by keys', () => {
    const { f, host, el, win, button, press, key } = setup();
    const before = host.layout();
    press(button('b', 'Maximize'));
    expect(win('b').querySelector('.bx-wl-handle')).toBeNull();
    const at = (type: string, x: number) =>
      win('b')
        .querySelector('.bx-wl-name')!
        .dispatchEvent(
          new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, clientX: x }),
        );
    at('pointerdown', 0);
    at('pointermove', -200);
    at('pointerup', -200);
    f.detectChanges();
    key('b', { key: 'ArrowLeft', altKey: true });
    key('b', { key: '1', code: 'Digit1', altKey: true });
    expect(host.layout()).toBe(before);
    expect(el.querySelector('.bx-wl-dragging')).toBeNull();
  });

  it('a minimized window goes to the bar with its title and badge; its content stays the same element', () => {
    const { host, el, win, button, bar, press, said } = setup();
    const before = host.layout();
    const typed = el.querySelector<HTMLInputElement>('.typed-b')!;
    typed.value = 'half a line';
    press(button('b', 'Riduci'));
    expect(host.minimized()).toEqual(['b']);
    expect(win('b').classList).toContain('bx-wl-away');
    expect(bar().map((b) => b.textContent!.replace(/\s+/g, ' ').trim())).toEqual([
      'Restore Shell b working b',
    ]);
    expect(document.activeElement).toBe(bar()[0]);
    expect(said()).toBe('Shell b minimized');
    press(bar()[0]!);
    expect(host.minimized()).toEqual([]);
    expect(bar()).toHaveLength(0);
    expect(el.querySelector('.bx-wl-bar')).toBeNull();
    expect(el.querySelector('.typed-b')).toBe(typed);
    expect(typed.value).toBe('half a line');
    expect(win('b').contains(document.activeElement)).toBe(true);
    expect(said()).toBe('Shell b restored');
    expect(host.layout()).toBe(before);
  });

  it('minimizing the maximized window brings the others back', () => {
    const { host, win, button, press, place, bar } = setup();
    press(button('b', 'Maximize'));
    press(button('b', 'Riduci'));
    expect(host.maximized()).toBeNull();
    expect(win('a').classList).not.toContain('bx-wl-away');
    press(bar()[0]!);
    expect(place('b')).toBe('50% 0% 50% 50%');
  });

  it('restoring from the bar while another window is maximized shows the restored one', () => {
    const { host, win, button, press, bar } = setup();
    press(button('c', 'Riduci'));
    press(button('b', 'Maximize'));
    press(bar()[0]!);
    expect(host.maximized()).toBeNull();
    expect(win('c').classList).not.toContain('bx-wl-away');
    expect(win('c').contains(document.activeElement)).toBe(true);
  });

  it('presets and moves leave a minimized window out; it comes back to the nearest free place', () => {
    const { f, host, button, press, key, bar, place } = setup();
    host.layout.set([
      { id: 'a', x: 0, y: 0, width: 0.5, height: 0.5 },
      { id: 'b', x: 0.5, y: 0, width: 0.5, height: 0.5 },
      { id: 'c', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
    ]);
    f.detectChanges();
    press(button('b', 'Riduci'));
    // Onto b's place, which holds nothing off while it is minimized.
    host.layout.update((all) => all.map((r) => (r.id === 'a' ? { ...r, x: 0.5 } : r)));
    f.detectChanges();
    press(bar()[0]!);
    expect(place('b')).toBe('0% 0% 50% 50%');
    press(button('b', 'Riduci'));
    key('a', { key: '2', code: 'Digit2', altKey: true });
    expect(place('a')).toBe('0% 0% 50% 100%');
    expect(place('c')).toBe('50% 0% 50% 100%');
    expect(host.layout().find((r) => r.id === 'b')).toMatchObject({
      x: 0,
      width: 0.5,
      height: 0.5,
    });
  });

  it('with no free place it comes back where it was, above the others', () => {
    const { button, press, key, bar, win, place } = setup();
    press(button('b', 'Riduci'));
    key('a', { key: '1', code: 'Digit1', altKey: true });
    press(bar()[0]!);
    expect(place('b')).toBe('50% 0% 50% 50%');
    expect(win('b').classList).toContain('bx-wl-over');
  });

  it('both states come in as data, and a closed window leaves the bar', () => {
    const { f, host, win, bar, place } = setup();
    host.minimized.set(['c', 'gone']);
    host.maximized.set('a');
    f.detectChanges();
    expect(bar()).toHaveLength(1);
    expect(place('a')).toBe('0% 0% 100% 100%');
    expect(win('b').classList).toContain('bx-wl-away');
    host.open.set(['a', 'b']);
    f.detectChanges();
    expect(bar()).toHaveLength(0);
    host.open.set(['b']);
    f.detectChanges();
    expect(win('b').classList).not.toContain('bx-wl-away');
  });

  it('show(id) brings a minimized window back, and one behind the maximized window', () => {
    const { f, host, layout, win, button, press } = setup();
    press(button('b', 'Riduci'));
    layout.show('b');
    f.detectChanges();
    f.detectChanges();
    expect(host.minimized()).toEqual([]);
    expect(win('b').contains(document.activeElement)).toBe(true);
    press(button('b', 'Maximize'));
    layout.show('a');
    f.detectChanges();
    f.detectChanges();
    expect(host.maximized()).toBeNull();
    expect(win('a').contains(document.activeElement)).toBe(true);
  });

  it('the focus of a window the page minimizes goes to the bar; a reader elsewhere is left alone', () => {
    const { f, host, el, bar, win } = setup();
    el.querySelector<HTMLElement>('.typed-b')!.focus();
    host.minimized.set(['b']);
    f.detectChanges();
    expect(document.activeElement).toBe(bar()[0]);
    win('a').focus();
    host.minimized.set(['b', 'c']);
    f.detectChanges();
    expect(document.activeElement).toBe(win('a'));
  });

  it('under tabs there are no buttons and every window has its tab', () => {
    const { f, host, el } = setup(500);
    host.minimized.set(['b']);
    host.maximized.set('a');
    f.detectChanges();
    expect(el.querySelectorAll('[role="tab"]')).toHaveLength(3);
    expect(el.querySelectorAll('button[aria-label], .bx-wl-bar')).toHaveLength(0);
  });
});
