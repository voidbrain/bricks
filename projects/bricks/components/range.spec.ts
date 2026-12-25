import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { describe, expect, it } from 'vitest';
import { BxRange } from './public-api';

@Component({
  imports: [BxRange],
  template: `
    <bx-range
      [label]="label()"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [unit]="unit()"
      [disabled]="disabled()"
      inputId="throttle-slider"
      name="throttle"
      ariaDescribedBy="throttle-hint"
      [(value)]="value"
      (committed)="committed.update((all) => [...all, $event])"
      (touch)="touched.set(true)"
    />
  `,
})
class RangeHost {
  readonly label = signal('Throttle limit');
  readonly min = signal(0);
  readonly max = signal(100);
  readonly step = signal(5);
  readonly unit = signal('%');
  readonly disabled = signal(false);
  readonly value = signal(75);
  readonly committed = signal<readonly number[]>([]);
  readonly touched = signal(false);
}

@Component({
  imports: [BxRange],
  template: `
    <bx-range
      label="Camera angle"
      min="-180"
      max="180"
      step="5"
      unit="°"
      [(value)]="angle"
    />
  `,
})
class WideRangeHost {
  readonly angle = signal(135);
}

@Component({
  imports: [ReactiveFormsModule, BxRange],
  template: `
    <form [formGroup]="form">
      <bx-range label="Gain" [min]="0" [max]="100" [step]="1" unit="%" formControlName="gain" />
    </form>
  `,
})
class ReactiveRangeHost {
  readonly form = new FormGroup({
    gain: new FormControl(40, { nonNullable: true }),
  });
}

@Component({
  imports: [FormField, BxRange],
  template: `
    <bx-range label="Damping" unit="ms" [formField]="f.damping" />
  `,
})
class SignalRangeHost {
  readonly model = signal({ damping: 20 });
  readonly f = form(this.model);
}

function setup(change?: (host: RangeHost) => void) {
  const fixture = TestBed.createComponent(RangeHost);
  change?.(fixture.componentInstance);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector<HTMLInputElement>('bx-range input[type="range"]')!;
  const valueEl = el.querySelector<HTMLElement>('.bx-range-value')!;
  return { fixture, host: fixture.componentInstance, el, input, valueEl };
}

describe('bx-range (F-094-T05)', () => {
  it('renders a labelled native range input with min, max, step, attributes and unit', () => {
    const { el, input, valueEl } = setup();
    const label = el.querySelector('label')!;
    expect(label.contains(input)).toBe(true);
    expect(el.querySelector('.bx-range-label')!.textContent!.trim()).toBe('Throttle limit');
    expect(input.type).toBe('range');
    expect(input.id).toBe('throttle-slider');
    expect(input.name).toBe('throttle');
    expect(input.getAttribute('aria-describedby')).toBe('throttle-hint');
    expect(input.getAttribute('min')).toBe('0');
    expect(input.getAttribute('max')).toBe('100');
    expect(input.getAttribute('step')).toBe('5');
    expect(input.value).toBe('75');
    expect(valueEl.textContent!.trim()).toBe('75 %');
    expect(valueEl.getAttribute('aria-hidden')).toBe('true');
    expect(input.getAttribute('aria-valuetext')).toBe('75 %');
  });

  it('shows the plain number and omits aria-valuetext when no unit is given', () => {
    const { input, valueEl } = setup((h) => {
      h.unit.set('');
      h.value.set(42);
    });
    expect(valueEl.textContent!.trim()).toBe('42');
    expect(input.getAttribute('aria-valuetext')).toBeNull();
  });

  it('keeps an initial value above 100 when min, max and step are set as attributes', () => {
    const fixture = TestBed.createComponent(WideRangeHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    expect(input.getAttribute('min')).toBe('-180');
    expect(input.getAttribute('max')).toBe('180');
    expect(input.getAttribute('step')).toBe('5');
    expect(input.value).toBe('135');
    expect(input.getAttribute('aria-valuetext')).toBe('135 °');
  });

  it('emits value while sliding and committed once when sliding ends', () => {
    const { fixture, host, input, valueEl } = setup();
    input.value = '80';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.value()).toBe(80);
    expect(host.committed()).toEqual([]);
    expect(valueEl.textContent!.trim()).toBe('80 %');
    expect(input.getAttribute('aria-valuetext')).toBe('80 %');

    input.value = '85';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(host.value()).toBe(85);
    expect(host.committed()).toEqual([]);

    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.committed()).toEqual([85]);

    input.value = '90';
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.value()).toBe(90);
    expect(host.committed()).toEqual([85, 90]);
  });

  it('follows host updates to the bound value and emits touch on blur', () => {
    const { fixture, host, input, valueEl } = setup();
    host.value.set(30);
    fixture.detectChanges();
    expect(input.value).toBe('30');
    expect(valueEl.textContent!.trim()).toBe('30 %');
    expect(input.getAttribute('aria-valuetext')).toBe('30 %');

    input.dispatchEvent(new Event('blur'));
    expect(host.touched()).toBe(true);
  });

  it('disables the native input and ignores events when disabled', () => {
    const { fixture, host, el, input } = setup((h) => h.disabled.set(true));
    expect(input.disabled).toBe(true);
    expect(el.querySelector('label')!.classList).toContain('bx-range-disabled');

    input.value = '20';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(host.value()).toBe(75);
    expect(host.committed()).toEqual([]);
  });

  it('reads and writes a reactive form control', async () => {
    const fixture = TestBed.createComponent(ReactiveRangeHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'bx-range input[type="range"]',
    )!;
    expect(input.value).toBe('40');

    input.value = '65';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.form.getRawValue()).toEqual({ gain: 65 });
    expect(host.form.controls.gain.touched).toBe(true);

    host.form.setValue({ gain: 15 });
    await fixture.whenStable();
    expect(input.value).toBe('15');

    host.form.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });

  it('binds a signal form field with [formField]', async () => {
    const fixture = TestBed.createComponent(SignalRangeHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'bx-range input[type="range"]',
    )!;
    expect(input.value).toBe('20');

    input.value = '35';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.model()).toEqual({ damping: 35 });
    expect(host.f.damping().touched()).toBe(true);
  });
});
