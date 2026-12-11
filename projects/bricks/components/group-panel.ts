import { Component, input, output } from '@angular/core';
import { BxButton, type ButtonVariant } from './button';
import { BxIconButton } from './icon-button';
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
}

let nextGroupPanelId = 0;

/**
 * F-045-T01: one panel for any group of steps (a batch, an owner session, a night run): its kind, heading and
 * meta words (queue or session, start, length), the host's actions, then one `bx-step-card` row per step. The
 * list scrolls inside the panel; the close button and Escape emit `closed`.
 */
@Component({
  selector: 'bx-group-panel',
  imports: [BxButton, BxIconButton, BxStepCard],
  host: { '(keydown.escape)': 'closed.emit()' },
  template: `
    <section class="bx-gp" role="region" [attr.aria-labelledby]="headingId">
      <header class="bx-gp-head">
        <div class="bx-gp-titles">
          <p class="bx-gp-kind">{{ kind() }}</p>
          <h2 class="bx-gp-title" [id]="headingId">{{ heading() }}</h2>
          @if (meta().length) {
            <p class="bx-gp-meta">
              @for (m of meta(); track $index) {
                <span>{{ m }}</span>&ngsp;
              }
            </p>
          }
        </div>
        <bx-icon-button icon="close" [label]="labels().close" (pressed)="closed.emit()" />
      </header>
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
          <li><bx-step-card size="row" [item]="s" (open)="stepOpen.emit($event)" /></li>
        }
      </ul>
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

  readonly stepOpen = output<string>();
  readonly action = output<string>();
  readonly closed = output<void>();

  protected readonly headingId = `bx-group-panel-${nextGroupPanelId++}-heading`;
}
