import { Component, input, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { THEMES } from '@voidbrain/bricks/themes';
import { samples } from '../samples';
import { BxSurface } from '@voidbrain/bricks/surfaces';

@Component({
  selector: 'cat-surfaces-section',
  imports: [BxSurface],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Surfaces</h3>
  <div class="grid">
    @for (sample of samplesFor(key()); track sample.name) {
      <div>
        <h4>{{ sample.name }}</h4>
        <bx-surface
          [surface]="sample.surface"
          [imageUrlPattern]="imagePattern"
          (chosen)="imageChoice.set(key() + ': ' + ($event.candidateId ?? 'none'))"
        />
      </div>
    }
  </div>
  <p class="hint" data-testid="image-choice-result">chosen: {{ imageChoice() || 'none yet' }}</p>
  `,
})
export class CatSurfacesSection {
  readonly key = input.required<string>();
  /** The image-choice sample uses inline SVG placeholders, so the catalogue passes a pattern that allows them. */
  protected readonly imagePattern = /^data:image\/svg\+xml,/;
  protected readonly imageChoice = signal('');
  private readonly byKey = new Map([...THEMES, 'variant'].map((k) => [k, samples(k)]));
  protected samplesFor(key: string) {
    return this.byKey.get(key) ?? [];
  }
}
