import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { type BatchBandItem, BxBatchBand, workGraphAreaStyle } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-batch-band-section',
  imports: [BxBatchBand],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Batch band</h3>
  <div class="bx-stack bx-gap-2" data-testid="batch-bands">
    @for (b of batchBands; track b.id) {
      <bx-batch-band [batch]="b" (open)="batchEvent.set('open: ' + $event.id)" />
    }
    <bx-batch-band [batch]="batchBands[0]" [genes]="true" />
    <bx-batch-band
      [batch]="batchBands[2]"
      [genes]="true"
      colourBy="category"
      [statusLabels]="{ waiting: 'in attesa' }"
      doneLabel="fatti"
      hoursLeftLabel="h rimaste"
    />
  </div>
  <div class="bx-stack bx-gap-2" data-testid="batch-bands-steps">
    <bx-batch-band
      [batch]="steppedBand"
      [stacked]="true"
      [openCards]="2"
      (stepOpen)="batchEvent.set('step: ' + $event)"
    />
    <bx-batch-band
      [batch]="steppedBand"
      [queued]="true"
      [statusLabels]="{ running: 'in corso' }"
      [labels]="{ steps: 'Passi', done: 'fatto', running: 'in corso', todo: 'da fare', owner: 'tuo', waitsOnOwner: 'aspetta te', you: 'tu' }"
    />
    <bx-batch-band
      [batch]="movedBand"
      (itemSelect)="batchEvent.set('item: ' + $event.step + ' in ' + $event.batch)"
    />
  </div>
  <p class="hint" data-testid="batch-events">{{ batchEvent() || 'no event yet' }}</p>
  `,
})
export class CatBatchBandSection {
  protected readonly batchEvent = signal('');
  protected readonly batchBands: readonly BatchBandItem[] = (
    [
      ['b-1', 'A·1', 'Queue A', 10, 10, 0, 'done'],
      ['b-2', 'A·2', 'Queue A', 6, 10, 9.5, 'running'],
      ['b-3', 'B·1', 'Queue B', 2, 10, 14, 'waiting'],
      ['b-4', 'B·2', 'Queue B', 0, 8, 16, 'blocked'],
    ] as const
  ).map(([id, label, queue, done, total, hoursLeft, status]) => ({
    id,
    label,
    queue,
    done,
    total,
    hoursLeft,
    status,
    steps: Array.from({ length: total }, (_, i) => ({
      id: `${id}-${i}`,
      area: workGraphAreaStyle(['core', 'web', 'docs'][i % 3]!, ['core', 'web', 'docs']),
      category: workGraphAreaStyle(['code', 'docs'][i % 2]!, ['code', 'docs']),
      waiting: status !== 'done' && i >= done + 2,
    })),
  }));
  /** F-033-T14: a skipped step with its reason and where it went, and a step carried from an earlier batch. */
  protected readonly movedBand: BatchBandItem = {
    id: 'q2-4',
    label: 'Q2·4',
    queue: 'Queue 2',
    done: 1,
    total: 3,
    hoursLeft: 2,
    status: 'running',
    steps: [
      { id: 'S-51', state: 'done' },
      {
        id: 'S-52',
        state: 'skipped',
        reason: 'waits on a design review',
        carriedTo: { id: 'q2-5', label: 'Q2·5' },
      },
      { id: 'S-38', state: 'todo', carriedFrom: { id: 'q2-3', label: 'Q2·3' } },
    ],
  };
  protected readonly steppedBand: BatchBandItem = {
    id: 'b-5',
    label: 'A·5',
    queue: 'Queue A',
    done: 2,
    total: 5,
    hoursLeft: 6,
    status: 'running',
    steps: (
      [
        ['S-41', 'done', 'Draw the band'],
        ['S-42', 'done', 'Test the band'],
        ['S-43', 'running', 'Wire the river to the queue so every batch lands with its train'],
        ['S-44', 'todo', 'Check the colours', true],
        ['S-45', 'todo', 'Write the guide', false, true],
      ] as const
    ).map(([id, state, title, owner, waitsOnOwner]) => ({
      id,
      state,
      owner,
      waitsOnOwner,
      category: workGraphAreaStyle(owner ? 'docs' : 'code', ['code', 'docs']),
      card: {
        id,
        title,
        projectMark: '📡',
        projectLabel: 'Relay',
        categoryIcon: owner ? 'owner-check' : 'code',
        categoryLabel: owner ? 'Owner check' : 'Code',
        state: state === 'done' ? ('done' as const) : ('available' as const),
        stateWord: state === 'todo' ? 'to do' : state,
        meta: '2 h · 18:00',
      },
    })),
  };
}
