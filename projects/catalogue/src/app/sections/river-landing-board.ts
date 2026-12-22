import { Component, inject } from '@angular/core';
import {
  BxLandingBoard,
  BxRiver,
  type LandingLander,
  type RiverPoolGroup,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "River with a landing board" section (F-033-T49), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-river-landing-board-section',
  imports: [BxLandingBoard, BxRiver],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>River with a landing board</h3>
    <!-- F-033-T49: the board sits under the queues, before the work in no batch yet; the lines pass behind it. -->
    <bx-river
      data-testid="river-landing-board"
      [queues]="queues"
      [batches]="s.stackedNoteBatches"
      [pool]="pool"
      nowLabel="now 16:40"
    >
      <bx-landing-board bx-river-landing [queues]="queues" [landers]="landers" />
    </bx-river>
  `,
})
export class CatRiverLandingBoardSection {
  protected readonly s = inject(CatalogueState);
  protected readonly queues = ['Queue A', 'Queue B'];
  protected readonly pool: readonly RiverPoolGroup[] = [
    {
      id: 'lb-g',
      label: '~22:00 today',
      steps: [
        { id: 'S-91', title: 'Paint the bracket', meta: '1 h', dependsOn: ['sn-1'] },
        { id: 'S-92', title: 'Label the shelf', meta: '1 h' },
      ],
    },
  ];
  protected readonly landers: readonly LandingLander[] = [
    {
      id: 'green',
      repository: 'repo-green',
      queues: ['Queue A', 'Queue B'],
      waiting: [
        { label: '#9 Queue A batch 14', why: 'sent back' },
        { label: '#82 Queue B batch 7', why: 'checks 9 of 14' },
      ],
      trains: [
        {
          id: 'lb-78',
          label: 'train #78',
          state: 'running',
          prs: [
            { label: '#73', state: 'passed' },
            { label: '#76', state: 'running', checksDone: 2, checksTotal: 5 },
          ],
        },
      ],
      noTrain: 'no train yet',
    },
    {
      id: 'blue',
      repository: 'repo-blue',
      queues: ['Queue B'],
      waiting: [{ label: '#31', why: 'checks running' }],
      trains: [],
      noTrain: 'no train yet: 1 PR waiting on checks',
    },
  ];
}
