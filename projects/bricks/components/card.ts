import { booleanAttribute, Component, computed, input, numberAttribute } from '@angular/core';

export const CARD_HEADING_LEVELS = [2, 3, 4, 5, 6] as const;
export type CardHeadingLevel = (typeof CARD_HEADING_LEVELS)[number];

let nextHeadingId = 0;

function toHeadingLevel(value: unknown): CardHeadingLevel {
  const n = numberAttribute(value, 2);
  return (CARD_HEADING_LEVELS as readonly number[]).includes(n) ? (n as CardHeadingLevel) : 2;
}

/**
 * A raised panel. Give it a `heading` for a header row with a heading and a meta slot (`[bx-card-meta]`): the card
 * then is a region named by that heading. Without a heading, a `label` names the region instead. The header's look
 * comes from component tokens (`--bx-card-title`, `--bx-card-header-bg`, `--bx-card-header-fg`); eva fills it as a bar.
 * With `fill` the card takes its parent's height, its body scrolls inside it, and a child marked `bx-card-grow` comes
 * after the rest of the body and takes the height left (F-006-T19). With `quiet` the head is a plain line: the title in
 * sentence case, its meta on the right, no bar, no rule, the page's letter spacing reset (F-033-T29). A page sets the
 * title's size with `--bx-card-title-size` on the card or an ancestor; it defaults to `--bx-font-size-sm` (F-033-T46).
 * `compact` is the small size: less padding round the head and the body (F-006-T27). With `stretch` the card is as high as
 * its grid or flex row, set by the tallest card there, and a `bx-card-grow` child sits at the bottom (a row of buttons).
 * With `flow` the body is a plain block, as a page lays out its own content, the meta's parts stand in the head itself,
 * and the card clips nothing: a focus ring at the edge is whole and a sticky part follows the page. With `fill` too, the
 * `bx-card-grow` part does its own scrolling, and in a parent without a height the card is as high as its content.
 * `--bx-card-header-line` (`none` for no line), `--bx-card-header-align`, `--bx-card-title-weight` and
 * `--bx-card-title-line-height` change the head; without them it is as it was. In plain flow `--bx-card-header-gap` is
 * the space under the head, which folds with the first part's margin (F-101-T01).
 */
@Component({
  selector: 'bx-card',
  host: {
    '[class.bx-card-fill]': 'fill()',
    '[class.bx-card-quiet]': 'quiet()',
    '[class.bx-card-compact]': 'compact()',
    '[class.bx-card-stretch]': 'stretch()',
    '[class.bx-card-flow]': 'flow()',
  },
  template: `
    <section
      class="bx-card"
      [attr.role]="named() ? 'region' : null"
      [attr.aria-labelledby]="heading() ? id() : null"
      [attr.aria-label]="!heading() && label() ? label() : null"
    >
      @if (heading()) {
        <header class="bx-card-head">
          @switch (headingLevel()) {
            @case (3) {
              <h3 class="bx-card-title" [id]="id()">{{ heading() }}</h3>
            }
            @case (4) {
              <h4 class="bx-card-title" [id]="id()">{{ heading() }}</h4>
            }
            @case (5) {
              <h5 class="bx-card-title" [id]="id()">{{ heading() }}</h5>
            }
            @case (6) {
              <h6 class="bx-card-title" [id]="id()">{{ heading() }}</h6>
            }
            @default {
              <h2 class="bx-card-title" [id]="id()">{{ heading() }}</h2>
            }
          }
          <span class="bx-card-meta"><ng-content select="[bx-card-meta]" /></span>
        </header>
      }
      <div class="bx-card-body">
        <ng-content />
        <div class="bx-card-grow"><ng-content select="[bx-card-grow]" /></div>
      </div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-card {
      border: var(--bx-line-width) solid var(--bx-card-border);
      border-radius: var(--bx-card-radius);
      background: var(--bx-card-bg);
      color: var(--bx-card-fg);
      box-shadow: var(--bx-card-glow);
      overflow: hidden;
    }
    .bx-card-head {
      display: flex;
      flex-wrap: wrap;
      align-items: var(--bx-card-header-align, center);
      justify-content: space-between;
      gap: var(--bx-space-2);
      padding: var(--bx-card-header-padding);
      border-block-end: var(--bx-card-header-line, var(--bx-line-width) solid var(--bx-card-border));
      background: var(--bx-card-header-bg);
      color: var(--bx-card-header-fg);
      font-size: var(--bx-font-size-sm);
    }
    .bx-card-title {
      margin: 0;
      color: var(--bx-card-title);
      font-family: var(--bx-font-display);
      font-size: var(--bx-card-title-size, var(--bx-font-size-sm));
      font-weight: var(--bx-card-title-weight, var(--bx-font-weight-bold));
      letter-spacing: var(--bx-card-title-letter-spacing);
      line-height: var(--bx-card-title-line-height, var(--bx-line-height-tight));
      text-transform: uppercase;
      overflow-wrap: anywhere;
    }
    .bx-card-meta {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-card-meta:empty {
      display: none;
    }
    .bx-card-body {
      display: flex;
      flex-direction: column;
      gap: var(--bx-card-gap);
      padding: var(--bx-card-padding);
    }
    .bx-card-grow {
      display: contents;
    }
    :host(.bx-card-compact) .bx-card-head {
      padding: var(--bx-space-2) var(--bx-space-3);
    }
    :host(.bx-card-compact) .bx-card-body {
      gap: var(--bx-space-1);
      padding: var(--bx-space-2) var(--bx-space-3);
      overflow-wrap: anywhere;
    }
    :host(.bx-card-compact.bx-card-quiet) .bx-card-head + .bx-card-body {
      padding-block-start: var(--bx-space-1);
    }
    :host(.bx-card-quiet) .bx-card-head {
      border-block-end: 0;
      background: none;
      color: var(--bx-text-muted);
      letter-spacing: normal;
      padding-block-end: 0;
    }
    :host(.bx-card-quiet) .bx-card-title {
      color: var(--bx-text);
      letter-spacing: normal;
      text-transform: none;
    }
    /* Its own parts only: a card inside it is as it is elsewhere. */
    :host(.bx-card-flow) > .bx-card {
      overflow: visible;
    }
    :host(.bx-card-flow) > .bx-card > .bx-card-head {
      border-start-start-radius: calc(var(--bx-card-radius) - var(--bx-line-width));
      border-start-end-radius: calc(var(--bx-card-radius) - var(--bx-line-width));
    }
    :host(.bx-card-flow) > .bx-card > .bx-card-head > .bx-card-meta {
      display: contents;
    }
    :host(.bx-card-flow) > .bx-card > .bx-card-body {
      display: block;
    }
    :host(.bx-card-flow) > .bx-card > .bx-card-head + .bx-card-body {
      margin-block-start: var(--bx-card-header-gap, 0);
    }
    :host(.bx-card-stretch) {
      display: flex;
      flex-direction: column;
    }
    :host(.bx-card-stretch) .bx-card {
      display: flex;
      flex-direction: column;
      flex: 1 0 auto;
    }
    :host(.bx-card-stretch) .bx-card-body {
      flex: 1 0 auto;
    }
    :host(.bx-card-stretch) .bx-card-grow {
      display: block;
      margin-block-start: auto;
    }
    :host(.bx-card-stretch) .bx-card-grow:empty {
      display: none;
    }
    :host(.bx-card-fill) {
      display: flex;
      flex-direction: column;
      flex: 1 1 0;
      block-size: 100%;
      min-block-size: 0;
    }
    /* Its own parts only: a card inside it is as it is elsewhere (B-142). */
    :host(.bx-card-fill) > .bx-card {
      display: flex;
      flex-direction: column;
      flex: 1 1 0;
      min-block-size: 0;
    }
    :host(.bx-card-fill) > .bx-card > .bx-card-body {
      flex: 1 1 0;
      min-block-size: 0;
      overflow: auto;
    }
    :host(.bx-card-fill) > .bx-card > .bx-card-body > .bx-card-grow {
      display: grid;
      grid-template-rows: minmax(0, 1fr);
      flex: 1 1 0;
      min-block-size: 0;
    }
    /* As high as its content where the parent sets no height (a page's phone layout). */
    :host(.bx-card-flow.bx-card-fill),
    :host(.bx-card-flow.bx-card-fill) > .bx-card,
    :host(.bx-card-flow.bx-card-fill) > .bx-card > .bx-card-body,
    :host(.bx-card-flow.bx-card-fill) > .bx-card > .bx-card-body > .bx-card-grow {
      flex-basis: auto;
    }
    :host(.bx-card-flow.bx-card-fill) > .bx-card > .bx-card-body {
      display: flex;
      gap: 0;
      overflow: visible;
    }
  `,
})
export class BxCard {
  /** Names a heading-less card as a region. */
  readonly label = input<string>('');
  /** The header's heading text; the card becomes a region named by it. */
  readonly heading = input<string>('');
  /** The heading's level, so it fits the page outline (2 to 6; anything else is 2). */
  readonly headingLevel = input<CardHeadingLevel, unknown>(2, { transform: toHeadingLevel });
  /** The heading's id (generated when empty), for links and `aria-labelledby` elsewhere. */
  readonly headingId = input<string>('');
  /** Takes the parent's height; the body scrolls and a `bx-card-grow` child takes the height left. */
  readonly fill = input(false, { transform: booleanAttribute });
  /** A quiet head: sentence-case title, meta on the right, no bar and no rule under it (F-033-T29). */
  readonly quiet = input(false, { transform: booleanAttribute });
  /** The small size: less padding round the head and the body (F-006-T27). */
  readonly compact = input(false, { transform: booleanAttribute });
  /** As high as its grid or flex row, a `bx-card-grow` child at the bottom (F-006-T27); not together with `fill`. */
  readonly stretch = input(false, { transform: booleanAttribute });
  /** The body as a plain block and nothing clipped, for a page's own content; with `fill` its `bx-card-grow` part scrolls (F-101-T01). */
  readonly flow = input(false, { transform: booleanAttribute });

  private readonly generatedId = `bx-card-heading-${nextHeadingId++}`;
  protected readonly id = computed(() => this.headingId() || this.generatedId);
  protected readonly named = computed(() => !!this.heading() || !!this.label());
}
