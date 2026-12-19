import { Component, inject } from '@angular/core';
import { BxToolPalette } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Tool palette" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-tool-palette-section',
  imports: [BxToolPalette],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Tool palette</h3>
    <div class="bx-cluster bx-gap-4">
      <bx-tool-palette
        [label]="s.demoLanguage() === 'it' ? 'Strumenti' : 'Tools'"
        [tools]="s.demoTools()"
        [(value)]="s.demoTool"
        data-testid="tool-palette"
      />
      <bx-tool-palette
        [label]="s.demoLanguage() === 'it' ? 'Strumenti in riga' : 'Tools in a row'"
        [tools]="s.demoTools()"
        [(value)]="s.demoTool"
        orientation="horizontal"
        data-testid="tool-palette-row"
      />
    </div>
    <p class="hint" data-testid="tool-palette-value">Active tool: {{ s.demoTool() }}</p>
  `,
})
export class CatToolPaletteSection {
  protected readonly s = inject(CatalogueState);
}
