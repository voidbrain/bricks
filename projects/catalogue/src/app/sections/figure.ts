import { Component, inject } from '@angular/core';
import { BxFigure, BxFigureGroup, BxListRow } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** An invented drawing of a lantern, as the address of an SVG image. */
const drawing = (shapes: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="aliceblue"/><g fill="goldenrod" stroke="darkslategray" stroke-width="8" stroke-linejoin="round">${shapes}</g></svg>`,
  )}`;

/** F-111-T01: the pictures of an invented lantern. */
const LANTERN_PICTURES = [
  {
    src: drawing(
      '<path d="M330 90a70 70 0 0 1 140 0" fill="none"/><path d="M300 90h200l30 60H270z"/><rect x="300" y="150" width="200" height="230" fill="cornsilk"/><path d="M400 210c50 60 35 110 0 110s-50-50 0-110z"/><rect x="270" y="380" width="260" height="50"/>',
    ),
    alt: 'A lantern from the front, with its flame lit',
    caption: 'The lantern from the front. The glass lifts out of the frame for cleaning.',
  },
  {
    src: drawing(
      '<path d="M400 90V40" fill="none"/><path d="M340 90h120l20 60H320z"/><rect x="340" y="150" width="120" height="230" fill="cornsilk"/><rect x="320" y="380" width="160" height="50"/>',
    ),
    alt: 'The lantern from the side',
    caption: '',
  },
  {
    src: drawing(
      '<circle cx="400" cy="250" r="170"/><circle cx="400" cy="250" r="110" fill="cornsilk"/><circle cx="400" cy="250" r="22"/>',
    ),
    alt: 'The lantern from above',
    caption: '',
  },
  // An address that is refused: what a picture that cannot be shown looks like.
  { src: '/pictures/base.png', alt: 'Its base', caption: '' },
];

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
