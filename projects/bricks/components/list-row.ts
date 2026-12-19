import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { BxIcon } from './icon';

/**
 * A row for a list: a leading slot (`[bx-list-row-leading]`) or `icon`, the `label`, optional secondary `detail`,
 * and a trailing slot (`[bx-list-row-trailing]`) for actions. With `interactive` the label area is a button that
 * emits `rowSelect` and reports `active` with `aria-pressed`; trailing actions stay their own buttons. Without it the
 * row is plain content. The consumer decides what a select does; nothing is persisted.
 */
@Component({
  selector: 'bx-list-row',
  imports: [BxIcon, NgTemplateOutlet],
  template: `
    <div
      class="bx-list-row-row"
      [class.bx-list-row-active]="active()"
      [class.bx-list-row-in-view]="inView()"
      [attr.aria-current]="!interactive() && inView() ? 'location' : null"
    >
      @if (interactive()) {
        <button
          type="button"
          class="bx-list-row-main"
          [attr.aria-pressed]="active()"
          [attr.aria-current]="inView() ? 'location' : null"
          (click)="rowSelect.emit()"
        >
          <ng-container *ngTemplateOutlet="body" />
        </button>
      } @else {
        <div class="bx-list-row-main"><ng-container *ngTemplateOutlet="body" /></div>
      }
      <span class="bx-list-row-trailing"><ng-content select="[bx-list-row-trailing]" /></span>
    </div>
    <ng-template #body>
      <span class="bx-list-row-leading"><ng-content select="[bx-list-row-leading]" />@if (icon()) {<bx-icon [name]="icon()" />}</span>
      <span class="bx-list-row-text">
        <span class="bx-list-row-label">{{ label() }}</span>
        @if (detail()) {
          <span class="bx-list-row-detail">{{ detail() }}</span>
        }
      </span>
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-list-row-row {
      display: flex;
      align-items: center;
      gap: var(--bx-list-row-gap);
      padding: var(--bx-list-row-padding);
      border: var(--bx-line-width) solid var(--bx-list-row-border);
      border-radius: var(--bx-list-row-radius);
      background: var(--bx-list-row-bg);
      transition: border-color var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .bx-list-row-row.bx-list-row-active {
      border-color: var(--bx-list-row-active);
      background: color-mix(in srgb, var(--bx-list-row-active) 12%, var(--bx-list-row-bg));
    }
    .bx-list-row-row.bx-list-row-in-view {
      box-shadow: inset 3px 0 0 var(--bx-accent);
    }
    .bx-list-row-main {
      flex: 1;
      min-inline-size: 0;
      display: flex;
      align-items: center;
      gap: var(--bx-list-row-gap);
      padding: 0;
      border: 0;
      background: none;
      color: var(--bx-text);
      font: inherit;
      text-align: start;
    }
    button.bx-list-row-main {
      cursor: pointer;
    }
    .bx-list-row-leading {
      display: inline-flex;
      align-items: center;
      flex: none;
      color: var(--bx-text-muted);
    }
    .bx-list-row-leading:empty {
      display: none;
    }
    .bx-list-row-text {
      display: grid;
      gap: 2px;
      min-inline-size: 0;
    }
    .bx-list-row-label {
      font-weight: var(--bx-font-weight-medium);
      overflow-wrap: anywhere;
    }
    .bx-list-row-detail {
      color: var(--bx-list-row-detail);
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-list-row-trailing {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-2);
      flex: none;
    }
    .bx-list-row-trailing:empty {
      display: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-list-row-row {
        transition: none;
      }
    }
  `,
})
export class BxListRow {
  readonly label = input.required<string>();
  /** Secondary text under the label. */
  readonly detail = input('');
  /** A decorative icon from the set (`ICON_NAMES`) before the label; unknown names draw nothing. */
  readonly icon = input('');
  /** The label area becomes a button that emits `rowSelect`. */
  readonly interactive = input(false);
  /** The selected or current row: a tint and border, and `aria-pressed` when interactive. */
  readonly active = input(false);
  /** The row's target is currently on screen: `aria-current="location"` and a leading accent bar distinct from `active`. */
  readonly inView = input(false);
  readonly rowSelect = output<void>();
}
