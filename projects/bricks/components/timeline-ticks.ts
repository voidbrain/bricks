import {
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  TIMELINE_ACTION_LABELS,
  TimelineFocus,
  foldTimelineActions,
  isProblem,
  timelineEntryId,
  type TimelineAction,
  type TimelineActionKind,
  type TimelineActionLabels,
} from './timeline';

/** A tick's state: its colour and its shape. */
export type TimelineTickState = 'neutral' | 'ok' | 'warn' | 'danger' | 'running';

const KIND_STATE: Partial<Record<TimelineActionKind, TimelineTickState>> = {
  'test-pass': 'ok',
  commit: 'ok',
  'pull-request': 'ok',
  waiting: 'warn',
  'test-fail': 'danger',
  error: 'danger',
};

/**
 * F-058-T02: the actions of a job at a glance: one tick per row of its `bx-timeline` (a folded run is one tick), the
 * oldest first, on one line whose ticks get narrower as they grow in number; past that it scrolls, the newest in view.
 * The state sets the colour and the height, from a plain action, a running one (an outline), a good result and waiting
 * (round) up to a failure. Each tick is named in words (kind, title, result, time) and is a button:
 * `picked` gives its row's id, for the timeline's `reveal(id)`. The strip is one tab stop, on the newest tick at
 * first, with the arrow keys, Home and End inside. `compact` draws one small picture named by `label` and the counts,
 * with nothing to press, for a place that is a button itself (a step of the River).
 */
@Component({
  selector: 'bx-timeline-ticks',
  host: { '[class.bx-tk-compact]': 'compact()' },
  template: `
    @if (compact()) {
      <span class="bx-tk" role="img" [attr.aria-label]="summary()" [title]="summary()">
        @for (t of ticks(); track t.id) {
          <span class="bx-tk-tick" [attr.data-state]="t.state"></span>
        }
      </span>
    } @else if (ticks().length) {
      <div class="bx-tk" role="group" [attr.aria-label]="label()" (keydown)="onKey($event)">
        @for (t of ticks(); track t.id) {
          <button
            type="button"
            class="bx-tk-tick"
            [attr.data-state]="t.state"
            [attr.aria-label]="t.name"
            [title]="t.name"
            [tabindex]="t.id === stop() ? 0 : -1"
            (focus)="onFocus($event, t.id)"
            (blur)="focus.off()"
            (click)="picked.emit(t.id)"
          ></button>
        }
      </div>
    }
  `,
  styles: `
    :host {
      --tick-block: 24px;
      --tick-inline: 24px;
      --tick-min: 6px;
      display: block;
      min-inline-size: 0;
    }
    :host(.bx-tk-compact) {
      --tick-block: 12px;
      --tick-inline: 8px;
      --tick-min: 5px;
      display: inline-block;
      max-inline-size: 100%;
      vertical-align: middle;
    }
    .bx-tk {
      display: flex;
      min-inline-size: 0;
      overflow-x: auto;
      scrollbar-width: thin;
    }
    /* No room even for the narrowest ticks: a picture keeps the newest, the oldest are cut. */
    :host(.bx-tk-compact) .bx-tk {
      justify-content: flex-end;
      overflow: hidden;
    }
    /* The tick is the whole area to press; its mark, drawn inside it, is smaller. */
    .bx-tk-tick {
      --tone: var(--bx-text-muted);
      flex: 0 1 auto;
      display: flex;
      align-items: flex-end;
      box-sizing: border-box;
      inline-size: var(--tick-inline);
      min-inline-size: var(--tick-min);
      block-size: var(--tick-block);
      margin: 0;
      padding: 0 1px;
      border: 0;
      background: none;
    }
    button.bx-tk-tick {
      cursor: pointer;
    }
    button.bx-tk-tick:focus-visible {
      outline-offset: -2px;
    }
    .bx-tk-tick::before {
      content: '';
      box-sizing: border-box;
      inline-size: 100%;
      block-size: 25%;
      border: 0 solid var(--tone);
      border-radius: 1px;
      background: var(--tone);
    }
    [data-state='ok'] {
      --tone: var(--bx-ok);
    }
    [data-state='ok']::before {
      block-size: 60%;
    }
    [data-state='warn'] {
      --tone: var(--bx-warn);
    }
    [data-state='warn']::before {
      block-size: 80%;
      border-radius: 999px;
    }
    [data-state='danger'] {
      --tone: var(--bx-danger);
    }
    [data-state='danger']::before {
      block-size: 100%;
    }
    [data-state='running'] {
      --tone: var(--bx-accent);
    }
    [data-state='running']::before {
      block-size: 45%;
      border-width: var(--bx-line-width);
      background: none;
    }
    /* Forced colours paint over backgrounds: the marks take the system's text colour, their height says the state. */
    @media (forced-colors: active) {
      .bx-tk-tick[data-state] {
        --tone: CanvasText;
      }
      button.bx-tk-tick[data-state] {
        --tone: ButtonText;
      }
      .bx-tk-tick::before {
        forced-color-adjust: none;
      }
    }
  `,
})
export class BxTimelineTicks {
  readonly label = input.required<string>();
  /** The timeline's own `actions`, oldest first. */
  readonly actions = input.required<readonly TimelineAction[]>();
  readonly labels = input<Partial<TimelineActionLabels>>({});
  /** One small picture with nothing to press. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** The id of the row whose tick was pressed: an action's, or a folded run's. */
  readonly picked = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly focused = signal('');
  protected readonly focus = new TimelineFocus();
  private readonly words = computed(() => ({ ...TIMELINE_ACTION_LABELS, ...this.labels() }));

  private readonly entries = computed(() => foldTimelineActions(this.actions()));
  protected readonly ticks = computed(() => {
    const words = this.words();
    return this.entries().map((entry) => {
      const id = timelineEntryId(entry);
      if (entry.fold) {
        const name = `${words.fold(entry.kind, entry.actions.length)}, ${entry.actions[0]!.time}`;
        return { id, name, state: KIND_STATE[entry.kind] ?? 'neutral' };
      }
      const a = entry.action;
      const result = a.running ? words.running : a.result;
      return {
        id,
        name: [`${words.kinds[a.kind]}: ${a.title}`, result, a.time].filter(Boolean).join(', '),
        state: a.running ? 'running' : (KIND_STATE[a.kind] ?? 'neutral'),
      };
    });
  });

  /** The tick the Tab key reaches: the one last focused, else the newest. */
  protected readonly stop = computed(() => {
    const ticks = this.ticks();
    return ticks.some((t) => t.id === this.focused()) ? this.focused() : (ticks.at(-1)?.id ?? '');
  });

  protected readonly summary = computed(() => {
    const actions = this.actions();
    const count = (test: (a: TimelineAction) => boolean) => actions.filter(test).length;
    const of = {
      failed: count((a) => !a.running && isProblem(a.kind)),
      waiting: count((a) => !a.running && a.kind === 'waiting'),
      running: count((a) => !!a.running),
    };
    return `${this.label()}: ${this.words().summary(actions.length, of)}`;
  });

  constructor() {
    afterRenderEffect(() => {
      const at = this.focus.moved(this.entries());
      const strip = this.host.querySelector<HTMLElement>('div.bx-tk');
      // The focused tick has just folded into a run: the focus goes with it.
      if (at) strip?.querySelectorAll('button')[this.entries().indexOf(at)]?.focus();
      if (strip && !strip.contains(document.activeElement)) strip.scrollLeft = strip.scrollWidth;
    });
  }

  protected onFocus(event: FocusEvent, id: string): void {
    this.focused.set(id);
    this.focus.on(event.target, id, this.entries());
  }

  protected onKey(event: KeyboardEvent): void {
    const ticks = [...this.host.querySelectorAll('button')];
    const at = ticks.indexOf(event.target as HTMLButtonElement);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: ticks.length - 1 }[event.key];
    if (to === undefined || at < 0) return;
    event.preventDefault();
    ticks[to]?.focus();
  }
}
