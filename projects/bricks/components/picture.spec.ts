import { Component, computed, signal, viewChild, type TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxIconButton } from './icon-button';
import { BxListbox, type ListboxOption } from './listbox';
import { BxToolPalette, type PaletteTool } from './tool-palette';

/** F-094-T02: a picture of the page's own (a template) stands where an icon name stands. */
@Component({
  imports: [BxIconButton, BxToolPalette, BxListbox],
  template: `
    <ng-template #pic><svg class="mine" viewBox="0 0 24 24"><path d="M2 2h20v20H2z" /></svg></ng-template>
    <bx-icon-button class="button" label="Draw" kind="toggle" [picture]="pic" [(on)]="on" />
    <bx-icon-button class="named" label="Save" icon="check" />
    <bx-tool-palette label="Tools" [tools]="tools()" [(value)]="tool" />
    <bx-listbox label="Shapes" [options]="options()" />
  `,
})
class Host {
  readonly drawing = viewChild.required<TemplateRef<unknown>>('pic');
  readonly on = signal(false);
  readonly tool = signal('box');
  readonly tools = computed<readonly PaletteTool[]>(() => [
    { id: 'box', picture: this.drawing(), label: 'Box', shortcut: 'b' },
    { id: 'pan', icon: 'pan', label: 'Pan' },
  ]);
  readonly options = computed<readonly ListboxOption[]>(() => [
    { value: 'box', label: 'Box', picture: this.drawing() },
    { value: 'plain', label: 'Plain' },
  ]);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('a picture of the page’s own', () => {
  it('stands in an icon button in place of the icon, hidden from screen readers, keeping name, tooltip and pressed state', () => {
    const { fixture, el } = setup();
    const button = el.querySelector<HTMLButtonElement>('.button button')!;
    const picture = button.querySelector('.bx-picture')!;
    expect(picture.getAttribute('aria-hidden')).toBe('true');
    expect(picture.querySelector('svg.mine')).not.toBeNull();
    expect(button.querySelector('bx-icon')).toBeNull();
    expect(button.getAttribute('aria-label')).toBe('Draw');
    expect(el.querySelector('.button [role="tooltip"]')!.textContent).toContain('Draw');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('leaves an icon name as it is', () => {
    const { el } = setup();
    expect(el.querySelector('.named bx-icon')).not.toBeNull();
    expect(el.querySelector('.named .bx-picture')).toBeNull();
  });

  it('stands in a tool of the palette, which keeps its name and shortcut', () => {
    const { el } = setup();
    const tool = el.querySelector('.bx-tool-palette-tool')!;
    expect(tool.querySelector('.bx-picture[aria-hidden="true"] svg.mine')).not.toBeNull();
    expect(tool.querySelector('bx-icon')).toBeNull();
    const radio = tool.querySelector('input')!;
    expect(radio.getAttribute('aria-label')).toBe('Box');
    expect(radio.getAttribute('aria-keyshortcuts')).toBe('B');
    expect(tool.querySelector('kbd')!.textContent).toBe('B');
    expect(el.querySelectorAll('.bx-tool-palette-tool bx-icon').length).toBe(1);
  });

  it('shows before the words of a listbox option, hidden from screen readers', () => {
    const { el } = setup();
    const [first, second] = Array.from(el.querySelectorAll('[role="option"]'));
    const picture = first.querySelector('.bx-picture')!;
    expect(picture.getAttribute('aria-hidden')).toBe('true');
    expect(picture.querySelector('svg.mine')).not.toBeNull();
    expect(first.textContent!.trim()).toBe('Box');
    expect(first.firstElementChild).toBe(picture);
    expect(second.querySelector('.bx-picture')).toBeNull();
  });
});
