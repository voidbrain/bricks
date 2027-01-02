import { type Signal, type WritableSignal, computed, linkedSignal } from '@angular/core';
import { stepChartIndex } from './chart-base';

/**
 * What a chart's items say, as one text: it changes with the data and not with the layout, so the value being read
 * outlives a new width (B-149).
 */
export function chartWords(
  items: () => readonly { readonly ariaLabel: string }[] | undefined,
): Signal<string> {
  return computed(() => JSON.stringify(items()?.map((item) => item.ariaLabel) ?? []));
}

/**
 * Roving keyboard focus, focus and hover across a chart's focusable items, reset whenever `source` changes (a chart gives
 * its `chartWords`): one tab stop, arrows, Home and End move it; the readout follows focus, else hover.
 */
export class ChartRoving {
  readonly tabStop: WritableSignal<number>;
  readonly focused: WritableSignal<number>;
  readonly hovered: WritableSignal<number>;
  readonly active: Signal<number>;

  constructor(source: Signal<unknown>) {
    this.tabStop = linkedSignal({ source, computation: () => 0 });
    this.focused = linkedSignal({ source, computation: () => -1 });
    this.hovered = linkedSignal({ source, computation: () => -1 });
    this.active = computed(() => (this.focused() >= 0 ? this.focused() : this.hovered()));
  }

  focus(index: number): void {
    this.tabStop.set(index);
    this.focused.set(index);
  }

  blur(index: number): void {
    if (this.focused() === index) this.focused.set(-1);
  }

  leave(index: number): void {
    if (this.hovered() === index) this.hovered.set(-1);
  }

  /** Moves focus for an arrow, Home or End key and returns the index to focus, else `null`. */
  move(event: KeyboardEvent, index: number, count: number): number | null {
    const next = stepChartIndex(event.key, index, count);
    if (next === null) return null;
    event.preventDefault();
    this.focus(next);
    return next;
  }
}
