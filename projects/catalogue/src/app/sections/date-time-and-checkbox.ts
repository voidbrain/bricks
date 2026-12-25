import { Component, inject } from '@angular/core';
import { BxButton, BxCheckbox, BxFormField, BxInput, BxSelect } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Date, time and checkbox" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-date-time-and-checkbox-section',
  imports: [BxButton, BxCheckbox, BxFormField, BxInput, BxSelect],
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
    <!-- F-094-T03: compact controls (size="sm") on one row and inside bx-form-field. -->
    <div class="bx-stack bx-gap-2" data-testid="compact-controls">
      <h4>Compact controls (size="sm")</h4>
      <div class="row" data-testid="compact-row">
        <bx-input size="sm" ariaLabel="Compact code" placeholder="code" value="A-1" />
        <bx-select
          size="sm"
          ariaLabel="Compact channel"
          [options]="s.channelOptions"
          [(value)]="s.selectedChannel"
        />
        <bx-button size="sm">Apply</bx-button>
        <bx-checkbox size="sm">Snap to grid</bx-checkbox>
        <bx-checkbox size="sm" [checked]="true">Keep ratio</bx-checkbox>
        <bx-checkbox size="sm" [disabled]="true">Locked</bx-checkbox>
      </div>
      <div class="controls" data-testid="compact-form-fields">
        <bx-form-field label="Compact code" hint="Short label for a side panel.">
          <bx-input size="sm" placeholder="A-1" />
        </bx-form-field>
        <bx-form-field
          label="Compact port"
          [required]="true"
          hint="A number from 1 to 65535."
          error="Enter a number between 1 and 65535."
        >
          <bx-input size="sm" value="bad-port" />
        </bx-form-field>
        <bx-form-field label="Compact channel" hint="The relay listens on this channel.">
          <bx-select
            size="sm"
            [options]="s.channelOptions"
            [(value)]="s.selectedChannel"
          />
        </bx-form-field>
      </div>
    </div>
  `,
})
export class CatDateTimeAndCheckboxSection {
  protected readonly s = inject(CatalogueState);
}
