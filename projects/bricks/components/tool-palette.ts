import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  model,
  signal,
  viewChildren,
} from '@angular/core';
import type { IconName } from '@voidbrain/bricks/foundations';
import { clipBounds } from './clip-bounds';
import { BxIcon } from './icon';
import { BxPicture, type BxPictureTemplate } from './picture';

export interface PaletteTool {
  /** The id the host keeps and reads back (`rectangle`). */
  readonly id: string;
  /** An icon from the set (`ICON_NAMES`); give this or `picture`. */
  readonly icon?: IconName;
  /** F-094-T02: a picture of the page's own (a template with an inline SVG) in place of `icon`; the label still names the tool. */
  readonly picture?: BxPictureTemplate;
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

/** Widgets that answer letter keys or arrow keys of their own: a key pressed in one is not a tool shortcut. */
const OTHER_WIDGETS =
  '[role="listbox"], [role="menu"], [role="menubar"], [role="toolbar"], [role="grid"], [role="treegrid"], [role="tree"], [contenteditable]:not([contenteditable="false"])';

let nextToolPaletteId = 0;

/**
 * F-056-T02 (for 🗿 Clay's board): a tool strip as in an image editor. A named radio group of icon-only tools on
 * native radio inputs, so one tool is active at a time and Tab and the arrow keys are the browser's; `[(value)]`
 * carries the active tool's id. Each tool's `shortcut` picks it from anywhere on the page unless focus is in a text
 * field, another widget (listbox, menu, toolbar, grid, another palette) or an open dialog that does not hold the
 * strip, or a modifier key is held; when focus is already in the strip it moves to the picked tool. A tooltip with
 * the tool's name and shortcut shows on hover and focus (Escape hides it), beside the strip at the inline end when
 * vertical (the default), at its start when the end is clipped; under it when horizontal; it stays inside its
 * clipping container and the screen, as `bx-icon-button`'s does (B-038). A horizontal strip wraps when its row is
 * out of room. The active tool is filled with the accent and has a bar under
 * its icon, so it does not rest on colour alone.
 */
@Component({
  selector: 'bx-tool-palette',
  imports: [BxIcon, BxPicture],
  host: {
    '[attr.data-orientation]': 'orientation()',
    '(document:keydown)': 'onShortcut($event)',
  },
  template: `
    <div
      class="bx-tool-palette-strip"
      role="radiogroup"
      [attr.aria-label]="label()"
      [attr.aria-orientation]="orientation()"
    >
      @for (tool of tools(); track tool.id; let i = $index) {
        <div class="bx-tool-palette-tool" (mouseenter)="tip.set(tool.id)" (mouseleave)="tip.set(null)">
          <input
            #radio
            type="radio"
            class="bx-tool-palette-radio"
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
          @if (tool.picture) {
            <bx-picture [picture]="tool.picture" />
          } @else if (tool.icon) {
            <bx-icon [name]="tool.icon" />
          }
          <span
            #tipEl
            class="bx-tool-palette-tip"
            role="tooltip"
            [id]="groupName + '-tip-' + i"
            [hidden]="tip() !== tool.id"
            [style.left.px]="tip() === tool.id ? tipLeft() : null"
            [style.max-inline-size.px]="tip() === tool.id ? tipMax() : null"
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
    .bx-tool-palette-strip {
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
    :host([data-orientation='horizontal']) .bx-tool-palette-strip {
      flex-direction: row;
      flex-wrap: wrap;
    }
    .bx-tool-palette-tool {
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
      .bx-tool-palette-tool {
        min-inline-size: 44px;
        min-block-size: 44px;
      }
    }
    .bx-tool-palette-radio {
      position: absolute;
      inset: 0;
      margin: 0;
      opacity: 0;
      cursor: pointer;
    }
    .bx-tool-palette-tool:has(.bx-tool-palette-radio:checked) {
      background: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-tool-palette-tool:has(.bx-tool-palette-radio:checked)::after {
      content: '';
      position: absolute;
      inset-inline: 25%;
      inset-block-end: 2px;
      block-size: 2px;
      border-radius: 1px;
      background: currentColor;
    }
    .bx-tool-palette-tool:has(.bx-tool-palette-radio:focus-visible) {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-tool-palette-tool bx-icon,
    .bx-tool-palette-tool bx-picture {
      pointer-events: none;
    }
    .bx-tool-palette-tip {
      position: absolute;
      z-index: 1;
      left: calc(100% + var(--bx-space-2));
      inset-block-start: 50%;
      transform: translateY(-50%);
      box-sizing: border-box;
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
    :host([data-orientation='horizontal']) .bx-tool-palette-tip {
      left: 0;
      inset-block-start: calc(100% + var(--bx-space-2));
      transform: none;
    }
    .bx-tool-palette-tip[hidden] {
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
  /** The shown tooltip's place from its tool's left edge and its widest size, in px, measured when it shows. */
  protected readonly tipLeft = signal<number | null>(null);
  protected readonly tipMax = signal<number | null>(null);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly radios = viewChildren<ElementRef<HTMLInputElement>>('radio');
  private readonly tips = viewChildren<ElementRef<HTMLElement>>('tipEl');

  constructor() {
    afterRenderEffect(() => {
      if (this.tip() === null) return;
      const tip = this.tips().find((t) => !t.nativeElement.hidden)?.nativeElement;
      if (tip?.parentElement) this.place(tip.parentElement, tip);
    });
  }

  /**
   * Puts the shown tooltip inside the nearest clipping container and the screen (B-038, as `bx-icon-button`):
   * beside a vertical strip at the end, or at the start when the end has no room; under a horizontal strip from
   * the tool's start, or from its end in the inline-end half of the container.
   */
  private place(tool: HTMLElement, tip: HTMLElement): void {
    const { start, end } = clipBounds(this.host);
    const box = tool.getBoundingClientRect();
    const width = Math.min(tip.offsetWidth, end - start);
    let want: number;
    if (this.orientation() === 'vertical') {
      const gap = parseFloat(getComputedStyle(tool).getPropertyValue('--bx-space-2')) || 0;
      const after = box.right + gap;
      const before = box.left - gap - width;
      want = after + width <= end || before < start ? after : before;
    } else {
      want = box.left + box.width / 2 > (start + end) / 2 ? box.right - width : box.left;
    }
    this.tipMax.set(end - start);
    this.tipLeft.set(Math.min(Math.max(want, start), end - width) - box.left);
  }

  protected onShortcut(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (inTextField(event.target) || this.elsewhere(event.target)) return;
    const key = event.key.toLowerCase();
    const index = this.tools().findIndex((t) => t.shortcut?.toLowerCase() === key);
    if (index < 0) return;
    this.value.set(this.tools()[index]!.id);
    if (this.host.contains(document.activeElement)) this.radios()[index]?.nativeElement.focus();
  }

  /** A key pressed in another palette, another widget or an open dialog that does not hold this strip. */
  private elsewhere(target: EventTarget | null): boolean {
    if (!(target instanceof Element) || this.host.contains(target)) return false;
    const palette = target.closest('bx-tool-palette');
    if (palette) return true;
    const dialog = target.closest('dialog[open], [role="dialog"], [role="alertdialog"]');
    if (dialog && !dialog.contains(this.host)) return true;
    const widget = target.closest(OTHER_WIDGETS);
    return !!widget && !widget.contains(this.host);
  }
}
