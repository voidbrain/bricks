import {
  Component,
  type OnInit,
  computed,
  effect,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { BxButton } from './button';
import { BxDialog } from './dialog';
import type { BxFigure, FigureLabels } from './figure';

const SWIPE_PX = 48;
const SWIPE_RATIO = 1.5;

/**
 * F-111-T01: not placed by a page: the large view of `bx-figure` and `bx-figure-group`, drawn only while it is open: one picture with its caption in a
 * `bx-dialog`, and with more than one the previous and the next by button, arrow key or touch swipe, around both
 * ends. It draws only a figure that `opens`: when the open one fails, changes or leaves, it goes on to the next, or
 * closes when none is left.
 */
@Component({
  selector: 'bx-figure-view',
  imports: [BxButton, BxDialog],
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:pointerup)': 'swipeEnd($event)',
    '(document:pointercancel)': 'swipeCancel($event)',
  },
  template: `
    <bx-dialog [dismissible]="true" [label]="text()" [(open)]="open" (closed)="finish()">
      @if (active(); as figure) {
        <figure>
          <img
            [src]="figure.src()"
            [alt]="figure.alt()"
            (error)="figure.fail()"
            (pointerdown)="swipeStart($event)"
          />
          <figcaption aria-live="polite" aria-atomic="true">
            <span>{{ text() }}</span>
            @if (many()) {
              &ngsp;<span class="bx-figure-view-place">{{ place() }}</span>
            }
          </figcaption>
        </figure>
      }
      @if (many()) {
        <ng-container bx-dialog-actions>
          <bx-button (pressed)="step(-1)">{{ labels().previous }}</bx-button>
          <bx-button (pressed)="step(1)">{{ labels().next }}</bx-button>
        </ng-container>
      }
      <bx-button bx-dialog-actions (pressed)="open.set(false)">{{ labels().close }}</bx-button>
    </bx-dialog>
  `,
  styles: `
    :host {
      --bx-dialog-width: 72rem;
      display: contents;
    }
    figure {
      display: grid;
      gap: var(--bx-space-2);
      margin: 0;
    }
    img {
      display: block;
      inline-size: 100%;
      block-size: min(38rem, 60vh);
      object-fit: contain;
      touch-action: pan-y pinch-zoom;
    }
    figcaption {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: var(--bx-space-2);
      overflow-wrap: anywhere;
    }
    .bx-figure-view-place {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
  `,
})
export class BxFigureView implements OnInit {
  /** The figures it steps through, in order; those that do not open are passed over. */
  readonly figures = input.required<readonly BxFigure[]>();
  readonly labels = input.required<FigureLabels>();
  /** The picture shown; null once the view is closed. */
  readonly current = model.required<BxFigure | null>();

  protected readonly open = signal(true);
  private readonly shown = computed(() => this.figures().filter((f) => f.opens()));
  private readonly index = computed(() => this.shown().findIndex((f) => f === this.current()));
  protected readonly active = computed(() => this.shown()[this.index()] ?? null);
  protected readonly many = computed(() => this.shown().length > 1);
  protected readonly text = computed(() => this.active()?.text() ?? '');
  protected readonly place = computed(() =>
    this.labels().position(this.index() + 1, this.shown().length),
  );

  /** The picture that was pressed: the focus goes back to it. */
  private opener: BxFigure | null = null;
  private swipe: { id: number; x: number; y: number } | null = null;
  private readonly touches = new Set<number>();
  /** The place of the open picture, for when it is no longer among the shown ones. */
  private lastIndex = 0;

  constructor() {
    effect(() => {
      const shown = this.shown();
      const at = this.index();
      untracked(() => {
        if (at >= 0) this.lastIndex = at;
        else if (shown.length) this.current.set(shown[this.lastIndex % shown.length]!);
        else this.open.set(false);
      });
    });
  }

  ngOnInit(): void {
    this.opener = this.current();
  }

  protected finish(): void {
    const last = this.current();
    this.current.set(null);
    // bx-dialog gave the focus back to the button; when that is gone, to what stands there or to the last picture.
    if (!this.opener?.focus()) last?.focus();
  }

  protected step(delta: -1 | 1): void {
    const shown = this.shown();
    this.current.set(shown[(this.index() + delta + shown.length) % shown.length]!);
  }

  protected onKey(event: KeyboardEvent): void {
    if (!this.many() || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.step(event.key === 'ArrowRight' ? 1 : -1);
  }

  protected swipeStart(event: PointerEvent): void {
    if (event.pointerType !== 'touch' || !this.many()) return;
    this.touches.add(event.pointerId);
    // A second finger is a pinch, not a swipe.
    this.swipe =
      this.touches.size === 1 ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  }

  protected swipeEnd(event: PointerEvent): void {
    const start = this.swipe;
    this.swipeCancel(event);
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * SWIPE_RATIO) return;
    this.step(dx < 0 ? 1 : -1);
  }

  protected swipeCancel(event: PointerEvent): void {
    this.touches.delete(event.pointerId);
    if (this.swipe?.id === event.pointerId) this.swipe = null;
  }
}
