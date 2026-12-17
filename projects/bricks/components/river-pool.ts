import { NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, input, model, output, signal } from '@angular/core';
import { BxIcon } from './icon';
import type { RiverLabels, RiverMilestone, RiverPoolGroup, RiverPoolStep } from './river';

/** F-033-T22: the pool's two views: the mock's flow rows, or the first pass's grouped list. */
export type RiverPoolView = 'flow' | 'list';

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
  imports: [NgTemplateOutlet, BxIcon],
  template: `
    <div class="bx-rv-pool-head">
      <span class="bx-rv-pool-title" aria-hidden="true">{{ words().pool }}</span>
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
          @for (m of g.milestones; track m.milestone.id) {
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
          <div
            class="bx-rv-pool-group"
            [attr.data-pool-group]="g.group.id"
            [style.contain-intrinsic-block-size]="'auto ' + estimate(g)"
          >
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
            @for (m of g.milestones; track m.milestone.id) {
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
    }
    button {
      font: inherit;
      cursor: pointer;
    }
    button:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-rv-pool-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-rv-views {
      display: inline-flex;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      overflow: hidden;
    }
    .bx-rv-views button {
      min-block-size: 24px;
      padding: 0 var(--bx-space-2);
      border: 0;
      background: var(--bx-surface);
      color: var(--bx-text);
      font-weight: normal;
    }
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
      padding-inline-start: var(--bx-space-3);
      border-inline-start: calc(var(--bx-line-width) * 2) dashed var(--bx-accent);
      min-inline-size: 0;
    }
    .bx-rv-pool-group,
    .bx-rv-flow-body {
      display: grid;
      gap: var(--bx-space-1);
      min-inline-size: 0;
    }
    /* B-056-T02: a list group or flow row out of view (with the browser's margin) is not drawn until it scrolls near:
       its words and chips stay in the page, for a screen reader and a find, and keep their place by an estimate of
       its height. Its padding, given back by its margins, holds what its paint containment would clip: focus rings
       and the list label's dot. */
    .bx-rv-pool-group,
    .bx-rv-flow-row {
      --bx-rv-ink: calc(var(--bx-focus-width) + var(--bx-focus-offset));
      content-visibility: auto;
      margin: calc(-1 * var(--bx-rv-ink));
      padding: var(--bx-rv-ink);
    }
    .bx-rv-flow-row {
      contain-intrinsic-block-size: auto 24px;
    }
    .bx-rv-pool-group {
      margin-inline-start: calc(-1 * var(--bx-space-3) - 6px);
      padding-inline-start: calc(var(--bx-space-3) + 6px);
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
      inset-inline-start: calc(-1 * var(--bx-space-3) - 6px);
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
    .bx-rv-flow::before {
      content: '';
      position: absolute;
      inset-block: var(--bx-space-2);
      inset-inline-start: calc(var(--bx-space-2) + 6.5rem + var(--bx-space-1));
      border-inline-start: var(--bx-line-width) solid var(--bx-border);
    }
    .bx-rv-flow-row {
      display: grid;
      grid-template-columns: 6rem 1rem minmax(0, 1fr);
      gap: var(--bx-space-1);
      align-items: start;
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
    .bx-rv-mschip {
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
  readonly view = model<RiverPoolView>('list');
  /** At most this many chips in a flow row before its "+ N more" chip; 0 shows them all. */
  readonly limit = input(0);
  /** bx-river's chip and change label. */
  readonly chip = input.required<TemplateRef<unknown>>();
  readonly change = input.required<TemplateRef<unknown>>();
  /** A group's or a milestone's fold, by id. */
  readonly fold = output<string>();

  /** The flow rows whose "+ N more" chip was opened. */
  private readonly all = signal<ReadonlySet<string>>(new Set());
  protected showAll(id: string): void {
    this.all.set(new Set([...this.all(), id]));
  }
  protected foldable(group: RiverPoolGroup): boolean {
    return group.count !== undefined || !!group.steps?.length;
  }
  protected shown(group: RiverPoolGroup): readonly RiverPoolStep[] {
    const steps = group.steps ?? [];
    const limit = this.limit();
    return limit > 0 && !this.all().has(group.id) ? steps.slice(0, limit) : steps;
  }
  /** B-056-T02: a list group's height before it is first drawn: its label, its open chips' row and its milestones. */
  protected estimate(row: RiverPoolRow): string {
    const chips = !this.far() && row.open && row.group.steps?.length ? 1 : 0;
    const lines =
      1 + chips + row.milestones.reduce((n, m) => n + 1 + (m.open && m.chips ? 1 : 0), 0);
    return `calc(${lines} * 24px + ${lines - 1} * var(--bx-space-1))`;
  }
  protected hidden(group: RiverPoolGroup): number {
    return (group.steps?.length ?? 0) - this.shown(group).length;
  }
}
