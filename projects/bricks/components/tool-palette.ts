import { Component, input, model, signal } from '@angular/core';
import { BxIcon } from './icon';

export interface PaletteTool {
  /** The id the host keeps and reads back (`rectangle`). */
  readonly id: string;
  /** An icon from the set (`ICON_NAMES`). */
  readonly icon: string;
  /** The tool's name in the host's language: its accessible name and its tooltip. */
  readonly label: string;
  /** One key that picks the tool (`R`), shown in the tooltip; case does not matter. */
  readonly shortcut?: string;
}

export const TOOL_PALETTE_ORIENTATIONS = ['vertical', 'horizontal'] as const;
export type ToolPaletteOrientation = (typeof TOOL_PALETTE_ORIENTATIONS)[number];

/** Input types that take typed text: a shortcut there is a letter, not a tool. */
const NON_TEXT_INPUTS = new Set([
  'radio',
  'checkbox',
  'button',
  'submit',
  'reset',
  'range',
  'color',
  'file',
  'image',
]);

function inTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
  return target instanceof HTMLInputElement && !NON_TEXT_INPUTS.has(target.type);
}

let nextToolPaletteId = 0;

/**
 * F-056-T02 (for 🗿 Clay's board): a tool strip as in an image editor. A named radio group of icon-only tools on
 * native radio inputs, so one tool is active at a time and Tab and the arrow keys are the browser's; `[(value)]`
 * carries the active tool's id. Each tool's `shortcut` picks it from anywhere on the page unless focus is in a text
 * field or a modifier key is held. A tooltip with the tool's name and shortcut shows on hover and focus (Escape
 * hides it), beside the strip at the inline end when vertical (the default), under it when horizontal; a
 * horizontal strip wraps when its row is out of room. The active tool is filled with the accent and has a bar under
 * its icon, so it does not rest on colour alone.
 */
@Component({
  selector: 'bx-tool-palette',
  imports: [BxIcon],
  host: {
    '[attr.data-orientation]': 'orientation()',
    '(document:keydown)': 'onShortcut($event)',
  },
  template: `
    <div
      class="strip"
      role="radiogroup"
      [attr.aria-label]="label()"
      [attr.aria-orientation]="orientation()"
    >
      @for (tool of tools(); track tool.id; let i = $index) {
        <div class="tool" (mouseenter)="tip.set(tool.id)" (mouseleave)="tip.set(null)">
          <input
            type="radio"
            class="radio"
            [name]="groupName"
            [value]="tool.id"
            [checked]="tool.id === value()"
            [attr.aria-label]="tool.label"
            [attr.aria-keyshortcuts]="tool.shortcut?.toUpperCase() || null"
            [attr.aria-describedby]="tool.shortcut ? groupName + '-tip-' + i : null"
            (change)="value.set(tool.id)"
            (focus)="tip.set(tool.id)"
            (blur)="tip.set(null)"
            (keydown.escape)="tip.set(null)"
          />
          <bx-icon [name]="tool.icon" />
          <span
            class="tip"
            role="tooltip"
            [id]="groupName + '-tip-' + i"
            [hidden]="tip() !== tool.id"
            >{{ tool.label }}
            @if (tool.shortcut) {
              <kbd>{{ tool.shortcut.toUpperCase() }}</kbd>
            }</span
          >
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: inline-block;
      max-inline-size: 100%;
    }
    .strip {
      box-sizing: border-box;
      display: inline-flex;
      max-inline-size: 100%;
      flex-direction: column;
      gap: var(--bx-space-1);
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
    }
    :host([data-orientation='horizontal']) .strip {
      flex-direction: row;
      flex-wrap: wrap;
    }
    .tool {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 36px;
      min-block-size: 36px;
      border-radius: var(--bx-control-radius);
      color: var(--bx-text);
    }
    @media (pointer: coarse) {
      .tool {
        min-inline-size: 44px;
        min-block-size: 44px;
      }
    }
    .radio {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }
    .tool:has(.radio:checked) {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .tool:has(.radio:checked)::after {
      content: '';
      position: absolute;
      inset-inline: 25%;
      inset-block-end: 2px;
      block-size: 2px;
      border-radius: 1px;
      background: currentColor;
    }
    .tool:has(.radio:focus-visible) {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .tool bx-icon {
      pointer-events: none;
    }
    .tip {
      position: absolute;
      z-index: 1;
      inset-inline-start: calc(100% + var(--bx-space-2));
      inset-block-start: 50%;
      transform: translateY(-50%);
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-2);
      inline-size: max-content;
      padding: var(--bx-space-1) var(--bx-space-2);
      border-radius: var(--bx-control-radius);
      background: var(--bx-text);
      color: var(--bx-surface);
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-tight);
      pointer-events: none;
    }
    :host([data-orientation='horizontal']) .tip {
      inset-inline-start: 0;
      inset-block-start: calc(100% + var(--bx-space-2));
      transform: none;
    }
    .tip[hidden] {
      display: none;
    }
    kbd {
      font: inherit;
      font-weight: 700;
    }
  `,
})
export class BxToolPalette {
  readonly tools = input.required<readonly PaletteTool[]>();
  /** Names the strip for assistive technology, in the host's language ("Tools", "Strumenti"). */
  readonly label = input.required<string>();
  /** The active tool's id. */
  readonly value = model<string>('');
  readonly orientation = input<ToolPaletteOrientation>('vertical');

  protected readonly groupName = `bx-tool-palette-${nextToolPaletteId++}`;
  /** The tool whose tooltip shows, if any. */
  protected readonly tip = signal<string | null>(null);

  protected onShortcut(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (inTextField(event.target)) return;
    const key = event.key.toLowerCase();
    const tool = this.tools().find((t) => t.shortcut?.toLowerCase() === key);
    if (!tool) return;
    this.value.set(tool.id);
  }
}
