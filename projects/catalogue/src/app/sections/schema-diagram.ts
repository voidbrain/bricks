import { Component, inject, input } from '@angular/core';
import { BxSchemaDiagram } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Schema diagram" section, loaded lazily with the page. */
@Component({
  selector: 'cat-schema-diagram-section',
  imports: [BxSchemaDiagram],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Schema diagram</h3>
    <p class="hint">
      An invented database schema: referenced tables sit left, referring tables right, unlinked
      tables below. Hover or focus a foreign key column to highlight its line.
    </p>
    <div class="schema-demo" data-testid="schema-diagram">
      <bx-schema-diagram
        [label]="'Relay schema (' + key() + ')'"
        [tables]="s.schemaTables"
        (picked)="s.schemaPicked.set($event)"
      />
    </div>
    <p class="hint" data-testid="schema-picked">picked: {{ s.schemaPicked() ?? 'none' }}</p>
  `,
})
export class CatSchemaDiagramSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
