import { Component, inject, input } from '@angular/core';
import { BxSurface } from '@voidbrain/bricks/surfaces';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';
import { RECIPE_PHOTO_SOURCES } from '../samples';

/** The catalogue's "Surfaces" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-surfaces-section',
  imports: [BxSurface],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Surfaces</h3>
    <div class="grid">
      @for (sample of s.samplesFor(key()); track sample.name) {
        <div>
          <h4>{{ sample.name }}</h4>
          <bx-surface
            [surface]="sample.surface"
            [imageUrlPattern]="s.imagePattern"
            [photoSources]="photoSources"
            (chosen)="s.imageChoice.set(key() + ': ' + ($event.candidateId ?? 'none'))"
          />
        </div>
      }
    </div>
    <p class="hint" data-testid="image-choice-result">chosen: {{ s.imageChoice() || 'none yet' }}</p>
  `,
})
export class CatSurfacesSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  protected readonly photoSources = RECIPE_PHOTO_SOURCES;
}
