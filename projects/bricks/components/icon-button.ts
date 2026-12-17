import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { BxIcon } from './icon';
import type { ButtonSize } from './button';

export const ICON_BUTTON_KINDS = ['button', 'toggle', 'switch'] as const;
/** `button` acts once; `toggle` is pressed or not (`aria-pressed`); `switch` is on or off (`role="switch"`). */
export type IconButtonKind = (typeof ICON_BUTTON_KINDS)[number];

let nextId = 0;

/**
 * An icon-only button whose `label` is its accessible name and its tooltip on hover and focus (Escape hides it).
 * On a touch screen a tap toggles the tooltip, and a tap outside hides it (F-006-T25); the click is unchanged.
 * `kind` `toggle` reports `aria-pressed`, `switch` reports `role="switch"` with `aria-checked`; both bind `[(on)]`,
 * and the on state shows as a filled box with a bar under the icon, not by colour alone. Disabled stays in place
 * and focusable (`aria-disabled`), so its name can still be read. The tooltip starts at the button's start, or at
 * its end when the button sits in the inline-end half of its clipping container, and stays inside that container
 * and the screen (B-038).
 */
@Component({
  selector: 'bx-icon-button',
  imports: [BxIcon],
  host: {
    '(mouseenter)': 'hover()',
    '(mouseleave)': 'hide()',
    '(focusin)': 'hover()',
    '(focusout)': 'hide()',
    '(pointerdown)': 'tapping = $event.pointerType === "touch"',
    // A touch that becomes a scroll or a long press sends no click; a key press is never a tap.
    '(pointercancel)': 'untap()',
    '(keydown)': 'untap()',
    '(document:pointerdown)': 'outside($event)',
  },
  template: `
    <button
      type="button"
      class="icon-button"
      [attr.data-size]="size()"
      [attr.data-on]="kind() !== 'button' && on() ? '' : null"
      [attr.role]="kind() === 'switch' ? 'switch' : null"
      [attr.aria-checked]="kind() === 'switch' ? on() : null"
      [attr.aria-pressed]="kind() === 'toggle' ? on() : null"
      [attr.aria-disabled]="disabled() || null"
      [attr.aria-label]="label()"
      (click)="onClick($event)"
      (keydown.escape)="hide()"
    >
      <bx-icon [name]="icon()" />
    </button>
    <span
      #tip
      class="tip"
      role="tooltip"
      [id]="tipId"
      [hidden]="!tipShown()"
      [style.left.px]="tipLeft()"
      [style.max-inline-size.px]="tipMax()"
      >{{ label() }}</span
    >
  `,
  styles: `
    :host {
      position: relative;
      display: inline-block;
    }
    .icon-button {
      box-sizing: border-box;
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 36px;
      min-block-size: 36px;
      padding: 0;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-control-radius);
      background: none;
      color: var(--bx-text);
      font: inherit;
      cursor: pointer;
    }
    .icon-button[data-size='sm'] {
      min-inline-size: 24px;
      min-block-size: 24px;
      --bx-icon-size: 16px;
    }
    @media (pointer: coarse) {
      .icon-button,
      .icon-button[data-size='sm'] {
        min-inline-size: 44px;
        min-block-size: 44px;
      }
    }
    .icon-button[data-on] {
      background: var(--bx-accent);
      border-color: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .icon-button[data-on]::after {
      content: '';
      position: absolute;
      inset-inline: 25%;
      inset-block-end: 1px;
      block-size: 2px;
      border-radius: 1px;
      background: currentColor;
    }
    .icon-button[aria-disabled='true'] {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .tip {
      position: absolute;
      z-index: 1;
      inset-block-start: calc(100% + var(--bx-space-1));
      left: 0;
      box-sizing: border-box;
      inline-size: max-content;
      padding: var(--bx-space-1) var(--bx-space-2);
      border-radius: var(--bx-control-radius);
      background: var(--bx-text);
      color: var(--bx-surface);
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-tight);
    }
    .tip[hidden] {
      display: none;
    }
  `,
})
export class BxIconButton {
  /** The icon's name in the set (`ICON_NAMES`). */
  readonly icon = input.required<string>();
  /** The button's name: its accessible name and its tooltip. */
  readonly label = input.required<string>();
  readonly kind = input<IconButtonKind>('button');
  /** `sm` is a 24 px target for dense toolbars; any size grows to 44 px on a coarse pointer. */
  readonly size = input<ButtonSize>('md');
  /** Pressed (`toggle`) or checked (`switch`); ignored for `button`. */
  readonly on = model(false);
  readonly disabled = input(false);
  readonly pressed = output<MouseEvent>();

  protected readonly tipId = `bx-icon-button-tip-${nextId++}`;
  protected readonly tipShown = signal(false);
  /** The tooltip's place from the host's left edge and its widest size, in px, measured when it shows. */
  protected readonly tipLeft = signal(0);
  protected readonly tipMax = signal<number | null>(null);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly tip = viewChild.required<ElementRef<HTMLElement>>('tip');

  constructor() {
    afterRenderEffect(() => {
      const shown = this.tipShown();
      const tip = this.tip().nativeElement;
      if (shown) this.place(tip);
    });
  }

  /** Puts the tooltip inside the nearest clipping container and the screen (B-038). */
  private place(tip: HTMLElement): void {
    let start = 0;
    let end = document.documentElement.clientWidth;
    for (let el = this.host.parentElement; el; el = el.parentElement) {
      if (getComputedStyle(el).overflowX === 'visible') continue;
      const r = el.getBoundingClientRect();
      start = Math.max(start, r.left + el.clientLeft);
      end = Math.min(end, r.left + el.clientLeft + el.clientWidth);
      break;
    }
    const host = this.host.getBoundingClientRect();
    const width = Math.min(tip.offsetWidth, end - start);
    const atEnd = host.left + host.width / 2 > (start + end) / 2;
    const want = atEnd ? host.right - width : host.left;
    this.tipMax.set(end - start);
    this.tipLeft.set(Math.min(Math.max(want, start), end - width) - host.left);
  }

  /** A tap began on this button: the mouse and focus events a browser sends after it do not open the tooltip. */
  protected tapping = false;

  /** A method, not an assignment: a listener that returns false would cancel the key's default (its click). */
  protected untap(): void {
    this.tapping = false;
  }

  /** Hover or focus opens the tooltip, unless it comes from a tap (the click toggles it then). */
  protected hover(): void {
    if (!this.tapping) this.tipShown.set(true);
  }

  protected outside(event: PointerEvent): void {
    if (this.tipShown() && !this.host.contains(event.target as Node)) this.hide();
  }

  protected hide(): void {
    this.tipShown.set(false);
  }

  protected onClick(event: MouseEvent): void {
    if (this.tapping) {
      this.tapping = false;
      this.tipShown.update((shown) => !shown);
    }
    if (this.disabled()) return;
    if (this.kind() !== 'button') this.on.update((on) => !on);
    this.pressed.emit(event);
  }
}
