import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BxPopover } from './popover';

// F-061-T02: the panel bx-toolbar-overflow and bx-filter-chip share.
@Component({
  imports: [BxPopover],
  template: `
    <button type="button" class="elsewhere">Elsewhere</button>
    <span class="parent">
      <button type="button" class="opener" aria-controls="pop-1" (click)="open.set(!open())">
        Sort
      </button>
      <bx-popover id="pop-1" label="Sort by" [end]="end()" [(open)]="open">
        <button type="button" class="inside">Newest first</button>
      </bx-popover>
    </span>
    <div role="dialog" aria-modal="true" aria-label="Rename">
      <button type="button" class="in-dialog">Save</button>
    </div>
  `,
})
class Host {
  readonly open = signal(false);
  readonly end = signal(false);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  document.body.appendChild(el);
  const pop = el.querySelector<HTMLElement>('bx-popover')!;
  const q = (s: string) => el.querySelector<HTMLButtonElement>(s)!;
  const open = () => {
    q('.opener').click();
    fixture.detectChanges();
  };
  return { fixture, el, pop, q, open };
}

describe('BxPopover', () => {
  it('is a group named by its label, hidden while closed, from the start edge or the end edge', () => {
    const { fixture, pop, open } = setup();
    expect(pop.getAttribute('role')).toBe('group');
    expect(pop.getAttribute('aria-label')).toBe('Sort by');
    expect(pop.hidden).toBe(true);
    expect(pop.hasAttribute('data-end')).toBe(false);
    open();
    expect(pop.hidden).toBe(false);
    fixture.componentInstance.end.set(true);
    fixture.detectChanges();
    expect(pop.hasAttribute('data-end')).toBe(true);
  });

  it('closes on Escape in its parent, which goes no further, with focus back on the opener', () => {
    const { fixture, el, pop, q, open } = setup();
    let heard = 0;
    el.addEventListener('keydown', () => heard++);
    open();
    q('.inside').focus();
    q('.inside').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
    expect(document.activeElement).toBe(q('.opener'));
    expect(heard).toBe(0);
    q('.opener').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(heard).toBe(1);
  });

  // F-033-T44: an open panel hid the next controls focus went to, and Escape there did not close it.
  it('closes when focus leaves its parent, and stays open while focus moves inside it', () => {
    const { fixture, pop, q, open } = setup();
    q('.opener').focus();
    open();
    q('.inside').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(false);
    // A press on its words focuses the panel, not something behind it.
    expect(pop.getAttribute('tabindex')).toBe('-1');
    q('.elsewhere').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
    expect(document.activeElement).toBe(q('.elsewhere'));
  });

  // F-033-T44: a dialog opened from the panel gives the focus back to the panel's button when it closes.
  it('stays open while focus or a click is in a modal dialog', () => {
    const { fixture, pop, q, open } = setup();
    open();
    q('.inside').focus();
    q('.in-dialog').focus();
    q('.in-dialog').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(false);
    q('.inside').focus();
    q('.elsewhere').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
  });

  it('inside a dialog, still closes when focus or a click goes elsewhere in that dialog', () => {
    const { fixture, pop, q, open } = setup();
    q('.parent').parentElement!.setAttribute('aria-modal', 'true');
    open();
    q('.inside').focus();
    q('.elsewhere').focus();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
    open();
    q('.elsewhere').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
  });

  it('closes on a click outside its parent, not on one inside', () => {
    const { fixture, pop, q, open } = setup();
    open();
    q('.inside').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(false);
    q('.elsewhere').click();
    fixture.detectChanges();
    expect(pop.hidden).toBe(true);
  });
});

// B-133: when opened directly via `open.set(...)`, the panel stays inside its clipping container and the screen.
describe('BxPopover placement (B-133)', () => {
  afterEach(() => vi.restoreAllMocks());

  function mockLayout(
    pop: HTMLElement,
    viewportWidth: number,
    rect: () => DOMRect,
  ): { setViewport: (width: number) => void } {
    let vw = viewportWidth;
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockImplementation(() => vw);
    vi.spyOn(pop, 'getBoundingClientRect').mockImplementation(rect);
    return {
      setViewport: (width: number) => {
        vw = width;
      },
    };
  }

  it('keeps an end-aligned panel inside the start edge when opened directly', () => {
    const { fixture, el, pop } = setup();
    try {
      fixture.componentInstance.end.set(true);
      fixture.detectChanges();
      mockLayout(pop, 390, () => new DOMRect(-80, 40, 160, 80));
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.right).toBe('-80px');
      expect(pop.style.left).toBe('');
      expect(pop.style.maxWidth).toBe('');
    } finally {
      el.remove();
    }
  });

  it('is placed again when its opener moves while it is open, and not after it closed (B-133-T02)', async () => {
    const frames = async () => {
      for (let i = 0; i < 3; i++) await new Promise((done) => requestAnimationFrame(done));
    };
    const { fixture, el, pop } = setup();
    try {
      let left = 40;
      fixture.componentInstance.end.set(true);
      fixture.detectChanges();
      mockLayout(pop, 390, () => new DOMRect(left, 40, 160, 80));
      vi.spyOn(pop.parentElement!, 'getBoundingClientRect').mockImplementation(
        () => new DOMRect(left + 136, 16, 24, 24),
      );
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      await frames();
      expect(pop.style.right).toBe('');
      left = -3;
      await frames();
      expect(pop.style.right).toBe('-3px');
      fixture.componentInstance.open.set(false);
      fixture.detectChanges();
      left = -20;
      await frames();
      expect(pop.style.right).toBe('');
    } finally {
      el.remove();
    }
  });

  it('keeps a start-aligned panel inside the end edge', () => {
    const { fixture, el, pop } = setup();
    try {
      mockLayout(pop, 390, () => new DOMRect(300, 40, 160, 80));
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.left).toBe('-70px');
      expect(pop.style.right).toBe('');
      expect(pop.style.maxWidth).toBe('');
    } finally {
      el.remove();
    }
  });

  it('leaves inline placement untouched when the panel already fits', () => {
    const { fixture, el, pop } = setup();
    try {
      mockLayout(pop, 390, () => new DOMRect(100, 40, 160, 80));
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.left).toBe('');
      expect(pop.style.right).toBe('');
      expect(pop.style.maxWidth).toBe('');
    } finally {
      el.remove();
    }
  });

  it('stays inside the nearest clipping container when narrower than the screen', () => {
    const { fixture, el, pop } = setup();
    try {
      el.style.overflowX = 'hidden';
      vi.spyOn(el, 'getBoundingClientRect').mockReturnValue(new DOMRect(40, 0, 204, 200));
      vi.spyOn(el, 'clientLeft', 'get').mockReturnValue(2);
      vi.spyOn(el, 'clientWidth', 'get').mockReturnValue(200);
      mockLayout(pop, 800, () => new DOMRect(150, 40, 140, 80));
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      // Container content span is [42, 242]; panel [150, 290] moves left by 48 px to [102, 242].
      expect(pop.style.left).toBe('-48px');
      expect(pop.style.maxWidth).toBe('');
    } finally {
      el.remove();
    }
  });

  it('narrows a panel wider than the room and keeps its start edge in view', () => {
    const { fixture, el, pop } = setup();
    try {
      fixture.componentInstance.end.set(true);
      fixture.detectChanges();
      mockLayout(pop, 320, () => {
        const capped = pop.style.maxWidth === '320px';
        return capped ? new DOMRect(-272, 40, 320, 80) : new DOMRect(-352, 40, 400, 80);
      });
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.maxWidth).toBe('320px');
      expect(pop.style.right).toBe('-272px');
      expect(pop.style.left).toBe('');
    } finally {
      el.remove();
    }
  });

  it('handles right-to-left pages for both edges and a panel wider than the room', () => {
    const { fixture, el, pop } = setup();
    try {
      pop.style.direction = 'rtl';
      let rect = new DOMRect(-60, 40, 160, 80);
      mockLayout(pop, 390, () => rect);
      // RTL, end=false: start edge is physical right; overflowing left shifts right via `right`.
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.right).toBe('-60px');
      expect(pop.style.left).toBe('');

      // RTL, end=true: end edge is physical left; overflowing right shifts left via `left`.
      rect = new DOMRect(300, 40, 160, 80);
      fixture.componentInstance.end.set(true);
      fixture.detectChanges();
      expect(pop.style.left).toBe('-70px');
      expect(pop.style.right).toBe('');

      // RTL, wider than the room: pins the inline-start (physical right) edge to the viewport end.
      rect = new DOMRect(100, 40, 450, 80);
      window.dispatchEvent(new Event('resize'));
      expect(pop.style.maxWidth).toBe('390px');
      // Target left is 390 - 450 = -60, shift = -60 - 100 = -160.
      expect(pop.style.left).toBe('-160px');
    } finally {
      el.remove();
    }
  });

  it('re-places on window resize while open and clears styles on close', () => {
    const { fixture, el, pop } = setup();
    try {
      const { setViewport } = mockLayout(pop, 390, () => new DOMRect(200, 40, 160, 80));
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.left).toBe('');

      setViewport(320);
      window.dispatchEvent(new Event('resize'));
      expect(pop.style.left).toBe('-40px');

      setViewport(390);
      window.dispatchEvent(new Event('resize'));
      expect(pop.style.left).toBe('');

      setViewport(320);
      window.dispatchEvent(new Event('resize'));
      expect(pop.style.left).toBe('-40px');

      fixture.componentInstance.open.set(false);
      fixture.detectChanges();
      expect(pop.style.left).toBe('');
      expect(pop.style.right).toBe('');
      expect(pop.style.maxWidth).toBe('');

      // Closed, a resize does nothing.
      window.dispatchEvent(new Event('resize'));
      expect(pop.style.left).toBe('');
    } finally {
      el.remove();
    }
  });

  it('changes nothing when layout is unmeasured (jsdom without geometry)', () => {
    const { fixture, el, pop } = setup();
    try {
      fixture.componentInstance.end.set(true);
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(pop.style.left).toBe('');
      expect(pop.style.right).toBe('');
      expect(pop.style.maxWidth).toBe('');
    } finally {
      el.remove();
    }
  });
});
