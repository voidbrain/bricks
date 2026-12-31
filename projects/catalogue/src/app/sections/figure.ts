import { Component, inject } from '@angular/core';
import { BxFigure, BxFigureGroup, BxListRow } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';
import { LANTERN_PICTURES } from '../samples';

/** The catalogue's "Picture with a caption" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-figure-section',
  imports: [BxFigure, BxFigureGroup, BxListRow],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    '.figure-demo { display: grid; gap: var(--bx-space-4); max-inline-size: 40rem; }',
  ],
  template: `
    <h3>Picture with a caption</h3>
    <div class="figure-demo" data-testid="figure">
      <bx-figure-group label="Pictures of the lantern">
        @for (p of pictures; track p.src) {
          <bx-figure
            [src]="p.src"
            [alt]="p.alt"
            [caption]="$first ? p.caption : ''"
            [size]="$first ? 'full' : 'md'"
            [imageUrlPattern]="s.imagePattern"
          />
        }
      </bx-figure-group>
      <bx-list-row label="Garden lantern" detail="A thumbnail that is decoration">
        <bx-figure
          bx-list-row-leading
          size="sm"
          alt=""
          [src]="pictures[0].src"
          [enlarge]="false"
          [imageUrlPattern]="s.imagePattern"
        />
      </bx-list-row>
    </div>
  `,
})
export class CatFigureSection {
  /** The samples are drawn here, so they load nothing; an app keeps the default pattern: its own addresses. */
  protected readonly s = inject(CatalogueState);
  protected readonly pictures = LANTERN_PICTURES;
}
