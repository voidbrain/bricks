import { Component, computed, input } from '@angular/core';
import { BxBadge, BxCard, type BadgeTone } from '@voidbrain/bricks/components';
import { validateSurfaceResult, type StatusSurface } from '@voidbrain/bricks/contract';

type Status = StatusSurface['props']['status'];

/**
 * The status card's words (F-084-T01, for 𖣂 NERV:F-130-T19): each state as the badge says it, the badge's prefix
 * (`Stato` reads "Stato: ok"; empty, the default, shows the bare word as before) and the fallback's name and text.
 */
export interface StatusLabels extends Record<Status, string> {
  /** The word before the state inside the badge, so its accessible name says what the state is of. */
  status: string;
  /** The card's name when the payload is not a valid status. */
  fallbackTitle: string;
  invalid: string;
}

const ENGLISH: StatusLabels = {
  status: '',
  ok: 'ok',
  waiting: 'waiting',
  error: 'error',
  fallbackTitle: 'Status',
  invalid: 'Invalid surface',
};

const TONE: Record<Status, BadgeTone> = {
  ok: 'ok',
  waiting: 'accent',
  error: 'danger',
};

/** `nerv-status-card`: a title, a detail and a status. Model output supplies data only; text is never parsed as HTML. */
@Component({
  selector: 'bx-status-card',
  imports: [BxCard, BxBadge],
  template: `
    @let v = view();
    <bx-card>
      <h3 class="bx-status-card-title">{{ v.title }}</h3>
      <p class="bx-status-card-detail">{{ v.detail }}</p>
      <bx-badge [tone]="tone[v.status]" [live]="true">{{ badge() }}</bx-badge>
    </bx-card>
  `,
  styles: `
    .bx-status-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-status-card-detail {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-md);
    }
  `,
})
export class BxStatusCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<StatusLabels>>({});

  protected readonly tone = TONE;
  private readonly words = computed<StatusLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed<{ title: string; detail: string; status: Status }>(() => {
    const r = validateSurfaceResult(this.surface());
    if (!r.ok || r.surface.component !== 'nerv-status-card') {
      const w = this.words();
      return { title: w.fallbackTitle, detail: w.invalid, status: 'error' };
    }
    return r.surface.props;
  });

  protected readonly badge = computed(() => {
    const w = this.words();
    const word = w[this.view().status];
    return w.status ? `${w.status}: ${word}` : word;
  });
}
