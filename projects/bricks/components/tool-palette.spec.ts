import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxToolPalette, type PaletteTool, type ToolPaletteOrientation } from './tool-palette';

const TOOLS: readonly PaletteTool[] = [
  { id: 'select', icon: 'pointer', label: 'Select', shortcut: 'V' },
  { id: 'rectangle', icon: 'rectangle', label: 'Rectangle', shortcut: 'r' },
  { id: 'pan', icon: 'pan', label: 'Pan' },
];

@Component({
  imports: [BxToolPalette],
  template: `
    <bx-tool-palette label="Tools" [tools]="tools" [orientation]="orientation()" [(value)]="value" />
    <input class="field" type="text" />
    <textarea class="area"></textarea>
    <div class="editable" contenteditable="true"></div>
    <button class="plain" type="button">Plain</button>
    <dialog><button class="in-dialog" type="button">In dialog</button></dialog>
    <div role="listbox" tabindex="0" class="widget-listbox"></div>
    <div role="menu" tabindex="0" class="widget-menu"></div>
    <div role="toolbar"><button class="widget-toolbar" type="button">B</button></div>
    <div role="grid" tabindex="0" class="widget-grid"></div>
    @if (second()) {
      <bx-tool-palette class="second" label="Other" [tools]="tools" [(value)]="otherValue" />
    }
  `,
})
class Host {
  readonly tools = TOOLS;
  readonly value = signal('select');
  readonly orientation = signal<ToolPaletteOrientation>('vertical');
  readonly second = signal(false);
  readonly otherValue = signal('select');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const radio = (id: string) =>
    el.querySelector<HTMLInputElement>(`input[type="radio"][value="${id}"]`)!;
  const press = (
    key: string,
    target: EventTarget = document.body,
    init: KeyboardEventInit = {},
  ) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
    fixture.detectChanges();
  };
  return { fixture, el, radio, press };
}

describe('bx-tool-palette (F-056-T02)', () => {
  it('is a named vertical radio group with one radio per tool, named by its label', () => {
    const { el, radio } = setup();
    const group = el.querySelector('[role="radiogroup"]')!;
    expect(group.getAttribute('aria-label')).toBe('Tools');
    expect(group.getAttribute('aria-orientation')).toBe('vertical');
    expect(el.querySelectorAll('input[type="radio"]')).toHaveLength(3);
    expect(radio('rectangle').getAttribute('aria-label')).toBe('Rectangle');
    expect(radio('select').name).toBe(radio('pan').name);
  });

  it('checks only the active tool and sets the model when another is chosen', () => {
    const { fixture, radio } = setup();
    expect(radio('select').checked).toBe(true);
    radio('pan').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('pan');
    expect(radio('pan').checked).toBe(true);
    expect(radio('select').checked).toBe(false);
  });

  it('a shortcut picks its tool, in either case', () => {
    const { fixture, radio, press } = setup();
    press('R');
    expect(fixture.componentInstance.value()).toBe('rectangle');
    expect(radio('rectangle').checked).toBe(true);
    press('v');
    expect(fixture.componentInstance.value()).toBe('select');
  });

  it('a shortcut does nothing in a text field, a textarea or editable text', () => {
    const { fixture, el, press } = setup();
    press('r', el.querySelector('.field')!);
    press('r', el.querySelector('.area')!);
    const editable = el.querySelector<HTMLElement>('.editable')!;
    Object.defineProperty(editable, 'isContentEditable', { value: true });
    press('r', editable);
    expect(fixture.componentInstance.value()).toBe('select');
  });

  it('a shortcut works while a tool radio has focus, not with a modifier key', () => {
    const { fixture, radio, press } = setup();
    press('r', radio('select'), { ctrlKey: true });
    press('r', document.body, { metaKey: true });
    expect(fixture.componentInstance.value()).toBe('select');
    press('r', radio('select'));
    expect(fixture.componentInstance.value()).toBe('rectangle');
  });

  it('a shortcut does nothing inside an open dialog or another widget that does not hold the palette', () => {
    const { fixture, el, press } = setup();
    const dialog = el.querySelector<HTMLDialogElement>('dialog')!;
    dialog.setAttribute('open', '');
    press('r', el.querySelector('.in-dialog')!);
    for (const role of ['listbox', 'menu', 'toolbar', 'grid']) {
      press('r', el.querySelector(`.widget-${role}`)!);
    }
    expect(fixture.componentInstance.value()).toBe('select');
    press('r', el.querySelector('.plain')!);
    expect(fixture.componentInstance.value()).toBe('rectangle');
  });

  it('with two palettes, a key pressed in one is not answered by the other', () => {
    const { fixture, el, press } = setup();
    fixture.componentInstance.second.set(true);
    fixture.detectChanges();
    const other = el.querySelector<HTMLInputElement>('.second input[type="radio"]')!;
    press('r', other);
    expect(fixture.componentInstance.value()).toBe('select');
    expect(fixture.componentInstance.otherValue()).toBe('rectangle');
  });

  it('moves focus to the picked tool when focus is already in the strip', () => {
    const { radio, press } = setup();
    radio('select').focus();
    press('r', radio('select'));
    expect(document.activeElement).toBe(radio('rectangle'));
    radio('rectangle').blur();
    press('v');
    expect(document.activeElement).not.toBe(radio('select'));
  });

  it('names the shortcut for assistive technology and shows a tooltip with name and key on focus', () => {
    const { fixture, el, radio } = setup();
    const rect = radio('rectangle');
    expect(rect.getAttribute('aria-keyshortcuts')).toBe('R');
    expect(radio('pan').hasAttribute('aria-keyshortcuts')).toBe(false);
    const tip = el.querySelector<HTMLElement>(`#${rect.getAttribute('aria-describedby')}`)!;
    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(tip.hidden).toBe(true);
    rect.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(tip.hidden).toBe(false);
    expect(tip.textContent!.replace(/\s+/g, ' ').trim()).toBe('Rectangle R');
    rect.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(tip.hidden).toBe(true);
  });

  it('shows the tooltip on hover', () => {
    const { fixture, el } = setup();
    const tool = el.querySelectorAll<HTMLElement>('.bx-tool-palette-tool')[2]!;
    tool.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(tool.querySelector<HTMLElement>('.bx-tool-palette-tip')!.hidden).toBe(false);
    tool.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(tool.querySelector<HTMLElement>('.bx-tool-palette-tip')!.hidden).toBe(true);
  });

  it('lies horizontal when asked', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.orientation.set('horizontal');
    fixture.detectChanges();
    expect(el.querySelector('[role="radiogroup"]')!.getAttribute('aria-orientation')).toBe(
      'horizontal',
    );
    expect(el.querySelector('bx-tool-palette')!.getAttribute('data-orientation')).toBe(
      'horizontal',
    );
  });
});
