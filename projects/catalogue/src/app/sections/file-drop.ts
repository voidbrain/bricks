import { Component, inject } from '@angular/core';
import { BxFileDrop } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "File drop" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-file-drop-section',
  imports: [BxFileDrop],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>File drop</h3>
    <div class="file-drop-demo" data-testid="file-drop">
      <bx-file-drop
        accept=".stl,.3mf,.glb"
        [maxBytes]="1048576"
        [labels]="s.fileDropLabels"
        (filesChosen)="s.filesTaken.set(s.namesOf($event))"
      />
      <p class="hint" aria-live="polite">Taken: {{ s.filesTaken() || 'none' }}</p>
      <bx-file-drop [disabled]="true" [labels]="{ choose: 'Choose files (disabled)' }" />
    </div>
  `,
})
export class CatFileDropSection {
  protected readonly s = inject(CatalogueState);
}
