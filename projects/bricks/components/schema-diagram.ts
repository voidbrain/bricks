import { Component, computed, input, linkedSignal, output } from '@angular/core';
import {
  SCHEMA_HEADER_HEIGHT,
  SCHEMA_ROW_HEIGHT,
  layoutSchemaDiagram,
  resolveSchemaFkTarget,
  type SchemaColumn,
  type SchemaForeignKey,
  type SchemaTable,
} from './schema-diagram-layout';

export * from './schema-diagram-layout';

/** Words `bx-schema-diagram` shows or speaks, in the host's language; English by default. */
export interface SchemaDiagramLabels {
  /** Shown when `tables` is empty. */
  readonly empty: string;
  /** Accessible name and tooltip for a primary key mark. */
  readonly primaryKey: string;
  /** Accessible name and tooltip for a foreign key mark. */
  readonly foreignKey: string;
  /** Spoken before a foreign key's target ("references users.id"). */
  readonly references: string;
}

const SCHEMA_DIAGRAM_LABELS: SchemaDiagramLabels = {
  empty: 'No tables to show.',
  primaryKey: 'Primary key',
  foreignKey: 'Foreign key',
  references: 'references',
};

let nextDiagramId = 0;

/**
 * Draws a database's tables and their foreign keys as layered boxes with SVG lines behind them.
 * Referenced tables sit on the left and tables that refer to them on the right, with unlinked tables
 * in rows below (`layoutSchemaDiagram`). Each table's name is a button emitting `picked`; PK and FK
 * columns carry accessible marks, and hovering or focusing an FK column highlights its line and
 * displays `table.column → table.column`.
 */
@Component({
  selector: 'bx-schema-diagram',
  template: `
    <div
      class="bx-sd-scroll"
      role="group"
      tabindex="0"
      [attr.aria-label]="label()"
    >
      @if (layout().tables.length === 0) {
        <p class="bx-sd-empty">{{ words().empty }}</p>
      } @else {
        <div
          class="bx-sd-stage"
          [style.width.px]="layout().width"
          [style.height.px]="layout().height"
        >
          <svg
            class="bx-sd-lines"
            aria-hidden="true"
            [attr.width]="layout().width"
            [attr.height]="layout().height"
          >
            <svg:defs>
              <svg:marker
                [attr.id]="arrowId"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <svg:path d="M 0 1 L 10 5 L 0 9 z" class="bx-sd-arrow" />
              </svg:marker>
              <svg:marker
                [attr.id]="arrowActiveId"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <svg:path d="M 0 1 L 10 5 L 0 9 z" class="bx-sd-arrow-active" />
              </svg:marker>
            </svg:defs>
            @for (line of layout().lines; track line.id) {
              <svg:path
                class="bx-sd-line"
                [class.bx-sd-line-active]="activeFk()?.id === line.id"
                [class.bx-sd-line-dim]="activeFk() !== null && activeFk()?.id !== line.id"
                [attr.data-fk]="line.id"
                [attr.data-active]="activeFk()?.id === line.id ? 'true' : null"
                [attr.d]="line.path"
                [attr.marker-end]="
                  'url(#' + (activeFk()?.id === line.id ? arrowActiveId : arrowId) + ')'
                "
              />
            }
          </svg>
          @for (box of layout().tables; track box.table.name) {
            <div
              class="bx-sd-table"
              [attr.data-table]="box.table.name"
              [style.left.px]="box.x"
              [style.top.px]="box.y"
              [style.width.px]="box.width"
              [style.height.px]="box.height"
            >
              <button
                type="button"
                class="bx-sd-head"
                [style.height.px]="headerHeight"
                (click)="picked.emit(box.table.name)"
              >
                <span class="bx-sd-head-name">{{ box.table.name }}</span>
              </button>
              <ul class="bx-sd-cols">
                @for (col of box.table.columns; track col.name + '-' + $index) {
                  <li
                    class="bx-sd-col"
                    [style.height.px]="rowHeight"
                    [class.bx-sd-col-fk]="!!col.fk"
                    [class.bx-sd-col-active]="
                      !!col.fk && activeFk()?.id === fkId(box.table.name, col.name)
                    "
                    [attr.tabindex]="col.fk ? 0 : null"
                    [attr.data-col]="col.name"
                    [attr.title]="col.fk ? fkName(box.table.name, col) : null"
                    (mouseenter)="activateFk(box.table.name, col)"
                    (mouseleave)="deactivateFk(box.table.name, col)"
                    (focus)="activateFk(box.table.name, col)"
                    (blur)="deactivateFk(box.table.name, col)"
                    (keydown.escape)="clearFk()"
                  >
                    @if (col.pk || col.fk) {
                      <span class="bx-sd-marks">
                        @if (col.pk) {
                          <span class="bx-sd-mark bx-sd-pk" [attr.title]="words().primaryKey">
                            <span aria-hidden="true">PK</span>
                            <span class="bx-sr-only">{{ words().primaryKey }}</span>
                          </span>
                        }
                        @if (col.fk) {
                          <span class="bx-sd-mark bx-sd-fk" [attr.title]="words().foreignKey">
                            <span aria-hidden="true">FK</span>
                            <span class="bx-sr-only">{{ words().foreignKey }}</span>
                          </span>
                        }
                      </span>
                    }
                    <span class="bx-sd-col-name">{{ col.name }}</span>
                    <span class="bx-sd-col-type">{{ col.type }}</span>
                    @if (col.fk; as fk) {
                      @if (isMissingTable(fk.table)) {
                        <span class="bx-sd-missing" aria-hidden="true">→ {{ fkTarget(fk) }}</span>
                      }
                      <span class="bx-sr-only"> {{ words().references }} {{ fkTarget(fk) }}</span>
                    }
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      }
    </div>
    @if (layout().tables.length > 0) {
      <p class="bx-sd-readout" [attr.aria-hidden]="activeFk() ? null : 'true'">
        {{ activeFk()?.name ?? '' }}
      </p>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      min-inline-size: 0;
      max-inline-size: 100%;
      block-size: 100%;
      min-block-size: 8rem;
    }
    .bx-sd-scroll {
      position: relative;
      flex: 1 1 auto;
      min-block-size: 0;
      max-inline-size: 100%;
      overflow: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    .bx-sd-scroll:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-sd-empty {
      margin: 0;
      padding: var(--bx-space-4);
      color: var(--bx-text-muted);
    }
    .bx-sd-stage {
      position: relative;
    }
    .bx-sd-lines {
      position: absolute;
      inset: 0;
      display: block;
      pointer-events: none;
    }
    .bx-sd-line {
      fill: none;
      stroke: var(--bx-text-muted);
      stroke-width: 1.5;
    }
    .bx-sd-line-active {
      stroke: var(--bx-accent);
      stroke-width: 2.5;
    }
    .bx-sd-line-dim {
      opacity: 0.25;
    }
    .bx-sd-arrow {
      fill: var(--bx-text-muted);
    }
    .bx-sd-arrow-active {
      fill: var(--bx-accent);
    }
    .bx-sd-table {
      position: absolute;
      box-sizing: border-box;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      overflow: hidden;
    }
    .bx-sd-head {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      inline-size: 100%;
      padding: 0 var(--bx-space-2);
      border: 0;
      border-block-end: var(--bx-line-width) solid var(--bx-border);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      font: inherit;
      font-weight: var(--bx-font-weight-bold);
      text-align: start;
      cursor: pointer;
    }
    .bx-sd-head:hover {
      color: var(--bx-accent);
    }
    .bx-sd-head:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-sd-head-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-sd-cols {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .bx-sd-col {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding: 0 var(--bx-space-2);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
      white-space: nowrap;
      overflow: hidden;
    }
    .bx-sd-col:last-child {
      border-block-end: 0;
    }
    .bx-sd-col-fk {
      cursor: default;
    }
    .bx-sd-col-active {
      background: var(--bx-surface-sunken);
    }
    .bx-sd-col:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-sd-marks {
      flex: none;
      display: inline-flex;
      gap: 2px;
    }
    .bx-sd-mark {
      padding: 0 3px;
      border-radius: var(--bx-radius-sm);
      font-size: var(--bx-font-size-xs);
      line-height: 1.3;
    }
    .bx-sd-pk {
      border: var(--bx-line-width) solid var(--bx-accent);
      color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-sd-fk {
      border: var(--bx-line-width) dashed var(--bx-info);
      color: var(--bx-info);
    }
    .bx-sd-col-name {
      flex: 1 1 auto;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-sd-col-type {
      flex: none;
      max-inline-size: 42%;
      overflow: hidden;
      text-overflow: ellipsis;
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-sd-missing {
      flex: none;
      max-inline-size: 38%;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-sd-readout {
      margin: 0;
      min-block-size: 1.4em;
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text);
      overflow-wrap: anywhere;
    }
  `,
})
export class BxSchemaDiagram {
  readonly tables = input<readonly SchemaTable[]>([]);
  readonly label = input.required<string>();
  readonly labels = input<Partial<SchemaDiagramLabels>>({});
  readonly picked = output<string>();

  protected readonly headerHeight = SCHEMA_HEADER_HEIGHT;
  protected readonly rowHeight = SCHEMA_ROW_HEIGHT;
  protected readonly words = computed(() => ({ ...SCHEMA_DIAGRAM_LABELS, ...this.labels() }));
  protected readonly layout = computed(() => layoutSchemaDiagram(this.tables()));

  private readonly uid = `bx-sd-${++nextDiagramId}`;
  protected readonly arrowId = `${this.uid}-arrow`;
  protected readonly arrowActiveId = `${this.uid}-arrow-active`;

  private readonly tableMap = computed(() => {
    const map = new Map<string, SchemaTable>();
    for (const table of this.tables()) {
      if (!map.has(table.name)) map.set(table.name, table);
    }
    return map;
  });

  protected readonly activeFk = linkedSignal({
    source: this.tables,
    computation: () => null as { readonly id: string; readonly name: string } | null,
  });

  protected fkId(tableName: string, columnName: string): string {
    return `${tableName}.${columnName}`;
  }

  protected isMissingTable(tableName: string): boolean {
    return !this.tableMap().has(tableName);
  }

  protected fkTarget(fk: SchemaForeignKey): string {
    const target = this.tableMap().get(fk.table);
    if (!target) return fk.column ? `${fk.table}.${fk.column}` : fk.table;
    const resolved = resolveSchemaFkTarget(target, fk.column);
    return resolved.name ? `${target.name}.${resolved.name}` : target.name;
  }

  protected fkName(tableName: string, col: SchemaColumn): string {
    return col.fk ? `${this.fkId(tableName, col.name)} → ${this.fkTarget(col.fk)}` : '';
  }

  protected activateFk(tableName: string, col: SchemaColumn): void {
    if (!col.fk) return;
    this.activeFk.set({ id: this.fkId(tableName, col.name), name: this.fkName(tableName, col) });
  }

  protected deactivateFk(tableName: string, col: SchemaColumn): void {
    if (!col.fk) return;
    if (this.activeFk()?.id === this.fkId(tableName, col.name)) this.activeFk.set(null);
  }

  protected clearFk(): void {
    this.activeFk.set(null);
  }
}
