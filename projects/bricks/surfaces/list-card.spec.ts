import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BxListCard,
  BxSurface,
  LIST_ROW_STATUSES,
  listSurfaceSchema,
  SURFACE_SCHEMAS,
  validateSurfaceResult,
  type ListLabels,
} from './public-api';

// An invented pack of batteries.
const list = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-list-card',
  props: {
    title: 'Pack for Saturday',
    rows: [
      { id: 'b1', label: 'Battery 1', detail: '4S 1500 mAh, 16.8 V', status: 'ok' },
      { id: 'b2', label: 'Battery 2', detail: 'Charging', status: 'waiting' },
      { id: 'b3', label: 'Battery 3', status: 'error' },
    ],
    ...props,
  },
});
const row = (r: Record<string, unknown>) => ({ id: 'r', label: 'Row', status: 'ok', ...r });

describe('list surface validation (F-066-T01)', () => {
  it('accepts a list and returns only the named fields', () => {
    const r = validateSurfaceResult(list());
    expect(r.ok && r.surface).toEqual(list());
  });

  it('has a schema naming the component, with the row statuses', () => {
    expect(SURFACE_SCHEMAS['nerv-list-card']).toBe(listSurfaceSchema);
    expect(listSurfaceSchema.properties.props.properties.rows.items.properties.status.enum).toEqual(
      LIST_ROW_STATUSES,
    );
    expect(LIST_ROW_STATUSES).toEqual(['ok', 'waiting', 'error']);
  });

  it.each([
    ['no title', { title: '' }],
    ['a long title', { title: 'x'.repeat(121) }],
    ['no rows', { rows: [] }],
    ['too many rows', { rows: Array.from({ length: 51 }, (_, i) => row({ id: `r${i}` })) }],
    ['rows that are not a list', { rows: { b1: 'ok' } }],
    ['a row that is not an object', { rows: ['Battery 1'] }],
    ['a row with no id', { rows: [{ label: 'Row', status: 'ok' }] }],
    ['a row with no status', { rows: [{ id: 'r', label: 'Row' }] }],
    ['an unknown status', { rows: [row({ status: 'maybe' })] }],
    ['an empty label', { rows: [row({ label: '' })] }],
    ['a long label', { rows: [row({ label: 'x'.repeat(201) })] }],
    ['a long detail', { rows: [row({ detail: 'x'.repeat(301) })] }],
    ['a detail that is not text', { rows: [row({ detail: 3 })] }],
    ['a repeated id', { rows: [row({ id: 'a' }), row({ id: 'a' })] }],
    ['an extra row key', { rows: [row({ tone: 'ok' })] }],
    ['a forbidden row key', { rows: [row({ href: 'https://example.test' })] }],
    ['an extra prop', { footer: 'x' }],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(list(props)).ok).toBe(false);
  });
});

@Component({
  imports: [BxListCard],
  template: `<bx-list-card [surface]="surface()" [labels]="labels()" />`,
})
class CardHost {
  readonly surface = signal<unknown>(list());
  readonly labels = signal<Partial<ListLabels>>({});
}

async function card() {
  const fixture = TestBed.createComponent(CardHost);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const rows = () => [...el.querySelectorAll('ul.bx-list-card-rows > li')];
  return { fixture, el, host: fixture.componentInstance, rows };
}

describe('list card (F-066-T01)', () => {
  it('shows the title and one row per item with its label, detail and status in words', async () => {
    const { el, rows } = await card();
    expect(el.querySelector('h3.bx-list-card-title')?.textContent?.trim()).toBe(
      'Pack for Saturday',
    );
    expect(el.querySelector('section')?.getAttribute('aria-label')).toBe('Pack for Saturday');
    const r = rows();
    expect(r.length).toBe(3);
    expect(r.map((li) => li.querySelector('.bx-list-row-label')?.textContent?.trim())).toEqual([
      'Battery 1',
      'Battery 2',
      'Battery 3',
    ]);
    expect(r[0]!.querySelector('.bx-list-row-detail')?.textContent?.trim()).toBe(
      '4S 1500 mAh, 16.8 V',
    );
    expect(r[2]!.querySelector('.bx-list-row-detail')).toBeNull();
    expect(r.map((li) => li.querySelector('bx-badge')?.textContent?.trim())).toEqual([
      'ok',
      'waiting',
      'error',
    ]);
    expect(r.map((li) => li.querySelector('bx-badge')?.getAttribute('data-tone'))).toEqual([
      'ok',
      'accent',
      'danger',
    ]);
  });

  it('takes Italian status words, shows hostile text as text and a named fallback for another payload', async () => {
    const { fixture, el, host, rows } = await card();
    host.labels.set({
      ok: 'carica',
      waiting: 'in carica',
      error: 'guasta',
      fallbackTitle: 'Elenco',
      invalid: 'Non valido',
    });
    host.surface.set(list({ title: '<img src=x onerror=alert(1)>' }));
    await fixture.whenStable();
    expect(rows().map((li) => li.querySelector('bx-badge')?.textContent?.trim())).toEqual([
      'carica',
      'in carica',
      'guasta',
    ]);
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('h3.bx-list-card-title')?.textContent).toBe(
      '<img src=x onerror=alert(1)>',
    );
    host.surface.set({
      version: 1,
      component: 'nerv-status-card',
      props: { title: 'T', detail: 'D', status: 'ok' },
    });
    await fixture.whenStable();
    expect(rows().length).toBe(0);
    expect(el.textContent).toContain('Non valido');
    expect(el.querySelector('h3.bx-list-card-title')?.textContent).toBe('Elenco');
    expect(el.querySelector('section')?.getAttribute('aria-label')).toBe('Elenco');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" [labels]="{ list: { ok: 'carica' } }" />`,
})
class RendererHost {
  readonly surface = list();
}

describe('bx-surface list (F-066-T01)', () => {
  it('renders the list card with its labels', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('bx-list-card ul.bx-list-card-rows > li').length).toBe(3);
    expect(el.querySelector('bx-list-card bx-badge')?.textContent?.trim()).toBe('carica');
  });
});
