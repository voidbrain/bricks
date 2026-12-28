import { Component } from '@angular/core';
import {
  BxBatchBand,
  BxLevelBars,
  BxRiver,
  BxStepCard,
  type BatchBandItem,
  type BxLevel,
  type RiverPoolGroup,
  type StepCardItem,
  type StepCardSize,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Level bars" section (F-102-T01), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-level-bars-section',
  imports: [BxLevelBars, BxStepCard, BxBatchBand, BxRiver],
  styles: [':host { display: contents; } .room { max-inline-size: 300px; }', CATALOGUE_STYLES],
  template: `
    <h3>Level bars</h3>
    <div class="bx-stack bx-gap-2" data-testid="level-bars">
      <div class="bx-cluster bx-gap-2" data-testid="level-alone">
        @for (level of levels; track level.value) {
          <span><bx-level-bars silent [level]="level" /> {{ level.label }}</span>
        }
      </div>
      @for (c of cards; track c.place) {
        <div class="room" [attr.data-place]="c.place">
          <bx-step-card [size]="c.size" [twoLines]="c.place === 'two lines'" [item]="c.item" />
        </div>
      }
      <div class="room" data-place="band">
        <bx-batch-band [batch]="batch" />
      </div>
      <div data-place="river">
        <bx-river [queues]="['Q1']" [batches]="[]" nowLabel="09:15" [pool]="pool" [openGroups]="['today']" />
      </div>
    </div>
  `,
})
export class CatLevelBarsSection {
  protected readonly levels: readonly BxLevel[] = [
    { value: 1, label: 'Model tier: small' },
    { value: 2, label: 'Model tier: middle' },
    { value: 3, label: 'Model tier: strong' },
  ];
  private readonly item: StepCardItem = {
    id: 'S-81',
    title: 'Mend the garden gate before the first frost',
    projectMark: '📡',
    projectLabel: 'Relay',
    categoryIcon: 'code',
    categoryLabel: 'Code',
    level: this.levels[1],
    meta: '2 h',
  };
  /** Each size with what it shows. */
  protected readonly cards: readonly { place: string; size: StepCardSize; item: StepCardItem }[] = [
    { place: 'full', size: 'full', item: { ...this.item, stateWord: 'to do' } },
    { place: 'row', size: 'row', item: this.item },
    { place: 'two lines', size: 'row', item: { ...this.item, stateWord: 'to do' } },
    { place: 'block', size: 'block', item: { ...this.item, meta: undefined } },
    { place: 'box', size: 'box', item: this.item },
  ];
  protected readonly batch: BatchBandItem = {
    id: 'q1-4',
    label: 'Q1·4',
    queue: 'Q1',
    done: 1,
    total: 3,
    hoursLeft: 4,
    status: 'running',
    level: { value: 3, label: 'strong tier · model-of-this-queue' },
    note: 'S-81 now · then S-82 ~00:40',
    steps: [{ id: 'S-80', state: 'done' }, { id: 'S-81', state: 'running' }, { id: 'S-82' }],
  };
  protected readonly pool: readonly RiverPoolGroup[] = [
    {
      id: 'today',
      label: '~22:00 today',
      steps: [
        { id: 'S-83', title: 'Label the seed trays', meta: '1 h', level: this.levels[0] },
        { id: 'S-84', title: 'Sweep the shed', meta: '1 h' },
      ],
    },
  ];
}
