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
    <bx-icon-button id="side" icon="close" label="Close" tipSide="start" />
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
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    button('plain').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    button('plain').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
  });

  it('shows no tooltip when a script focuses the button (F-033-T39), and shows it when Tab reaches it', async () => {
    const { fixture, button, tip } = await render();
    button('plain').focus();
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
    button('plain').blur();
    await fixture.whenStable();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    button('plain').focus();
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(false);
    button('plain').blur();
    await fixture.whenStable();
    expect(tip('plain').hasAttribute('hidden')).toBe(true);
  });

  it('puts the tooltip below by default and beside the button with tipSide start', async () => {
    const { fixture, tip } = await render();
    expect(tip('plain').getAttribute('data-side')).toBe('below');
    expect(tip('side').getAttribute('data-side')).toBe('start');
    expect(fixture.componentInstance).toBeTruthy();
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
