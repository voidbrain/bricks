import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { COMPONENT_TOKENS } from '@voidbrain/bricks/tokens';
import {
  BxCheckbox,
  BxFormField,
  BxInput,
  BxSelect,
  type ButtonSize,
  type SelectOption,
} from './public-api';

@Component({
  imports: [BxInput, BxSelect, BxCheckbox],
  template: `
    <bx-input class="default-input" ariaLabel="Default code" [(value)]="defaultText" />
    <bx-input
      class="compact-input"
      [size]="size()"
      ariaLabel="Compact code"
      [(value)]="compactText"
      [invalid]="invalid()"
      [disabled]="disabled()"
      (touch)="inputTouched.set(true)"
    />
    <bx-select class="default-select" ariaLabel="Default channel" [options]="channels" />
    <bx-select
      class="compact-select"
      [size]="size()"
      ariaLabel="Compact channel"
      [options]="channels"
      [(value)]="channel"
      [invalid]="invalid()"
      [disabled]="disabled()"
      (touch)="selectTouched.set(true)"
    />
    <bx-checkbox class="default-checkbox">Default option</bx-checkbox>
    <bx-checkbox
      class="compact-checkbox"
      [size]="size()"
      [(checked)]="checked"
      [invalid]="invalid()"
      [disabled]="disabled()"
      (touch)="checkboxTouched.set(true)"
    >
      Snap to grid
    </bx-checkbox>
  `,
})
class CompactHost {
  readonly size = signal<ButtonSize>('sm');
  readonly defaultText = signal('A-1');
  readonly compactText = signal('B-2');
  readonly channel = signal('ch-1');
  readonly checked = signal(false);
  readonly invalid = signal(false);
  readonly disabled = signal(false);
  readonly inputTouched = signal(false);
  readonly selectTouched = signal(false);
  readonly checkboxTouched = signal(false);
  readonly channels: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Primary channel' },
    { value: 'ch-2', label: 'Backup channel' },
  ];
}

@Component({
  imports: [BxFormField, BxInput, BxSelect],
  template: `
    <bx-form-field
      class="compact-input-field"
      label="Port"
      hint="A number from 1 to 65535."
      [error]="error()"
      [required]="true"
    >
      <bx-input size="sm" value="bad-port" />
    </bx-form-field>
    <bx-form-field
      class="compact-select-field"
      label="Channel"
      hint="The relay listens here."
      [error]="error()"
    >
      <bx-select size="sm" [options]="channels" />
    </bx-form-field>
  `,
})
class CompactFormFieldHost {
  readonly error = signal('Enter a valid port.');
  readonly channels: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Primary channel' },
    { value: 'ch-2', label: 'Backup channel' },
  ];
}

@Component({
  imports: [ReactiveFormsModule, FormField, BxCheckbox],
  template: `
    <form [formGroup]="reactive">
      <bx-checkbox size="sm" formControlName="snap">Snap</bx-checkbox>
    </form>
    <bx-checkbox class="signal-box" size="sm" [formField]="signalForm.keep">Keep</bx-checkbox>
  `,
})
class CompactCheckboxFormsHost {
  readonly reactive = new FormGroup({
    snap: new FormControl(false, { nonNullable: true }),
  });
  readonly model = signal({ keep: true });
  readonly signalForm = form(this.model);
}

describe('compact controls (F-094-T03)', () => {
  it('registers --bx-control-height-sm as a shared component token', () => {
    expect(COMPONENT_TOKENS).toContain('--bx-control-height-sm');
  });

  it('defaults input, select and checkbox to md and sets data-size="sm"', async () => {
    const fixture = TestBed.createComponent(CompactHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const defaultInput = el.querySelector<HTMLInputElement>('.default-input input')!;
    const compactInput = el.querySelector<HTMLInputElement>('.compact-input input')!;
    const defaultSelect = el.querySelector<HTMLSelectElement>('.default-select select')!;
    const compactSelect = el.querySelector<HTMLSelectElement>('.compact-select select')!;
    const defaultCheckbox = el.querySelector<HTMLLabelElement>('.default-checkbox label')!;
    const compactCheckbox = el.querySelector<HTMLLabelElement>('.compact-checkbox label')!;

    expect(defaultInput.getAttribute('data-size')).toBe('md');
    expect(compactInput.getAttribute('data-size')).toBe('sm');
    expect(defaultSelect.getAttribute('data-size')).toBe('md');
    expect(compactSelect.getAttribute('data-size')).toBe('sm');
    expect(defaultCheckbox.getAttribute('data-size')).toBe('md');
    expect(compactCheckbox.getAttribute('data-size')).toBe('sm');

    fixture.componentInstance.size.set('md');
    await fixture.whenStable();
    expect(compactInput.getAttribute('data-size')).toBe('md');
    expect(compactSelect.getAttribute('data-size')).toBe('md');
    expect(compactCheckbox.getAttribute('data-size')).toBe('md');
  });

  it('keeps two-way binding, touch, invalid and disabled working in size="sm"', async () => {
    const fixture = TestBed.createComponent(CompactHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;

    const input = el.querySelector<HTMLInputElement>('.compact-input input')!;
    const select = el.querySelector<HTMLSelectElement>('.compact-select select')!;
    const checkbox = el.querySelector<HTMLInputElement>('.compact-checkbox input')!;

    input.value = 'C-3';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    select.value = 'ch-2';
    select.dispatchEvent(new Event('change'));
    select.dispatchEvent(new Event('blur'));
    checkbox.checked = true;
    checkbox.dispatchEvent(new Event('change'));
    checkbox.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(host.compactText()).toBe('C-3');
    expect(host.channel()).toBe('ch-2');
    expect(host.checked()).toBe(true);
    expect(host.inputTouched()).toBe(true);
    expect(host.selectTouched()).toBe(true);
    expect(host.checkboxTouched()).toBe(true);

    host.invalid.set(true);
    await fixture.whenStable();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(checkbox.getAttribute('aria-invalid')).toBe('true');

    host.disabled.set(true);
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
    expect(select.disabled).toBe(true);
    expect(checkbox.disabled).toBe(true);
  });

  it('wires hint, error and required inside bx-form-field for sm input and select', async () => {
    const fixture = TestBed.createComponent(CompactFormFieldHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const inputField = el.querySelector('.compact-input-field')!;
    const input = inputField.querySelector<HTMLInputElement>('input')!;
    const inputHint = inputField.querySelector('.bx-form-field-hint')!;
    const inputError = inputField.querySelector('.bx-form-field-error')!;

    expect(input.getAttribute('data-size')).toBe('sm');
    expect(input.getAttribute('aria-describedby')).toBe(`${inputHint.id} ${inputError.id}`);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(inputError.getAttribute('role')).toBe('alert');

    const selectField = el.querySelector('.compact-select-field')!;
    const select = selectField.querySelector<HTMLSelectElement>('select')!;
    const selectHint = selectField.querySelector('.bx-form-field-hint')!;
    const selectError = selectField.querySelector('.bx-form-field-error')!;

    expect(select.getAttribute('data-size')).toBe('sm');
    expect(select.getAttribute('aria-describedby')).toBe(`${selectHint.id} ${selectError.id}`);
    expect(select.getAttribute('aria-invalid')).toBe('true');

    fixture.componentInstance.error.set('');
    await fixture.whenStable();
    expect(input.getAttribute('aria-describedby')).toBe(inputHint.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(select.getAttribute('aria-describedby')).toBe(selectHint.id);
    expect(select.hasAttribute('aria-invalid')).toBe(false);
  });

  it('binds a compact bx-checkbox with reactive and signal forms', async () => {
    const fixture = TestBed.createComponent(CompactCheckboxFormsHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;

    const reactiveInput = el.querySelector<HTMLInputElement>('form bx-checkbox input')!;
    const signalInput = el.querySelector<HTMLInputElement>('.signal-box input')!;

    reactiveInput.checked = true;
    reactiveInput.dispatchEvent(new Event('change'));
    signalInput.checked = false;
    signalInput.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(host.reactive.getRawValue()).toEqual({ snap: true });
    expect(host.model()).toEqual({ keep: false });
  });
});
