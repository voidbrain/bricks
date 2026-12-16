import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxFilterChip } from './filter-chip';
import type { SearchToggle } from './search-popover';

@Component({
  imports: [BxFilterChip],
  template: `
    <button type="button" class="elsewhere">Elsewhere</button>
    <bx-filter-chip
      [options]="options"
      [(on)]="on"
      [noun]="noun()"
      [ofWord]="ofWord()"
      [allText]="allText()"
      [resetLabel]="resetLabel()"
    />
  `,
})
class Host {
  readonly options: readonly SearchToggle[] = [
    { id: 'a', label: 'Project A', icon: '🅰' },
    { id: 'b', label: 'Project B', icon: '🅱' },
    { id: 'c', label: 'Project C' },
  ];
  readonly on = signal<readonly string[]>(['a', 'b']);
  readonly noun = signal('projects');
  readonly ofWord = signal('of');
  readonly allText = signal('');
  readonly resetLabel = signal('All');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const chip = () => el.querySelector<HTMLButtonElement>('bx-filter-chip .bx-fc-chip button')!;
  const panel = () => el.querySelector<HTMLElement>('bx-filter-chip .bx-fc-panel')!;
  const toggles = () => [...panel().querySelectorAll<HTMLButtonElement>('.bx-fc-option button')];
  const reset = () => panel().querySelector<HTMLButtonElement>('.bx-fc-reset button')!;
  const open = () => {
    chip().click();
    fixture.detectChanges();
  };
  return { fixture, el, chip, panel, toggles, reset, open };
}

describe('BxFilterChip (F-061-T01)', () => {
  it('reads "N of M <noun>", and "All <noun>" when every option is on', () => {
    const { fixture, chip } = setup();
    expect(chip().textContent!.trim()).toBe('2 of 3 projects');
    fixture.componentInstance.on.set(['a', 'b', 'c']);
    fixture.detectChanges();
    expect(chip().textContent!.trim()).toBe('All projects');
  });

  it('counts only the ids that are options', () => {
    const { fixture, chip } = setup();
    fixture.componentInstance.on.set(['a', 'gone']);
    fixture.detectChanges();
    expect(chip().textContent!.trim()).toBe('1 of 3 projects');
  });

  it('takes every word as an input (Italian)', () => {
    const { fixture, chip, open, reset } = setup();
    const host = fixture.componentInstance;
    host.noun.set('progetti');
    host.ofWord.set('di');
    host.allText.set('Tutti i progetti');
    host.resetLabel.set('Tutti');
    fixture.detectChanges();
    expect(chip().textContent!.trim()).toBe('2 di 3 progetti');
    open();
    expect(reset().textContent!.trim()).toBe('Tutti');
    host.on.set(['a', 'b', 'c']);
    fixture.detectChanges();
    expect(chip().textContent!.trim()).toBe('Tutti i progetti');
  });

  it('is closed at first; a click opens the panel and the chip says so', () => {
    const { chip, panel, open } = setup();
    expect(chip().getAttribute('aria-expanded')).toBe('false');
    expect(panel().hidden).toBe(true);
    open();
    expect(chip().getAttribute('aria-expanded')).toBe('true');
    expect(chip().getAttribute('aria-controls')).toBe(panel().id);
    expect(panel().hidden).toBe(false);
    expect(panel().getAttribute('role')).toBe('group');
    expect(panel().getAttribute('aria-label')).toBe('projects');
  });

  it('lists one pressed bx-button per option (F-061-T03), named by its label, the icon hidden from the name (B-024)', () => {
    const { toggles, open } = setup();
    open();
    const t = toggles();
    expect(t.length).toBe(3);
    expect(t.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true', 'false']);
    expect(t.map((b) => b.getAttribute('role'))).toEqual([null, null, null]);
    expect(t[0]!.getAttribute('aria-label')).toBeNull();
    expect(t[0]!.querySelector('[aria-hidden="true"].bx-fc-icon')!.textContent).toBe('🅰');
    expect(t[0]!.querySelector('.bx-fc-name')!.textContent).toBe('Project A');
    expect(t[2]!.querySelector('.bx-fc-icon')).toBeNull();
    expect(t[0]!.closest('bx-button')!.getAttribute('title')).toBe('Project A');
  });

  it('a toggle flips its option in [(on)], keeping the options order', () => {
    const { fixture, toggles, open, chip } = setup();
    open();
    toggles()[2]!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.on()).toEqual(['a', 'b', 'c']);
    toggles()[0]!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.on()).toEqual(['b', 'c']);
    expect(chip().textContent!.trim()).toBe('2 of 3 projects');
  });

  it('the reset switches every option on', () => {
    const { fixture, reset, open } = setup();
    fixture.componentInstance.on.set([]);
    fixture.detectChanges();
    open();
    reset().click();
    fixture.detectChanges();
    expect(fixture.componentInstance.on()).toEqual(['a', 'b', 'c']);
  });

  it('Escape closes the panel and returns focus to the chip', () => {
    const { fixture, chip, panel, toggles, open } = setup();
    open();
    toggles()[1]!.focus();
    toggles()[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(panel().hidden).toBe(true);
    expect(chip().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(chip());
  });

  it('an Escape that closes the panel goes no further; a closed chip lets it through', () => {
    const { fixture, el, open } = setup();
    let heard = 0;
    el.addEventListener('keydown', () => heard++);
    open();
    const host = el.querySelector('bx-filter-chip')!;
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(heard).toBe(0);
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(heard).toBe(1);
  });

  it('a click outside closes the panel without moving focus', () => {
    const { fixture, el, panel, open } = setup();
    open();
    const elsewhere = el.querySelector<HTMLButtonElement>('.elsewhere')!;
    elsewhere.focus();
    elsewhere.click();
    fixture.detectChanges();
    expect(panel().hidden).toBe(true);
    expect(document.activeElement).toBe(elsewhere);
  });
});
