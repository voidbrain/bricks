import { Component, computed, input } from '@angular/core';
import { BxBadge, type BadgeTone } from './badge';

/** F-006-T23: a stat's state, said by a word beside the value on the theme's tone colour. */
export const STAT_TONES = ['ok', 'warn', 'bad'] as const;
export type StatTone = (typeof STAT_TONES)[number];

const BADGE_TONE: Record<StatTone, BadgeTone> = { ok: 'ok', warn: 'warn', bad: 'danger' };

let nextStatId = 0;

/**
 * A stat tile: a label, a value and an optional detail line. It is a group named by its label, so a screen reader
 * hears "label, value, detail" together. Values come in as text: the project formats numbers and units. A `tone`
 * (F-006-T23: ok, warn, bad) colours the tile's edge and says itself in a `bx-badge` beside the value, `toneWord` in
 * the host's words, so colour is never the only cue; `[bx-stat-action]` content sits at the tile's foot.
 */
@Component({
  selector: 'bx-stat',
  imports: [BxBadge],
  host: {
    role: 'group',
    '[attr.aria-labelledby]': 'labelId',
    '[attr.data-tone]': 'tone() ?? null',
  },
  template: `
    <span class="bx-stat-label" [id]="labelId">{{ label() }}</span>
    <span class="bx-stat-row">
      <strong class="bx-stat-value">{{ value() }}</strong>
      @if (tone(); as t) {
        <bx-badge class="bx-stat-tone" [tone]="badgeTone()!">{{ toneWord() || t }}</bx-badge>
      }
    </span>
    @if (detail()) {
      <span class="bx-stat-detail">{{ detail() }}</span>
    }
    <div class="bx-stat-action"><ng-content select="[bx-stat-action]" /></div>
  `,
  styles: `
    :host {
      display: grid;
      align-content: start;
      gap: 2px;
      min-inline-size: 0;
      padding: var(--bx-stat-padding);
      border: var(--bx-line-width) solid var(--bx-stat-border);
      border-radius: var(--bx-stat-radius);
      background: var(--bx-stat-bg);
      color: var(--bx-stat-fg);
    }
    :host([data-tone='ok']) {
      border-inline-start-color: var(--bx-ok);
    }
    :host([data-tone='warn']) {
      border-inline-start-color: var(--bx-warn);
    }
    :host([data-tone='bad']) {
      border-inline-start-color: var(--bx-danger);
    }
    :host([data-tone]) {
      border-inline-start-width: 4px;
    }
    .bx-stat-row {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: var(--bx-space-2);
      min-inline-size: 0;
    }
    .bx-stat-action {
      margin-block-start: var(--bx-space-1);
    }
    .bx-stat-action:empty {
      display: none;
    }
    .bx-stat-label,
    .bx-stat-detail {
      color: var(--bx-stat-muted);
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-tight);
      overflow-wrap: anywhere;
    }
    .bx-stat-label {
      font-size: var(--bx-stat-label-font-size);
      letter-spacing: var(--bx-stat-label-letter-spacing);
      text-transform: var(--bx-stat-label-transform);
    }
    .bx-stat-value {
      font-size: var(--bx-font-size-xl);
      letter-spacing: var(--bx-stat-value-letter-spacing);
      font-weight: var(--bx-font-weight-bold);
      line-height: var(--bx-line-height-tight);
      overflow-wrap: anywhere;
    }
  `,
})
export class BxStat {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly detail = input<string>('');
  /** Unset: no tone. */
  readonly tone = input<StatTone | undefined>(undefined);
  /** The tone in the host's words ("guasto"); empty says the tone's name. */
  readonly toneWord = input('');

  protected readonly badgeTone = computed(() => {
    const tone = this.tone();
    return tone ? BADGE_TONE[tone] : undefined;
  });

  protected readonly labelId = `bx-stat-label-${nextStatId++}`;
}
