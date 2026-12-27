import { describe, expect, it } from 'vitest';
import {
  SCHEMA_BOX_WIDTH,
  SCHEMA_HEADER_HEIGHT,
  SCHEMA_ROW_HEIGHT,
  layoutSchemaDiagram,
  type SchemaPlacedTable,
  type SchemaTable,
} from './schema-diagram-layout';

function overlaps(a: SchemaPlacedTable, b: SchemaPlacedTable): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function assertNoOverlaps(tables: readonly SchemaPlacedTable[]): void {
  for (let i = 0; i < tables.length; i++) {
    for (let j = i + 1; j < tables.length; j++) {
      expect(
        overlaps(tables[i]!, tables[j]!),
        `${tables[i]!.table.name} overlaps ${tables[j]!.table.name}`,
      ).toBe(false);
    }
  }
}

const CHAIN: readonly SchemaTable[] = [
  {
    name: 'loans',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'book_id', type: 'INTEGER', pk: false, fk: { table: 'books', column: 'id' } },
      { name: 'member_id', type: 'INTEGER', pk: false, fk: { table: 'members' } },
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
    name: 'authors',
    columns: [
      { name: 'id', type: 'INTEGER', pk: true },
      { name: 'name', type: 'TEXT', pk: false },
    ],
  },
  {
    name: 'members',
    columns: [
      { name: 'card_no', type: 'TEXT', pk: false },
      { name: 'id', type: 'INTEGER', pk: true },
    ],
  },
  {
    name: 'settings',
    columns: [
      { name: 'key', type: 'TEXT', pk: true },
      { name: 'value', type: 'TEXT', pk: false },
    ],
  },
  {
    name: 'audit_log',
    columns: [{ name: 'entry', type: 'TEXT', pk: false }],
  },
];

describe('layoutSchemaDiagram', () => {
  it('returns an empty layout for no tables', () => {
    const layout = layoutSchemaDiagram([]);
    expect(layout.tables.length).toBe(0);
    expect(layout.lines.length).toBe(0);
    expect(layout.width).toBe(0);
    expect(layout.height).toBe(0);
  });

  it('orders referenced tables left and referring tables right in layers, with unlinked tables below and no overlap', () => {
    const layout = layoutSchemaDiagram(CHAIN);
    const byName = new Map(layout.tables.map((t) => [t.table.name, t]));
    const authors = byName.get('authors')!;
    const members = byName.get('members')!;
    const books = byName.get('books')!;
    const loans = byName.get('loans')!;
    const settings = byName.get('settings')!;
    const auditLog = byName.get('audit_log')!;

    expect(authors.layer).toBe(0);
    expect(members.layer).toBe(0);
    expect(books.layer).toBe(1);
    expect(loans.layer).toBe(2);
    expect(authors.x).toBeLessThan(books.x);
    expect(books.x).toBeLessThan(loans.x);
    expect(members.x).toBeLessThan(loans.x);

    expect(settings.layer).toBeNull();
    expect(auditLog.layer).toBeNull();
    const layeredBottom = Math.max(
      authors.y + authors.height,
      members.y + members.height,
      books.y + books.height,
      loans.y + loans.height,
    );
    expect(settings.y).toBeGreaterThan(layeredBottom);
    expect(auditLog.y).toBeGreaterThan(layeredBottom);

    expect(authors.width).toBe(SCHEMA_BOX_WIDTH);
    expect(authors.height).toBe(SCHEMA_HEADER_HEIGHT + 2 * SCHEMA_ROW_HEIGHT + 2);
    assertNoOverlaps(layout.tables);
  });

  it('connects each foreign key to the referenced column, or its primary key when column is omitted or unknown', () => {
    const withUnknownCol: readonly SchemaTable[] = [
      ...CHAIN,
      {
        name: 'fines',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          {
            name: 'member_ref',
            type: 'INTEGER',
            pk: false,
            fk: { table: 'members', column: 'does_not_exist' },
          },
        ],
      },
    ];
    const layout = layoutSchemaDiagram(withUnknownCol);
    const byName = new Map(layout.tables.map((t) => [t.table.name, t]));
    const members = byName.get('members')!;
    const expectedMemberPkY =
      members.y + 1 + SCHEMA_HEADER_HEIGHT + 1 * SCHEMA_ROW_HEIGHT + SCHEMA_ROW_HEIGHT / 2;

    const bookToAuthor = layout.lines.find(
      (l) => l.fromTable === 'books' && l.fromColumn === 'author_id',
    )!;
    expect(bookToAuthor.toTable).toBe('authors');
    expect(bookToAuthor.toColumn).toBe('id');
    expect(bookToAuthor.name).toBe('books.author_id → authors.id');

    const loanToMember = layout.lines.find(
      (l) => l.fromTable === 'loans' && l.fromColumn === 'member_id',
    )!;
    expect(loanToMember.toTable).toBe('members');
    expect(loanToMember.toColumn).toBe('id');
    expect(loanToMember.name).toBe('loans.member_id → members.id');
    expect(loanToMember.toY).toBe(expectedMemberPkY);

    const fineToMember = layout.lines.find(
      (l) => l.fromTable === 'fines' && l.fromColumn === 'member_ref',
    )!;
    expect(fineToMember.toTable).toBe('members');
    expect(fineToMember.toColumn).toBe('id');
    expect(fineToMember.toY).toBe(expectedMemberPkY);
  });

  it('allows cycles without failing or overlapping', () => {
    const cycle: readonly SchemaTable[] = [
      {
        name: 'teams',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'lead_id', type: 'INTEGER', pk: false, fk: { table: 'members', column: 'id' } },
        ],
      },
      {
        name: 'members',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'team_id', type: 'INTEGER', pk: false, fk: { table: 'teams', column: 'id' } },
        ],
      },
      {
        name: 'tasks',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          { name: 'owner_id', type: 'INTEGER', pk: false, fk: { table: 'members', column: 'id' } },
        ],
      },
    ];
    const layout = layoutSchemaDiagram(cycle);
    expect(layout.tables.length).toBe(3);
    expect(layout.lines.length).toBe(3);
    expect(layout.lines.every((l) => l.path.startsWith('M '))).toBe(true);
    assertNoOverlaps(layout.tables);
  });

  it('allows a table that refers to itself', () => {
    const selfRef: readonly SchemaTable[] = [
      {
        name: 'categories',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          {
            name: 'parent_id',
            type: 'INTEGER',
            pk: false,
            fk: { table: 'categories', column: 'id' },
          },
          { name: 'name', type: 'TEXT', pk: false },
        ],
      },
    ];
    const layout = layoutSchemaDiagram(selfRef);
    expect(layout.tables.length).toBe(1);
    expect(layout.tables[0]!.layer).toBe(0);
    expect(layout.lines.length).toBe(1);
    expect(layout.lines[0]!.name).toBe('categories.parent_id → categories.id');
    expect(layout.lines[0]!.path.startsWith('M ')).toBe(true);
    expect(layout.width).toBeGreaterThan(layout.tables[0]!.x + layout.tables[0]!.width);
  });

  it('draws no line and does not fail for a foreign key to a missing table', () => {
    const missing: readonly SchemaTable[] = [
      {
        name: 'events',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          {
            name: 'actor_id',
            type: 'INTEGER',
            pk: false,
            fk: { table: 'external_users', column: 'id' },
          },
        ],
      },
    ];
    const layout = layoutSchemaDiagram(missing);
    expect(layout.tables.length).toBe(1);
    expect(layout.lines.length).toBe(0);
  });

  it('returns the exact same layout twice for the same input', () => {
    const mixed: readonly SchemaTable[] = [
      ...CHAIN,
      {
        name: 'categories',
        columns: [
          { name: 'id', type: 'INTEGER', pk: true },
          {
            name: 'parent_id',
            type: 'INTEGER',
            pk: false,
            fk: { table: 'categories', column: 'id' },
          },
        ],
      },
    ];
    expect(layoutSchemaDiagram(mixed)).toEqual(layoutSchemaDiagram(mixed));
  });

  it('lays out 200 tables with 30 columns each without overlap in well under a second', () => {
    const big: SchemaTable[] = Array.from({ length: 200 }, (_, i) => {
      const columns = Array.from({ length: 30 }, (_, c) => {
        if (c === 0) return { name: 'id', type: 'INTEGER', pk: true };
        if (c === 1 && i > 0 && i < 180) {
          return {
            name: 'parent_id',
            type: 'INTEGER',
            pk: false,
            fk: { table: `t_${Math.floor((i - 1) / 3)}`, column: 'id' },
          };
        }
        if (c === 2 && i > 5 && i < 180 && i % 7 === 0) {
          return {
            name: 'peer_id',
            type: 'INTEGER',
            pk: false,
            fk: { table: `t_${i - 5}`, column: 'id' },
          };
        }
        return { name: `col_${c}`, type: 'TEXT', pk: false };
      });
      return { name: `t_${i}`, columns };
    });

    const start = performance.now();
    const layout = layoutSchemaDiagram(big);
    const elapsed = performance.now() - start;

    expect(layout.tables.length).toBe(200);
    expect(layout.lines.length).toBeGreaterThan(150);
    expect(elapsed).toBeLessThan(1000);
    assertNoOverlaps(layout.tables);
  });
});
