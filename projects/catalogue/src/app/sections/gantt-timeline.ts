import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxButton,
  BxDraftBar,
  BxGantt,
  type GanttItem,
  type GanttMarker,
  moveGanttGroup,
  moveGanttItem,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-gantt-timeline-section',
  imports: [BxButton, BxDraftBar, BxGantt],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Gantt timeline</h3>
  <bx-gantt
    [label]="'Forecast (' + key() + ')'"
    [items]="ganttDraft() ?? ganttConfirmed()"
    [areaOrder]="ganttAreas"
    [markers]="ganttMarkers"
    today="2026-12-07"
    [movable]="true"
    [draft]="ganttMoved()"
    (itemSelect)="ganttSelected.set($event)"
    (itemMove)="ganttMove(moveGanttItem, $event, $event.id)"
    (groupMove)="ganttMove(moveGanttGroup, $event, $event.group)"
  >
    <bx-button bx-gantt-actions size="sm" (pressed)="ganttSelected.set('host filter')">
      Filter
    </bx-button>
  </bx-gantt>
  <p class="hint" data-testid="gantt-selected">itemSelect: {{ ganttSelected() || 'none' }}</p>
  <!-- F-029-T05: a move is a draft the host confirms or discards, as on the work graph's reorder. -->
  <bx-draft-bar
    [compact]="true"
    [hasDraft]="!!ganttDraft()"
    draftText="Timeline draft"
    commitLabel="Confirm"
    dropLabel="Discard"
    commitTestId="gantt-confirm"
    dropTestId="gantt-discard"
    (commit)="ganttConfirm()"
    (dropDraft)="ganttDiscard()"
  />
  `,
})
export class CatGanttTimelineSection {
  readonly key = input.required<string>();
  protected readonly ganttSelected = signal('');
  protected readonly ganttItems: GanttItem[] = [
    {
      id: 'G-01',
      label: 'Core tokens',
      group: 'Library',
      // F-029-T03: an instant with its time; the Day view places it at 09:00, the others on its day.
      start: '2026-12-07T09:00',
      end: '2026-12-10',
      tone: 'accent',
      // F-029-T02: a compact row: an icon and a short label on the left, the full text in the bar's details.
      icon: 'check',
      short: 'G-01',
      detail: 'Core tokens for every theme, with their contrast checks',
    },
    {
      id: 'G-02',
      // F-029-T02: a title longer than its bar: the bar shows a placeholder, the details the whole title.
      label: 'Weekend build: the catalogue, the package and the release notes for every theme',
      group: 'Library',
      start: '2026-12-12',
      end: '2026-12-14',
      tone: 'ok',
      icon: '🧱',
      short: 'G-02',
    },
    { id: 'G-03', label: 'Guide review', group: 'Docs', start: '2026-12-15', end: '2026-12-18' },
  ];
  // F-029-T05: the confirmed order, the draft a move makes, and what the draft moved.
  protected readonly ganttConfirmed = signal<readonly GanttItem[]>(this.ganttItems);
  protected readonly ganttDraft = signal<readonly GanttItem[] | null>(null);
  protected readonly ganttMoved = signal<readonly string[]>([]);
  protected readonly moveGanttItem = moveGanttItem;
  protected readonly moveGanttGroup = moveGanttGroup;
  protected ganttMove<M>(
    apply: (items: readonly GanttItem[], move: M) => GanttItem[],
    move: M,
    key: string,
  ): void {
    this.ganttDraft.set(apply(this.ganttDraft() ?? this.ganttConfirmed(), move));
    this.ganttMoved.update((keys) => (keys.includes(key) ? keys : [...keys, key]));
  }
  protected ganttConfirm(): void {
    this.ganttConfirmed.set(this.ganttDraft() ?? this.ganttConfirmed());
    this.ganttDiscard();
  }
  protected ganttDiscard(): void {
    this.ganttDraft.set(null);
    this.ganttMoved.set([]);
  }
  // F-029-T04: the work graph's area order: Library takes the second colour, Docs the first colour striped.
  protected readonly ganttAreas = [
    'Tokens',
    'Library',
    'Themes',
    'Icons',
    'Forms',
    'Charts',
    'Docs',
  ];
  protected readonly ganttMarkers: GanttMarker[] = [
    { id: 'M-1', label: 'Beta', date: '2026-12-14', kind: 'milestone' },
    { id: 'M-2', label: 'Launch', date: '2026-12-18', kind: 'goal' },
  ];
}
