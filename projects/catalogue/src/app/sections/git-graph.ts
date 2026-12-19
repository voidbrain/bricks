import { Component, inject, input } from '@angular/core';
import { BxGitGraph } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Git graph" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-git-graph-section',
  imports: [BxGitGraph],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Git graph</h3>
    <p class="hint">An invented history of {{ s.gitHistory.length }} commits; only the rows in view are drawn.</p>
    <div class="git-demo" data-testid="git-graph">
      <bx-git-graph
        [label]="'Relay history (' + key() + ')'"
        [commits]="s.gitHistory"
        [(selected)]="s.gitSelected"
      />
    </div>
    <p class="hint" data-testid="git-selected">selected: {{ s.gitSelected() ?? 'none' }}</p>
  `,
})
export class CatGitGraphSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
}
