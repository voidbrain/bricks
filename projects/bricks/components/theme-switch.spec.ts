import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { VARIANT_THEMES, themeChoice } from '@voidbrain/bricks/themes';
import { BxThemeSwitch } from './theme-switch';

@Component({
  imports: [BxThemeSwitch],
  template: `
    @if (shown()) {
      <bx-theme-switch idPrefix="t" [(choice)]="choice" [target]="box" />
    }
    <div #box></div>
  `,
})
class Host {
  readonly shown = signal(true);
  readonly choice = signal(themeChoice({ theme: 'simple', mode: 'dark', accent: 'mono' }));
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  TestBed.tick();
  const el: HTMLElement = fixture.nativeElement;
  const select = (part: string) => el.querySelector<HTMLSelectElement>(`#t-${part}`)!;
  const pick = (part: string, value: string) => {
    select(part).value = value;
    select(part).dispatchEvent(new Event('change'));
    fixture.detectChanges();
    TestBed.tick();
  };
  const box = el.querySelector(':scope > div')!;
  return { fixture, el, select, pick, box, host: fixture.componentInstance };
}

describe('bx-theme-switch (F-056-T03)', () => {
  it('lists every theme, the mode choices and the accents the theme takes, each select labelled', () => {
    const { el, select } = setup();
    const values = (part: string) => [...select(part).options].map((o) => o.value);
    // Every theme the library ships, so a new theme (F-053-T01, blueprint) shows up without a change here.
    expect(values('theme')).toEqual([...VARIANT_THEMES]);
    expect(values('mode')).toEqual(['auto', 'dark', 'light']);
    expect(values('accent')).toContain('mono');
    expect([...el.querySelectorAll('label')].map((l) => l.getAttribute('for'))).toEqual([
      't-theme',
      't-mode',
      't-accent',
    ]);
  });

  it('sets the target attributes live and checks each choice: an accent the theme does not take falls back', () => {
    const { pick, box, host, select } = setup();
    expect(box.getAttribute('data-bx-theme')).toBe('simple');
    expect(box.getAttribute('data-bx-accent')).toBe('mono');
    pick('theme', 'base');
    expect(host.choice()).toEqual({ theme: 'base', mode: 'dark', accent: 'blue' });
    expect(box.getAttribute('data-bx-theme')).toBe('base');
    expect(box.getAttribute('data-bx-accent')).toBe('blue');
    expect([...select('accent').options].map((o) => o.value)).not.toContain('mono');
    pick('mode', 'light');
    expect(box.getAttribute('data-bx-mode')).toBe('light');
  });

  it('resolves auto to the system mode on the target', () => {
    const { pick, box } = setup();
    pick('mode', 'auto');
    expect(['dark', 'light']).toContain(box.getAttribute('data-bx-mode'));
  });
});
