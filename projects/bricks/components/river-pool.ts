import { NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, computed, input, model, output, signal } from '@angular/core';
import { BxIcon } from './icon';
import { BxSelect } from './select';
import type { RiverLabels, RiverMilestone, RiverPoolGroup, RiverPoolStep } from './river';

/** F-033-T22: the pool's two views: the mock's flow rows, or the first pass's grouped list. */
export type RiverPoolView = 'flow' | 'list';

/** F-033-T56 (owner 2026-12-22): how the steps in no batch are grouped; from Month out each group is its name and count. */
export type RiverGroupBy = 'day' | 'week' | 'month' | 'all';
export const RIVER_GROUPS: readonly (readonly [RiverGroupBy, string])[] = [
  ['day', 'Day'],
  ['week', 'Week'],
  ['month', 'Month'],
  ['all', 'All'],
];

/** A milestone under its pool group, with its fold's words and its chips when it has steps. */
export interface RiverMilestoneRow {
  readonly milestone: RiverMilestone;
  readonly open: boolean;
  readonly name: string;
  readonly chips: readonly RiverPoolStep[] | null;
}

/** A pool group as bx-river draws it: its day line, whether it is open, its fold's words and its milestones. */
export interface RiverPoolRow {
  readonly group: RiverPoolGroup;
  readonly dayLine: boolean;
  readonly open: boolean;
  /** The list's fold words: "next week · 21 steps · 40 h". */
  readonly name: string;
  /** The flow's fold words: "21 steps · about 40 h". */
  readonly summary: string;
  readonly milestones: readonly RiverMilestoneRow[];
}

/**
 * bx-river's pool of work in no batch yet (F-033-T08, F-033-T15, F-033-T22), drawn inside bx-river: its head with a
 * Flow | List switch, then the flow (one row per group, its label in a left column with a ring on a line, at most
 * `limit` chips and a "+ N more" chip, a folded group as a bordered "21 steps · about 40 h · click to open", milestones
 * as ◆ chips) or the grouped list. The chips are bx-river's own (`chip`), so their lines and menus stay bx-river's.
 */
@Component({
  selector: 'bx-river-pool',
  imports: [NgTemplateOutlet, BxIcon, BxSelect],
  template: `
    <div class="bx-rv-pool-head">
      <span class="bx-rv-pool-title" aria-hidden="true">{{ words().pool }}</span>
      <!-- F-033-T56 (owner 2026-12-22): in place of the river's Zoom, which only regrouped this list. -->
      @if (narrow()) {
        <bx-select
          class="bx-rv-group-select"
          [options]="groups()"
          [ariaLabel]="words().groupBy"
          [value]="group()"
          (valueChange)="pick($event)"
        />
      } @else {
        <span class="bx-rv-group" role="group" [attr.aria-label]="words().groupBy">
          <span aria-hidden="true">{{ words().groupBy }}:</span>&ngsp;
          <span class="bx-rv-groups">
            @for (g of groups(); track g.value) {
              <button type="button" [attr.aria-pressed]="group() === g.value" (click)="pick(g.value)">
                {{ g.label }}</button
              >&ngsp;
            }
          </span>
        </span>
      }
      <span class="bx-rv-views" role="group" [attr.aria-label]="words().poolView">
        <button type="button" [attr.aria-pressed]="view() === 'flow'" (click)="view.set('flow')">
          {{ words().flow }}
        </button>
        <button type="button" [attr.aria-pressed]="view() === 'list'" (click)="view.set('list')">
          {{ words().list }}
        </button>
      </span>
    </div>
    @if (view() === 'flow') {
      <div class="bx-rv-flow" role="group" [attr.aria-label]="words().pool">
        @for (g of rows(); track g.group.id) {
          @if (g.dayLine) {
            <p class="bx-rv-flow-day"><bx-icon name="calendar" /><span>{{ g.group.day }}</span></p>
          }
          <div class="bx-rv-flow-row" [attr.data-pool-group]="g.group.id">
            @if (foldable(g.group) && !far()) {
              <button
                type="button"
                class="bx-rv-flow-label"
                [attr.aria-expanded]="g.open"
                (click)="fold.emit(g.group.id)"
              >
                {{ g.group.label }}&ngsp;<span aria-hidden="true">{{ g.open ? '▾' : '▸' }}</span>
              </button>
            } @else {
              <span class="bx-rv-flow-label">{{ g.group.label }}</span>
            }
            <span class="bx-rv-flow-ring" aria-hidden="true"></span>
            <div class="bx-rv-flow-body">
              @if (foldable(g.group) && (far() || !g.open)) {
                @if (far()) {
                  <p class="bx-rv-flow-fold" [attr.data-pool-fold]="g.group.id">{{ g.summary }}</p>
                } @else {
                  <button
                    type="button"
                    class="bx-rv-flow-fold"
                    aria-expanded="false"
                    [attr.data-pool-fold]="g.group.id"
                    (click)="fold.emit(g.group.id)"
                  >
                    {{ g.summary }} · {{ words().clickOpen }}
                  </button>
                }
              } @else if (g.group.steps?.length) {
                <ul class="bx-rv-chips">
                  @for (s of shown(g.group); track s.id) {
                    <li>
                      <ng-container
                        *ngTemplateOutlet="chip(); context: { $implicit: s, pooled: true, flow: true }"
                      />
                    </li>
                  }
                  @if (hidden(g.group); as n) {
                    <li>
                      <button
                        type="button"
                        class="bx-rv-flow-fold"
                        aria-expanded="false"
                        [attr.data-pool-more]="g.group.id"
                        [attr.data-meant]="meant(g.group) ? '' : null"
                        (click)="showAll(g.group.id)"
                      >
                        {{ words().moreSteps.replace('{n}', '' + n) }}&ngsp;<span aria-hidden="true"
                          >▸</span
                        >
                      </button>
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
          @for (m of milestonesOf(g); track m.milestone.id) {
            <div class="bx-rv-flow-row">
              <div class="bx-rv-flow-body">
                @if (m.chips) {
                  <button
                    type="button"
                    class="bx-rv-mschip"
                    [attr.aria-expanded]="m.open"
                    (click)="fold.emit(m.milestone.id)"
                  >
                    <span class="bx-sr-only">{{ words().milestone }}:</span>&ngsp;{{ m.name }}
                  </button>
                } @else {
                  <span class="bx-rv-mschip"
                    ><span class="bx-sr-only">{{ words().milestone }}:</span>&ngsp;{{
                      m.milestone.label
                    }}</span
                  >
                }
                <ng-container *ngTemplateOutlet="change(); context: { $implicit: m.milestone.id }" />
                @if (m.open && m.chips) {
                  <ul class="bx-rv-chips" [attr.data-milestone]="m.milestone.id">
                    @for (s of m.chips; track s.id) {
                      <li>
                        <ng-container
                          *ngTemplateOutlet="chip(); context: { $implicit: s, pooled: false, flow: true }"
                        />
                      </li>
                    }
                  </ul>
                }
              </div>
            </div>
          }
        }
      </div>
    } @else {
      <div class="bx-rv-pool" role="group" [attr.aria-label]="words().pool">
        @for (g of rows(); track g.group.id) {
          @if (g.dayLine) {
            <p class="bx-rv-dayline">
              <bx-icon name="calendar" /><span>{{ g.group.day }}</span>
            </p>
          }
          <div class="bx-rv-pool-group" [attr.data-pool-group]="g.group.id">
            @if (far()) {
              <p class="bx-rv-pool-label" [attr.data-pool-fold]="g.group.id">
                {{ g.name }}
              </p>
            } @else if (foldable(g.group)) {
              <button
                type="button"
                class="bx-rv-pool-label"
                [attr.aria-expanded]="g.open"
                [attr.data-pool-fold]="g.open ? null : g.group.id"
                (click)="fold.emit(g.group.id)"
              >
                {{ g.name }}
              </button>
            } @else {
              <p class="bx-rv-pool-label">{{ g.group.label }}</p>
            }
            @if (!far() && g.open && g.group.steps?.length) {
              <ul class="bx-rv-chips">
                @for (s of g.group.steps; track s.id) {
                  <li>
                    <ng-container *ngTemplateOutlet="chip(); context: { $implicit: s, pooled: true }" />
                  </li>
                }
              </ul>
            }
            @for (m of milestonesOf(g); track m.milestone.id) {
              <p class="bx-rv-milestone">
                @if (m.chips) {
                  <button
                    type="button"
                    class="bx-rv-milestone-fold"
                    [attr.aria-expanded]="m.open"
                    (click)="fold.emit(m.milestone.id)"
                  >
                    <span class="bx-rv-milestone-word">{{ words().milestone }}:</span
                    >&ngsp;{{ m.name }}
                  </button>
                } @else {
                  <span class="bx-rv-milestone-word">{{ words().milestone }}:</span
                  >&ngsp;{{ m.milestone.label }}
                }
                <ng-container *ngTemplateOutlet="change(); context: { $implicit: m.milestone.id }" />
              </p>
              @if (m.open && m.chips) {
                <ul class="bx-rv-chips" [attr.data-milestone]="m.milestone.id">
                  @for (s of m.chips; track s.id) {
                    <li>
                      <ng-container
                        *ngTemplateOutlet="chip(); context: { $implicit: s, pooled: false }"
                      />
                    </li>
                  }
                </ul>
              }
            }
          </div>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--bx-space-2);
      min-inline-size: 0;
      /* F-033-T60: beside the time axis, for the lines to the steps and their arrowheads. */
      --bx-rv-lane: 24px;
    }
    button {
      font: inherit;
      cursor: pointer;
    }
    button:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    /* F-033-T69: as wide as the river's view and always in it, clear of its fading sides; over the lines once scrolled. */
    .bx-rv-pool-head {
      position: sticky;
      left: 0;
      z-index: 3;
      box-sizing: border-box;
      max-inline-size: 100cqi;
      padding-left: var(--bx-rv-fade-left, 0px);
      padding-right: var(--bx-rv-fade, 0px);
      background: var(--bx-rv-pool-head-bg, transparent);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-pool-title {
      margin-inline-end: auto;
    }
    .bx-rv-group {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
      color: var(--bx-text-muted);
      font-weight: normal;
    }
    .bx-rv-groups,
    .bx-rv-views {
      display: inline-flex;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      overflow: hidden;
    }
    .bx-rv-groups button,
    .bx-rv-views button {
      min-block-size: 24px;
      padding: 0 var(--bx-space-2);
      border: 0;
      background: var(--bx-surface);
      color: var(--bx-text);
      font-weight: normal;
    }
    .bx-rv-groups [aria-pressed='true'],
    .bx-rv-views [aria-pressed='true'] {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-rv-dayline,
    .bx-rv-milestone,
    .bx-rv-flow-day {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-dayline,
    .bx-rv-flow-day {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding-block-start: var(--bx-space-1);
      border-block-start: var(--bx-line-width) dashed var(--bx-border);
      white-space: nowrap;
    }
    .bx-rv-dayline,
    .bx-rv-milestone {
      inline-size: fit-content;
    }
    .bx-rv-flow-day {
      color: var(--bx-text-muted);
    }
    .bx-rv-pool {
      display: grid;
      gap: var(--bx-space-2);
      margin-inline-start: var(--bx-space-1);
      padding-inline-start: calc(var(--bx-space-3) + var(--bx-rv-lane));
      border-inline-start: calc(var(--bx-line-width) * 2) dashed var(--bx-accent);
      min-inline-size: 0;
    }
    .bx-rv-pool-group,
    .bx-rv-flow-body {
      display: grid;
      gap: var(--bx-space-1);
      min-inline-size: 0;
    }
    .bx-rv-pool-label,
    .bx-rv-flow-label {
      position: relative;
      justify-self: start;
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
      white-space: nowrap;
    }
    .bx-rv-pool-label::before {
      content: '';
      position: absolute;
      inset-inline-start: calc(-1 * var(--bx-space-3) - var(--bx-rv-lane) - 6px);
      inset-block-start: 0.35em;
      inline-size: 8px;
      block-size: 8px;
      border-radius: 50%;
      background: var(--bx-accent);
    }
    button.bx-rv-pool-label,
    .bx-rv-milestone-fold,
    .bx-rv-flow-label {
      min-block-size: 24px;
    }
    .bx-rv-milestone-fold {
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      text-align: start;
    }
    .bx-rv-milestone::before,
    .bx-rv-mschip::before {
      content: '◆ ';
      color: var(--bx-accent);
    }
    .bx-rv-chips {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1);
      margin: 0;
      padding: 0;
      list-style: none;
      min-inline-size: 0;
    }
    .bx-rv-chips li {
      display: flex;
      max-inline-size: 100%;
      min-inline-size: 0;
    }
    .bx-rv-flow {
      position: relative;
      display: grid;
      gap: var(--bx-space-1);
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      min-inline-size: 0;
    }
    /* B-076: one grid for every row, so the time column is as wide as the longest label, uncut, and the line sits in the next column. */
    .bx-rv-flow {
      grid-template-columns: max-content 1rem minmax(0, 1fr);
      column-gap: var(--bx-space-1);
      align-items: start;
    }
    .bx-rv-flow::before {
      content: '';
      position: absolute;
      grid-column: 2;
      grid-row: 1 / -1;
      inset-block: 0;
      inset-inline-start: 50%;
      border-inline-start: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-rv-flow-row {
      display: contents;
    }
    .bx-rv-flow > .bx-rv-flow-day {
      grid-column: 1 / -1;
    }
    /* Beside the lane, never into it. */
    .bx-rv-flow-day > span {
      max-inline-size: 6rem;
      white-space: normal;
    }
    .bx-rv-flow-body {
      margin-inline-start: var(--bx-rv-lane);
    }
    .bx-rv-flow-row > .bx-rv-flow-body:only-child {
      grid-column: 3;
    }
    .bx-rv-flow-label {
      justify-self: end;
      line-height: 24px;
    }
    .bx-rv-flow-ring {
      position: relative;
      justify-self: center;
      margin-block-start: 7px;
      inline-size: 10px;
      block-size: 10px;
      box-sizing: border-box;
      border: calc(var(--bx-line-width) * 2) solid var(--bx-text-muted);
      border-radius: 50%;
      background: var(--bx-surface);
    }
    .bx-rv-flow-fold,
    .bx-rv-mschip {
      justify-self: start;
      max-inline-size: 100%;
      min-block-size: 24px;
      margin: 0;
      padding: 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      line-height: 22px;
      text-align: start;
    }
    .bx-rv-mschip,
    [data-meant] {
      border-color: var(--bx-accent);
      color: var(--bx-text);
    }
  `,
})
export class BxRiverPool {
  readonly rows = input.required<readonly RiverPoolRow[]>();
  readonly words = input.required<RiverLabels>();
  /** From Month out every group folds to its label and count. */
  readonly far = input(false);
  /** F-033-T56: how the host groups the steps, and the reader's choice of another way. */
  readonly group = input<RiverGroupBy>('day');
  readonly groupChange = output<RiverGroupBy>();
  /** On a phone the choice is a select. */
  readonly narrow = input(false);
  readonly view = model<RiverPoolView>('list');
  /** At most this many chips in a flow row before its "+ N more" chip; 0 shows them all. */
  readonly limit = input(0);
  /** F-033-T60: the steps a line shown now starts or ends at. */
  readonly ends = input<ReadonlySet<string>>(new Set());
  /** bx-river's chip and change label. */
  readonly chip = input.required<TemplateRef<unknown>>();
  readonly change = input.required<TemplateRef<unknown>>();
  /** A group's or a milestone's fold, by id. */
  readonly fold = output<string>();

  protected readonly groups = computed(() =>
    RIVER_GROUPS.map(([value, label]) => ({
      value,
      label: this.words().groupLevels[value] ?? label,
    })),
  );
  protected pick(value: string): void {
    const group = RIVER_GROUPS.find(([g]) => g === value);
    if (group) this.groupChange.emit(group[0]);
  }

  /** The flow rows whose "+ N more" chip was opened. */
  private readonly all = signal<ReadonlySet<string>>(new Set());
  protected showAll(id: string): void {
    this.all.set(new Set([...this.all(), id]));
  }
  protected foldable(group: RiverPoolGroup): boolean {
    return group.count !== undefined || !!group.steps?.length;
  }
  /** B-076: a collapsed group hides its milestones with its steps. */
  protected milestonesOf(row: RiverPoolRow): readonly RiverMilestoneRow[] {
    return this.foldable(row.group) && (this.far() || !row.open) ? [] : row.milestones;
  }
  protected shown(group: RiverPoolGroup): readonly RiverPoolStep[] {
    const steps = group.steps ?? [];
    const limit = this.limit();
    return limit > 0 && !this.all().has(group.id) ? steps.slice(0, limit) : steps;
  }
  /** A line shown now means a step inside "+ N more". */
  protected meant(group: RiverPoolGroup): boolean {
    return (group.steps ?? []).slice(this.shown(group).length).some((s) => this.ends().has(s.id));
  }
  protected hidden(group: RiverPoolGroup): number {
    return (group.steps?.length ?? 0) - this.shown(group).length;
  }
}
