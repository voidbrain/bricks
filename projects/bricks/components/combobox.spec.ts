import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import {
  BxCombobox,
  BxSelect,
  type ComboboxOption,
  type ComboboxSort,
  type SelectOption,
} from './public-api';

@Component({
  imports: [BxSelect],
  template: `
    <bx-select id="grouped" ariaLabel="Grouped models" [options]="grouped" [(value)]="selected" />
    <bx-select id="flat" ariaLabel="Flat models" [options]="flat" [(value)]="flatSelected" />
  `,
})
class GroupedSelectHost {
  readonly selected = signal('alpha-7b');
  readonly flatSelected = signal('ch-1');
  readonly grouped: readonly SelectOption[] = [
    { value: 'alpha-7b', label: 'Alpha 7B', group: 'General' },
    { value: 'coder-14b', label: 'Coder 14B', group: 'Coding' },
    { value: 'beta-12b', label: 'Beta 12B', group: 'General' },
    { value: 'off', label: 'Disabled' },
  ];
  readonly flat: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Channel 1' },
    { value: 'ch-2', label: 'Channel 2' },
  ];
}

@Component({
  imports: [BxCombobox],
  template: `
    <bx-combobox
      inputId="model-pick"
      ariaLabel="Model"
      [options]="options"
      [(value)]="selected"
      [(sort)]="sort"
      emptyText="No matching models"
    />
  `,
})
class ComboboxHost {
  readonly selected = signal('alpha-7b');
  readonly sort = signal<ComboboxSort>('given');
  readonly options: readonly ComboboxOption[] = [
    { value: 'zeta-4b', label: 'Zeta 4B', group: 'General', rank: 60, hint: '4B · 60%' },
    { value: 'alpha-7b', label: 'Alpha 7B', group: 'General', rank: 85, hint: '7B · 85%' },
    { value: 'dev-14b', label: 'Dev 14B', group: 'Coding', rank: 92, hint: '14B · 92%' },
    { value: 'code-3b', label: 'Code 3B', group: 'Coding', rank: 70, hint: '3B · 70%' },
    { value: 'beta-draft', label: 'Beta Draft', group: 'Coding', disabled: true, hint: 'offline' },
  ];
}

@Component({
  imports: [ReactiveFormsModule, FormField, BxCombobox],
  template: `
    <form [formGroup]="reactiveForm">
      <bx-combobox ariaLabel="Reactive model" [options]="options" formControlName="model" />
    </form>
    <bx-combobox ariaLabel="Signal model" [options]="options" [formField]="sigForm.model" />
  `,
})
class ComboboxFormsHost {
  readonly options: readonly ComboboxOption[] = [
    { value: 'alpha-7b', label: 'Alpha 7B', group: 'General', rank: 80 },
    { value: 'dev-14b', label: 'Dev 14B', group: 'Coding', rank: 95 },
  ];
  readonly reactiveForm = new FormGroup({
    model: new FormControl('alpha-7b', { nonNullable: true }),
  });
  readonly sigModel = signal({ model: 'dev-14b' });
  readonly sigForm = form(this.sigModel);
}

describe('bx-select option groups (F-018-T01)', () => {
  it('renders optgroups in first-seen group order and keeps flat selects unchanged', async () => {
    const fixture = TestBed.createComponent(GroupedSelectHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    const groupedSelect = el.querySelector<HTMLSelectElement>('#grouped select')!;
    const optgroups = Array.from(groupedSelect.querySelectorAll('optgroup'));
    expect(optgroups.map((g) => g.label)).toEqual(['General', 'Coding']);
    expect(Array.from(optgroups[0]!.querySelectorAll('option')).map((o) => o.value)).toEqual([
      'alpha-7b',
      'beta-12b',
    ]);
    expect(Array.from(optgroups[1]!.querySelectorAll('option')).map((o) => o.value)).toEqual([
      'coder-14b',
    ]);
    // Ungrouped option still rendered directly in select
    const directOptions = Array.from(groupedSelect.children).filter(
      (child) => child.tagName === 'OPTION',
    ) as HTMLOptionElement[];
    expect(directOptions.map((o) => o.value)).toEqual(['off']);

    const flatSelect = el.querySelector<HTMLSelectElement>('#flat select')!;
    expect(flatSelect.querySelectorAll('optgroup').length).toBe(0);
    expect(flatSelect.options.length).toBe(2);
  });
});

describe('bx-combobox popup overlay (B-002)', () => {
  it('takes the open popup out of flow so opening it cannot move the page', async () => {
    const fixture = TestBed.createComponent(ComboboxHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-combobox input[role="combobox"]')!;
    input.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    const popup = el.querySelector<HTMLElement>('bx-combobox .bx-combobox-popup')!;
    expect(getComputedStyle(popup).position).toBe('absolute');
  });
});

describe('bx-combobox groups, filter, sort and forms (F-018-T02)', () => {
  it('filters by label and group, skips group headers on arrow keys, selects with Enter, and closes with Escape', async () => {
    const fixture = TestBed.createComponent(ComboboxHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-combobox input[role="combobox"]')!;

    expect(input.getAttribute('aria-autocomplete')).toBe('list');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Alpha 7B');

    // Open with ArrowDown: groups rendered as role="group" with non-selectable headings
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');

    const groups = Array.from(el.querySelectorAll('bx-listbox [role="group"]'));
    expect(groups.length).toBe(2);
    const options = Array.from(el.querySelectorAll('bx-listbox [role="option"]'));
    expect(options.length).toBe(5);
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0]!.id);

    // Filter by group name ("coding")
    input.value = 'coding';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const codingOptions = Array.from(el.querySelectorAll('bx-listbox [role="option"]'));
    expect(
      codingOptions.map((o) => o.querySelector('.bx-listbox-label')?.textContent?.trim()),
    ).toEqual(['Dev 14B', 'Code 3B', 'Beta Draft']);

    // F-006-T20 changed this on purpose: the filter makes its first match (Dev 14B) active, so one ArrowDown moves to
    // the second (Code 3B, past the group header) and Enter selects it
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true }));
    await fixture.whenStable();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();

    expect(fixture.componentInstance.selected()).toBe('code-3b');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Code 3B');

    // Empty filter state
    input.value = 'nonexistent-xyz';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.textContent).toContain('No matching models');

    // Escape closes and restores selected option label
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Code 3B');
  });

  it('sorts options by given order, alphabetically, and by rank (highest first)', async () => {
    const fixture = TestBed.createComponent(ComboboxHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-combobox input[role="combobox"]')!;
    input.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();

    const visibleLabels = () =>
      Array.from(el.querySelectorAll('bx-listbox [role="option"] .bx-listbox-label')).map((n) =>
        n.textContent?.trim(),
      );

    expect(visibleLabels()).toEqual(['Zeta 4B', 'Alpha 7B', 'Dev 14B', 'Code 3B', 'Beta Draft']);

    fixture.componentInstance.sort.set('alpha');
    await fixture.whenStable();
    expect(visibleLabels()).toEqual(['Alpha 7B', 'Zeta 4B', 'Beta Draft', 'Code 3B', 'Dev 14B']);

    fixture.componentInstance.sort.set('rank');
    await fixture.whenStable();
    expect(visibleLabels()).toEqual(['Alpha 7B', 'Zeta 4B', 'Dev 14B', 'Code 3B', 'Beta Draft']);
  });

  it('binds with ReactiveFormsModule and Signal Forms [formField]', async () => {
    const fixture = TestBed.createComponent(ComboboxFormsHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const inputs = fixture.nativeElement.querySelectorAll('bx-combobox input[role="combobox"]');
    const reactiveInput = inputs[0] as HTMLInputElement;
    const sigInput = inputs[1] as HTMLInputElement;

    expect(reactiveInput.value).toBe('Alpha 7B');
    expect(sigInput.value).toBe('Dev 14B');

    reactiveInput.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    const reactiveOptions = fixture.nativeElement
      .querySelectorAll('bx-combobox')[0]
      .querySelectorAll('[role="option"]');
    (reactiveOptions[1] as HTMLElement).click();
    await fixture.whenStable();
    expect(host.reactiveForm.getRawValue()).toEqual({ model: 'dev-14b' });

    reactiveInput.dispatchEvent(new Event('blur'));
    expect(host.reactiveForm.controls.model.touched).toBe(true);

    sigInput.dispatchEvent(new FocusEvent('focus'));
    await fixture.whenStable();
    const sigOptions = fixture.nativeElement
      .querySelectorAll('bx-combobox')[1]
      .querySelectorAll('[role="option"]');
    (sigOptions[0] as HTMLElement).click();
    sigInput.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.sigModel()).toEqual({ model: 'alpha-7b' });
    expect(host.sigForm.model().touched()).toBe(true);
  });
});

describe('bx-combobox matches option hints (F-018-T03)', () => {
  it('filters by an option hint too and highlights the match in label and hint', async () => {
    const fixture = TestBed.createComponent(ComboboxHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-combobox input[role="combobox"]')!;
    input.dispatchEvent(new Event('focus'));
    input.value = 'offline';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const options = Array.from(el.querySelectorAll('bx-listbox [role="option"]'));
    expect(options.map((o) => o.querySelector('.bx-listbox-label')?.textContent?.trim())).toEqual([
      'Beta Draft',
    ]);
    expect(options[0]!.querySelector('.bx-listbox-description mark')?.textContent).toBe('offline');

    input.value = '14b';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const dev = el.querySelector('bx-listbox [role="option"]')!;
    expect(dev.querySelector('.bx-listbox-label mark')?.textContent).toBe('14B');
    expect(dev.querySelector('.bx-listbox-description mark')?.textContent).toBe('14B');
    expect(dev.querySelector('.bx-listbox-label')?.textContent?.trim()).toBe('Dev 14B');
  });

  it('renders a hint as text, never markup', async () => {
    const fixture = TestBed.createComponent(ComboboxHost);
    Object.assign(fixture.componentInstance, {
      options: [{ value: 'x', label: 'Invented', hint: '<img src=x onerror=alert(1)> plain' }],
    });
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-combobox input[role="combobox"]')!;
    input.value = 'plain';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelector('bx-listbox img')).toBeNull();
    expect(el.querySelector('bx-listbox .bx-listbox-description')?.textContent).toContain('<img');
  });
});

describe('bx-combobox active option when the list opens (F-006-T20)', () => {
  const setup = async (selected: string) => {
    const fixture = TestBed.createComponent(ComboboxHost);
    fixture.componentInstance.selected.set(selected);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const input = el.querySelector<HTMLInputElement>('bx-combobox input[role="combobox"]')!;
    const optionId = (label: string) =>
      Array.from(el.querySelectorAll('bx-listbox [role="option"]')).find(
        (o) => o.querySelector('.bx-listbox-label')?.textContent?.trim() === label,
      )?.id;
    return { fixture, input, optionId };
  };

  it('marks the chosen option active when the list opens on focus, so Enter keeps it', async () => {
    const { fixture, input, optionId } = await setup('alpha-7b');
    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe(optionId('Alpha 7B'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('alpha-7b');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('marks the first enabled option active when nothing is chosen', async () => {
    const { fixture, input, optionId } = await setup('');
    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect(input.getAttribute('aria-activedescendant')).toBe(optionId('Zeta 4B'));
  });

  it('keeps the first match active while typing to filter, so Enter picks it', async () => {
    const { fixture, input, optionId } = await setup('alpha-7b');
    input.dispatchEvent(new Event('focus'));
    input.value = 'coding';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(input.getAttribute('aria-activedescendant')).toBe(optionId('Dev 14B'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('dev-14b');
  });

  it('picks from its own filtered list when Enter comes right after typing, with no render between (B-132-T01)', async () => {
    const { fixture, input } = await setup('alpha-7b');
    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    input.value = 'code';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('code-3b');
  });

  it('picks nothing when Enter comes right after typing words nothing matches', async () => {
    const { fixture, input } = await setup('alpha-7b');
    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    input.value = 'nonexistent-xyz';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('alpha-7b');
  });
});
