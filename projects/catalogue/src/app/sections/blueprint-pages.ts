import { Component, input } from '@angular/core';
import { BxCard } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/**
 * The catalogue's "Blueprint pages" section (F-053-T02): a report page (title block, numbered sections, a ruled table)
 * and a drawing sheet (a frame, a card with a dimension mark). The classes draw only under data-bx-theme='blueprint';
 * in every other theme the same markup is a plain page.
 */
@Component({
  selector: 'cat-blueprint-pages-section',
  imports: [BxCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Blueprint pages</h3>
    <div class="bx-sheet bx-report variant" data-testid="blueprint-report">
      <dl class="bx-title-block">
        <div>
          <dt>Title</dt>
          <dd>Relay health report ({{ key() }})</dd>
        </div>
        <div>
          <dt>Revision</dt>
          <dd>B</dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>2026-12-14</dd>
        </div>
        <div>
          <dt>Sheet</dt>
          <dd>1 of 2</dd>
        </div>
      </dl>
      <h4 class="bx-report-heading">Scope</h4>
      <p class="flush">The relays checked, by site.</p>
      <h4 class="bx-report-heading">Results</h4>
      <table [attr.aria-label]="'Relay results (' + key() + ')'">
        <thead>
          <tr>
            <th scope="col">Relay</th>
            <th scope="col">Uptime</th>
            <th scope="col">Queue</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>north-1</td>
            <td>99.2 %</td>
            <td>12</td>
          </tr>
          <tr>
            <td>south-2</td>
            <td>97.8 %</td>
            <td>40</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="bx-sheet variant" data-testid="blueprint-drawing">
      <div class="bx-drawing">
        <div class="bx-dimension" data-bx-measure="120 mm">
          <bx-card [heading]="'Bracket (' + key() + ')'" [headingLevel]="4">
            <p class="flush">A card with a dimension mark under it.</p>
          </bx-card>
        </div>
      </div>
    </div>
  `,
})
export class CatBlueprintPagesSection {
  readonly key = input.required<string>();
}
