import { Component, computed, signal } from '@angular/core';
import { BxBadge, BxIconButton } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** One step of the invented run; times are seconds from the run's start. */
interface DraftSpan {
  id: string;
  parent: string | null;
  label: string;
  kind: 'agent' | 'model' | 'tool';
  start: number;
  end: number;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
}

/** Parents stand before their children, in the order the steps started. */
const SPANS: readonly DraftSpan[] = [
  { id: 'run', parent: null, label: 'Update the garden guide', kind: 'agent', start: 0, end: 480 },
  {
    id: 'plan',
    parent: 'run',
    label: 'Plan the change',
    kind: 'model',
    start: 0,
    end: 42,
    model: 'model-large',
    tokensIn: 8200,
    tokensOut: 640,
  },
  { id: 'read', parent: 'run', label: 'Gather the sources', kind: 'agent', start: 42, end: 130 },
  { id: 'search', parent: 'read', label: 'Search the notes', kind: 'tool', start: 42, end: 55 },
  {
    id: 'sum',
    parent: 'read',
    label: 'Summarise 6 notes',
    kind: 'model',
    start: 55,
    end: 130,
    model: 'model-small',
    tokensIn: 21400,
    tokensOut: 1900,
  },
  { id: 'write', parent: 'run', label: 'Write the new page', kind: 'agent', start: 130, end: 455 },
  {
    id: 'draft',
    parent: 'write',
    label: 'Draft the text',
    kind: 'model',
    start: 130,
    end: 245,
    model: 'model-large',
    tokensIn: 30100,
    tokensOut: 5200,
  },
  { id: 'check', parent: 'write', label: 'Run the link check', kind: 'tool', start: 245, end: 430 },
  {
    id: 'fix',
    parent: 'write',
    label: 'Fix two links',
    kind: 'model',
    start: 430,
    end: 455,
    model: 'model-small',
    tokensIn: 4300,
    tokensOut: 210,
  },
  { id: 'save', parent: 'run', label: 'Save the page', kind: 'tool', start: 455, end: 480 },
];

const TOTAL = 480;

/**
 * F-050-T01: the draft of bx-trace, drawn here for the owner to review before the component is built. It is catalogue
 * code only, not part of the library; the built component's section replaces it.
 */
@Component({
  selector: 'cat-trace-draft-section',
  imports: [BxBadge, BxIconButton],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    `
      .trace {
        container-type: inline-size;
        max-inline-size: 60rem;
        border: var(--bx-line-width) solid var(--bx-border);
        border-radius: var(--bx-radius);
        background: var(--bx-surface-raised);
      }
      .trace ol {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .trace-row {
        display: grid;
        gap: var(--bx-space-1) var(--bx-space-3);
        padding: var(--bx-space-1) var(--bx-space-3);
        border-block-end: var(--bx-line-width) solid var(--bx-border);
      }
      .trace-row.selected {
        background: var(--bx-surface-sunken);
        box-shadow: inset 3px 0 var(--bx-accent);
      }
      .trace-name {
        display: flex;
        align-items: center;
        gap: var(--bx-space-1);
        min-inline-size: 0;
        padding-inline-start: calc(var(--depth) * var(--bx-space-4));
      }
      .trace-fold {
        flex: none;
        inline-size: 24px;
      }
      .trace-pick {
        flex: 1;
        min-inline-size: 0;
        min-block-size: 24px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--bx-text);
        font: inherit;
        text-align: start;
        overflow-wrap: anywhere;
        cursor: pointer;
      }
      .trace-facts {
        display: block;
        font-size: var(--bx-font-size-xs);
        color: var(--bx-text-muted);
      }
      .trace-track {
        position: relative;
        align-self: center;
        block-size: 12px;
      }
      .trace-bar {
        position: absolute;
        inset-block: 0;
        min-inline-size: 2px;
        border-radius: var(--bx-radius-sm);
        background: var(--bx-text-muted);
      }
      .trace-bar[data-kind='model'] {
        background: var(--bx-accent);
      }
      .trace-bar[data-kind='tool'] {
        background: var(--bx-info);
      }
      .trace-axis {
        block-size: 1.5em;
        font-size: var(--bx-font-size-xs);
        color: var(--bx-text-muted);
      }
      .trace-tick {
        position: absolute;
        inset-block: 0;
        padding-inline-start: var(--bx-space-1);
        border-inline-start: var(--bx-line-width) solid var(--bx-border);
      }
      .trace-detail {
        display: flex;
        flex-wrap: wrap;
        gap: var(--bx-space-2) var(--bx-space-4);
        margin: 0;
        padding: var(--bx-space-3);
        font-size: var(--bx-font-size-sm);
      }
      .trace-detail dt {
        color: var(--bx-text-muted);
      }
      .trace-detail dd {
        margin: 0;
      }
      @container (min-width: 40rem) {
        .trace-row {
          grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        }
        .trace-axis {
          grid-column: 2;
        }
      }
    `,
  ],
  template: `
    <h3>Trace (draft for review, F-050)</h3>
    <p class="hint flush">
      A picture of bx-trace before it is built: fold a step with its chevron, select one to read its
      detail. Bars: agent grey, model in the accent, tool in the info colour; the kind is also in words.
    </p>
    <div class="trace" data-testid="trace-draft">
      <div class="trace-row" aria-hidden="true">
        <div class="trace-track trace-axis">
          @for (tick of ticks; track tick) {
            <span class="trace-tick" [style.inset-inline-start.%]="percent(tick)">{{ time(tick) }}</span>
          }
        </div>
      </div>
      <ol>
        @for (row of rows(); track row.span.id) {
          <li class="trace-row" [class.selected]="row.span.id === selected().id">
            <div class="trace-name" [style.--depth]="row.depth">
              <span class="trace-fold">
                @if (row.parent) {
                  <bx-icon-button
                    size="sm"
                    [icon]="folded().has(row.span.id) ? 'chevron-right' : 'chevron-down'"
                    [label]="(folded().has(row.span.id) ? 'Unfold ' : 'Fold ') + row.span.label"
                    (pressed)="fold(row.span.id)"
                  />
                }
              </span>
              <button
                type="button"
                class="trace-pick"
                [attr.aria-pressed]="row.span.id === selected().id"
                (click)="selected.set(row.span)"
              >
                {{ row.span.label }}
                <span class="trace-facts">{{ facts(row.span) }}</span>
              </button>
              @if (row.span.id === slowest.id) {
                <bx-badge tone="warn">slowest</bx-badge>
              }
            </div>
            <div class="trace-track" aria-hidden="true">
              <span
                class="trace-bar"
                [attr.data-kind]="row.span.kind"
                [style.inset-inline-start.%]="percent(row.span.start)"
                [style.inline-size.%]="percent(row.span.end - row.span.start)"
              ></span>
            </div>
          </li>
        }
      </ol>
      <dl class="trace-detail">
        <div><dt>Step</dt><dd>{{ selected().label }}</dd></div>
        <div><dt>Kind</dt><dd>{{ selected().kind }}</dd></div>
        <div><dt>From, to</dt><dd>{{ time(selected().start) }}, {{ time(selected().end) }}</dd></div>
        <div><dt>Duration</dt><dd>{{ time(selected().end - selected().start) }}</dd></div>
        @if (selected().model; as model) {
          <div><dt>Model</dt><dd>{{ model }}</dd></div>
          <div><dt>Tokens in</dt><dd>{{ selected().tokensIn }}</dd></div>
          <div><dt>Tokens out</dt><dd>{{ selected().tokensOut }}</dd></div>
        }
      </dl>
    </div>
  `,
})
export class CatTraceDraftSection {
  protected readonly ticks = [0, 120, 240, 360];
  /** The longest step with no children: a parent always lasts at least as long as what it holds. */
  protected readonly slowest = SPANS.filter((s) => !this.isParent(s.id)).reduce((a, b) =>
    b.end - b.start > a.end - a.start ? b : a,
  );
  protected readonly folded = signal<ReadonlySet<string>>(new Set());
  protected readonly selected = signal(this.slowest);

  protected readonly rows = computed(() => {
    const depths = new Map<string, number>();
    const rows: { span: DraftSpan; depth: number; parent: boolean }[] = [];
    for (const span of SPANS) {
      const above = span.parent === null ? -1 : depths.get(span.parent);
      // A parent that is folded or hidden has no depth, so its children stay out.
      if (above === undefined) continue;
      if (!this.folded().has(span.id)) depths.set(span.id, above + 1);
      rows.push({ span, depth: above + 1, parent: this.isParent(span.id) });
    }
    return rows;
  });

  protected fold(id: string): void {
    this.folded.update((ids) => {
      const next = new Set(ids);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected percent(seconds: number): number {
    return (seconds / TOTAL) * 100;
  }

  protected time(seconds: number): string {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  protected facts(span: DraftSpan): string {
    const parts = [span.kind, this.time(span.end - span.start)];
    if (span.model) parts.push(span.model, `${span.tokensIn} in`, `${span.tokensOut} out`);
    return parts.join(' · ');
  }

  private isParent(id: string): boolean {
    return SPANS.some((s) => s.parent === id);
  }
}
