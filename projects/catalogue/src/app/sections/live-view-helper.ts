import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { LiveDemo } from '../live-demo';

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
