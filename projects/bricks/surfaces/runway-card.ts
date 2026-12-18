import { Component, computed, input } from '@angular/core';
import { BxCard, formatChartNumber } from '@voidbrain/bricks/components';
import {
  validateSurfaceResult,
  type RunwayBlockKind,
  type RunwaySurface,
} from '@voidbrain/bricks/contract';

/** The runway card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface RunwayLabels {
  atLeast: string;
  agentHours: string;
  ownerHoursUnblock: string;
  idle: string;
  empty: string;
  invalid: string;
  kinds: Record<RunwayBlockKind, string>;
}

const ENGLISH: RunwayLabels = {
  atLeast: 'at least',
  agentHours: 'h agent',
  ownerHoursUnblock: 'h owner time unblocks it',
  idle: 'Nothing to do',
  empty: 'No projects',
  invalid: 'Invalid surface',
  kinds: {
    owner: 'Owner step',
    unknown: 'Unknown prerequisite',
    unavailable: 'Unavailable repository',
    cycle: 'Dependency cycle',
    'record-blocked': 'Blocked record',
  },
};

/**
 * `nerv-runway-card` (F-021-T01): per project the agent hours that can run before work reaches a block ("at least"
 * when some steps have no estimate), the blocks it reaches, the owner hours that unblock them, then the projects with
 * nothing to do and why. The same card is the fixed runway panel and a model's answer through `bx-surface`; the model
 * fills data only and every text renders as text.
 */
@Component({
  selector: 'bx-runway-card',
  imports: [BxCard],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="bx-runway-card-title">{{ v.title }}</h3>
      @if (!v.valid) {
        <p class="bx-runway-card-muted">{{ l.invalid }}</p>
      } @else {
        @if (v.projects.length) {
          <ul class="bx-runway-card-projects">
            @for (p of v.projects; track p.name) {
              <li class="bx-runway-card-project">
                <span class="bx-runway-card-name">{{ p.name }}</span>
                <span class="bx-runway-card-hours">{{ hoursText(p.agentHours, p.atLeast) }}</span>
                @if (p.blocks.length) {
                  <ul class="bx-runway-card-blocks">
                    @for (b of p.blocks; track b.kind + b.id) {
                      <li class="bx-runway-card-block">
                        <span class="bx-runway-card-kind">{{ l.kinds[b.kind] + ': ' }}</span><span>{{ b.id }}</span>
                      </li>
                    }
                  </ul>
                }
                @if (p.unblockOwnerHours !== null) {
                  <span class="bx-runway-card-unblock">{{ number(p.unblockOwnerHours) }} {{ l.ownerHoursUnblock }}</span>
                }
              </li>
            }
          </ul>
        } @else {
          <p class="bx-runway-card-muted">{{ l.empty }}</p>
        }
        @if (v.idle.length) {
          <div class="bx-runway-card-idle">
            <h4 class="bx-runway-card-idle-title">{{ l.idle }}</h4>
            <ul>
              @for (i of v.idle; track i.name) {
                <li>
                  <span class="bx-runway-card-name">{{ i.name }}</span>: <span class="bx-runway-card-muted">{{ i.reason }}</span>
                </li>
              }
            </ul>
          </div>
        }
      }
    </bx-card>
  `,
  styles: `
    .bx-runway-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: var(--bx-space-2);
    }
    .bx-runway-card-project {
      display: grid;
      gap: var(--bx-space-1);
      padding-block: var(--bx-space-2);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
      font-size: var(--bx-font-size-md);
    }
    .bx-runway-card-name {
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-runway-card-hours {
      font-variant-numeric: tabular-nums;
    }
    .bx-runway-card-blocks {
      gap: var(--bx-space-1);
      padding-inline-start: var(--bx-space-3);
      font-size: var(--bx-font-size-sm);
    }
    .bx-runway-card-kind,
    .bx-runway-card-muted,
    .bx-runway-card-unblock {
      color: var(--bx-text-muted);
    }
    .bx-runway-card-unblock {
      font-size: var(--bx-font-size-sm);
    }
    .bx-runway-card-idle-title {
      margin: var(--bx-space-3) 0 var(--bx-space-2);
      font-size: var(--bx-font-size-md);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-runway-card-muted {
      margin: 0;
    }
  `,
})
export class BxRunwayCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<RunwayLabels>>({});

  protected readonly words = computed<RunwayLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed((): RunwaySurface['props'] & { valid: boolean } => {
    const r = validateSurfaceResult(this.surface());
    if (!r.ok || r.surface.component !== 'nerv-runway-card')
      return { valid: false, title: 'Runway', projects: [], idle: [] };
    return { valid: true, ...r.surface.props };
  });

  protected number(v: number): string {
    return formatChartNumber(v);
  }

  protected hoursText(hours: number, atLeast: boolean): string {
    const l = this.words();
    return `${atLeast ? `${l.atLeast} ` : ''}${formatChartNumber(hours)} ${l.agentHours}`;
  }
}
