import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxMockCompare, type MockPicture } from '@voidbrain/bricks/components';

/** F-052: a small invented page drawing (a header bar and three cards) as an SVG data URL. */
function page(sheet: string, ink: string): string {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${sheet}"/>` +
        `<rect x="8" y="8" width="144" height="12" fill="${ink}"/><rect x="8" y="30" width="44" height="60" fill="none" stroke="${ink}"/>` +
        `<rect x="58" y="30" width="44" height="60" fill="none" stroke="${ink}"/><rect x="108" y="30" width="44" height="60" fill="none" stroke="${ink}"/></svg>`,
    )
  );
}

@Component({
  selector: 'cat-mock-compare-section',
  imports: [BxMockCompare],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Mock compare</h3>
  <div data-testid="mock-compare">
    <bx-mock-compare
      [pictures]="mockPictures"
      [built]="mockBuilt"
      state="Not yet: waits for the owner's acceptance"
      [(mode)]="mockCompareMode"
    />
  </div>
  <div data-testid="mock-compare-empty">
    <bx-mock-compare [pictures]="[mockPictures[0]]" state="Not yet: no screenshot of the build" />
  </div>
  `,
})
export class CatMockCompareSection {
  /** F-052: invented mock pictures and a built screenshot, drawn as small SVG pages. */
  protected readonly mockPictures: readonly MockPicture[] = [
    {
      src: page('#dfe7f2', '#1d5fd1'),
      alt: 'Mock of the relay page at 1440 px: a header and three cards',
      caption: 'relay-1440.png',
      date: '13 Dec',
      datetime: '2026-12-13',
    },
    {
      src: page('#f2ece0', '#9a4708'),
      alt: 'Mock of the relay page at 390 px: the cards stacked',
      caption: 'relay-390.png',
      date: '13 Dec',
      datetime: '2026-12-13',
    },
  ];
  protected readonly mockBuilt: MockPicture = {
    src: page('#e4efe4', '#166534'),
    alt: 'Screenshot of the built relay page at 1440 px',
    caption: 'Built · F-9-T3',
    date: '14 Dec',
    datetime: '2026-12-14',
  };
  protected readonly mockCompareMode = signal<'beside' | 'overlay'>('beside');
}
