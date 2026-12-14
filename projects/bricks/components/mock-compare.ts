import { Component, computed, input, model } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

/** A mock picture or the built screenshot: its source, alt text, caption and, when known, its date. */
export interface MockPicture {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  /** The date as the host words it ("13 Dec"), shown after the caption. */
  readonly date?: string;
  /** The same date as an ISO string, for the `<time>` element. */
  readonly datetime?: string;
}

/** Beside: every mock picture and the built screenshot in a grid. Over: the built screenshot over one mock picture. */
export type MockCompareMode = 'beside' | 'overlay';

/**
 * F-052 (for 𖣂 NERV F-181-T34 and 🗿 Clay F-001-T04): an approved mock beside the latest built screenshot, each
 * captioned and dated, with a match line in the host's words. With a screenshot, Over lays it on the chosen mock
 * picture and a labelled fade slider (0 to 100 %) sets how much of the screenshot shows.
 */
@Component({
  selector: 'bx-mock-compare',
  template: `
    <p class="bx-mc-state" [class.bx-mc-ok]="matches()">{{ state() }}</p>
    @if (built()) {
      <div class="bx-mc-tools">
        <div class="bx-mc-modes" role="group" [attr.aria-label]="modesLabel()">
          <button type="button" [attr.aria-pressed]="mode() === 'beside'" (click)="mode.set('beside')">
            {{ besideLabel() }}
          </button>
          <button type="button" [attr.aria-pressed]="mode() === 'overlay'" (click)="mode.set('overlay')">
            {{ overlayLabel() }}
          </button>
        </div>
        @if (mode() === 'overlay') {
          @if (pictures().length > 1) {
            <label class="bx-mc-field">
              {{ chosenLabel() }}
              <select [value]="chosenIndex()" (change)="choose($event)">
                @for (p of pictures(); track $index) {
                  <option [value]="$index" [selected]="$index === chosenIndex()">{{ p.caption }}</option>
                }
              </select>
            </label>
          }
          <label class="bx-mc-field">
            {{ fadeLabel() }}
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              [value]="fade()"
              [attr.aria-valuetext]="fade() + ' %'"
              (input)="setFade($event)"
            />
            <span class="bx-mc-value" aria-hidden="true">{{ fade() }} %</span>
          </label>
        }
      </div>
    }
    @if (overlay(); as o) {
      <figure class="bx-mc-over">
        <div class="bx-mc-stack">
          <img [src]="o.mock.src" [alt]="o.mock.alt" />
          <img class="bx-mc-top" [src]="o.built.src" [alt]="o.built.alt" [style.opacity]="fade() / 100" />
        </div>
        <figcaption>
          <ng-container *ngTemplateOutlet="caption; context: { $implicit: o.built }" />
          · {{ fade() }} % {{ overLabel() }}
          <ng-container *ngTemplateOutlet="caption; context: { $implicit: o.mock }" />
        </figcaption>
      </figure>
    } @else {
      <div class="bx-mc-grid">
        @for (p of pictures(); track $index) {
          <figure>
            <img [src]="p.src" [alt]="p.alt" />
            <figcaption><ng-container *ngTemplateOutlet="caption; context: { $implicit: p }" /></figcaption>
          </figure>
        }
        @if (built(); as b) {
          <figure>
            <img [src]="b.src" [alt]="b.alt" />
            <figcaption><ng-container *ngTemplateOutlet="caption; context: { $implicit: b }" /></figcaption>
          </figure>
        } @else {
          <p class="bx-mc-empty">{{ emptyLabel() }}</p>
        }
      </div>
    }
    <ng-template #caption let-p>
      {{ p.caption }}
      @if (p.date) {
        · <time [attr.datetime]="p.datetime || null">{{ p.date }}</time>
      }
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
      color: var(--bx-text);
    }
    .bx-mc-state {
      margin: 0 0 var(--bx-space-2);
      color: var(--bx-warn);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-mc-state.bx-mc-ok {
      color: var(--bx-ok);
    }
    .bx-mc-tools {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2) var(--bx-space-4);
      margin-block-end: var(--bx-space-2);
    }
    .bx-mc-modes {
      display: inline-flex;
    }
    .bx-mc-modes button {
      min-block-size: 32px;
      padding: 0 var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-control-border);
      background: var(--bx-control-bg);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      cursor: pointer;
    }
    .bx-mc-modes button:first-child {
      border-start-start-radius: var(--bx-control-radius);
      border-end-start-radius: var(--bx-control-radius);
    }
    .bx-mc-modes button:last-child {
      border-inline-start: none;
      border-start-end-radius: var(--bx-control-radius);
      border-end-end-radius: var(--bx-control-radius);
    }
    .bx-mc-modes button[aria-pressed='true'] {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-mc-modes button:focus-visible,
    .bx-mc-field select:focus-visible,
    .bx-mc-field input:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-mc-field {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .bx-mc-field select {
      min-block-size: 32px;
      max-inline-size: 100%;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-text);
      font: inherit;
    }
    .bx-mc-field input {
      accent-color: var(--bx-accent);
      inline-size: 10rem;
      max-inline-size: 100%;
    }
    .bx-mc-value {
      min-inline-size: 3.5em;
      font-variant-numeric: tabular-nums;
    }
    .bx-mc-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
      gap: var(--bx-space-2);
    }
    figure {
      margin: 0;
      min-inline-size: 0;
    }
    img {
      display: block;
      max-inline-size: 100%;
      block-size: auto;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-sunken);
    }
    .bx-mc-grid img {
      max-block-size: 280px;
    }
    .bx-mc-stack {
      display: grid;
    }
    .bx-mc-stack img {
      grid-area: 1 / 1;
      inline-size: 100%;
    }
    figcaption,
    .bx-mc-empty {
      margin: var(--bx-space-1) 0 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-mc-empty {
      display: grid;
      place-items: center;
      min-block-size: 6rem;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius-sm);
      text-align: center;
    }
    time {
      white-space: nowrap;
    }
  `,
})
export class BxMockCompare {
  /** The approved mock pictures, in order. */
  readonly pictures = input.required<readonly MockPicture[]>();
  /** The latest built screenshot, or null for an empty slot that says `emptyLabel`. */
  readonly built = input<MockPicture | null>(null);
  /** Whether the build matches the mock: only colours the match line, which says it in words. */
  readonly matches = input(false);
  /** The match line in the host's words ("Matches, accepted in F-1-T2" or "Not yet: waits for the owner"). */
  readonly state = input.required<string>();
  readonly emptyLabel = input('No screenshot of the build yet');
  /** Beside or over, bound with `[(mode)]`; Over needs a built screenshot. */
  readonly mode = model<MockCompareMode>('beside');
  /** Which mock picture the screenshot lies over, bound with `[(chosen)]`. */
  readonly chosen = model(0);
  /** How much of the screenshot shows over the mock, 0 to 100, bound with `[(fade)]`. */
  readonly fade = model(50);
  readonly modesLabel = input('Compare');
  readonly besideLabel = input('Beside');
  readonly overlayLabel = input('Over');
  readonly chosenLabel = input('Mock');
  readonly fadeLabel = input('Screenshot');
  /** Joins the two captions under the overlay: "Built · 50 % over Mock". */
  readonly overLabel = input('over');

  protected readonly chosenIndex = computed(() =>
    Math.min(Math.max(this.chosen(), 0), this.pictures().length - 1),
  );

  protected readonly overlay = computed(() => {
    const built = this.built();
    const mock = this.pictures()[this.chosenIndex()];
    return this.mode() === 'overlay' && built && mock ? { built, mock } : null;
  });

  protected choose(event: Event): void {
    this.chosen.set(Number((event.target as HTMLSelectElement).value));
  }

  protected setFade(event: Event): void {
    this.fade.set(Number((event.target as HTMLInputElement).value));
  }
}
