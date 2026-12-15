import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxFileDrop } from '@voidbrain/bricks/components';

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
      [labels]="fileDropLabels"
      (filesChosen)="filesTaken.set(namesOf($event))"
    />
    <p class="hint" aria-live="polite">Taken: {{ filesTaken() || 'none' }}</p>
    <bx-file-drop [disabled]="true" [labels]="{ choose: 'Choose files (disabled)' }" />
  </div>
  `,
})
export class CatFileDropSection {
  protected readonly fileDropLabels = { hint: 'STL, 3MF or GLB, up to 1 MB' };
  /** The names of the files the file drop took last, comma separated. */
  protected readonly filesTaken = signal('');
  protected namesOf(files: File[]): string {
    return files.map((f) => f.name).join(', ');
  }
}
