import { Component, inject, signal } from '@angular/core';
import {
  BxFloatingPanel,
  BxIconButton,
  BxListbox,
  BxToolPalette,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Tool palette" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-tool-palette-section',
  imports: [BxFloatingPanel, BxIconButton, BxListbox, BxToolPalette],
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
    <h3>In a floating panel</h3>
    <div class="panel-stage" style="block-size: 26rem" data-testid="tool-palette-panel-stage">
      <bx-floating-panel heading="Tools" [x]="16" [y]="16" data-testid="tool-palette-panel">
        <bx-tool-palette
          label="Panel tools"
          [tools]="s.demoTools()"
          [(value)]="s.demoTool"
          data-testid="tool-palette-in-panel"
        />
      </bx-floating-panel>
    </div>
    <h3>A picture of the page's own (F-094-T02)</h3>
    <ng-template #wave
      ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M2 12c3-8 6-8 10 0s7 8 10 0" /></svg
    ></ng-template>
    <ng-template #box
      ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="4" y="4" width="16" height="16" /></svg
    ></ng-template>
    <div class="bx-cluster bx-gap-4">
      <bx-tool-palette
        label="Drawn tools"
        [tools]="[
          { id: 'wave', picture: wave, label: 'Wave', shortcut: 'w' },
          { id: 'box', picture: box, label: 'Box', shortcut: 'b' },
          { id: 'pan', icon: 'pan', label: 'Pan' },
        ]"
        [(value)]="drawn"
        orientation="horizontal"
        data-testid="tool-palette-pictures"
      />
      <bx-icon-button label="Wave" kind="toggle" [picture]="wave" data-testid="icon-button-picture" />
      <bx-listbox label="Shapes" [options]="[{ value: 'wave', label: 'Wave', picture: wave }, { value: 'plain', label: 'Plain' }]" />
    </div>
  `,
})
export class CatToolPaletteSection {
  protected readonly s = inject(CatalogueState);
  protected readonly drawn = signal('wave');
}
