import {
  afterNextRender,
  afterRenderEffect,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
} from '@angular/core';
import { clipBounds } from './clip-bounds';

/**
 * F-061-T02: a panel under its anchor, the opener beside it in the same parent (`bx-toolbar-overflow`,
 * `bx-filter-chip`). It opens from the parent's start edge, or its end edge with `end`; a group named by `label`,
 * hidden while `open` is false, on `--bx-combobox-popover-z`. When it opens, its opener moves or the window resizes, it moves or narrows
 * only as far as needed to stay inside its nearest clipping container and the screen (B-133). Escape anywhere in the
 * parent closes it and goes no further; a click outside the parent closes it, and so does focus leaving the parent
 * (F-033-T44), but not into a modal dialog, which gives the focus back when it closes; focus inside it goes back to
 * the opener, the parent's element whose `aria-controls` is this panel's `id`. The parent sets the `id`; its opener
 * sets `open` on a template reference (`#pop`, `pop.open.set(...)`), so the state changes at once, before change
 * detection. The parent must be positioned (`position: relative`): the panel is placed against it.
 */
@Component({
  selector: 'bx-popover',
  host: {
    role: 'group',
    tabindex: '-1',
    '[attr.aria-label]': 'label()',
    '[attr.data-end]': "end() ? '' : null",
    '[hidden]': '!open()',
    '(document:click)': 'outside($event)',
  },
  template: `<ng-content />`,
  styles: `
    :host {
      position: absolute;
      z-index: var(--bx-combobox-popover-z);
      inset-block-start: calc(100% + var(--bx-space-1));
      inset-inline-start: 0;
      box-sizing: border-box;
      display: grid;
      justify-items: start;
      gap: var(--bx-space-1);
      inline-size: max-content;
      max-inline-size: calc(100vw - 2 * var(--bx-space-2));
      max-block-size: 70vh;
      overflow-y: auto;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      outline: none;
    }
    :host([data-end]) {
      inset-inline-start: auto;
      inset-inline-end: 0;
    }
    :host([hidden]) {
      display: none;
    }
  `,
})
export class BxPopover {
  readonly open = model(false);
  /** Names the panel. */
  readonly label = input('');
  /** Opens from the parent's end edge instead of its start edge. */
  readonly end = input(false);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  private readonly injector = inject(Injector);

  /** F-033-T44: opens or closes it; opened inside a scroll area, it is brought into view whole. */
  toggle(): void {
    this.open.set(!this.open());
    if (!this.open()) return;
    afterNextRender(() => this.host.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }), {
      injector: this.injector,
    });
  }

  constructor() {
    const destroyRef = inject(DestroyRef);
    // B-133: follows `open` itself (openers set it directly) and keeps the panel inside its clipping box and screen.
    afterRenderEffect((onCleanup) => {
      const open = this.open();
      this.end();
      if (!open) {
        this.resetPlace();
        return;
      }
      this.place();
      const onResize = () => this.place();
      window.addEventListener('resize', onResize);
      // B-133-T02: no event tells that the opener moved or the content grew, so an open panel looks once a frame.
      let at = this.where();
      let frame = requestAnimationFrame(function look(this: void) {
        follow();
        frame = requestAnimationFrame(look);
      });
      const follow = () => {
        if (at === this.where()) return;
        this.place();
        at = this.where();
      };
      onCleanup(() => {
        window.removeEventListener('resize', onResize);
        cancelAnimationFrame(frame);
      });
    });
    afterNextRender(() => {
      const parent = this.host.parentElement!;
      const key = (event: KeyboardEvent) => {
        if (event.key === 'Escape') this.close(event);
      };
      // F-033-T44: an open panel never hides what has the focus. No next element (another window, a press on plain
      // text) leaves it open; `tabindex` keeps a press on the panel's own words inside it.
      const left = (event: FocusEvent) => {
        const next = event.relatedTarget as Element | null;
        if (next && this.leaves(next)) this.open.set(false);
      };
      parent.addEventListener('keydown', key);
      parent.addEventListener('focusout', left);
      destroyRef.onDestroy(() => {
        parent.removeEventListener('keydown', key);
        parent.removeEventListener('focusout', left);
      });
    });
  }

  private close(event: Event): void {
    if (!this.open()) return;
    event.stopPropagation();
    const parent = this.host.parentElement!;
    const inside = this.host.contains(document.activeElement);
    this.open.set(false);
    if (inside) parent.querySelector<HTMLElement>(`[aria-controls="${this.host.id}"]`)?.focus();
  }

  protected outside(event: MouseEvent): void {
    if (this.open() && this.leaves(event.target as Element)) {
      this.open.set(false);
    }
  }

  /** Outside the parent, and not in a modal dialog the parent itself is not in. */
  private leaves(to: Element): boolean {
    const parent = this.host.parentElement!;
    const dialog = to.closest?.('dialog, [aria-modal="true"]');
    return !parent.contains(to) && (!dialog || dialog.contains(parent));
  }

  /** Where the opener's parent stands and how wide the panel is: what decides its place. */
  private where(): string {
    const { left, right } = this.host.parentElement!.getBoundingClientRect();
    return `${left} ${right} ${this.host.offsetWidth}`;
  }

  /** Moves or narrows the panel only as far as needed to fit its clipping container and the screen (B-133). */
  private place(): void {
    this.resetPlace();
    const { start, end } = clipBounds(this.host);
    const room = end - start;
    let rect = this.host.getBoundingClientRect();
    if (room <= 0 || rect.width <= 0) return;
    if (rect.width > room) {
      this.host.style.maxWidth = `${room}px`;
      rect = this.host.getBoundingClientRect();
    }
    const style = getComputedStyle(this.host);
    const rtl = style.direction === 'rtl';
    const target = rtl
      ? Math.min(Math.max(rect.left, start), end - rect.width)
      : Math.max(start, Math.min(rect.left, end - rect.width));
    const shift = target - rect.left;
    if (!shift) return;
    if (rtl === this.end()) {
      this.host.style.left = `${(parseFloat(style.left) || 0) + shift}px`;
    } else {
      this.host.style.right = `${(parseFloat(style.right) || 0) - shift}px`;
    }
  }

  private resetPlace(): void {
    this.host.style.left = '';
    this.host.style.right = '';
    this.host.style.maxWidth = '';
  }
}
