import { Component } from '@angular/core';
import { LiveDemo } from '../live-demo';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Live-view helper" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-live-view-helper-section',
  imports: [LiveDemo],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Live-view helper</h3>
    <cat-live-demo />
  `,
})
export class CatLiveViewHelperSection {}
