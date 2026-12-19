import { Component, inject, input } from '@angular/core';
import { BxButton, BxDraftBar, BxGantt } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Gantt timeline" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-gantt-timeline-section',
  imports: [BxButton, BxGantt, BxDraftBar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Gantt timeline</h3>
    <bx-gantt
      [label]="'Forecast (' + key() + ')'"
      [items]="s.ganttDraft() ?? s.ganttConfirmed()"
      [areaOrder]="s.ganttAreas"
      [markers]="s.ganttMarkers"
      today="2026-12-07"
      [movable]="true"
      [draft]="s.ganttMoved()"
      (itemSelect)="s.ganttSelected.set($event)"
      (itemMove)="s.ganttMove(s.moveGanttItem, $event, $event.id)"
      (groupMove)="s.ganttMove(s.moveGanttGroup, $event, $event.group)"
    >
      <bx-button bx-gantt-actions size="sm" (pressed)="s.ganttSelected.set('host filter')">
        Filter
      </bx-button>
    </bx-gantt>
    <p class="hint" data-testid="gantt-selected">itemSelect: {{ s.ganttSelected() || 'none' }}</p>
    <!-- F-029-T05: a move is a draft the host confirms or discards, as on the work graph's reorder. -->
    <bx-draft-bar
      [compact]="true"
      [hasDraft]="!!s.ganttDraft()"
      draftText="Timeline draft"
      commitLabel="Confirm"
      dropLabel="Discard"
      commitTestId="gantt-confirm"
      dropTestId="gantt-discard"
      (commit)="s.ganttConfirm()"
      (dropDraft)="s.ganttDiscard()"
    />
    <p class="hint">
      In Italian: its own words from the host, dates in the locale's words; a queue row draws no area
      colour.
    </p>
    <bx-gantt
      data-testid="gantt-it"
      lang="it"
      [label]="'Previsione (' + key() + ')'"
      locale="it-IT"
      [labels]="s.ganttItalian"
      [navLabels]="s.ganttItalianNav"
      [items]="s.ganttItalianItems"
      [areaOrder]="s.ganttAreas"
      emptyText="Nessuna voce in programma."
      endLabel="finisce"
      today="2026-12-07"
    />
  `,
})
export class CatGanttTimelineSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
