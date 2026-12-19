import { Component, inject } from '@angular/core';
import { BxTopologyMap } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Topology map" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-topology-map-section',
  imports: [BxTopologyMap],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Topology map</h3>
    <div data-testid="topology-map">
      <bx-topology-map
        label="Bases (invented)"
        [nodes]="s.topologyNodes"
        [links]="s.topologyLinks"
        [packets]="s.topologyPackets"
        [(selected)]="s.topologySelected"
      />
    </div>
    <p class="hint" data-testid="topology-events">
      {{ s.topologySelected() ? 'selected: ' + s.topologySelected() : 'no event yet' }}
    </p>
  `,
})
export class CatTopologyMapSection {
  protected readonly s = inject(CatalogueState);
}
