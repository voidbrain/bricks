import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Brand and series" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-brand-and-series-section',
  imports: [],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Brand and series</h3>
    <div class="row" data-testid="brand-series">
      <span class="brand">Relay mark</span>
      <span class="series-green">uplink 12</span>
      <span class="series-orange">queue 4</span>
      <span class="series-blue">downlink 9</span>
      <span class="series-neutral">shared 3</span>
    </div>
  `,
})
export class CatBrandAndSeriesSection {}
