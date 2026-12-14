import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxSortableList, type SortableItem } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-sortable-list-section',
  imports: [BxSortableList],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Sortable list</h3>
  <bx-sortable-list
    [label]="'Build order (' + key() + ')'"
    [items]="sortableItems()"
    (orderChange)="applySortableOrder($event)"
  />
  <p class="hint" data-testid="sortable-order">orderChange: {{ sortableOrder().join(', ') }}</p>
  `,
})
export class CatSortableListSection {
  readonly key = input.required<string>();
  protected readonly sortableItems = signal<readonly SortableItem[]>([
    { id: 'survey', label: 'Site survey', detail: 'roof access and power' },
    { id: 'mount', label: 'Mount antenna', detail: 'mast and bracket' },
    { id: 'cable', label: 'Run cable', detail: 'shielded, grounded' },
    { id: 'test', label: 'Test link' },
  ]);
  protected readonly sortableOrder = signal<readonly string[]>([]);
  protected applySortableOrder(ids: readonly string[]): void {
    const byId = new Map(this.sortableItems().map((item) => [item.id, item]));
    this.sortableItems.set(ids.map((id) => byId.get(id)!));
    this.sortableOrder.set(ids);
  }
}
