import { Component } from '@angular/core';
import { BxCheckbox, BxFormField, BxInput } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

/** The catalogue's "Date, time and checkbox" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-date-time-and-checkbox-section',
  imports: [BxCheckbox, BxFormField, BxInput],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Date, time and checkbox</h3>
    <div class="controls" data-testid="date-time-checkbox">
      <bx-form-field label="Cycle date">
        <bx-input type="date" value="2026-06-15" min="2026-01-01" max="2026-12-31" />
      </bx-form-field>
      <bx-form-field label="Cycle time">
        <bx-input type="time" value="08:30" min="06:00" max="22:00" [step]="900" />
      </bx-form-field>
      <div class="row">
        <bx-checkbox>Active schedule</bx-checkbox>
        <bx-checkbox [checked]="true">Repeat daily</bx-checkbox>
        <bx-checkbox [disabled]="true">Locked</bx-checkbox>
      </div>
    </div>
  `,
})
export class CatDateTimeAndCheckboxSection {}
