import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  booleanAttribute,
  input,
  output,
  signal,
  type TemplateRef,
} from '@angular/core';
import { BxButton, type ButtonVariant } from './button';
import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';
import { BxMenu, type MenuItem } from './menu';
import { BxStepCard, type StepCardItem } from './step-card';

/** One action of the group, given by the host (Park, Move, Pause, Stop, Resume…). */
export interface GroupPanelAction {
  readonly id: string;
  readonly label: string;
  /** The button's variant; `secondary` when left out. */
  readonly tone?: ButtonVariant;
}

export interface GroupPanelLabels {
  /** The close button's name. */
  readonly close: string;
  /** The start of an item's actions button and menu name, before the step's id and title; "Actions for" when left out. */
  readonly itemActions?: string;
  /** The start of a row detail's toggle name, before the step's id and title; "Details for" when left out. */
  readonly detail?: string;
}

/** An action chosen in one item's menu (F-072-T01). */
export interface GroupPanelItemAction {
  readonly stepId: string;
  readonly action: string;
}

let nextGroupPanelId = 0;

/**
 * F-045-T01: one panel for any group of steps (a batch, an owner session, a night run): its kind, heading and
 * meta words (queue or session, start, length), the host's actions, then one `bx-step-card` row per step. The
 * list scrolls inside the panel; the close button and Escape emit `closed`. F-072-T01: a step with `itemActions` gets
 * a ⋯ button that opens its own `bx-menu`; a chosen action emits `itemAction` with the step and the action.
 * F-107-T01: `docked`, it stands in a `bx-dock` panel, whose bar has the title and Close and whose body scrolls.
 */
@Component({
  selector: 'bx-group-panel',
  imports: [BxButton, BxIcon, BxIconButton, BxMenu, BxStepCard, NgTemplateOutlet],
  host: { '(keydown.escape)': 'onEscape($event)' },
  template: `
    <section
      class="bx-gp"
      [class.bx-gp-docked]="docked()"
      [attr.role]="docked() ? null : 'region'"
      [attr.aria-labelledby]="docked() ? null : headingId"
    >
      @if (!docked() || kind() || meta().length) {
        <header class="bx-gp-head">
          <div class="bx-gp-titles">
            @if (!docked() || kind()) {
              <p class="bx-gp-kind">{{ kind() }}</p>
            }
            @if (!docked()) {
              <h2 class="bx-gp-title" [id]="headingId">{{ heading() }}</h2>
            }
            @if (meta().length) {
              <p class="bx-gp-meta">
                @for (m of meta(); track $index) {
                  <span>{{ m }}</span>&ngsp;
                }
              </p>
            }
          </div>
          @if (!docked()) {
            <bx-icon-button icon="close" [label]="labels().close" (pressed)="closed.emit()" />
          }
        </header>
      }
      @if (actions().length) {
        <div class="bx-gp-actions">
          @for (a of actions(); track a.id) {
            <bx-button size="sm" [variant]="a.tone ?? 'secondary'" (pressed)="action.emit(a.id)">{{
              a.label
            }}</bx-button>
          }
        </div>
      }
      <ul class="bx-gp-steps">
        @for (s of steps(); track s.id) {
          <li class="bx-gp-step">
            <bx-step-card size="row" [item]="s" (open)="stepOpen.emit($event)" />
            @if (rowContent()[s.id]; as content) {
              <div class="bx-gp-row-content">
                <ng-container *ngTemplateOutlet="content; context: { $implicit: s }" />
              </div>
            }
            @if (itemActions()[s.id]?.length) {
              <bx-icon-button
                class="bx-gp-item-menu"
                icon="more"
                size="sm"
                [label]="itemLabel(s)"
                (pressed)="openMenu(s, $event)"
              />
            }
            @if (details()[s.id]; as detail) {
              <bx-button
                class="bx-gp-detail-toggle"
                size="sm"
                variant="ghost"
                [ariaLabel]="detailLabel(s)"
                [expanded]="isOpen(s.id)"
                [controls]="detailId($index)"
                (pressed)="setOpen(s.id, !isOpen(s.id))"
                ><bx-icon [name]="isOpen(s.id) ? 'chevron-up' : 'chevron-down'"
              /></bx-button>
              @if (isOpen(s.id)) {
                <div
                  class="bx-gp-detail"
                  role="group"
                  tabindex="0"
                  [id]="detailId($index)"
                  [attr.aria-label]="detailLabel(s)"
                >
                  <ng-container *ngTemplateOutlet="detail; context: { $implicit: s }" />
                </div>
              }
            }
          </li>
        }
      </ul>
      @if (menuFor(); as m) {
        <bx-menu
          [items]="itemActions()[m.step.id] ?? []"
          [anchor]="m.anchor"
          [label]="itemLabel(m.step)"
          [open]="true"
          (openChange)="$event || menuFor.set(null)"
          (chosen)="itemAction.emit({ stepId: m.step.id, action: $event })"
        />
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      inline-size: 100%;
      max-block-size: 100%;
      box-sizing: border-box;
    }
    .bx-gp {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-3);
      box-sizing: border-box;
      max-block-size: inherit;
      block-size: 100%;
      padding: var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      color: var(--bx-text);
    }
    .bx-gp-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--bx-space-2);
    }
    .bx-gp-titles {
      min-inline-size: 0;
    }
    .bx-gp-kind,
    .bx-gp-meta {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
    .bx-gp-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-bold);
      overflow-wrap: anywhere;
    }
    .bx-gp-meta {
      display: flex;
      flex-wrap: wrap;
      column-gap: var(--bx-space-2);
    }
    .bx-gp-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
    }
    .bx-gp-step {
      display: flex;
      flex-wrap: wrap;
      min-inline-size: 0;
      align-items: center;
      gap: var(--bx-space-1);
    }
    /* The step's title keeps most of the row. */
    .bx-gp-row-content {
      flex: 0 1 auto;
      min-inline-size: 0;
      max-inline-size: 40%;
    }
    .bx-gp-detail {
      flex: 1 1 100%;
      min-inline-size: 0;
      box-sizing: border-box;
      max-inline-size: 100%;
      overflow-x: auto;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
    }
    /* A zero basis: a long title never wraps the row's buttons; only the full-width detail wraps. */
    .bx-gp-step > bx-step-card {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    .bx-gp-steps {
      display: grid;
      align-content: start;
      gap: var(--bx-space-1);
      flex: 1 1 auto;
      min-block-size: 0;
      margin: 0;
      padding: 0;
      list-style: none;
      overflow-y: auto;
    }
    .bx-gp-docked {
      block-size: auto;
      max-block-size: none;
      padding: 0;
      border: 0;
      border-radius: 0;
      background: none;
    }
    .bx-gp-docked .bx-gp-steps {
      overflow-y: visible;
    }
  `,
})
export class BxGroupPanel {
  readonly heading = input.required<string>();
  /** The group's kind as a word: Batch, Session, Night run. */
  readonly kind = input('');
  /** Words after the heading: the queue or session, the start, the length. */
  readonly meta = input<readonly string[]>([]);
  readonly steps = input<readonly StepCardItem[]>([]);
  readonly actions = input<readonly GroupPanelAction[]>([]);
  readonly labels = input<GroupPanelLabels>({ close: 'Close' });
  /** F-072-T01: each step's own actions, by step id; a step with none has no menu button. */
  readonly itemActions = input<Readonly<Record<string, readonly MenuItem[]>>>({});

  /**
   * F-045-T02: a step's own content on its row, by step id: an `<ng-template>` that gets the step as its implicit
   * context. A step with one has a toggle that opens it under the row, closed by default; a step with none is unchanged.
   */
  readonly details = input<Readonly<Record<string, TemplateRef<{ $implicit: StepCardItem }>>>>({});

  /**
   * F-045-T03: a step's own content, always shown on its row between the step and its buttons, by step id: an
   * `<ng-template>` that gets the step as its implicit context, such as a compact `bx-timeline-ticks` in the host's own
   * button. A step with none is unchanged.
   */
  readonly rowContent = input<Readonly<Record<string, TemplateRef<{ $implicit: StepCardItem }>>>>(
    {},
  );

  /**
   * F-107-T01: it stands in a `bx-dock` panel: no title, frame, scroll or Close of its own, and Escape is the dock's.
   * The kind and meta words stay when given: leave out what the dock's bar already says.
   */
  readonly docked = input(false, { transform: booleanAttribute });

  readonly stepOpen = output<string>();
  readonly action = output<string>();
  readonly closed = output<void>();
  readonly itemAction = output<GroupPanelItemAction>();

  protected readonly headingId = `bx-group-panel-${nextGroupPanelId++}-heading`;
  private readonly openDetails = signal<ReadonlySet<string>>(new Set());

  protected isOpen(id: string): boolean {
    return this.openDetails().has(id);
  }

  protected setOpen(id: string, open: boolean): void {
    this.openDetails.update((s) => {
      const next = new Set(s);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  /** The id of the detail at a row, for the toggle's aria-controls. */
  protected detailId(index: number): string {
    return this.headingId.replace(/-heading$/, `-detail-${index}`);
  }

  protected detailLabel(step: StepCardItem): string {
    return `${this.labels().detail ?? 'Details for'} ${step.id} ${step.title}`;
  }
  protected readonly menuFor = signal<{ step: StepCardItem; anchor: HTMLElement } | null>(null);

  protected itemLabel(step: StepCardItem): string {
    return `${this.labels().itemActions ?? 'Actions for'} ${step.id} ${step.title}`;
  }

  protected openMenu(step: StepCardItem, event: MouseEvent): void {
    const anchor = (event.target as Element).closest('button');
    if (anchor) this.menuFor.set({ step, anchor });
  }

  /** Escape closes the panel, unless a menu inside it already handled the key or a dock closes it. */
  protected onEscape(event: Event): void {
    if (!event.defaultPrevented && !this.docked()) this.closed.emit();
  }
}
