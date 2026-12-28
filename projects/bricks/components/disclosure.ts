import { Component, input, model } from '@angular/core';
import { BxIcon } from './icon';

/**
 * A disclosure: a native `<details>` with a `summary` line and projected content. The browser gives it keyboard
 * operation (Enter and Space on the summary) and announces expanded or collapsed. The summary is `summary`'s words
 * or, F-058-T01, content marked `bx-disclosure-summary`. `open` binds two-way, and the
 * open state survives a re-render of the content (a live view patching what is inside).
 */
@Component({
  selector: 'bx-disclosure',
  imports: [BxIcon],
  template: `
    <details class="bx-disclosure" [open]="open()" (toggle)="onToggle($event)">
      <summary class="bx-disclosure-summary" [attr.data-marker-end]="markerEnd() ? '' : null">
        @if (!markerEnd()) {
          <bx-icon class="bx-disclosure-chevron" name="chevron-right" />
        }
        @if (summary()) {
          <span class="bx-disclosure-text">{{ summary() }}</span>
        } @else {
          <!-- F-058-T01: a summary of the host's own markup (a timeline action row) in place of the words. -->
          <ng-content select="[bx-disclosure-summary]" />
        }
        @if (markerEnd()) {
          <bx-icon class="bx-disclosure-chevron" name="chevron-right" />
        }
      </summary>
      <div class="bx-disclosure-content"><ng-content /></div>
    </details>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-disclosure-summary {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      min-block-size: 24px;
      cursor: pointer;
      list-style: none;
      color: var(--bx-disclosure-fg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-disclosure-summary::-webkit-details-marker {
      display: none;
    }
    .bx-disclosure-chevron {
      transition: transform var(--bx-duration-fast) var(--bx-easing-standard);
    }
    details[open] > .bx-disclosure-summary .bx-disclosure-chevron {
      transform: rotate(90deg);
    }
    /* F-006-T32: a host may give the open summary line (chevron included) its own ground and padding. */
    details[open] > .bx-disclosure-summary {
      background: var(--bx-disclosure-open-bg);
      padding: var(--bx-disclosure-open-padding);
    }
    .bx-disclosure-content {
      padding-block-start: var(--bx-space-2);
      padding-inline-start: var(--bx-disclosure-indent);
    }
  `,
})
export class BxDisclosure {
  /** The summary line's words; empty, the content marked `bx-disclosure-summary` is the summary (F-058-T01). */
  readonly summary = input<string>('');
  /** F-033-T30: the chevron after the summary text ("✓ 6 done ▸"), as NERV's River mock. */
  readonly markerEnd = input(false);
  readonly open = model(false);

  protected onToggle(event: Event): void {
    const now = (event.target as HTMLDetailsElement).open;
    if (now !== this.open()) this.open.set(now);
  }
}
