import { Component } from '@angular/core';
import { BxSkeleton, BxSpinner } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Loading" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-loading-section',
  imports: [BxSkeleton, BxSpinner],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Loading</h3>
    <div data-testid="loading" aria-busy="true">
      <bx-skeleton label="Loading the queue" />
    </div>
    <bx-skeleton label="Loading the cards" shape="card" [count]="1" />
    <bx-skeleton label="Loading the table" shape="row" [count]="2" />
    <p><bx-spinner label="Refreshing" /></p>
  `,
})
export class CatLoadingSection {}
