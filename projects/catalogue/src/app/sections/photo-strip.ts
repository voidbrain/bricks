import { Component, inject } from '@angular/core';
import { BxPhotoStrip } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Photo strip" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-photo-strip-section',
  imports: [BxPhotoStrip],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Photo strip</h3>
    <div class="photo-strip-demo" data-testid="photo-strip">
      <bx-photo-strip
        [photos]="s.photos()"
        [maxBytes]="5242880"
        [labels]="s.photoStripLabels"
        (filesChosen)="s.addPhotos($event)"
        (photoRemoved)="s.removePhoto($event)"
      />
      <bx-photo-strip
        [photos]="s.firstPhoto()"
        [busy]="true"
        error="Could not remove the photo. Try again."
        [labels]="{ choose: 'Add photos (busy)' }"
      />
    </div>
  `,
})
export class CatPhotoStripSection {
  protected readonly s = inject(CatalogueState);
}
