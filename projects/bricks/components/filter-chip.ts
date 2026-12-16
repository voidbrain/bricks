import { Component, computed, ElementRef, inject, input, model, signal } from '@angular/core';
import { BxButton } from './button';
import { BxIcon } from './icon';
import { BxPopover } from './popover';
import type { SearchToggle } from './search-popover';

let nextPanel = 0;

/**
 * F-061-T01 (for 𖣂 NERV's panel-head project filter, F-217): a chip that shows a filter's state, "3 of 11 projects"
 * or "All projects", as a `bx-button` (`aria-expanded`). A click, Enter or Space opens a panel under it with one
 * pressed `bx-button` per option (`aria-pressed`, F-061-T03, its icon hidden from the name, B-024) and a reset that
 * switches every option on; Escape or a click outside closes it, and focus inside it goes back to the chip (a
 * `bx-popover`, F-061-T02). The panel opens from the chip's end edge when the chip sits in the inline-end half of the
 * screen. `[(on)]` holds the ids switched on, in the
 * options' order; the app filters. Every word is an input.
 */
@Component({
  selector: 'bx-filter-chip',
  imports: [BxButton, BxIcon, BxPopover],
  template: `
    <bx-button
      class="bx-fc-chip"
      size="sm"
      variant="ghost"
      [expanded]="pop.open()"
      [controls]="id"
      (pressed)="toggle(pop)"
    >
      {{ text() }}
      <bx-icon [name]="pop.open() ? 'chevron-up' : 'chevron-down'" />
    </bx-button>
    <bx-popover #pop class="bx-fc-panel" [id]="id" [label]="noun()" [end]="atEnd()">
      @for (o of options(); track o.id) {
        <bx-button
          class="bx-fc-option"
          size="sm"
          variant="ghost"
          [attr.title]="o.label"
          [on]="on().includes(o.id)"
          (onChange)="flip(o.id, $event === true)"
        >
          @if (o.icon) {
            <span class="bx-fc-icon" aria-hidden="true">{{ o.icon }}</span>
          }
          <span class="bx-fc-name">{{ o.label }}</span>
        </bx-button>
      }
      <bx-button class="bx-fc-reset" size="sm" variant="ghost" (pressed)="on.set(ids())">
        {{ resetLabel() }}
      </bx-button>
    </bx-popover>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-block;
    }
    .bx-fc-icon {
      margin-inline-end: var(--bx-space-1);
    }
  `,
})
export class BxFilterChip {
  readonly options = input.required<readonly SearchToggle[]>();
  /** The ids switched on; emits `onChange` on every toggle and on the reset. */
  readonly on = model<readonly string[]>([]);
  /** The options' plural noun: "projects" in "3 of 11 projects"; it also names the panel. */
  readonly noun = input.required<string>();
  readonly ofWord = input('of');
  /** The chip's text when every option is on; empty reads "All <noun>" in English, so a translation sets it. */
  readonly allText = input('');
  readonly resetLabel = input('All');

  /** The panel opens from the chip's end edge when the chip sits in the screen's inline-end half. */
  protected readonly atEnd = signal(false);
  protected readonly id = `bx-fc-panel-${nextPanel++}`;
  protected readonly ids = computed(() => this.options().map((o) => o.id));
  protected readonly text = computed(() => {
    const total = this.options().length;
    const count = this.ids().filter((id) => this.on().includes(id)).length;
    if (count === total) return this.allText() || `All ${this.noun()}`;
    return `${count} ${this.ofWord()} ${total} ${this.noun()}`;
  });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected flip(id: string, checked: boolean): void {
    const on = this.on();
    this.on.set(this.ids().filter((i) => (i === id ? checked : on.includes(i))));
  }

  protected toggle(pop: BxPopover): void {
    const r = this.host.getBoundingClientRect();
    this.atEnd.set(r.left + r.width / 2 > document.documentElement.clientWidth / 2);
    pop.open.set(!pop.open());
  }
}
