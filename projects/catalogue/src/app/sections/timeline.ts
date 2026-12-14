import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxBadge, BxButton, BxTimeline, BxTimelineItem } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-timeline-section',
  imports: [BxBadge, BxButton, BxTimeline, BxTimelineItem],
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
  `,
})
export class CatTimelineSection {}
