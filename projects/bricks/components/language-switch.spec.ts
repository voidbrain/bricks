import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxLanguageSwitch } from './language-switch';

@Component({
  imports: [BxLanguageSwitch],
  template: `<bx-language-switch [label]="label()" [(value)]="value" />`,
})
class Host {
  readonly label = signal('Language');
  readonly value = signal('en');
}

@Component({
  imports: [BxLanguageSwitch],
  template: `<bx-language-switch
    label="Lingua"
    [options]="options"
    [(value)]="value"
    [disabled]="true"
  />`,
})
class CustomHost {
  readonly options = [
    { value: 'it', label: 'IT', name: 'Italiano' },
    { value: 'fr', label: 'FR', name: 'Français' },
  ];
  readonly value = signal('it');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const radio = (value: string) =>
    el.querySelector<HTMLInputElement>(`input[type="radio"][value="${value}"]`)!;
  return { fixture, el, radio };
}

describe('bx-language-switch (F-070-T01)', () => {
  it('is a named radio group offering English and Italian by default', () => {
    const { el, radio } = setup();
    const group = el.querySelector('[role="radiogroup"]')!;
    expect(group.getAttribute('aria-label')).toBe('Language');
    expect(radio('en').checked).toBe(true);
    expect(radio('it').checked).toBe(false);
    expect(radio('it').closest('label')!.getAttribute('title')).toBe('Italiano');
  });

  it('names each option for a screen reader, not just the code', () => {
    const { radio } = setup();
    expect(radio('it').getAttribute('aria-label')).toBe('Italiano');
    expect(radio('en').getAttribute('aria-label')).toBe('English');
  });

  it('choosing an option sets the model', () => {
    const { fixture, radio } = setup();
    radio('it').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('it');
    expect(radio('it').checked).toBe(true);
    expect(radio('en').checked).toBe(false);
  });

  it('follows the model when the host changes it', () => {
    const { fixture, radio } = setup();
    fixture.componentInstance.value.set('it');
    fixture.detectChanges();
    expect(radio('it').checked).toBe(true);
  });

  it('shares one radio group name so arrow keys move between options', () => {
    const { radio } = setup();
    expect(radio('en').name).toBeTruthy();
    expect(radio('en').name).toBe(radio('it').name);
  });

  it('a second switch on the page gets its own group name', () => {
    const a = setup();
    const b = setup();
    expect(a.radio('en').name).not.toBe(b.radio('en').name);
  });

  it('takes its own options, label and disabled state', () => {
    const fixture = TestBed.createComponent(CustomHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[role="radiogroup"]')!.getAttribute('aria-label')).toBe('Lingua');
    const radios = el.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect([...radios].map((r) => r.value)).toEqual(['it', 'fr']);
    expect([...radios].every((r) => r.disabled)).toBe(true);
  });
});
