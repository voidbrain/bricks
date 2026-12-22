import { Component, input, model } from '@angular/core';
import { BxFormField, BxInput, BxSelect, type SelectOption } from '@voidbrain/bricks/components';

export type FilterKind = 'text' | 'select';

/** One filter: its `id` keys the value, `label` names the field; a `select` filter carries its `options`. */
export interface FilterDefinition {
  readonly id: string;
  readonly label: string;
  readonly kind: FilterKind;
  /** The options of a `select` filter; an empty value stands for "no filter". */
  readonly options?: readonly SelectOption[];
  readonly placeholder?: string;
}

/**
 * A bar of filters bound by inputs and outputs: one `bx-form-field` per definition, wrapping a `bx-input`
 * (`text`) or a `bx-select` (`select`). `[(values)]` holds the value per filter id (a missing id reads as empty)
 * and emits `valuesChange` on every edit; the bar filters nothing itself, the consumer applies the values to its
 * own rows. Labels and placeholders are inputs so a project can translate them.
 */
@Component({
  selector: 'bx-filter-bar',
  imports: [BxFormField, BxInput, BxSelect],
  template: `
    <div class="bx-filter-bar-filters">
      @for (filter of filters(); track filter.id) {
        <bx-form-field [label]="filter.label">
          @if (filter.kind === 'select') {
            <bx-select
              [options]="filter.options ?? []"
              [value]="values()[filter.id] ?? ''"
              (valueChange)="setValue(filter.id, $event)"
            />
          } @else {
            <bx-input
              [value]="values()[filter.id] ?? ''"
              [placeholder]="filter.placeholder ?? ''"
              (valueChange)="setValue(filter.id, $event)"
            />
          }
        </bx-form-field>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-filter-bar-filters {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(12rem, 100%), 1fr));
      gap: var(--bx-filter-bar-gap);
    }
  `,
})
export class BxFilterBar {
  readonly filters = input.required<readonly FilterDefinition[]>();
  /** The value per filter id; emits `valuesChange` on every edit. */
  readonly values = model<Readonly<Record<string, string>>>({});

  protected setValue(id: string, value: string): void {
    this.values.set({ ...this.values(), [id]: value });
  }
}
