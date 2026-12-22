import { Component, input } from '@angular/core';
import { BxTag } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Tag" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-tag-section',
  imports: [BxTag],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Tag</h3>
    <div class="row">
      <bx-tag>sector-north</bx-tag>
      <bx-tag [removable]="true" [removeLabel]="'Remove sector-east in ' + key()">sector-east</bx-tag>
    </div>
  `,
})
export class CatTagSection {
  readonly key = input.required<string>();
}
