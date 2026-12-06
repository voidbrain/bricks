import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { BxCheckbox, BxInput, INPUT_TYPES } from './public-api';

@Component({
  imports: [BxInput],
  template: `
    <bx-input
      type="date"
      ariaLabel="Start date"
      [(value)]="date"
      min="2026-01-01"
      max="2026-12-31"
    />
    <bx-input
      type="time"
      ariaLabel="Start time"
      [(value)]="time"
      min="06:00"
      max="22:00"
      [step]="900"
    />
    <bx-input
      type="number"
      ariaLabel="Dose"
      [(value)]="dose"
      [min]="0"
      [max]="100"
      [step]="0.5"
    />
  `,
})
class DateTimeInputHost {
  readonly date = signal('2026-06-15');
  readonly time = signal('08:30');
  readonly dose = signal('12.5');
}

@Component({
  imports: [ReactiveFormsModule, BxCheckbox],
  template: `
    <form [formGroup]="form">
      <bx-checkbox
        formControlName="active"
        inputId="active-box"
        name="active"
        ariaDescribedBy="active-hint"
        [invalid]="invalid()"
        (touch)="touched.set(true)"
      >
        Active schedule
      </bx-checkbox>
    </form>
  `,
})
class ReactiveCheckboxHost {
  readonly invalid = signal(false);
  readonly touched = signal(false);
  readonly form = new FormGroup({
    active: new FormControl(false, { nonNullable: true }),
  });
}

@Component({
  imports: [FormField, BxCheckbox],
  template: `
    <bx-checkbox [formField]="f.enabled" ariaLabel="Enabled">Enabled</bx-checkbox>
  `,
})
class SignalCheckboxHost {
  readonly model = signal({ enabled: true });
  readonly f = form(this.model);
}

describe('date/time inputs and bx-checkbox (F-008-T03)', () => {
  it('INPUT_TYPES includes date and time and bx-input forwards min, max and step', async () => {
    expect(INPUT_TYPES).toContain('date');
    expect(INPUT_TYPES).toContain('time');

    const fixture = TestBed.createComponent(DateTimeInputHost);
    await fixture.whenStable();
    const inputs = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('bx-input input'),
    );
    expect(inputs.length).toBe(3);

    expect(inputs[0].type).toBe('date');
    expect(inputs[0].value).toBe('2026-06-15');
    expect(inputs[0].getAttribute('min')).toBe('2026-01-01');
    expect(inputs[0].getAttribute('max')).toBe('2026-12-31');
    expect(inputs[0].getAttribute('step')).toBeNull();

    expect(inputs[1].type).toBe('time');
    expect(inputs[1].value).toBe('08:30');
    expect(inputs[1].getAttribute('min')).toBe('06:00');
    expect(inputs[1].getAttribute('max')).toBe('22:00');
    expect(inputs[1].getAttribute('step')).toBe('900');

    expect(inputs[2].type).toBe('number');
    expect(inputs[2].getAttribute('min')).toBe('0');
    expect(inputs[2].getAttribute('max')).toBe('100');
    expect(inputs[2].getAttribute('step')).toBe('0.5');

    inputs[0].value = '2026-07-01';
    inputs[0].dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(fixture.componentInstance.date()).toBe('2026-07-01');
  });

  it('bx-checkbox reads and writes a reactive form, forwards attributes and respects disabled/invalid', async () => {
    const fixture = TestBed.createComponent(ReactiveCheckboxHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'bx-checkbox input[type="checkbox"]',
    )!;

    expect(input).toBeTruthy();
    expect(input.checked).toBe(false);
    expect(input.id).toBe('active-box');
    expect(input.name).toBe('active');
    expect(input.getAttribute('aria-describedby')).toBe('active-hint');
    expect(input.getAttribute('aria-invalid')).toBeNull();

    input.checked = true;
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.form.getRawValue()).toEqual({ active: true });

    input.dispatchEvent(new Event('blur'));
    expect(host.touched()).toBe(true);
    expect(host.form.controls.active.touched).toBe(true);

    host.invalid.set(true);
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');

    host.form.setValue({ active: false });
    await fixture.whenStable();
    expect(input.checked).toBe(false);

    host.form.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
    input.checked = true;
    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.form.getRawValue()).toEqual({ active: false });
  });

  it('bx-checkbox binds a signal form field with [formField]', async () => {
    const fixture = TestBed.createComponent(SignalCheckboxHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      'bx-checkbox input[type="checkbox"]',
    )!;

    expect(input.checked).toBe(true);
    expect(input.getAttribute('aria-label')).toBe('Enabled');

    input.checked = false;
    input.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.model()).toEqual({ enabled: false });
    expect(host.f.enabled().touched()).toBe(true);
  });
});
