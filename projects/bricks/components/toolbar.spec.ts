import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxIconButton } from './icon-button';
import { BxInput } from './input';
import { BxSelect } from './select';
import { BxToggle } from './toggle';
import { BxToolbar, BxToolbarGroup, BxToolbarOverflow } from './toolbar';

@Component({
  imports: [BxToolbar, BxToolbarGroup, BxIconButton, BxToggle, BxSelect, BxInput],
  template: `
    <bx-toolbar label="Relay tools">
      <bx-toolbar-group label="Views">
        <bx-icon-button icon="menu" label="List" />
        <bx-icon-button icon="search" label="Find" [disabled]="true" />
        <button type="button" disabled>Clear</button>
        <bx-toggle [(checked)]="done">Show done</bx-toggle>
      </bx-toolbar-group>
      <bx-toolbar-group label="Filters">
        <label>Zoom <bx-select [options]="zoom" /></label>
        <label>Name <bx-input /></label>
      </bx-toolbar-group>
    </bx-toolbar>
  `,
})
class Host {
  readonly done = signal(false);
  readonly zoom = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
  ];
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  document.body.appendChild(el);
  const toolbar = el.querySelector<HTMLElement>('bx-toolbar')!;
  const controls = () =>
    [...toolbar.querySelectorAll<HTMLElement>('button, select, input')].filter(
      (c) => !(c as HTMLButtonElement).disabled,
    );
  const key = (target: HTMLElement, k: string) => {
    const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  };
  return { fixture, el, toolbar, controls, key };
}

describe('BxToolbar and BxToolbarGroup (F-051-T01)', () => {
  it('is a named horizontal toolbar of named groups', async () => {
    const { el, toolbar } = await setup();
    expect(toolbar.getAttribute('role')).toBe('toolbar');
    expect(toolbar.getAttribute('aria-label')).toBe('Relay tools');
    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal');
    const groups = [...el.querySelectorAll('bx-toolbar-group')];
    expect(groups.map((g) => g.getAttribute('role'))).toEqual(['group', 'group']);
    expect(groups.map((g) => g.getAttribute('aria-label'))).toEqual(['Views', 'Filters']);
  });

  it('one tab stop: the first enabled control has tabindex 0, the others -1', async () => {
    const { controls } = await setup();
    expect(controls().map((c) => c.tabIndex)).toEqual([0, -1, -1, -1, -1]);
  });

  it('ArrowRight and ArrowLeft move focus across groups, skipping natively disabled controls (an aria-disabled icon button stays reachable) and wrapping; Home and End go to the ends', async () => {
    const { controls, key } = await setup();
    const [list, find, toggle, select, input] = controls();
    expect(find!.getAttribute('aria-disabled')).toBe('true');
    list!.focus();
    key(list!, 'ArrowRight');
    expect(document.activeElement).toBe(find);
    key(find!, 'ArrowRight');
    expect(document.activeElement).toBe(toggle);
    expect(toggle!.tabIndex).toBe(0);
    expect(list!.tabIndex).toBe(-1);
    key(toggle!, 'ArrowRight');
    expect(document.activeElement).toBe(select);
    toggle!.focus();
    key(toggle!, 'ArrowLeft');
    expect(document.activeElement).toBe(find);
    toggle!.focus();
    key(toggle!, 'End');
    expect(document.activeElement).toBe(input);
    toggle!.focus();
    key(toggle!, 'Home');
    expect(document.activeElement).toBe(list);
    key(list!, 'ArrowLeft');
    expect(document.activeElement).toBe(input);
  });

  it('inside a text field or a select the arrow, Home and End keys keep their own meaning', async () => {
    const { controls, key } = await setup();
    const [, , , select, input] = controls();
    input!.focus();
    for (const k of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) {
      expect(key(input!, k).defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(input);
    }
    select!.focus();
    expect(key(select!, 'ArrowRight').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(select);
  });

  it('a control focused by pointer or Tab becomes the tab stop', async () => {
    const { controls } = await setup();
    const [list, , , select] = controls();
    select!.focus();
    expect(select!.tabIndex).toBe(0);
    expect(list!.tabIndex).toBe(-1);
  });

  it('labels a field beside its control: the native control is named by the visible label', async () => {
    const { el } = await setup();
    const select = el.querySelector('select')!;
    expect(select.labels?.[0]?.textContent?.trim().startsWith('Zoom')).toBe(true);
  });
});

// F-006-T22 (for 𖣂 NERV:F-181-T35): the approved mock's 390 px River keeps one toolbar row (Find, Zoom, ⋯); Stack
// all, the lines switch and + Queue go behind ⋯.
@Component({
  imports: [BxToolbar, BxToolbarGroup, BxToolbarOverflow, BxToggle],
  template: `
    <bx-toolbar label="River tools">
      <bx-toolbar-group label="Find">
        <button type="button">Find</button>
      </bx-toolbar-group>
      <bx-toolbar-overflow label="More tools">
        <button type="button">Stack all</button>
        <bx-toggle [(checked)]="lines">Lines</bx-toggle>
      </bx-toolbar-overflow>
    </bx-toolbar>
    <p tabindex="-1">Outside</p>
  `,
})
class OverflowHost {
  readonly lines = signal(false);
}

describe('BxToolbarOverflow (F-006-T22)', () => {
  async function overflow() {
    const fixture = TestBed.createComponent(OverflowHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    document.body.appendChild(el);
    const more = el.querySelector<HTMLButtonElement>('bx-toolbar-overflow > button')!;
    const pop = el.querySelector<HTMLElement>('.bx-tb-pop')!;
    const stack = [...el.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Stack all',
    )!;
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { fixture, el, more, pop, stack, settle };
  }

  it('is a ⋯ button named by its label that opens a popover of the projected controls', async () => {
    const { more, pop, settle } = await overflow();
    expect(more.getAttribute('aria-label')).toBe('More tools');
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(more.getAttribute('aria-controls')).toBe(pop.id);
    expect(more.querySelector('bx-icon svg')).not.toBeNull();
    expect(pop.hidden).toBe(true);
    more.click();
    await settle();
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(pop.hidden).toBe(false);
    expect(pop.textContent).toContain('Stack all');
    expect(pop.textContent).toContain('Lines');
  });

  it('closes on Escape with focus back on its button, and on a click outside', async () => {
    const { el, more, pop, stack, settle } = await overflow();
    more.click();
    await settle();
    stack.focus();
    stack.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(pop.hidden).toBe(true);
    expect(document.activeElement).toBe(more);
    more.click();
    await settle();
    el.querySelector<HTMLElement>('p')!.click();
    await settle();
    expect(pop.hidden).toBe(true);
    expect(more.getAttribute('aria-expanded')).toBe('false');
  });

  it("keeps the toolbar's arrow keys off the hidden controls", async () => {
    const { el, more, settle } = await overflow();
    const find = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Find')!;
    find.focus();
    find.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(document.activeElement).toBe(more);
    more.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await settle();
    expect(document.activeElement).toBe(find);
  });
});
