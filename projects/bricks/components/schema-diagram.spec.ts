import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxSchemaDiagram, type SchemaDiagramLabels, type SchemaTable } from './schema-diagram';

const TABLES: readonly SchemaTable[] = [
  {
    name: 'authors',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT', pk: false },
    ],
  },
  {
    name: 'books',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'author_id', type: 'INTEGER', pk: false, fk: { table: 'authors', column: 'id' } },
      { name: 'title', type: 'TEXT', pk: false },
    ],
  },
  {
    name: 'book_notes',
    columns: [
      { name: 'book_id', type: 'INTEGER', pk: true, fk: { table: 'books' } },
      {
        name: 'external_id',
        type: 'TEXT',
        pk: false,
        fk: { table: 'external_sync', column: 'uid' },
      },
    ],
  },
];

@Component({
  imports: [BxSchemaDiagram],
  template: `
    <div style="height: 360px">
      <bx-schema-diagram
        label="Library schema"
        [tables]="tables()"
        [labels]="labels()"
        (picked)="picked.set($event)"
      />
    </div>
  `,
})
class Host {
  readonly tables = signal<readonly SchemaTable[]>(TABLES);
  readonly labels = signal<Partial<SchemaDiagramLabels>>({});
  readonly picked = signal<string | null>(null);
}

const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('BxSchemaDiagram', () => {
  function setup(tables: readonly SchemaTable[] = TABLES) {
    const f = TestBed.createComponent(Host);
    f.componentInstance.tables.set(tables);
    f.detectChanges();
    return { f, el: f.nativeElement as HTMLElement };
  }

  it('draws a focusable named diagram with table name buttons, column names and types, accessible PK/FK marks, and hidden SVG lines', () => {
    const { el } = setup();
    const scroll = el.querySelector<HTMLElement>('.bx-sd-scroll')!;
    expect(scroll.getAttribute('role')).toBe('group');
    expect(scroll.getAttribute('aria-label')).toBe('Library schema');
    expect(scroll.getAttribute('tabindex')).toBe('0');

    const heads = [...el.querySelectorAll<HTMLButtonElement>('button.bx-sd-head')].map((b) =>
      flat(b),
    );
    expect(heads.sort()).toEqual(['authors', 'book_notes', 'books']);

    const authorId = el.querySelector('[data-table="authors"] [data-col="id"]')!;
    expect(flat(authorId)).toContain('id');
    expect(flat(authorId)).toContain('INTEGER');
    expect(flat(authorId)).toContain('PK');
    expect(flat(authorId)).toContain('Primary key');

    const bookAuthor = el.querySelector('[data-table="books"] [data-col="author_id"]')!;
    expect(flat(bookAuthor)).toContain('FK');
    expect(flat(bookAuthor)).toContain('Foreign key');
    expect(flat(bookAuthor)).toContain('references authors.id');

    const bothPkFk = el.querySelector('[data-table="book_notes"] [data-col="book_id"]')!;
    expect(flat(bothPkFk)).toContain('Primary key');
    expect(flat(bothPkFk)).toContain('Foreign key');
    expect(flat(bothPkFk)).toContain('references books.id');

    const svg = el.querySelector('svg.bx-sd-lines')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    // books.author_id -> authors.id and book_notes.book_id -> books.id; external_sync is missing.
    expect(svg.querySelectorAll('path.bx-sd-line').length).toBe(2);
  });

  it('says where a column points even when its target table is missing', () => {
    const { el } = setup();
    const missingCol = el.querySelector('[data-table="book_notes"] [data-col="external_id"]')!;
    expect(flat(missingCol)).toContain('references external_sync.uid');
    expect(missingCol.querySelector('.bx-sd-missing')?.textContent?.trim()).toBe(
      '→ external_sync.uid',
    );
  });

  it('shows the foreign key name and highlights its line on hover and keyboard focus', () => {
    const { f, el } = setup();
    const readout = el.querySelector<HTMLElement>('.bx-sd-readout')!;
    const fkCol = el.querySelector<HTMLElement>('[data-table="books"] [data-col="author_id"]')!;
    expect(flat(readout)).toBe('');
    expect(fkCol.getAttribute('tabindex')).toBe('0');

    fkCol.dispatchEvent(new MouseEvent('mouseenter'));
    f.detectChanges();
    expect(flat(readout)).toBe('books.author_id → authors.id');
    const line = el.querySelector('[data-fk="books.author_id"]')!;
    expect(line.getAttribute('data-active')).toBe('true');
    const otherLine = el.querySelector('[data-fk="book_notes.book_id"]');
    expect(otherLine?.classList.contains('bx-sd-line-dim')).toBe(true);

    fkCol.dispatchEvent(new MouseEvent('mouseleave'));
    f.detectChanges();
    expect(flat(readout)).toBe('');
    expect(line.getAttribute('data-active')).toBeNull();

    fkCol.dispatchEvent(new FocusEvent('focus'));
    f.detectChanges();
    expect(flat(readout)).toBe('books.author_id → authors.id');
    expect(line.getAttribute('data-active')).toBe('true');

    fkCol.dispatchEvent(new FocusEvent('blur'));
    f.detectChanges();
    expect(flat(readout)).toBe('');
    expect(line.getAttribute('data-active')).toBeNull();
  });

  it('emits picked from the table name, a native button (its keyboard is in the browser test)', () => {
    const { f, el } = setup();
    const button = (name: string) =>
      el.querySelector<HTMLButtonElement>(`[data-table="${name}"] button.bx-sd-head`)!;

    button('books').click();
    f.detectChanges();
    expect(f.componentInstance.picked()).toBe('books');
  });

  it('shows a short sentence when there are no tables', () => {
    const { el } = setup([]);
    expect(flat(el.querySelector('.bx-sd-empty'))).toBe('No tables to show.');
    expect(el.querySelector('svg')).toBeNull();
    expect(el.querySelectorAll('button.bx-sd-head').length).toBe(0);
  });

  it('takes its words from labels', () => {
    const { f, el } = setup();
    f.componentInstance.labels.set({
      empty: 'Nessuna tabella.',
      primaryKey: 'Chiave primaria',
      foreignKey: 'Chiave esterna',
      references: 'punta a',
    });
    f.detectChanges();
    const bookAuthor = el.querySelector('[data-table="books"] [data-col="author_id"]')!;
    expect(flat(bookAuthor)).toContain('Chiave esterna');
    expect(flat(bookAuthor)).toContain('punta a authors.id');
    const authorId = el.querySelector('[data-table="authors"] [data-col="id"]')!;
    expect(flat(authorId)).toContain('Chiave primaria');

    f.componentInstance.tables.set([]);
    f.detectChanges();
    expect(flat(el.querySelector('.bx-sd-empty'))).toBe('Nessuna tabella.');
  });
});
