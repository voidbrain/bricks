import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxFilterBar, type FilterDefinition } from './filter-bar';

const FILTERS: readonly FilterDefinition[] = [
  { id: 'q', kind: 'text', label: 'Search relays', placeholder: 'Type a relay name' },
  {
    id: 'channel',
    kind: 'select',
    label: 'Channel',
    options: [
      { value: '', label: 'All channels' },
      { value: 'ch-1', label: 'Primary channel' },
      { value: 'ch-2', label: 'Backup channel' },
    ],
  },
];

@Component({
  imports: [BxFilterBar],
  template: `
    <bx-filter-bar
      [filters]="filters()"
      [values]="values()"
      (valuesChange)="onValues($event)"
    />
  `,
})
class Host {
  readonly filters = signal<readonly FilterDefinition[]>(FILTERS);
  readonly values = signal<Readonly<Record<string, string>>>({});
  readonly emitted = signal<Readonly<Record<string, string>>[]>([]);
  onValues(values: Readonly<Record<string, string>>): void {
    this.values.set(values);
    this.emitted.set([...this.emitted(), values]);
  }
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('BxFilterBar (F-003-T06)', () => {
  it('renders a labelled form field per filter: a text input and a select with its options', () => {
    const { el } = setup();
    const fields = [...el.querySelectorAll('bx-form-field')];
    expect(fields.length).toBe(2);
    const input = el.querySelector('input')!;
    expect(input.getAttribute('placeholder')).toBe('Type a relay name');
    expect(fields[0]!.querySelector('label')!.contains(input)).toBe(true);
    expect(fields[0]!.textContent).toContain('Search relays');
    const select = el.querySelector('select')!;
    expect(fields[1]!.querySelector('label')!.contains(select)).toBe(true);
    expect([...select.options].map((o) => o.value)).toEqual(['', 'ch-1', 'ch-2']);
    expect([...select.options].map((o) => o.textContent!.trim())).toEqual([
      'All channels',
      'Primary channel',
      'Backup channel',
    ]);
  });

  it('typing in a text filter sets its value and emits valuesChange, keeping other values', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.values.set({ channel: 'ch-1' });
    fixture.detectChanges();
    const input = el.querySelector('input')!;
    input.value = 'north';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.values()).toEqual({ channel: 'ch-1', q: 'north' });
    expect(fixture.componentInstance.emitted()).toEqual([{ channel: 'ch-1', q: 'north' }]);
  });

  it('choosing an option sets the select filter value and emits valuesChange', () => {
    const { fixture, el } = setup();
    const select = el.querySelector('select')!;
    select.value = 'ch-2';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.values()).toEqual({ channel: 'ch-2' });
    expect(fixture.componentInstance.emitted()).toEqual([{ channel: 'ch-2' }]);
  });

  it('values bound from the consumer show in the controls', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.values.set({ q: 'relay', channel: 'ch-2' });
    fixture.detectChanges();
    expect(el.querySelector('input')!.value).toBe('relay');
    expect(el.querySelector('select')!.value).toBe('ch-2');
  });

  it('a filter with no value shows empty text and the select its first option', () => {
    const { el } = setup();
    expect(el.querySelector('input')!.value).toBe('');
    expect(el.querySelector('select')!.value).toBe('');
  });

  it('a minimal definition needs no options or placeholder: an empty select and a plain input', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.filters.set([
      { id: 'q', kind: 'text', label: 'Search' },
      { id: 'state', kind: 'select', label: 'State' },
    ]);
    fixture.detectChanges();
    expect(el.querySelector('input')!.getAttribute('placeholder')).toBe('');
    expect(el.querySelector('select')!.options.length).toBe(0);
  });

  it('renders labels and placeholders as text, never markup', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.filters.set([
      { id: 'q', kind: 'text', label: '<img src=x onerror=alert(1)>', placeholder: '<b>x</b>' },
    ]);
    fixture.detectChanges();
    expect(el.querySelector('bx-form-field img')).toBeNull();
    expect(el.querySelector('bx-form-field')!.textContent).toContain(
      '<img src=x onerror=alert(1)>',
    );
    expect(el.querySelector('input')!.getAttribute('placeholder')).toBe('<b>x</b>');
  });
});
