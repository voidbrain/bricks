import { Component, inject, input } from '@angular/core';
import {
  BxBadge,
  BxButton,
  BxTimeline,
  BxTimelineDetail,
  BxTimelineItem,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Timeline" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-timeline-section',
  imports: [BxBadge, BxButton, BxTimeline, BxTimelineItem, BxTimelineDetail],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Timeline</h3>
    <bx-timeline label="Coming up" data-testid="timeline">
      <bx-timeline-item time="09:30" datetime="2026-11-27T09:30" detail="in 2 hours">
        <bx-badge bx-timeline-meta tone="neutral" appearance="outline">Reminder</bx-badge>
        Water the basil on the balcony
        <bx-button bx-timeline-actions size="sm">Edit</bx-button>
        <bx-button bx-timeline-actions size="sm" variant="ghost">Cancel</bx-button>
      </bx-timeline-item>
      <bx-timeline-item time="11:00" datetime="2026-11-27T11:00" detail="in 3 hours" tone="info">
        <bx-badge bx-timeline-meta tone="info">Trigger</bx-badge>
        Check the relay queue
      </bx-timeline-item>
      <bx-timeline-item time="2026-11-20" tone="ok" detail="release notes · relay log">
        <span bx-timeline-meta class="hint">v2.1</span>
        Second relay joined the mesh.
      </bx-timeline-item>
    </bx-timeline>

    <h4>A coding job as action rows</h4>
    <div class="job-demo" data-testid="timeline-actions">
      <bx-timeline [label]="'Coding job F-141-T02 (' + key() + ')'" [actions]="s.jobActions">
        <ng-template bxTimelineDetail let-action>
          <pre class="job-detail">{{ s.jobDetail(action.id) }}</pre>
        </ng-template>
      </bx-timeline>
    </div>
  `,
})
export class CatTimelineSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
