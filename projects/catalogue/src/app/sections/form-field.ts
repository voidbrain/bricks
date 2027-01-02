import { Component, inject } from '@angular/core';
import { BxFormField, BxInput, BxSelect } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Form field" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-form-field-section',
  imports: [BxFormField, BxInput, BxSelect],
  styles: [
    ':host { display: contents; } .form-field-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--bx-space-3); max-inline-size: 26rem; margin-block-start: var(--bx-space-3); }',
    CATALOGUE_STYLES,
  ],
  template: `
    <h3>Form field</h3>
    <div class="controls" data-testid="form-fields">
      <bx-form-field label="Station code" hint="Letters and digits, up to 12 characters.">
        <bx-input placeholder="relay-01" />
      </bx-form-field>
      <bx-form-field label="Port" [required]="true" error="Enter a number between 1 and 65535.">
        <bx-input value="bad-port" />
      </bx-form-field>
      <bx-form-field label="Channel" hint="The relay listens on this channel.">
        <bx-select [options]="s.channelOptions" [(value)]="s.selectedChannel" />
      </bx-form-field>
    </div>
    <!-- F-003-T11: two fields on one row, the first with a long Italian label that wraps. -->
    <div class="form-field-pair" data-testid="form-fields-wrapping">
      <bx-form-field label="Codice della stazione di rilevamento principale del distretto">
        <bx-input placeholder="relay-01" />
      </bx-form-field>
      <bx-form-field label="Canale">
        <bx-select [options]="s.channelOptions" [(value)]="s.selectedChannel" />
      </bx-form-field>
    </div>
  `,
})
export class CatFormFieldSection {
  protected readonly s = inject(CatalogueState);
}
