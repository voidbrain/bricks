import { Component, computed, ElementRef, inject, input, model, signal } from '@angular/core';
import { BxButton } from './button';
import { BxIcon } from './icon';
import type { SearchToggle } from './search-popover';
import { BxToggle } from './toggle';

let nextPanel = 0;

/**
 * F-061-T01 (for 𖣂 NERV's panel-head project filter, F-217): a chip that shows a filter's state, "3 of 11 projects"
 * or "All projects", as a `bx-button` (`aria-expanded`). A click, Enter or Space opens a panel under it with one
 * `bx-toggle` per option (its icon hidden from the name, B-024) and a reset that switches every option on; Escape or
 * a click outside closes it, and focus inside it goes back to the chip. `[(on)]` holds the ids switched on, in the
 * options' order; the app filters. Every word is an input.
 */
@Component({
  selector: 'bx-filter-chip',
  imports: [BxButton, BxIcon, BxToggle],
  host: {
    '(keydown.escape)': 'close()',
    '(document:click)': 'outside($event)',
  },
  template: `
    <bx-button
      class="bx-fc-chip"
      size="sm"
      variant="ghost"
      [expanded]="open()"
      [controls]="id"
      (pressed)="open.set(!open())"
    >
      {{ text() }}
      <bx-icon [name]="open() ? 'chevron-up' : 'chevron-down'" />
    </bx-button>
    <div class="bx-fc-panel" role="group" [id]="id" [attr.aria-label]="noun()" [hidden]="!open()">
      @for (o of options(); track o.id) {
        <bx-toggle [checked]="on().includes(o.id)" (checkedChange)="flip(o.id, $event)">
          @if (o.icon) {
            <span class="bx-fc-icon" aria-hidden="true">{{ o.icon }}</span>
          }
          <span class="bx-fc-name">{{ o.label }}</span>
        </bx-toggle>
      }
      <bx-button class="bx-fc-reset" size="sm" variant="ghost" (pressed)="on.set(ids())">
        {{ resetLabel() }}
      </bx-button>
    </div>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-block;
    }
    .bx-fc-panel {
      position: absolute;
      z-index: 10;
      inset-block-start: calc(100% + var(--bx-space-1));
      inset-inline-start: 0;
      box-sizing: border-box;
      display: grid;
      justify-items: start;
      gap: var(--bx-space-1);
      min-inline-size: max-content;
      max-inline-size: calc(100vw - 2 * var(--bx-space-2));
      max-block-size: 70vh;
      overflow-y: auto;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
    }
    .bx-fc-panel[hidden] {
      display: none;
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
  /** The chip's text when every option is on; empty reads "All <noun>". */
  readonly allText = input('');
  readonly resetLabel = input('All');

  protected readonly open = signal(false);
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

  protected close(): void {
    if (!this.open()) return;
    const inside = this.host.contains(document.activeElement);
    this.open.set(false);
    if (inside) this.host.querySelector<HTMLElement>('.bx-fc-chip button')?.focus();
  }

  protected outside(event: MouseEvent): void {
    if (this.open() && !this.host.contains(event.target as Node)) this.open.set(false);
  }
}
