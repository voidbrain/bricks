import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxFormField } from './form-field';
import { BxInput } from './input';
import { BxSelect, type SelectOption } from './select';

@Component({
  imports: [BxFormField, BxInput],
  template: `
    <bx-form-field label="Station code" [hint]="hint()" [error]="error()" [required]="required()">
      <bx-input />
    </bx-form-field>
  `,
})
class Host {
  readonly hint = signal('');
  readonly error = signal('');
  readonly required = signal(false);
}

@Component({
  imports: [BxFormField, BxSelect],
  template: `
    <bx-form-field label="Channel" hint="The relay listens here." error="Pick a channel.">
      <bx-select [options]="options" />
    </bx-form-field>
  `,
})
class SelectHost {
  readonly options: readonly SelectOption[] = [{ value: 'ch-1', label: 'Primary channel' }];
}

@Component({
  imports: [BxFormField, BxInput],
  template: `
    <bx-form-field label="First" hint="One."><bx-input /></bx-form-field>
    <bx-form-field label="Second" hint="Two."><bx-input /></bx-form-field>
  `,
})
class PairHost {}

@Component({
  imports: [BxFormField],
  template: `<bx-form-field label="Empty" hint="No control here.">Plain text</bx-form-field>`,
})
class ControllessHost {}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const control = () => el.querySelector('input')!;
  return { fixture, el, control };
}

describe('BxFormField (F-003-T02)', () => {
  it('wraps the control in a label carrying the label text', () => {
    const { el, control } = setup();
    const label = el.querySelector('label')!;
    expect(label.textContent).toContain('Station code');
    expect(label.contains(control())).toBe(true);
    expect(el.querySelector('.bx-form-field-hint')).toBeNull();
    expect(el.querySelector('.bx-form-field-error')).toBeNull();
    expect(control().hasAttribute('aria-describedby')).toBe(false);
    expect(control().hasAttribute('aria-invalid')).toBe(false);
    expect(control().hasAttribute('aria-required')).toBe(false);
  });

  it('links the hint to the control with aria-describedby', () => {
    const { fixture, el, control } = setup();
    fixture.componentInstance.hint.set('Letters and digits, up to 12 characters.');
    fixture.detectChanges();
    const hint = el.querySelector('.bx-form-field-hint')!;
    expect(hint.textContent).toContain('Letters and digits');
    expect(hint.id).toBeTruthy();
    expect(control().getAttribute('aria-describedby')).toBe(hint.id);
    expect(control().hasAttribute('aria-invalid')).toBe(false);
  });

  it('an error is announced, linked after the hint and marks the control invalid', () => {
    const { fixture, el, control } = setup();
    fixture.componentInstance.hint.set('A number from 1 to 65535.');
    fixture.componentInstance.error.set('Enter a number between 1 and 65535.');
    fixture.detectChanges();
    const hint = el.querySelector('.bx-form-field-hint')!;
    const error = el.querySelector('.bx-form-field-error')!;
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent).toContain('Enter a number');
    expect(control().getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
    expect(control().getAttribute('aria-invalid')).toBe('true');
  });

  it('an error alone is linked without a hint', () => {
    const { fixture, el, control } = setup();
    fixture.componentInstance.error.set('Required value.');
    fixture.detectChanges();
    const error = el.querySelector('.bx-form-field-error')!;
    expect(control().getAttribute('aria-describedby')).toBe(error.id);
    expect(control().getAttribute('aria-invalid')).toBe('true');
  });

  it('required marks the control and shows a marker hidden from screen readers', () => {
    const { fixture, el, control } = setup();
    fixture.componentInstance.required.set(true);
    fixture.detectChanges();
    expect(control().getAttribute('aria-required')).toBe('true');
    const marker = el.querySelector('.bx-form-field-required')!;
    expect(marker.getAttribute('aria-hidden')).toBe('true');
    expect(marker.textContent).toBe('*');
  });

  it('clearing hint, error and required removes the text and the wiring', () => {
    const { fixture, el, control } = setup();
    fixture.componentInstance.hint.set('A hint.');
    fixture.componentInstance.error.set('An error.');
    fixture.componentInstance.required.set(true);
    fixture.detectChanges();
    expect(control().getAttribute('aria-invalid')).toBe('true');
    fixture.componentInstance.hint.set('');
    fixture.componentInstance.error.set('');
    fixture.componentInstance.required.set(false);
    fixture.detectChanges();
    expect(el.querySelector('.bx-form-field-hint')).toBeNull();
    expect(el.querySelector('.bx-form-field-error')).toBeNull();
    expect(el.querySelector('.bx-form-field-required')).toBeNull();
    expect(control().hasAttribute('aria-describedby')).toBe(false);
    expect(control().hasAttribute('aria-invalid')).toBe(false);
    expect(control().hasAttribute('aria-required')).toBe(false);
  });

  it('wires a select control the same way', () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const select = el.querySelector('select')!;
    const hint = el.querySelector('.bx-form-field-hint')!;
    const error = el.querySelector('.bx-form-field-error')!;
    expect(select.closest('label')).not.toBeNull();
    expect(select.getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
    expect(select.getAttribute('aria-invalid')).toBe('true');
  });

  it('two fields generate distinct hint and error ids', () => {
    const fixture = TestBed.createComponent(PairHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const hints = Array.from(el.querySelectorAll('.bx-form-field-hint')).map((node) => node.id);
    expect(hints).toHaveLength(2);
    expect(new Set(hints).size).toBe(2);
    const controls = Array.from(el.querySelectorAll('input'));
    expect(controls[0]!.getAttribute('aria-describedby')).toBe(hints[0]);
    expect(controls[1]!.getAttribute('aria-describedby')).toBe(hints[1]);
  });

  it('fills the height of its row: label on top, control at the bottom (F-003-T11)', () => {
    const fixture = TestBed.createComponent(PairHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const host = getComputedStyle(el.querySelector('bx-form-field')!);
    expect(host.display).toBe('flex');
    expect(host.flexDirection).toBe('column');
    const field = getComputedStyle(el.querySelector('.bx-form-field-field')!);
    expect(field.flexGrow).toBe('1');
    const label = getComputedStyle(el.querySelector('.bx-form-field-label')!);
    expect(label.flexGrow).toBe('1');
    expect(label.justifyContent).toBe('space-between');
  });

  it('a select and an input share one control height (F-003-T11)', () => {
    const inputFixture = TestBed.createComponent(Host);
    inputFixture.detectChanges();
    const selectFixture = TestBed.createComponent(SelectHost);
    selectFixture.detectChanges();
    const input = getComputedStyle(inputFixture.nativeElement.querySelector('input'));
    const select = getComputedStyle(selectFixture.nativeElement.querySelector('select'));
    expect(input.getPropertyValue('block-size')).toBe('36px');
    expect(select.getPropertyValue('block-size')).toBe('36px');
  });

  it('renders label and hint without wiring when no control is projected', () => {
    const fixture = TestBed.createComponent(ControllessHost);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('label')!.textContent).toContain('Empty');
    expect(el.querySelector('.bx-form-field-hint')!.textContent).toContain('No control here.');
  });
});
