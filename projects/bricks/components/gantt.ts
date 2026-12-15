import { Component, computed, input, model, output, signal } from '@angular/core';
import { isIconName } from '@voidbrain/bricks/foundations';
import { BxIcon } from './icon';
import { areaColor, BxStepCard, type StepCardItem } from './step-card';
import { workGraphAreaStyle, type WorkGraphAreaStyle } from './work-graph-layout';

export type GanttZoom = 'day' | 'week' | 'month' | '3m' | '6m' | 'all';
export type GanttTone = 'accent' | 'ok' | 'warn' | 'danger' | 'neutral';

export interface GanttItem {
  readonly id: string;
  readonly label: string;
  /** Group key (for example area or queue). */
  readonly group: string;
  /** Inclusive ISO date (YYYY-MM-DD), or an instant with its time (F-029-T03), read as written. */
  readonly start: string;
  /** Inclusive ISO date (YYYY-MM-DD), or an instant with its time (F-029-T03), read as written. */
  readonly end: string;
  readonly tone?: GanttTone;
  /** F-029-T02: a Bricks icon name or a short emoji, before `short` in the left column. */
  readonly icon?: string;
  /** F-029-T02: the left column's label when given (for example an id), one line; `label` stays on the bar. */
  readonly short?: string;
  /** F-029-T02: the full text the bar's details show on hover, focus or click; `label` when absent. */
  readonly detail?: string;
  /** F-029-T04: the area key its colour and pattern come from, with `areaOrder`; `group` when absent. */
  readonly colorKey?: string;
  /** F-029-T04: the group's display name, apart from its key `group`; `group` when absent. */
  readonly groupLabel?: string;
  /**
   * F-029-T16: with `areaOrder`, a CSS custom property (such as `--app-area-2`) the bar and its group draw instead of
   * the area's slot colour, so the host's own area colours show; the pattern still comes from `areaOrder`. A group's
   * swatch and summary take its first item's token.
   */
  readonly colorToken?: string;
}

/**
 * F-031-T02: maps a GanttItem to the shared StepCardItem model rendered in `bar` size. F-029-T04: with an `areaOrder`
 * the bar takes its area's colour and pattern, as in the work graph, instead of its tone.
 */
export function ganttItemToStepCard(
  item: GanttItem,
  areaOrder?: readonly string[] | null,
): StepCardItem {
  const card = {
    id: item.id,
    title: item.label,
    area: item.group,
    start: item.start,
    end: item.end,
  };
  return areaOrder
    ? {
        ...card,
        areaStyle: withToken(workGraphAreaStyle(item.colorKey ?? item.group, areaOrder), item),
      }
    : { ...card, tone: item.tone ?? 'accent' };
}

function withToken(style: WorkGraphAreaStyle, item: GanttItem): WorkGraphAreaStyle {
  return item.colorToken ? { ...style, colorToken: item.colorToken } : style;
}

export interface GanttMarker {
  readonly id: string;
  readonly label: string;
  /** ISO date (YYYY-MM-DD). */
  readonly date: string;
  readonly kind?: 'goal' | 'milestone';
}

/** F-029-T01: the words of the window's navigation; English by default. */
export interface GanttNavLabels {
  readonly previous: string;
  readonly today: string;
  readonly next: string;
}

const NAV_LABELS: GanttNavLabels = { previous: 'Previous', today: 'Today', next: 'Next' };

/**
 * F-029-T12: the Gantt's own words, English by default, so a page in another language shows none of them in English.
 * `zoom`, `navigation` and `view` follow `label` in the names of the control groups.
 */
export interface GanttLabels {
  /** Each zoom level's word; `GANTT_ZOOMS`' English word when absent. */
  readonly zoomLevels: Partial<Record<GanttZoom, string>>;
  readonly zoom: string;
  readonly navigation: string;
  readonly view: string;
  /** The view switch: the chart and its table fallback. */
  readonly timeline: string;
  readonly table: string;
  /** The head of the label column over the chart. */
  readonly axis: string;
  /** The table's column heads. */
  readonly group: string;
  readonly item: string;
  readonly start: string;
  readonly end: string;
}

const LABELS: GanttLabels = {
  zoomLevels: {},
  zoom: 'zoom',
  navigation: 'navigation',
  view: 'view',
  timeline: 'Timeline',
  table: 'Table',
  axis: 'Group / Item',
  group: 'Group',
  item: 'Item',
  start: 'Start',
  end: 'End',
};
const NAV_KEYS = ['previous', 'today', 'next'] as const;
/** The width of the label column, which the track does not take. */
const LABEL_PX = 180;

export const GANTT_ZOOMS: readonly { id: GanttZoom; label: string; days: number | null }[] = [
  { id: 'day', label: 'Day', days: 1 },
  { id: 'week', label: 'Week', days: 7 },
  { id: 'month', label: 'Month', days: 30 },
  { id: '3m', label: '3 months', days: 90 },
  { id: '6m', label: '6 months', days: 180 },
  { id: 'all', label: 'All', days: null },
];

const DAY_MS = 86_400_000;
let ganttCount = 0;

function parseDay(iso: string): number {
  const t = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(t) ? 0 : Math.floor(t / DAY_MS);
}

/** F-029-T03: the time of day an instant names, as written, as a share of the day; null for a plain day. */
function timeOfDay(iso: string): number | null {
  const m = /T(\d{2}):(\d{2})/.exec(iso);
  return m ? (Number(m[1]) * 60 + Number(m[2])) / 1440 : null;
}

function formatDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/**
 * F-024-T01: Gantt-style timeline. One bar per item, collapsible grouped rows (summarised to one
 * span bar when collapsed), goal/milestone markers, zoom levels (day with hours (F-029-T03), week, month, 3m, 6m, all),
 * weekends treated as working days, keyboard navigation, and a semantic table fallback.
 */
@Component({
  selector: 'bx-gantt',
  imports: [BxIcon, BxStepCard],
  template: `
    <div class="bx-gantt" data-testid="bx-gantt">
      <div class="bx-gantt-head">
        @if (showTitle()) {
          <span class="bx-gantt-title">{{ label() }}</span>
        }
        <div class="bx-gantt-controls">
          <div class="bx-gantt-group" role="group" [attr.aria-label]="label() + ' ' + words().zoom">
            @for (z of zooms; track z.id) {
              <button
                type="button"
                class="bx-gantt-btn"
                [class.active]="zoom() === z.id"
                [attr.aria-pressed]="zoom() === z.id"
                [attr.data-gantt-zoom]="z.id"
                (click)="zoom.set(z.id)"
              >
                {{ words().zoomLevels[z.id] ?? z.label }}
              </button>
            }
          </div>
          @if (zoom() !== 'all') {
            <div class="bx-gantt-group" role="group" [attr.aria-label]="label() + ' ' + words().navigation"
            >
              @for (key of navKeys; track key) {
                <button type="button" class="bx-gantt-btn" [attr.data-gantt-nav]="key" (click)="move(key)">
                  {{ navWords()[key] }}
                </button>
              }
            </div>
          }
          <div class="bx-gantt-group" role="group" [attr.aria-label]="label() + ' ' + words().view">
            <button
              type="button"
              class="bx-gantt-btn"
              [class.active]="display() === 'chart'"
              [attr.aria-pressed]="display() === 'chart'"
              data-testid="bx-gantt-view-chart"
              (click)="display.set('chart')"
            >
              {{ words().timeline }}
            </button>
            <button
              type="button"
              class="bx-gantt-btn"
              [class.active]="display() === 'table'"
              [attr.aria-pressed]="display() === 'table'"
              data-testid="bx-gantt-view-table"
              (click)="display.set('table')"
            >
              {{ words().table }}
            </button>
          </div>
          <ng-content select="[bx-gantt-actions]" />
        </div>
      </div>

      @if (!items().length) {
        <p class="bx-gantt-empty">{{ emptyText() }}</p>
      } @else if (display() === 'chart') {
        <div class="bx-gantt-scroll" (wheel)="onWheel($event)">
          <div class="bx-gantt-grid" role="region" [attr.aria-label]="label()">
            <div class="bx-gantt-axis">
              <span class="bx-gantt-axis-label">{{ words().axis }}</span>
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
                  @if (g.area) {
                    <span
                      class="bx-gantt-swatch"
                      data-testid="bx-gantt-swatch"
                      aria-hidden="true"
                      [attr.data-area-pattern]="g.area.pattern"
                      [style.--bx-gantt-area]="areaColor(g.area)"
                    ></span>
                  }
                  <span>{{ g.label }}</span>
                  <span class="bx-gantt-count">({{ g.items.length }})</span>
                </button>
                <div class="bx-gantt-track">
                  @if (isCollapsed(g.name)) {
                    <span
                      class="bx-gantt-bar summary"
                      data-testid="bx-gantt-summary"
                      [class.bx-gantt-area]="!!g.area"
                      [attr.data-area-pattern]="g.area?.pattern ?? null"
                      [style.--bx-gantt-area]="g.area ? areaColor(g.area) : null"
                      [style.left.%]="barLeft(g.from)"
                      [style.width.%]="barWidth(g.from, g.to)"
                      [attr.title]="g.label + ': ' + dateText(g.start) + ' – ' + dateText(g.end)"
                    >
                      {{ g.label }} ({{ g.items.length }})
                    </span>
                    <!-- F-029-T09: the folded group's end on its own row: a shape and words, never colour alone. -->
                    <span
                      class="bx-gantt-end"
                      data-testid="bx-gantt-group-end"
                      role="img"
                      [attr.aria-label]="endText(g.label, g.end)"
                      [attr.title]="endText(g.label, g.end)"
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
                    @if (item.short) {
                      <span class="bx-gantt-item-label bx-gantt-item-short" [attr.title]="item.label">
                        @if (item.icon && isIcon(item.icon)) {
                          <bx-icon [name]="item.icon" />
                        } @else if (item.icon) {
                          <span aria-hidden="true">{{ item.icon }}</span>
                        }
                        {{ item.short }}
                      </span>
                    } @else {
                      <span class="bx-gantt-item-label">{{ item.label }}</span>
                    }
                    <div class="bx-gantt-track">
                      @if (barWidth(item.from, item.to) > 0) {
                        <bx-step-card
                          class="bx-gantt-bar-host"
                          size="bar"
                          buttonTestId="bx-gantt-bar"
                          [item]="toStepCard(item, areaOrder())"
                          [style.left.%]="barLeft(item.from)"
                          [style.width.%]="barWidth(item.from, item.to)"
                          barPlaceholder="…"
                          [describedBy]="openItem() === item.id ? popoverId(item.id) : null"
                          (open)="itemSelect.emit($event)"
                          (mouseenter)="openItem.set(item.id)"
                          (mouseleave)="close(item.id)"
                          (focusin)="openItem.set(item.id)"
                          (focusout)="close(item.id)"
                          (keydown.escape)="openItem.set(null)"
                        />
                        <!-- F-029-T02: the bar's details, on hover, focus or click (a click focuses the bar). -->
                        @if (openItem() === item.id) {
                          <span
                            class="bx-gantt-popover"
                            role="tooltip"
                            data-testid="bx-gantt-popover"
                            [id]="popoverId(item.id)"
                            [style.left.%]="barLeft(item.from)"
                          >
                            <span class="bx-gantt-popover-text">{{ item.detail || item.label }}</span>
                            <span class="bx-gantt-popover-dates">{{ dateText(item.start) }} – {{ dateText(item.end) }}</span
                            >
                          </span>
                        }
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
                    {{ m.kind === 'goal' ? '◆' : '●' }} {{ m.label }} ({{ dateText(m.date) }})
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
                <th scope="col">{{ words().group }}</th>
                <th scope="col">{{ words().item }}</th>
                <th scope="col">{{ words().start }}</th>
                <th scope="col">{{ words().end }}</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.id) {
                <tr>
                  <td>{{ item.groupLabel ?? item.group }}</td>
                  <td>
                    <button
                      type="button"
                      class="bx-gantt-table-btn"
                      (click)="itemSelect.emit(item.id)"
                    >
                      {{ item.label }}
                    </button>
                  </td>
                  <td>{{ dateText(item.start) }}</td>
                  <td>{{ dateText(item.end) }}</td>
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
    /* F-029-T01: the chart scrolls inside its box, the date header stays at the top and the labels at the left. */
    .bx-gantt-scroll {
      overflow: auto;
      max-block-size: var(--bx-gantt-max-height, 70vh);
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
      position: sticky;
      top: 0;
      z-index: 3;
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
    .bx-gantt-axis-label,
    .bx-gantt-item-label,
    .bx-gantt-group-btn {
      position: sticky;
      left: 0;
      z-index: 2;
      align-self: stretch;
      box-sizing: border-box;
      background: var(--bx-surface);
    }
    .bx-gantt-axis-label {
      background: var(--bx-surface-sunken);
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
      background: var(--bx-surface-raised);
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
    /* F-029-T02: a compact left label stays on one line. */
    .bx-gantt-item-short {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow-wrap: normal;
    }
    .bx-gantt-popover {
      position: absolute;
      top: calc(100% - 2px);
      z-index: 3;
      display: grid;
      gap: var(--bx-space-1);
      max-inline-size: min(320px, 80vw);
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-xs);
      pointer-events: none;
    }
    .bx-gantt-popover-dates {
      color: var(--bx-text-muted);
    }
    /* F-029-T04: a group's area as the work graph draws it: its colour, and its stripes or diagonals. */
    .bx-gantt-swatch {
      display: inline-block;
      inline-size: 12px;
      block-size: 12px;
      border-radius: var(--bx-radius-sm);
      background: var(--bx-gantt-area);
    }
    .bx-gantt-swatch[data-area-pattern='stripe'],
    .bx-gantt-bar.summary.bx-gantt-area[data-area-pattern='stripe'] {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-gantt-swatch[data-area-pattern='diag'],
    .bx-gantt-bar.summary.bx-gantt-area[data-area-pattern='diag'] {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-gantt-bar.summary.bx-gantt-area {
      border-color: var(--bx-gantt-area);
      background-color: var(--bx-gantt-area);
      color: var(--bx-on-status, var(--bx-on-accent));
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
  /**
   * F-049-T01: false leaves the visible title out (a host that names the view itself); `label` still names the
   * control groups and the chart. Content marked `bx-gantt-actions` is drawn in the bar after its own groups.
   */
  readonly showTitle = input(true);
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
  /** F-029-T04: the work graph's area order; given, bars and groups take their area's colour and pattern. */
  readonly areaOrder = input<readonly string[] | null>(null);
  protected readonly areaColor = areaColor;
  protected readonly display = signal<'chart' | 'table'>('chart');
  /** F-029-T02: the folded groups, by key; a consumer can fold or open them all, or start with every group folded. */
  readonly collapsed = model<ReadonlySet<string>>(new Set());
  /** F-029-T02: the item whose details are open. */
  protected readonly openItem = signal<string | null>(null);
  protected readonly isIcon = isIconName;
  private readonly uid = `bx-gantt-${++ganttCount}`;

  /** F-029-T01: the navigation's words. */
  readonly navLabels = input<Partial<GanttNavLabels>>({});
  protected readonly navWords = computed(() => ({ ...NAV_LABELS, ...this.navLabels() }));
  protected readonly navKeys = NAV_KEYS;
  /** F-029-T12: the Gantt's other words (zoom levels, view switch, axis and table heads). */
  readonly labels = input<Partial<GanttLabels>>({});
  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  /** Sideways scroll not yet worth a whole day. */
  private wheelRest = 0;

  protected readonly range = computed(() => {
    const days = [
      ...this.items().flatMap((i) => [parseDay(i.start), parseDay(i.end)]),
      ...this.markers().map((m) => parseDay(m.date)),
    ].filter((d) => d > 0);
    if (!days.length) return { start: 0, span: 1 };
    const min = Math.min(...days);
    const max = Math.max(...days);
    const zoomDef = GANTT_ZOOMS.find((z) => z.id === this.zoom());
    if (!zoomDef?.days) return { start: min, span: Math.max(1, max - min + 1) };
    const from = this.from();
    return { start: from ? parseDay(from) : min, span: zoomDef.days };
  });

  /** F-029-T01: Previous and Next move one window; Today starts the window today. */
  protected move(key: (typeof NAV_KEYS)[number]): void {
    const { start, span } = this.range();
    if (key === 'today') this.from.set(this.today() ?? formatDay(Math.floor(Date.now() / DAY_MS)));
    else this.from.set(formatDay(start + (key === 'next' ? span : -span)));
  }

  /** F-029-T01: a sideways scroll (or Shift with the wheel) moves the window by the days it covers on the track. */
  protected onWheel(ev: WheelEvent): void {
    const box = ev.currentTarget as HTMLElement;
    const sideways =
      Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.shiftKey ? ev.deltaY : 0;
    // The window fits the box; on a narrow screen the box scrolls first, as any scroller does.
    if (!sideways || this.zoom() === 'all' || box.scrollWidth > box.clientWidth + 1) return;
    ev.preventDefault();
    const { start, span } = this.range();
    const perDay = Math.max(1, (box.clientWidth - LABEL_PX) / span);
    this.wheelRest += sideways;
    const days = Math.trunc(this.wheelRest / perDay);
    if (!days) return;
    this.wheelRest -= days * perDay;
    this.from.set(formatDay(start + days));
  }

  protected readonly groups = computed(() => {
    // F-029-T03: `from` and `to` are where a bar starts and ends on the track, in days: in the Day view at the hours an
    // instant names, elsewhere on whole days.
    const hours = this.zoom() === 'day';
    const order = this.areaOrder();
    const map = new Map<
      string,
      {
        name: string;
        label: string;
        area: ReturnType<typeof workGraphAreaStyle> | null;
        items: (GanttItem & { startDay: number; endDay: number; from: number; to: number })[];
        startDay: number;
        endDay: number;
        from: number;
        to: number;
        start: string;
        end: string;
      }
    >();
    for (const item of this.items()) {
      const startDay = parseDay(item.start);
      const endDay = Math.max(startDay, parseDay(item.end));
      const from = startDay + ((hours && timeOfDay(item.start)) || 0);
      const to = Math.max(from, endDay + ((hours ? timeOfDay(item.end) : null) ?? 1));
      const existing = map.get(item.group);
      if (existing) {
        existing.items.push({ ...item, startDay, endDay, from, to });
        existing.from = Math.min(existing.from, from);
        existing.to = Math.max(existing.to, to);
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
          label: item.groupLabel ?? item.group,
          // F-029-T12: only a group that is an area (its key in areaOrder) draws an area colour, taken from its
          // item's colorKey (the group key when absent); a queue, step or Now row draws none.
          area: order?.includes(item.group)
            ? withToken(workGraphAreaStyle(item.colorKey ?? item.group, order), item)
            : null,
          items: [{ ...item, startDay, endDay, from, to }],
          startDay,
          endDay,
          from,
          to,
          start: item.start,
          end: item.end,
        });
      }
    }
    return [...map.values()];
  });

  /**
   * F-029-T01: ticks fit the window: up to two weeks a tick a day ("Mon 8"), up to two months a day every few days
   * ("8 Dec"), longer each month's name ("Dec", "Jan 2027" when the year changes), in the locale's words.
   */
  protected readonly ticks = computed(() => {
    const { start, span } = this.range();
    const write = (day: number, options: Intl.DateTimeFormatOptions) =>
      new Date(day * DAY_MS).toLocaleDateString(this.locale(), { ...options, timeZone: 'UTC' });
    const at = (day: number, label: string) => ({ day, label, pct: ((day - start) / span) * 100 });
    // F-029-T03: the Day view, a tick every three hours ("09:00").
    if (span === 1)
      return Array.from({ length: 8 }, (_, i) =>
        at(
          start + i / 8,
          new Date((start + i / 8) * DAY_MS).toLocaleTimeString(this.locale(), {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'UTC',
          }),
        ),
      );
    if (span <= 14)
      return Array.from({ length: span }, (_, i) =>
        at(start + i, write(start + i, { weekday: 'short', day: 'numeric' })),
      );
    if (span <= 62) {
      const step = Math.ceil(span / 6);
      return Array.from({ length: Math.ceil(span / step) }, (_, i) =>
        at(start + i * step, write(start + i * step, { day: 'numeric', month: 'short' })),
      );
    }
    const out: { day: number; label: string; pct: number }[] = [];
    let year = new Date(start * DAY_MS).getUTCFullYear();
    for (let day = start; day < start + span; day++) {
      const d = new Date(day * DAY_MS);
      if (d.getUTCDate() !== 1) continue;
      const changed = d.getUTCFullYear() !== year;
      year = d.getUTCFullYear();
      out.push(
        at(day, write(day, changed ? { month: 'short', year: 'numeric' } : { month: 'short' })),
      );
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

  protected popoverId(item: string): string {
    return `${this.uid}-pop-${item.replace(/[^A-Za-z0-9_-]/g, '_')}`;
  }

  protected close(item: string): void {
    if (this.openItem() === item) this.openItem.set(null);
  }

  protected isCollapsed(group: string): boolean {
    return this.collapsed().has(group);
  }

  protected toggleGroup(group: string): void {
    const next = new Set(this.collapsed());
    if (next.has(group)) next.delete(group);
    else next.add(group);
    this.collapsed.set(next);
  }

  /** Where a bar starts on the track (`from` in days). */
  protected barLeft(from: number): number {
    const { start, span } = this.range();
    return Math.max(0, Math.min(100, ((from - start) / span) * 100));
  }

  /** A bar's width from `from` to `to` (in days, `to` excluded), cut to the window; 0 when outside it. */
  protected barWidth(from: number, to: number): number {
    const { start, span } = this.range();
    const clampedStart = Math.max(start, from);
    const clampedEnd = Math.min(start + span, to);
    if (clampedEnd <= clampedStart) return 0;
    return Math.max(2, ((clampedEnd - clampedStart) / span) * 100);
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

  /** F-029-T12: a date in the locale's words, with its time when it has one ("7 dic 2026, 09:00"). */
  protected dateText(iso: string): string {
    const time = timeOfDay(iso);
    return new Date(parseDay(iso) * DAY_MS + Math.round((time ?? 0) * DAY_MS)).toLocaleString(
      this.locale(),
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(time === null ? {} : { hour: '2-digit', minute: '2-digit' }),
        timeZone: 'UTC',
      },
    );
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
