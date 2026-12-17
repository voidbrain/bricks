import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { BxInput, BxSelect, BxToggle, type SelectOption } from './public-api';

@Component({
  imports: [ReactiveFormsModule, BxInput, BxSelect, BxToggle],
  template: `
    <form [formGroup]="form">
      <bx-input ariaLabel="Callsign" formControlName="callsign" />
      <bx-select ariaLabel="Channel" [options]="channels" formControlName="channel" />
      <bx-toggle formControlName="relay">Telemetry relay</bx-toggle>
    </form>
  `,
})
class ReactiveHost {
  readonly channels: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Channel 1' },
    { value: 'ch-2', label: 'Channel 2' },
  ];
  readonly form = new FormGroup({
    callsign: new FormControl('relay-01', { nonNullable: true }),
    channel: new FormControl('ch-2', { nonNullable: true }),
    relay: new FormControl(false, { nonNullable: true }),
  });
}

@Component({
  imports: [FormField, BxInput, BxToggle],
  template: `
    <bx-input ariaLabel="Callsign" [formField]="f.callsign" />
    <bx-toggle [formField]="f.relay">Telemetry relay</bx-toggle>
  `,
})
class SignalFormHost {
  readonly model = signal({ callsign: 'relay-01', relay: false });
  readonly f = form(this.model);
}

describe('form primitives with Angular forms (F-003-T01)', () => {
  it('bx-input, bx-select and bx-toggle read and write a reactive form', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-input input')!;
    const select = el.querySelector<HTMLSelectElement>('bx-select select')!;
    const sw = el.querySelector<HTMLButtonElement>('bx-toggle button')!;

    expect(input.value).toBe('relay-01');
    expect(select.value).toBe('ch-2');
    expect(sw.getAttribute('aria-checked')).toBe('false');

    input.value = 'relay-07';
    input.dispatchEvent(new Event('input'));
    select.value = 'ch-1';
    select.dispatchEvent(new Event('change'));
    sw.click();
    await fixture.whenStable();
    expect(host.form.getRawValue()).toEqual({ callsign: 'relay-07', channel: 'ch-1', relay: true });

    input.dispatchEvent(new Event('blur'));
    expect(host.form.controls.callsign.touched).toBe(true);

    host.form.setValue({ callsign: 'relay-09', channel: 'ch-2', relay: false });
    await fixture.whenStable();
    expect(input.value).toBe('relay-09');
    expect(select.value).toBe('ch-2');
    expect(sw.getAttribute('aria-checked')).toBe('false');

    host.form.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
    expect(select.disabled).toBe(true);
    expect(sw.disabled).toBe(true);
  });

  it('bx-input and bx-toggle bind a signal form field with [formField]', async () => {
    const fixture = TestBed.createComponent(SignalFormHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-input input')!;
    const sw = el.querySelector<HTMLButtonElement>('bx-toggle button')!;
    expect(input.value).toBe('relay-01');

    input.value = 'relay-05';
    input.dispatchEvent(new Event('input'));
    sw.click();
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.model()).toEqual({ callsign: 'relay-05', relay: true });
    expect(host.f.callsign().touched()).toBe(true);
  });
});

@Component({
  imports: [BxInput, BxSelect],
  template: `
    <bx-input class="dose" ariaLabel="Dose" type="number" inputMode="decimal" [(value)]="dose" />
    <bx-input class="code" ariaLabel="Code" type="number" [(value)]="code" />
    <bx-select ariaLabel="Interval" [options]="intervals" [(value)]="interval" />
  `,
})
class NumberHost {
  readonly dose = signal<number | null>(2.5);
  readonly code = signal('12');
  readonly interval = signal<number | null>(6);
  readonly intervals: readonly SelectOption<number | null>[] = [
    { value: null, label: 'None' },
    { value: 6, label: 'Every 6 h' },
    { value: 12, label: 'Every 12 h' },
  ];
}

describe('bx-input and bx-select numbers and empty values (F-077-T01)', () => {
  it('a number input bound to a number gives numbers, null when emptied, and takes inputmode', async () => {
    const fixture = TestBed.createComponent(NumberHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    const dose = el.querySelector<HTMLInputElement>('.dose input')!;
    expect(dose.value).toBe('2.5');
    expect(dose.getAttribute('inputmode')).toBe('decimal');
    expect(el.querySelector('.code input')!.hasAttribute('inputmode')).toBe(false);

    dose.value = '3.75';
    dose.dispatchEvent(new Event('input'));
    expect(host.dose()).toBe(3.75);
    dose.value = '';
    dose.dispatchEvent(new Event('input'));
    expect(host.dose()).toBeNull();
    await fixture.whenStable();
    expect(dose.value).toBe('');
  });

  it('a number input bound to a string keeps giving strings', async () => {
    const fixture = TestBed.createComponent(NumberHost);
    await fixture.whenStable();
    const code = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '.code input',
    )!;
    code.value = '42';
    code.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.code()).toBe('42');
  });

  it('bx-select gives back the chosen option’s own number or null', async () => {
    const fixture = TestBed.createComponent(NumberHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const select = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(
      'bx-select select',
    )!;
    expect(select.selectedOptions[0]!.textContent!.trim()).toBe('Every 6 h');

    select.selectedIndex = 2;
    select.dispatchEvent(new Event('change'));
    expect(host.interval()).toBe(12);
    await fixture.whenStable();
    select.selectedIndex = 0;
    select.dispatchEvent(new Event('change'));
    expect(host.interval()).toBeNull();
    await fixture.whenStable();
    expect(select.selectedOptions[0]!.textContent!.trim()).toBe('None');

    host.interval.set(6);
    await fixture.whenStable();
    expect(select.selectedOptions[0]!.textContent!.trim()).toBe('Every 6 h');
  });
});
