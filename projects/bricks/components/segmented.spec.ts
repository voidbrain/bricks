import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';
import { BxLanguageSwitch, BxSegmented, type SegmentedOption } from './public-api';

const MODES: readonly SegmentedOption[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'manual', label: 'Manual' },
  { value: 'off', label: 'Off', disabled: true },
];

@Component({
  imports: [BxSegmented],
  template: `
    <bx-segmented
      label="Fan mode"
      [options]="options"
      [size]="size()"
      [disabled]="disabled()"
      [invalid]="invalid()"
      [(value)]="value"
      (touch)="touched.set(touched() + 1)"
    />
    <button type="button">After</button>
  `,
})
class Host {
  readonly options = MODES;
  readonly size = signal<'sm' | 'md'>('md');
  readonly disabled = signal(false);
  readonly invalid = signal(false);
  readonly value = signal('auto');
  readonly touched = signal(0);
}

@Component({
  imports: [BxSegmented],
  template: `<bx-segmented label="Range" name="range" [options]="options" [(value)]="value" />`,
})
class NumberHost {
  readonly options: readonly SegmentedOption<number | null>[] = [
    { value: null, label: 'All' },
    { value: 7, label: '7 d', name: '7 days' },
  ];
  readonly value = signal<number | null>(null);
}

@Component({
  imports: [ReactiveFormsModule, BxSegmented],
  template: `
    <form [formGroup]="form">
      <bx-segmented label="Fan mode" [options]="options" formControlName="mode" />
    </form>
  `,
})
class ReactiveHost {
  readonly options = MODES;
  readonly form = new FormGroup({ mode: new FormControl('auto', { nonNullable: true }) });
}

@Component({
  imports: [FormField, BxSegmented],
  template: `<bx-segmented label="Fan mode" [options]="options" [formField]="f.mode" />`,
})
class SignalHost {
  readonly options = MODES;
  readonly model = signal({ mode: 'auto' });
  readonly f = form(this.model);
}

function radiosOf(el: HTMLElement): HTMLInputElement[] {
  return [...el.querySelectorAll<HTMLInputElement>('bx-segmented input[type="radio"]')];
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const group = el.querySelector<HTMLElement>('[role="radiogroup"]')!;
  return { fixture, host: fixture.componentInstance, el, group, radios: radiosOf(el) };
}

describe('bx-segmented (F-094-T04)', () => {
  it('is a named group of native radios that share one name, each named by its words', () => {
    const { group, radios } = setup();
    expect(group.getAttribute('aria-label')).toBe('Fan mode');
    expect(radios.map((r) => r.closest('label')!.textContent!.trim())).toEqual([
      'Auto',
      'Manual',
      'Off',
    ]);
    expect(radios.map((r) => r.checked)).toEqual([true, false, false]);
    expect(radios[0].name).toBeTruthy();
    expect(new Set(radios.map((r) => r.name)).size).toBe(1);
    expect(radios[0].hasAttribute('aria-label')).toBe(false);
  });

  it('gives each control on the page its own group name', () => {
    expect(setup().radios[0].name).not.toBe(setup().radios[0].name);
  });

  it('gives the chosen value out and follows the value in', () => {
    const { fixture, host, radios } = setup();
    radios[1].click();
    fixture.detectChanges();
    expect(host.value()).toBe('manual');
    expect(radios.map((r) => r.checked)).toEqual([false, true, false]);

    host.value.set('auto');
    fixture.detectChanges();
    expect(radios.map((r) => r.checked)).toEqual([true, false, false]);
  });

  it('disables one option, or all of them', () => {
    const { fixture, host, radios } = setup();
    expect(radios.map((r) => r.disabled)).toEqual([false, false, true]);
    radios[2].click();
    expect(host.value()).toBe('auto');

    host.disabled.set(true);
    fixture.detectChanges();
    expect(radios.every((r) => r.disabled)).toBe(true);
  });

  it('marks the size and an invalid choice on the group', () => {
    const { fixture, host, group } = setup();
    expect(group.getAttribute('data-size')).toBe('md');
    expect(group.hasAttribute('aria-invalid')).toBe(false);
    host.size.set('sm');
    host.invalid.set(true);
    fixture.detectChanges();
    expect(group.getAttribute('data-size')).toBe('sm');
    expect(group.getAttribute('aria-invalid')).toBe('true');
  });

  it('emits touch when focus leaves the group, not between its options', () => {
    const { host, el, radios } = setup();
    const leave = (to: Element) =>
      radios[0].dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: to }));
    leave(radios[1]);
    expect(host.touched()).toBe(0);
    leave(el.querySelector('button')!);
    expect(host.touched()).toBe(1);
  });

  it('gives back numbers and null as they are, and speaks an option’s longer name', () => {
    const fixture = TestBed.createComponent(NumberHost);
    fixture.detectChanges();
    const radios = radiosOf(fixture.nativeElement);
    expect(radios.map((r) => r.checked)).toEqual([true, false]);
    expect(radios.map((r) => r.name)).toEqual(['range', 'range']);
    expect(radios[1].getAttribute('aria-label')).toBe('7 days');
    expect(radios[1].closest('label')!.getAttribute('title')).toBe('7 days');

    radios[1].click();
    expect(fixture.componentInstance.value()).toBe(7);
    radios[0].click();
    expect(fixture.componentInstance.value()).toBeNull();
  });

  it('reads and writes a reactive form control', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await fixture.whenStable();
    const { form } = fixture.componentInstance;
    const radios = radiosOf(fixture.nativeElement);
    expect(radios[0].checked).toBe(true);

    radios[1].click();
    radios[1].dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(form.getRawValue()).toEqual({ mode: 'manual' });
    expect(form.controls.mode.touched).toBe(true);

    form.setValue({ mode: 'auto' });
    await fixture.whenStable();
    expect(radios[0].checked).toBe(true);

    form.disable();
    await fixture.whenStable();
    expect(radios.every((r) => r.disabled)).toBe(true);
  });

  it('binds a signal form field with [formField]', async () => {
    const fixture = TestBed.createComponent(SignalHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const radios = radiosOf(fixture.nativeElement);
    expect(radios[0].checked).toBe(true);

    radios[1].click();
    radios[1].dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await fixture.whenStable();
    expect(host.model()).toEqual({ mode: 'manual' });
    expect(host.f.mode().touched()).toBe(true);
  });

  it('is what bx-language-switch draws', () => {
    const fixture = TestBed.createComponent(BxLanguageSwitch);
    fixture.detectChanges();
    expect(radiosOf(fixture.nativeElement).map((r) => r.value)).toEqual(['en', 'it']);
  });
});
