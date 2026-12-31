import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { DEFAULT_IMAGE_URL_PATTERN, imageUrlAllowed } from '@voidbrain/bricks/contract';
import { BxButton } from './button';
import { BxFigureView } from './figure-view';
import { BxIcon } from './icon';

/** `full` takes the width there is; `md` is a thumbnail of 7 × 5 rem, `sm` one of 4 × 3 rem for a list row. */
export const FIGURE_SIZES = ['full', 'md', 'sm'] as const;
export type FigureSize = (typeof FIGURE_SIZES)[number];

/** Every word `bx-figure` and `bx-figure-group` show, in the host's words; English by default. */
export interface FigureLabels {
  /** Before the picture's alt text, the name of the button that opens it large ("Open larger: The front"). */
  open: string;
  /** Over the alt text of a picture that could not be shown. */
  failed: string;
  previous: string;
  next: string;
  close: string;
  /** The place of the open picture among the others ("2 of 5"). */
  position: (at: number, count: number) => string;
}

const LABELS: FigureLabels = {
  open: 'Open larger',
  failed: 'Picture not shown',
  previous: 'Previous picture',
  next: 'Next picture',
  close: 'Close',
  position: (at, count) => `${at} of ${count}`,
};

/**
 * F-111-T01 (for 🏗️ Blueprints): a picture of the page with its alt text and its caption, as figure and figcaption. A
 * press opens it large in a `bx-dialog`; `[enlarge]="false"` leaves that out. Inside a `bx-figure-group` the large view
 * steps through the group's pictures. An address that `imageUrlPattern` refuses is never asked for; then, and when the
 * picture does not load, its alt text stands in its place.
 */
@Component({
  selector: 'bx-figure',
  imports: [BxButton, BxFigureView, BxIcon],
  host: {
    '[attr.data-size]': 'size()',
    '[attr.role]': "group ? 'listitem' : null",
  },
  template: `
    <!-- loading comes before src, and as a property: Angular sets [attr.…] after every property. -->
    <figure [attr.role]="caption() ? null : 'presentation'">
      @if (failed()) {
        @if (text()) {
          <div class="bx-figure-failed" tabindex="-1">
            <span>{{ words().failed }}</span>
            @if (alt()) {
              <span class="bx-figure-alt">{{ alt() }}</span>
            }
          </div>
        }
      } @else if (opens()) {
        <bx-button
          variant="ghost"
          [block]="size() === 'full'"
          [ariaLabel]="words().open + ': ' + (alt() || caption())"
          (pressed)="openLarge()"
        >
          <span class="bx-figure-frame">
            <img
              [loading]="size() === 'full' ? 'eager' : 'lazy'"
              [src]="src()"
              [alt]="alt()"
              (error)="fail()"
            />
            @if (size() === 'full') {
              <bx-icon class="bx-figure-cue" name="zoom" />
            }
          </span>
        </bx-button>
      } @else {
        <img
          [loading]="size() === 'full' ? 'eager' : 'lazy'"
          [src]="src()"
          [alt]="alt()"
          (error)="fail()"
        />
      }
      @if (caption()) {
        <figcaption>{{ caption() }}</figcaption>
      }
    </figure>
    @if (large()) {
      <bx-figure-view [figures]="alone" [labels]="words()" [(current)]="large" />
    }
  `,
  styles: `
    :host {
      --bx-figure-inline: 100%;
      --bx-figure-block: min(26rem, 56vw);
      display: block;
      inline-size: var(--bx-figure-inline);
      min-inline-size: 0;
    }
    :host([data-size='md']) {
      --bx-figure-inline: 7rem;
      --bx-figure-block: 5rem;
    }
    :host([data-size='sm']) {
      --bx-figure-inline: 4rem;
      --bx-figure-block: 3rem;
    }
    figure {
      display: grid;
      gap: var(--bx-space-1);
      margin: 0;
    }
    /* The picture fills its button: no room between the two. */
    bx-button {
      --bx-control-padding: 0;
      --bx-control-radius: var(--bx-radius);
    }
    .bx-figure-frame {
      position: relative;
      display: block;
      inline-size: 100%;
    }
    img {
      display: block;
      box-sizing: border-box;
      inline-size: 100%;
      block-size: var(--bx-figure-block);
      object-fit: contain;
      border-radius: var(--bx-radius);
    }
    :host([data-size='sm']) img {
      object-fit: cover;
    }
    .bx-figure-cue {
      position: absolute;
      inset-block-end: var(--bx-space-2);
      inset-inline-end: var(--bx-space-2);
      box-sizing: content-box;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
    }
    .bx-figure-failed {
      box-sizing: border-box;
      display: grid;
      align-content: center;
      justify-items: center;
      gap: var(--bx-space-1);
      min-block-size: var(--bx-figure-block);
      padding: var(--bx-space-1);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      text-align: center;
      overflow-wrap: anywhere;
    }
    .bx-figure-alt {
      color: var(--bx-text);
    }
    figcaption {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
  `,
})
export class BxFigure {
  readonly src = input.required<string>();
  /** What the picture shows, in words; empty only for decoration beside a text that already says it. */
  readonly alt = input.required<string>();
  readonly caption = input('');
  readonly size = input<FigureSize>('full');
  /** A press opens the picture large; a picture with neither alt text nor caption never opens. */
  readonly enlarge = input(true, { transform: booleanAttribute });
  /** The addresses it may ask for; by default paths of the page's own origin, as in the surface contract. */
  readonly imageUrlPattern = input(DEFAULT_IMAGE_URL_PATTERN);
  /** Over the labels of its group, if it is in one. */
  readonly labels = input<Partial<FigureLabels>>({});

  protected readonly group = inject(BxFigureGroup, { optional: true });
  protected readonly words = computed(() => ({
    ...LABELS,
    ...this.group?.labels(),
    ...this.labels(),
  }));
  /** What the large view writes under the picture. */
  readonly text = computed(() => this.caption() || this.alt());
  private readonly broken = linkedSignal({ source: this.src, computation: () => false });
  readonly failed = computed(
    () => this.broken() || !imageUrlAllowed(this.src(), this.imageUrlPattern()),
  );

  /** A press opens it large: the host wants that, it is there to see, and it has words to name the button. */
  readonly opens = computed(() => this.enlarge() && !this.failed() && this.text() !== '');

  protected readonly alone: readonly BxFigure[] = [this];
  protected readonly large = signal<BxFigure | null>(null);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** The browser could not show the picture. */
  fail(): void {
    this.broken.set(true);
  }

  /** Puts the focus on the picture's button, or on what stands in its place; false when neither can take it. */
  focus(): boolean {
    const target = this.element.querySelector<HTMLElement>('button, .bx-figure-failed');
    target?.focus();
    return target !== null && target === target.ownerDocument.activeElement;
  }

  protected openLarge(): void {
    // Safari does not focus a pressed button, and bx-dialog gives the focus back to what had it.
    this.focus();
    (this.group?.large ?? this.large).set(this);
  }
}

/**
 * F-111-T01: the `bx-figure`s inside it as one gallery, a list named by `label`: `full` ones in a row of their own, the
 * thumbnails side by side, wrapping. Its one large view steps through those that open, in their order.
 */
@Component({
  selector: 'bx-figure-group',
  imports: [BxFigureView],
  template: `
    <div class="bx-figure-list" role="list" [attr.aria-label]="label() || null"><ng-content /></div>
    @if (large()) {
      <bx-figure-view [figures]="figures()" [labels]="words()" [(current)]="large" />
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-figure-list {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-3) var(--bx-space-2);
    }
  `,
})
export class BxFigureGroup {
  readonly label = input('');
  /** The words of its large view and of its figures. */
  readonly labels = input<Partial<FigureLabels>>({});

  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly figures = contentChildren(BxFigure, { descendants: true });
  /** The picture open in the large view. */
  readonly large = signal<BxFigure | null>(null);
}
