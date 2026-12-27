import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxIconButton, type IconButtonKind } from './icon-button';

@Component({
  imports: [BxIconButton],
  template: `
    <bx-icon-button
      id="plain"
      icon="collapse-all"
      label="Collapse all"
      [disabled]="disabled()"
      (pressed)="clicks.set(clicks() + 1)"
    />
    <bx-icon-button id="sm" icon="list" label="List" size="sm" />
    <bx-icon-button id="toggle" icon="dependency-lines" label="Dependency lines" kind="toggle" [(on)]="lines" />
    <bx-icon-button id="switch" icon="show-done" label="Show done" [kind]="kind()" [(on)]="done" />
  `,
})
class Host {
  readonly disabled = signal(false);
  readonly clicks = signal(0);
  readonly lines = signal(false);
  readonly done = signal(true);
  readonly kind = signal<IconButtonKind>('switch');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const button = (id: string) => el.querySelector(`#${id} button`) as HTMLButtonElement;
  const tip = (id: string) => el.querySelector(`#${id} [role="tooltip"]`) as HTMLElement;
  return { fixture, el, button, tip };
}

describe('bx-icon-button', () => {
  it('shows only a decorative icon and takes its accessible name from the label', async () => {
    const { el, button } = await render();
    const b = button('plain');
    expect(b.getAttribute('type')).toBe('button');
    expect(b.getAttribute('aria-label')).toBe('Collapse all');
    expect(b.textContent?.trim()).toBe('');
    const svg = el.querySelector('#plain button svg') as SVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows its name in a tooltip (not repeated as a description), hidden until hover or focus', async () => {
    const { button, tip } = await render();
    const t = tip('plain');
    expect(t.textContent?.trim()).toBe('Collapse all');
    expect(t.id).not.toBe('');
    expect(button('plain').getAttribute('aria-describedby')).toBeNull();
    expect(t.hasAttribute('hidden')).toBe(true);
  });

  it('opens the tooltip on hover and focus and closes it on Escape, leave and blur', async () => {
    const { fixture, el, button, tip } = await render();
    const host = el.querySelector('#plain') as HTMLElement;
    host.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    button('plain').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
    host.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    button('plain').dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    button('plain').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
  });

  it('a tap toggles the tooltip; a tap outside or Escape closes it; the click still emits (F-006-T25)', async () => {
    const { fixture, el, button, tip } = await render();
    const host = el.querySelector('#plain') as HTMLElement;
    const b = button('plain');
    const tap = async (target: HTMLElement) => {
      target.dispatchEvent(
        new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }),
      );
      // The compatibility mouse events a browser sends after a tap.
      host.dispatchEvent(new MouseEvent('mouseenter'));
      target.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      target.click();
      await fixture.whenStable();
    };
    await tap(b);
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    expect(fixture.componentInstance.clicks()).toBe(1);
    await tap(b);
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
    expect(fixture.componentInstance.clicks()).toBe(2);
    await tap(b);
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    document.body.dispatchEvent(
      new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }),
    );
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
    await tap(b);
    b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
  });

  // F-006-T25 review (2026-12-17): a touch that becomes a scroll or a long press ends in pointercancel and no click;
  // the button must not stay deaf to keyboard focus, nor toggle its tooltip on the next keyboard press.
  it('a cancelled tap leaves keyboard focus opening the tooltip, and a key press after it does not toggle it', async () => {
    const { fixture, button, tip } = await render();
    const b = button('plain');
    b.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    b.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', bubbles: true }));
    b.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    b.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    b.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    b.click();
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
  });

  it('a two-finger touch, which sends no click and no cancel, leaves the mouse hover opening the tooltip (B-094)', async () => {
    const { fixture, el, button, tip } = await render();
    const host = el.querySelector('#plain') as HTMLElement;
    for (const type of ['pointerdown', 'pointerup'])
      for (const pointerId of [2, 3])
        button('plain').dispatchEvent(
          new PointerEvent(type, { pointerType: 'touch', pointerId, bubbles: true }),
        );
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
    host.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    host.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
  });

  // Accepted (B-094): a pen hovers, so it works as the mouse does; its taps never toggle the tooltip.
  it('a pen opens the tooltip on hover, keeps it over its taps, and closes it when it leaves', async () => {
    const { fixture, el, button, tip } = await render();
    const host = el.querySelector('#plain') as HTMLElement;
    host.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'pen' }));
    host.dispatchEvent(new MouseEvent('mouseenter'));
    for (let tap = 0; tap < 2; tap++) {
      button('plain').dispatchEvent(
        new PointerEvent('pointerdown', { pointerType: 'pen', bubbles: true }),
      );
      button('plain').click();
      await fixture.whenStable();
      expect(tip('plain').hasAttribute('hidden')).toBe(false);
    }
    host.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
  });

  // A finger never hovers: on Linux and Windows the browser reports the real cursor, elsewhere, right after a tap.
  it('a mouse leave after a tap keeps the tapped tooltip open; after a hover it closes it', async () => {
    const { fixture, el, button, tip } = await render();
    const host = el.querySelector('#plain') as HTMLElement;
    const b = button('plain');
    b.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    b.click();
    host.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    host.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    host.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
  });

  it('a mouse click leaves the hover tooltip open, and its press is not cancelled', async () => {
    const { fixture, el, button, tip } = await render();
    const host = el.querySelector('#plain') as HTMLElement;
    host.dispatchEvent(new MouseEvent('mouseenter'));
    const press = new PointerEvent('pointerdown', {
      pointerType: 'mouse',
      bubbles: true,
      cancelable: true,
    });
    button('plain').dispatchEvent(press);
    expect(press.defaultPrevented).toBe(false);
    button('plain').click();
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
  });

  it('marks the size for its target: 24 px in sm', async () => {
    const { button } = await render();
    expect(button('sm').getAttribute('data-size')).toBe('sm');
    expect(button('plain').getAttribute('data-size')).toBe('md');
  });

  it('a plain icon button has no pressed or checked state and emits pressed', async () => {
    const { fixture, button } = await render();
    const b = button('plain');
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    expect(b.hasAttribute('role')).toBe(false);
    b.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.clicks()).toBe(1);
  });

  it('a toggle reports aria-pressed and flips its bound state', async () => {
    const { fixture, button } = await render();
    const b = button('toggle');
    expect(b.getAttribute('aria-pressed')).toBe('false');
    expect(b.getAttribute('data-on')).toBeNull();
    b.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.lines()).toBe(true);
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(b.getAttribute('data-on')).toBe('');
  });

  it('a switch has role switch with aria-checked and no aria-pressed', async () => {
    const { fixture, button } = await render();
    const b = button('switch');
    expect(b.getAttribute('role')).toBe('switch');
    expect(b.getAttribute('aria-checked')).toBe('true');
    expect(b.hasAttribute('aria-pressed')).toBe(false);
    b.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.done()).toBe(false);
    expect(b.getAttribute('aria-checked')).toBe('false');
  });

  it('stays in place and focusable when disabled, and ignores clicks', async () => {
    const { fixture, button } = await render();
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    const b = button('plain');
    expect(b).not.toBeNull();
    expect(b.hasAttribute('disabled')).toBe(false);
    expect(b.getAttribute('aria-disabled')).toBe('true');
    b.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.clicks()).toBe(0);
  });
});
