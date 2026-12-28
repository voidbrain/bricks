import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { BxButton, BxCard } from '@voidbrain/bricks/components';
import {
  PROPOSAL_DECISIONS,
  validateSurfaceResult,
  type ProposalDecision,
  type ProposalSurface,
  type ProposalAnswer,
} from '@voidbrain/bricks/contract';
import { linePieces, proposalDiffRows, type ProposalDiffRow } from './proposal-diff';

/** The proposal card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface ProposalLabels {
  decision: string;
  accept: string;
  decline: string;
  postpone: string;
  reevaluate: string;
  until: string;
  reason: string;
  added: string;
  removed: string;
  /** Marks a line cut in pieces: it goes on in the next one. */
  continues: string;
  /** What shows for an empty line. */
  empty: string;
  /** What shows when the two texts are the same. */
  unchanged: string;
  /** Lines left out of the diff, with `{n}` for their count. */
  omitted: string;
  /** One line left out. */
  omittedOne: string;
  send: string;
  invalid: string;
}

const ENGLISH: ProposalLabels = {
  decision: 'Decision',
  accept: 'Accept',
  decline: 'Decline',
  postpone: 'Postpone until a date',
  reevaluate: 'Re-evaluate',
  until: 'Until',
  reason: 'Reason (optional)',
  added: 'Added',
  removed: 'Removed',
  continues: 'continues',
  empty: 'empty line',
  unchanged: 'No changes',
  omitted: '{n} lines left out',
  omittedOne: '1 line left out',
  send: 'Send',
  invalid: 'Invalid surface',
};

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `day` when it is a real calendar day written YYYY-MM-DD, else null. */
function calendarDay(day: string): string | null {
  const m = DAY.exec(day);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  return d.toISOString().slice(0, 10) === day ? day : null;
}

/**
 * The answer for a `decision`, an `until` day and a `reason`, or null when it is not valid: no decision, Postpone
 * without a real day, or a reason past 500 characters. The day counts only for Postpone; the reason is trimmed and
 * an empty one is null.
 */
export function proposalAnswer(
  decision: ProposalDecision | null,
  until: string,
  reason: string,
): ProposalAnswer | null {
  if (!decision) return null;
  const day = decision === 'postpone' ? calendarDay(until) : null;
  if (decision === 'postpone' && !day) return null;
  const why = reason.trim();
  if (why.length > 500) return null;
  return { decision, until: day, reason: why || null };
}

let nextProposalId = 0;

/**
 * `nerv-proposal-card` (F-021-T04): a proposal with its summary and a diff (each line says Added or Removed in
 * words, not colour alone) or a text preview; the owner picks Accept, Decline, Postpone until a date or Re-evaluate
 * (native radios, so the keyboard works) with an optional reason. Send emits the validated decision as data; the
 * card never acts: the consumer does, through its approval cards.
 */
@Component({
  selector: 'bx-proposal-card',
  imports: [BxCard, BxButton],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="bx-proposal-card-title">{{ v.title }}</h3>
      @if (v.props; as p) {
        <p class="bx-proposal-card-summary">{{ p.summary }}</p>
        @if (diffRows(); as rows) {
          <ul class="bx-proposal-card-diff">
            @for (row of rows; track $index) {
              @if (row.kind === 'omitted') {
                <li class="bx-proposal-card-omitted">{{ omittedText(row.count) }}</li>
              } @else {
                <li class="bx-proposal-card-line" [class]="'bx-proposal-card-' + row.kind">
                  @if (row.kind !== 'same') {
                    <span class="bx-proposal-card-mark">{{ (row.kind === 'add' ? l.added : l.removed) + ': ' }}</span>
                  }
                  @if (row.text === '') {
                    <span class="bx-proposal-card-mark">{{ l.empty }}</span>
                  } @else {
                    @for (piece of pieces(row.text); track $index; let last = $last) {
                      <code>{{ piece }}</code>
                      @if (!last) {
                        <span class="bx-proposal-card-more">{{ l.continues }}</span>
                      }
                    }
                  }
                </li>
              }
            } @empty {
              <li class="bx-proposal-card-omitted">{{ l.unchanged }}</li>
            }
          </ul>
        }
        @if (p.preview) {
          <pre class="bx-proposal-card-preview">{{ p.preview }}</pre>
        }
        <fieldset>
          <legend>{{ l.decision }}</legend>
          @for (d of decisions; track d) {
            <div class="bx-proposal-card-option">
              <input
                type="radio"
                [id]="uid + '-' + d"
                [name]="uid"
                [value]="d"
                [checked]="decision() === d"
                [disabled]="!!unavailable()[d]"
                [attr.aria-describedby]="unavailable()[d] ? uid + '-' + d + '-why' : null"
                (change)="decision.set(d)"
              />
              <label [for]="uid + '-' + d">{{ l[d] }}</label>
              @if (unavailable()[d]; as why) {
                <p class="bx-proposal-card-why" [id]="uid + '-' + d + '-why'">{{ why }}</p>
              }
            </div>
          }
        </fieldset>
        <div class="bx-proposal-card-field">
          <label [for]="uid + '-until'">{{ l.until }}</label>
          <input
            type="date"
            [id]="uid + '-until'"
            [disabled]="decision() !== 'postpone'"
            [value]="until()"
            (input)="until.set($any($event.target).value)"
          />
        </div>
        <div class="bx-proposal-card-field">
          <label [for]="uid + '-reason'">{{ l.reason }}</label>
          <textarea
            [id]="uid + '-reason'"
            rows="2"
            maxlength="500"
            [value]="reason()"
            (input)="reason.set($any($event.target).value)"
          ></textarea>
        </div>
        <bx-button class="bx-proposal-card-send" variant="primary" [disabled]="!answer() || sent()" (pressed)="send()">
          {{ l.send }}
        </bx-button>
      } @else {
        <p class="bx-proposal-card-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-proposal-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-proposal-card-summary {
      margin: 0;
      font-size: var(--bx-font-size-md);
    }
    .bx-proposal-card-diff {
      margin: 0;
      padding: var(--bx-space-2);
      list-style: none;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      font-size: var(--bx-font-size-sm);
      overflow-x: auto;
    }
    .bx-proposal-card-line {
      padding-inline: var(--bx-space-1);
      border-inline-start: 3px solid transparent;
    }
    .bx-proposal-card-line.bx-proposal-card-add {
      border-inline-start-color: var(--bx-ok);
    }
    .bx-proposal-card-line.bx-proposal-card-remove {
      border-inline-start-color: var(--bx-danger);
    }
    .bx-proposal-card-mark,
    .bx-proposal-card-more,
    .bx-proposal-card-omitted,
    .bx-proposal-card-why {
      color: var(--bx-text-muted);
    }
    .bx-proposal-card-more {
      display: block;
      font-style: italic;
    }
    .bx-proposal-card-omitted {
      padding-inline: var(--bx-space-1);
      font-style: italic;
    }
    .bx-proposal-card-why {
      flex-basis: 100%;
      margin: 0;
      font-size: var(--bx-font-size-sm);
    }
    code,
    .bx-proposal-card-preview {
      font-family: var(--bx-font-mono);
      white-space: pre-wrap;
      /* A long word breaks: a box that scrolls sideways has no keyboard way in. */
      overflow-wrap: anywhere;
    }
    .bx-proposal-card-preview {
      margin: 0;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      font-size: var(--bx-font-size-sm);
    }
    fieldset {
      display: grid;
      gap: var(--bx-space-2);
      margin: 0;
      padding: 0;
      border: 0;
      min-inline-size: 0;
    }
    legend {
      padding: 0;
      margin-block-end: var(--bx-space-2);
      font-size: var(--bx-font-size-md);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-proposal-card-option {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-md);
    }
    input[type='radio'] {
      accent-color: var(--bx-accent);
      inline-size: 18px;
      block-size: 18px;
      margin: 0;
    }
    .bx-proposal-card-field {
      display: grid;
      gap: var(--bx-space-1);
      font-size: var(--bx-font-size-sm);
    }
    input[type='date'],
    textarea {
      box-sizing: border-box;
      max-inline-size: 100%;
      min-block-size: 32px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    input[type='date']:disabled {
      opacity: 0.5;
    }
    .bx-proposal-card-muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxProposalCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<ProposalLabels>>({});
  /**
   * The text before and after (F-089-T01): when the host gives both, the card works out the changed lines itself and
   * shows them in place of the surface's `diff` lines.
   */
  readonly before = input<string | null>(null);
  readonly after = input<string | null>(null);
  /** An answer the host cannot take, with the reason shown and read with it; a choice already made is taken back. */
  readonly unavailable = input<Partial<Record<ProposalDecision, string>>>({});
  /** The validated decision, on Send. */
  readonly answered = output<ProposalAnswer>();

  protected readonly uid = `bx-proposal-${nextProposalId++}`;
  protected readonly decisions = PROPOSAL_DECISIONS;
  protected readonly words = computed<ProposalLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed(
    (): { title: string; props: ProposalSurface['props'] | null } => {
      const r = validateSurfaceResult(this.surface());
      return r.ok && r.surface.component === 'nerv-proposal-card'
        ? { title: r.surface.props.title, props: r.surface.props }
        : { title: 'Proposal', props: null };
    },
  );

  /** The diff rows: from `before` and `after` when the host gives both, else the surface's own lines, else none. */
  protected readonly diffRows = computed((): ProposalDiffRow[] | null => {
    const before = this.before();
    const after = this.after();
    if (before != null && after != null) return proposalDiffRows(before, after);
    return this.view().props?.diff ?? null;
  });

  protected pieces = linePieces;

  protected omittedText(count: number): string {
    const l = this.words();
    return count === 1 ? l.omittedOne : l.omitted.replace('{n}', String(count));
  }

  /** A new payload starts with no decision, no day and no reason; a choice that becomes not possible is taken back. */
  protected readonly decision = linkedSignal<
    { view: unknown; off: Partial<Record<ProposalDecision, string>> },
    ProposalDecision | null
  >({
    source: computed(() => ({ view: this.view(), off: this.unavailable() })),
    computation: (s, prev) =>
      prev && prev.source.view === s.view && prev.value && !s.off[prev.value] ? prev.value : null,
  });
  /** An answer was sent for this payload; there is one per payload. */
  protected readonly sent = linkedSignal<unknown, boolean>({
    source: this.view,
    computation: () => false,
  });
  protected readonly until = linkedSignal<unknown, string>({
    source: this.view,
    computation: () => '',
  });
  protected readonly reason = linkedSignal<unknown, string>({
    source: this.view,
    computation: () => '',
  });

  protected readonly answer = computed(() =>
    proposalAnswer(this.decision(), this.until(), this.reason()),
  );

  protected send(): void {
    const a = this.answer();
    if (!a || this.sent()) return;
    this.sent.set(true);
    this.answered.emit(a);
  }
}
