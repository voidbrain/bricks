import { Component, computed, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxPhotoStrip, type PhotoStripPhoto } from '@voidbrain/bricks/components';
import { placeholder } from '../samples';

@Component({
  selector: 'cat-photo-strip-section',
  imports: [BxPhotoStrip],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Photo strip</h3>
  <div class="photo-strip-demo" data-testid="photo-strip">
    <bx-photo-strip
      [photos]="photos()"
      [maxBytes]="5242880"
      [labels]="photoStripLabels"
      (filesChosen)="addPhotos($event)"
      (photoRemoved)="removePhoto($event)"
    />
    <bx-photo-strip
      [photos]="firstPhoto()"
      [busy]="true"
      error="Could not remove the photo. Try again."
      [labels]="{ choose: 'Add photos (busy)' }"
    />
  </div>
  `,
})
export class CatPhotoStripSection {
  protected readonly photoStripLabels = { hint: 'JPEG, PNG or WebP, up to 5 MB' };
  /** Invented photos; added ones are shown from the browser's memory, nothing is uploaded. */
  protected readonly photos = signal<readonly PhotoStripPhoto[]>(
    ['#3a7d44', '#b5651d', '#2c5d8a'].map((fill, i) => ({
      id: `photo-${i + 1}`,
      src: placeholder(fill),
      alt: `Lantern Hill photo ${i + 1}`,
    })),
  );
  protected readonly firstPhoto = computed(() => this.photos().slice(0, 1));
  private addedPhotos = 0;
  protected addPhotos(files: File[]): void {
    this.photos.update((photos) => [
      ...photos,
      ...files.map((file) => ({
        id: `added-${++this.addedPhotos}`,
        src: URL.createObjectURL(file),
        alt: file.name,
      })),
    ]);
  }
  protected removePhoto(id: string): void {
    this.photos.update((photos) => photos.filter((p) => p.id !== id));
  }
}
