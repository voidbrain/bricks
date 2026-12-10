import { Component, computed, input, model, output, signal } from '@angular/core';
import { BxStepCard, type StepCardItem } from './step-card';

export type GanttZoom = 'week' | 'month' | '3m' | '6m' | 'all';
export type GanttTone = 'accent' | 'ok' | 'warn' | 'danger' | 'neutral';

export interface GanttItem {
  readonly id: string;
  readonly label: string;
  /** Group key (for example area or queue). */
  readonly group: string;
  /** Inclusive ISO date (YYYY-MM-DD). */
  readonly start: string;
  /** Inclusive ISO date (YYYY-MM-DD). */
  readonly end: string;
  readonly tone?: GanttTone;
}

/** F-031-T02: maps a GanttItem to the shared StepCardItem model rendered in `bar` size. */
export function ganttItemToStepCard(item: GanttItem): StepCardItem {
  return {
    id: item.id,
    title: item.label,
    area: item.group,
    start: item.start,
    end: item.end,
    tone: item.tone ?? 'accent',
  };
}

export interface GanttMarker {
  readonly id: string;
  readonly label: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly kind?: 'goal' | 'milestone';
}

export const GANTT_ZOOMS: readonly { id: GanttZoom; label: string; days: number | null }[] = [
  { id: 'week', label: 'Week', days: 7 },
  { id: 'month', label: 'Month', days: 30 },
  { id: '3m', label: '3 months', days: 90 },
  { id: '6m', label: '6 months', days: 180 },
  { id: 'all', label: 'All', days: null },
];

const DAY_MS = 86_400_000;

function parseDay(iso: string): number {
  const t = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(t) ? 0 : Math.floor(t / DAY_MS);
}

function formatDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/**
 * F-024-T01: Gantt-style timeline. One bar per item, collapsible grouped rows (summarised to one
 * span bar when collapsed), goal/milestone markers, zoom levels (week, month, 3m, 6m, all),
 * weekends treated as working days, keyboard navigation, and a semantic table fallback.
 */
@Component({
  selector: 'bx-gantt',
  imports: [BxStepCard],
  template: `
    <div class="bx-gantt" data-testid="bx-gantt">
      <div class="bx-gantt-head">
        <span class="bx-gantt-title">{{ label() }}</span>
        <div class="bx-gantt-controls">
          <div class="bx-gantt-group" role="group" [attr.aria-label]="label() + ' zoom'">
            @for (z of zooms; track z.id) {
              <button
                type="button"
                class="bx-gantt-btn"
                [class.active]="zoom() === z.id"
                [attr.aria-pressed]="zoom() === z.id"
                [attr.data-gantt-zoom]="z.id"
                (click)="zoom.set(z.id)"
              >
                {{ z.label }}
              </button>
            }
          </div>
          <div class="bx-gantt-group" role="group" [attr.aria-label]="label() + ' view'">
            <button
              type="button"
              class="bx-gantt-btn"
              [class.active]="display() === 'chart'"
              [attr.aria-pressed]="display() === 'chart'"
              data-testid="bx-gantt-view-chart"
              (click)="display.set('chart')"
            >
              Timeline
            </button>
            <button
              type="button"
              class="bx-gantt-btn"
              [class.active]="display() === 'table'"
              [attr.aria-pressed]="display() === 'table'"
              data-testid="bx-gantt-view-table"
              (click)="display.set('table')"
            >
              Table
            </button>
          </div>
        </div>
      </div>

      @if (!items().length) {
        <p class="bx-gantt-empty">{{ emptyText() }}</p>
      } @else if (display() === 'chart') {
        <div class="bx-gantt-scroll">
          <div class="bx-gantt-grid" role="region" [attr.aria-label]="label()">
            <div class="bx-gantt-axis">
              <span class="bx-gantt-axis-label">Group / Item</span>
              <div class="bx-gantt-track bx-gantt-ticks">
                @for (tick of ticks(); track tick.day) {
                  <span class="bx-gantt-tick" [style.left.%]="tick.pct">{{ tick.label }}</span>
                }
              </div>
            </div>

            @for (g of groups(); track g.name) {
              <div class="bx-gantt-row bx-gantt-group-row">
                <button
                  type="button"
                  class="bx-gantt-group-btn"
                  [attr.data-gantt-group]="g.name"
                  [attr.aria-expanded]="!isCollapsed(g.name)"
                  (click)="toggleGroup(g.name)"
                >
                  <span aria-hidden="true">{{ isCollapsed(g.name) ? '▸' : '▾' }}</span>
                  <span>{{ g.name }}</span>
                  <span class="bx-gantt-count">({{ g.items.length }})</span>
                </button>
                <div class="bx-gantt-track">
                  @if (isCollapsed(g.name)) {
                    <span
                      class="bx-gantt-bar summary"
                      data-testid="bx-gantt-summary"
                      [style.left.%]="barLeft(g.startDay)"
                      [style.width.%]="barWidth(g.startDay, g.endDay)"
                      [attr.title]="g.name + ': ' + g.start + ' – ' + g.end"
                    >
                      {{ g.name }} ({{ g.items.length }})
                    </span>
                    <!-- F-029-T09: the folded group's end on its own row: a shape and words, never colour alone. -->
                    <span
                      class="bx-gantt-end"
                      data-testid="bx-gantt-group-end"
                      role="img"
                      [attr.aria-label]="endText(g.name, g.end)"
                      [attr.title]="endText(g.name, g.end)"
                      [style.left.%]="endPct(g.endDay)"
                      >◆</span
                    >
                  }
                  @for (m of visibleMarkers(); track m.id) {
                    <span
                      class="bx-gantt-marker-line"
                      [attr.data-kind]="m.kind ?? 'milestone'"
                      [style.left.%]="markerPct(m.date)"
                      aria-hidden="true"
                    ></span>
                  }
                </div>
              </div>

              @if (!isCollapsed(g.name)) {
                @for (item of g.items; track item.id) {
                  <div class="bx-gantt-row">
                    <span class="bx-gantt-item-label">{{ item.label }}</span>
                    <div class="bx-gantt-track">
                      <bx-step-card
                        class="bx-gantt-bar-host"
                        size="bar"
                        buttonTestId="bx-gantt-bar"
                        [item]="toStepCard(item)"
                        [style.left.%]="barLeft(item.startDay)"
                        [style.width.%]="barWidth(item.startDay, item.endDay)"
                        (open)="itemSelect.emit($event)"
                      />
                      @for (m of visibleMarkers(); track m.id) {
                        <span
                          class="bx-gantt-marker-line"
                          [attr.data-kind]="m.kind ?? 'milestone'"
                          [style.left.%]="markerPct(m.date)"
                          aria-hidden="true"
                        ></span>
                      }
                    </div>
                  </div>
                }
              }
            }

            @if (visibleMarkers().length) {
              <div class="bx-gantt-markers">
                @for (m of visibleMarkers(); track m.id) {
                  <span
                    class="bx-gantt-marker-chip"
                    data-testid="bx-gantt-marker"
                    [attr.data-kind]="m.kind ?? 'milestone'"
                  >
                    {{ m.kind === 'goal' ? '◆' : '●' }} {{ m.label }} ({{ m.date }})
                  </span>
                }
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="bx-gantt-scroll">
          <table class="bx-gantt-table" data-testid="bx-gantt-table" [attr.aria-label]="label()">
            <thead>
              <tr>
                <th scope="col">Group</th>
                <th scope="col">Item</th>
                <th scope="col">Start</th>
                <th scope="col">End</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.id) {
                <tr>
                  <td>{{ item.group }}</td>
                  <td>
                    <button
                      type="button"
                      class="bx-gantt-table-btn"
                      (click)="itemSelect.emit(item.id)"
                    >
                      {{ item.label }}
                    </button>
                  </td>
                  <td>{{ item.start }}</td>
                  <td>{{ item.end }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-gantt {
      display: grid;
      gap: var(--bx-space-3);
    }
    .bx-gantt-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-gantt-title {
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
      color: var(--bx-text);
    }
    .bx-gantt-controls,
    .bx-gantt-group {
      display: inline-flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
    }
    .bx-gantt-btn {
      box-sizing: border-box;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      cursor: pointer;
    }
    .bx-gantt-btn.active {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      border-color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-gantt-scroll {
      overflow-x: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
    }
    .bx-gantt-grid {
      min-width: 560px;
      display: grid;
    }
    .bx-gantt-axis,
    .bx-gantt-row {
      display: grid;
      grid-template-columns: 180px minmax(360px, 1fr);
      align-items: center;
      border-bottom: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-gantt-axis {
      background: var(--bx-surface-sunken);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-gantt-axis-label,
    .bx-gantt-item-label {
      padding: var(--bx-space-2);
      font-size: var(--bx-font-size-xs);
      overflow-wrap: anywhere;
    }
    .bx-gantt-group-row {
      background: var(--bx-surface-raised);
    }
    .bx-gantt-group-btn {
      min-block-size: 28px;
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding: var(--bx-space-1) var(--bx-space-2);
      border: 0;
      background: transparent;
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      text-align: start;
      cursor: pointer;
    }
    .bx-gantt-count {
      color: var(--bx-text-muted);
      font-weight: var(--bx-font-weight-regular);
    }
    .bx-gantt-track {
      position: relative;
      min-block-size: 32px;
      border-inline-start: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-gantt-ticks {
      min-block-size: 28px;
    }
    .bx-gantt-tick {
      position: absolute;
      top: 6px;
      font-size: var(--bx-font-size-xs);
      white-space: nowrap;
    }
    .bx-gantt-bar-host {
      position: absolute;
      top: 4px;
      min-inline-size: 24px;
    }
    .bx-gantt-bar.summary {
      position: absolute;
      top: 4px;
      min-block-size: 24px;
      min-inline-size: 24px;
      box-sizing: border-box;
      padding: 2px var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: default;
      display: inline-flex;
      align-items: center;
    }
    .bx-gantt-end {
      position: absolute;
      top: 4px;
      min-block-size: 24px;
      min-inline-size: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transform: translateX(-50%);
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
      line-height: 1;
    }
    .bx-gantt-marker-line {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 2px;
      background: var(--bx-warn);
      pointer-events: none;
    }
    .bx-gantt-marker-line[data-kind='goal'] {
      background: var(--bx-accent);
    }
    .bx-gantt-markers {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
      padding: var(--bx-space-2);
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-gantt-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--bx-font-size-xs);
    }
    .bx-gantt-table th,
    .bx-gantt-table td {
      padding: var(--bx-space-2);
      border-bottom: var(--bx-line-width) solid var(--bx-border);
      text-align: start;
    }
    .bx-gantt-table-btn {
      min-block-size: 24px;
      border: 0;
      background: transparent;
      color: var(--bx-accent);
      font: inherit;
      text-decoration: underline;
      cursor: pointer;
    }
    .bx-gantt-empty {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      margin: 0;
    }
  `,
})
export class BxGantt {
  readonly label = input('Timeline');
  readonly items = input<readonly GanttItem[]>([]);
  readonly markers = input<readonly GanttMarker[]>([]);
  readonly emptyText = input('No scheduled items.');
  /** F-029-T09: the word between a folded group's name and its end date ("Library ends 14 Dec 2026"). */
  readonly endLabel = input('ends');
  /** F-029-T09: the locale the end date is written in. */
  readonly locale = input('en-GB');
  readonly zoom = model<GanttZoom>('all');
  /** F-029-T01: the first day the window shows (YYYY-MM-DD); null starts at the first item. */
  readonly from = model<string | null>(null);
  /** F-029-T01: the day Today moves to (YYYY-MM-DD); null reads the clock when pressed. */
  readonly today = input<string | null>(null);
  readonly itemSelect = output<string>();

  protected readonly zooms = GANTT_ZOOMS;
  protected readonly toStepCard = ganttItemToStepCard;
  protected readonly display = signal<'chart' | 'table'>('chart');
  private readonly collapsed = signal<ReadonlySet<string>>(new Set());

  protected readonly range = computed(() => {
    const days = [
      ...this.items().flatMap((i) => [parseDay(i.start), parseDay(i.end)]),
      ...this.markers().map((m) => parseDay(m.date)),
    ].filter((d) => d > 0);
    if (!days.length) return { start: 0, span: 1 };
    const min = Math.min(...days);
    const max = Math.max(...days);
    const zoomDef = GANTT_ZOOMS.find((z) => z.id === this.zoom());
    const span = zoomDef?.days ?? Math.max(1, max - min + 1);
    return { start: min, span };
  });

  protected readonly groups = computed(() => {
    const map = new Map<
      string,
      {
        name: string;
        items: (GanttItem & { startDay: number; endDay: number })[];
        startDay: number;
        endDay: number;
        start: string;
        end: string;
      }
    >();
    for (const item of this.items()) {
      const startDay = parseDay(item.start);
      const endDay = Math.max(startDay, parseDay(item.end));
      const existing = map.get(item.group);
      if (existing) {
        existing.items.push({ ...item, startDay, endDay });
        if (startDay < existing.startDay) {
          existing.startDay = startDay;
          existing.start = item.start;
        }
        if (endDay > existing.endDay) {
          existing.endDay = endDay;
          existing.end = item.end;
        }
      } else {
        map.set(item.group, {
          name: item.group,
          items: [{ ...item, startDay, endDay }],
          startDay,
          endDay,
          start: item.start,
          end: item.end,
        });
      }
    }
    return [...map.values()];
  });

  protected readonly ticks = computed(() => {
    const { start, span } = this.range();
    const count = 4;
    const step = Math.max(1, Math.floor(span / count));
    const out: { day: number; label: string; pct: number }[] = [];
    for (let offset = 0; offset < span; offset += step) {
      out.push({
        day: start + offset,
        label: formatDay(start + offset),
        pct: (offset / span) * 100,
      });
    }
    return out;
  });

  protected readonly visibleMarkers = computed(() => {
    const { start, span } = this.range();
    return this.markers().filter((m) => {
      const d = parseDay(m.date);
      return d >= start && d <= start + span;
    });
  });

  protected isCollapsed(group: string): boolean {
    return this.collapsed().has(group);
  }

  protected toggleGroup(group: string): void {
    const next = new Set(this.collapsed());
    if (next.has(group)) next.delete(group);
    else next.add(group);
    this.collapsed.set(next);
  }

  protected barLeft(startDay: number): number {
    const { start, span } = this.range();
    return Math.max(0, Math.min(100, ((startDay - start) / span) * 100));
  }

  protected barWidth(startDay: number, endDay: number): number {
    const { start, span } = this.range();
    const clampedStart = Math.max(start, startDay);
    const clampedEnd = Math.min(start + span - 1, endDay);
    if (clampedEnd < clampedStart) return 0;
    return Math.max(2, ((clampedEnd - clampedStart + 1) / span) * 100);
  }

  protected endText(group: string, end: string): string {
    const date = new Date(parseDay(end) * DAY_MS).toLocaleDateString(this.locale(), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    return `${group} ${this.endLabel()} ${date}`;
  }

  /** The end of the group's last day, on the track. */
  protected endPct(endDay: number): number {
    const { start, span } = this.range();
    return Math.max(0, Math.min(100, ((endDay - start + 1) / span) * 100));
  }

  protected markerPct(date: string): number {
    const { start, span } = this.range();
    return Math.max(0, Math.min(99, ((parseDay(date) - start) / span) * 100));
  }
}
