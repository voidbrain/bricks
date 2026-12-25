import { Component, signal } from '@angular/core';
import { BxFileButton } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "File button" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-file-button-section',
  imports: [BxFileButton],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    `
      .file-button-demo {
        display: grid;
        gap: var(--bx-space-2);
        max-inline-size: 28rem;
      }
    `,
  ],
  template: `
    <h3>File button</h3>
    <div class="file-button-demo" data-testid="file-button">
      <div class="row">
        <bx-file-button
          size="sm"
          variant="primary"
          accept=".json,.bbl"
          [maxBytes]="1048576"
          (filesChosen)="picked($event)"
          >Import track</bx-file-button
        >
        <bx-file-button size="sm" accept=".mp4,video/*" (filesChosen)="picked($event)"
          >Load video</bx-file-button
        >
        <bx-file-button
          size="sm"
          variant="ghost"
          multiple
          accept=".bbl,.bfl"
          (filesChosen)="picked($event)"
          >Load logs</bx-file-button
        >
        <bx-file-button
          size="sm"
          variant="danger"
          accept=".json"
          (filesChosen)="picked($event)"
          >Replace config</bx-file-button
        >
        <bx-file-button size="md" accept=".json" (filesChosen)="picked($event)" />
        <bx-file-button size="lg" accept=".json" (filesChosen)="picked($event)"
          >Open file (lg)</bx-file-button
        >
        <bx-file-button size="sm" disabled>Disabled</bx-file-button>
      </div>
      <p class="hint" aria-live="polite" data-testid="file-button-picked">
        Picked ({{ picks() }}): {{ taken() || 'none' }}
      </p>
    </div>
  `,
})
export class CatFileButtonSection {
  protected readonly picks = signal(0);
  protected readonly taken = signal('');

  protected picked(files: File[]): void {
    this.picks.update((n) => n + 1);
    this.taken.set(files.map((f) => f.name).join(', '));
  }
}
