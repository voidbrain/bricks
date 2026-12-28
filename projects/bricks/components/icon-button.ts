import {
  afterRenderEffect,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { BxIcon } from './icon';
import { BxPicture, type BxPictureTemplate } from './picture';
import { clipBounds } from './clip-bounds';
import type { ButtonSize } from './button';
import { BxSpinnerRing } from './spinner';

export const ICON_BUTTON_KINDS = ['button', 'toggle', 'switch'] as const;
/** `button` acts once; `toggle` is pressed or not (`aria-pressed`); `switch` is on or off (`role="switch"`). */
export type IconButtonKind = (typeof ICON_BUTTON_KINDS)[number];

let nextId = 0;

/**
 * An icon-only button whose `label` is its accessible name and its tooltip on hover and keyboard focus (never on focus by script; Escape hides it).
 * On a touch screen a tap toggles the tooltip, and a tap outside hides it (F-006-T25); the click is unchanged.
 * `kind` `toggle` reports `aria-pressed`, `switch` reports `role="switch"` with `aria-checked`; both bind `[(on)]`,
 * and the on state shows as a filled box with a bar under the icon, not by colour alone. Disabled stays in place
 * and focusable (`aria-disabled`), so its name can still be read. The tooltip starts at the button's start, or at
 * its end when the button sits in the inline-end half of its clipping container, and stays inside that container
 * and the screen (B-038).
 */
@Component({
  selector: 'bx-icon-button',
  imports: [BxIcon, BxPicture, BxSpinnerRing],
  host: {
    '(pointerenter)': 'enter($event)',
    '(mouseenter)': 'hover()',
    '(mouseleave)': 'leave()',
    '(keyup)': 'onKeyup($event)',
    '(focusout)': 'hide()',
    '(pointerdown)': 'press($event)',
    // A touch that becomes a scroll or a long press sends no click; a key press is never a tap.
    '(pointercancel)': 'untap()',
    '(keydown)': 'untap()',
  },
  template: `
    <button
      type="button"
      class="bx-icon-button"
      [attr.data-size]="size()"
      [attr.data-on]="kind() !== 'button' && on() ? '' : null"
      [attr.role]="kind() === 'switch' ? 'switch' : null"
      [attr.aria-checked]="kind() === 'switch' ? on() : null"
      [attr.aria-pressed]="kind() === 'toggle' ? on() : null"
      [attr.aria-disabled]="disabled() || busy() || null"
      [attr.aria-busy]="busy() || null"
      [attr.aria-label]="label()"
      (click)="onClick($event)"
      (keydown.escape)="hide()"
    >
      @if (picture(); as picture) {
        <bx-picture class="bx-icon-button-icon" [picture]="picture" />
      } @else {
        <bx-icon class="bx-icon-button-icon" [name]="icon()" />
      }
      @if (busy()) {
        <bx-spinner-ring class="bx-icon-button-ring" />
      }
    </button>
    @if (busy() !== undefined) {
      <span class="bx-sr-only bx-icon-button-said" role="status" aria-live="polite">{{
        busy() ? busyLabel() : ''
      }}</span>
    }
    <span
      #tip
      class="bx-icon-button-tip"
      role="tooltip"
      [id]="tipId"
      [attr.data-side]="tipSide()"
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
    .bx-icon-button {
      box-sizing: border-box;
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 36px;
      min-block-size: var(--bx-control-height);
      padding: 0;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-control-radius);
      background: none;
      color: var(--bx-text);
      font: inherit;
      cursor: pointer;
    }
    .bx-icon-button[data-size='sm'] {
      min-inline-size: 24px;
      min-block-size: 24px;
      --bx-icon-size: 16px;
    }
    @media (pointer: coarse) {
      .bx-icon-button,
      .bx-icon-button[data-size='sm'] {
        min-inline-size: 44px;
        min-block-size: 44px;
      }
    }
    .bx-icon-button[data-on] {
      background: var(--bx-accent);
      border-color: var(--bx-accent);
      color: var(--bx-on-accent);
    }
    .bx-icon-button[data-on]::after {
      content: '';
      position: absolute;
      inset-inline: 25%;
      inset-block-end: 1px;
      block-size: 2px;
      border-radius: 1px;
      background: currentColor;
    }
    .bx-icon-button[aria-disabled='true'] {
      opacity: 0.5;
      cursor: not-allowed;
    }
    /* F-006-T28: the icon keeps its room, the ring lies over it at full strength. */
    .bx-icon-button[aria-busy] {
      opacity: 1;
      cursor: progress;
    }
    .bx-icon-button[aria-busy] .bx-icon-button-icon {
      opacity: 0;
    }
    .bx-icon-button-ring {
      --bx-spinner-track: color-mix(in srgb, currentColor 30%, transparent);
      --bx-spinner-head: currentColor;
      position: absolute;
      inset: 0;
      margin: auto;
    }
    .bx-icon-button-said {
      inset-block-start: 0;
      inset-inline-start: 0;
    }
    .bx-icon-button-tip {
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
    .bx-icon-button-tip[data-side='start'] {
      inset-block-start: 50%;
      transform: translateY(-50%);
      margin-inline-start: calc(-1 * var(--bx-space-1));
    }
    .bx-icon-button-tip[hidden] {
      display: none;
    }
  `,
})
export class BxIconButton {
  /** The icon's name in the set (`ICON_NAMES`); give this or `picture`. */
  readonly icon = input<string>('');
  /** F-094-T02: a picture of the page's own (a template with an inline SVG) in place of `icon`; the label still names the button. */
  readonly picture = input<BxPictureTemplate | undefined>(undefined);
  /** The button's name: its accessible name and its tooltip. */
  readonly label = input.required<string>();
  readonly kind = input<IconButtonKind>('button');
  /** `sm` is a 24 px target for dense toolbars; any size grows to 44 px on a coarse pointer. */
  readonly size = input<ButtonSize>('md');
  /** Pressed (`toggle`) or checked (`switch`); ignored for `button`. */
  readonly on = model(false);
  readonly disabled = input(false);
  /** F-006-T28: its action is running, as `bx-button`'s `busy`: a ring in place of the icon, and a press does nothing. */
  readonly busy = input<boolean | undefined>(undefined);
  /** What runs, said once when it gets busy, in the host's words. */
  readonly busyLabel = input('Saving');
  /** Where the tooltip sits: `below` the button, or at its `start` side where the space below holds content. */
  readonly tipSide = input<'below' | 'start'>('below');
  readonly pressed = output<MouseEvent>();

  protected readonly tipId = `bx-icon-button-tip-${nextId++}`;
  protected readonly tipShown = signal(false);
  /** The tooltip's place from the host's left edge and its widest size, in px, measured when it shows. */
  protected readonly tipLeft = signal(0);
  protected readonly tipMax = signal<number | null>(null);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly tip = viewChild.required<ElementRef<HTMLElement>>('tip');
  /** A tap began on this button and its click has not come yet. */
  private tapping = false;
  /** The tooltip was opened by a tap. */
  private tapped = false;

  constructor() {
    // Only while the tooltip is open: a page holds many icon buttons, and each would hear every press.
    effect((onCleanup) => {
      if (!this.tipShown()) return;
      const outside = (event: PointerEvent) => {
        if (!this.host.contains(event.target as Node)) this.hide();
      };
      document.addEventListener('pointerdown', outside);
      onCleanup(() => document.removeEventListener('pointerdown', outside));
    });
    afterRenderEffect(() => {
      const shown = this.tipShown();
      const tip = this.tip().nativeElement;
      if (shown) this.place(tip);
    });
  }

  /** Puts the tooltip inside the nearest clipping container and the screen (B-038). */
  private place(tip: HTMLElement): void {
    const { start, end } = clipBounds(this.host);
    const host = this.host.getBoundingClientRect();
    const width = Math.min(tip.offsetWidth, end - start);
    const atEnd = host.left + host.width / 2 > (start + end) / 2;
    const want =
      this.tipSide() === 'start' ? host.left - width : atEnd ? host.right - width : host.left;
    this.tipMax.set(end - start);
    this.tipLeft.set(Math.min(Math.max(want, start), end - width) - host.left);
  }

  /**
   * A mouse or pen that arrives ends a tap whose click never came (two fingers, B-094). Not cleared when the touch
   * ends: the mouse events a browser sends after a tap, which have no pointer event of their own, come later.
   */
  protected enter(event: PointerEvent): void {
    if (event.pointerType !== 'touch') this.untap();
  }

  /** Hover opens the tooltip, unless it is the mouse event a browser sends after a tap (the click toggles it then). */
  protected hover(): void {
    if (!this.tapping) this.show();
  }

  /** A tapped tooltip stays: a finger never hovers, and the real cursor is elsewhere. */
  protected leave(): void {
    if (!this.tapped) this.hide();
  }

  /** Methods, not assignments: a listener that returns false would cancel the press or the key's click. */
  protected press(event: PointerEvent): void {
    this.tapping = event.pointerType === 'touch';
  }

  protected untap(): void {
    this.tapping = false;
  }

  protected show(): void {
    this.tipShown.set(true);
  }

  /**
   * Keyboard focus shows the tooltip: Tab's key-up lands on the newly focused button. Focus by script (a host
   * focusing Close on open) shows nothing, so the tooltip never covers the content it opened over.
   */
  protected onKeyup(event: KeyboardEvent): void {
    if (event.key !== 'Escape' && event.key !== 'Enter' && event.key !== ' ') this.show();
  }

  protected hide(): void {
    this.tapped = false;
    this.tipShown.set(false);
  }

  protected onClick(event: MouseEvent): void {
    if (this.tapping) {
      this.tapping = false;
      this.tapped = !this.tipShown();
      this.tipShown.set(this.tapped);
    }
    if (this.disabled() || this.busy()) return;
    if (this.kind() !== 'button') this.on.update((on) => !on);
    this.pressed.emit(event);
  }
}
