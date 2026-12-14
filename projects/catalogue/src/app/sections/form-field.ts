import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxFormField, BxInput, BxSelect, type SelectOption } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-form-field-section',
  imports: [BxFormField, BxInput, BxSelect],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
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
      <bx-select [options]="channelOptions" [(value)]="selectedChannel" />
    </bx-form-field>
  </div>
  `,
})
export class CatFormFieldSection {
  protected readonly selectedChannel = signal('ch-1');
  protected readonly channelOptions: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Primary channel' },
    { value: 'ch-2', label: 'Backup channel' },
    { value: 'ch-3', label: 'Standby (offline)', disabled: true },
  ];
}
