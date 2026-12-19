import { Component, effect, input, signal } from '@angular/core';
import { BxSelect, type SelectOption } from '@voidbrain/bricks/components';
import { BxModelViewer } from '@voidbrain/bricks/model-viewer';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Model viewer" section (F-043-T02), loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-model-viewer-section',
  imports: [BxSelect, BxModelViewer],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    '.model-demo { display: grid; gap: var(--bx-space-3); }',
  ],
  template: `
    <h3>Model viewer</h3>
    <p class="hint">
      Invented parts. three.js loads when a viewer first renders. An app using it installs <code>three</code> and
      imports it from <code>&#64;voidbrain/bricks/model-viewer</code>.
    </p>
    <div class="model-demo" data-testid="model-viewer">
      <div class="field">
        <label [for]="'part-' + key()">Part ({{ key() }})</label>
        <bx-select [selectId]="'part-' + key()" [options]="partOptions" [(value)]="modelFile" />
      </div>
      <bx-model-viewer [label]="'Part preview (' + key() + ')'" [fileName]="modelFile()" [data]="modelData()" />
      <bx-model-viewer [label]="'Broken part (' + key() + ')'" fileName="broken.glb" [data]="brokenModel" />
    </div>
  `,
})
export class CatModelViewerSection {
  readonly key = input.required<string>();
  /** F-043-T02: invented part files in public/models, and bytes that are no model. */
  protected readonly partOptions: readonly SelectOption[] = [
    { value: 'bracket.stl', label: 'Bracket (STL)' },
    { value: 'pyramid.3mf', label: 'Pyramid (3MF)' },
    { value: 'tetra.glb', label: 'Tetrahedron (GLB)' },
  ];
  protected readonly modelFile = signal('bracket.stl');
  protected readonly modelData = signal<ArrayBuffer | null>(null);
  protected readonly brokenModel = new Uint8Array([98, 114, 111, 107, 101, 110]).buffer;
  private readonly modelLoad = effect(() => {
    const file = this.modelFile();
    void fetch(`models/${file}`)
      .then((r) => r.arrayBuffer())
      .then((bytes) => {
        if (this.modelFile() === file) this.modelData.set(bytes);
      })
      // No server behind the page (the unit tests): the viewer stays empty.
      .catch(() => undefined);
  });
}
