import {
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

let nextDialogId = 0;

/**
 * A modal on the native `<dialog>` element: `showModal` gives the focus trap, the inert page and Escape-to-close;
 * on close focus returns to the opener. `[(open)]` carries the open state, `heading` names it (or `label` when there
 * is no heading), the body and a `[bx-dialog-actions]` slot hold the content, and `closed` reports every close. A
 * backdrop click closes only when the consumer opts in with `dismissible` (default false).
 *
 * `side` makes it a non-modal side sheet for a detail beside the page (F-006-T21): opened with `show`, so the page
 * stays usable; docked to the inline end, `--bx-dialog-side-width` wide, with a resize handle (a vertical separator
 * named `resizeLabel`: drag it, or the arrow keys, Home and End); full width at phone width; Escape inside it closes it.
 * `sideWidth` tells the host the sheet's width in px when it opens and on each change of the handle (F-006-T26), so
 * the host can make room beside it; at phone width the sheet is drawn full width whatever the value.
 */
@Component({
  selector: 'bx-dialog',
  template: `
    <dialog
      #dlg
      class="bx-dialog"
      [class.bx-dialog-side]="side()"
      [style.--bx-dialog-side-width.px]="width()"
      [attr.aria-labelledby]="heading() ? headingId : null"
      [attr.aria-label]="heading() ? null : label()"
      (click)="onBackdropClick($event)"
      (close)="onClose()"
      (keydown)="onKeydown($event)"
    >
      @if (side()) {
        <div
          class="bx-dialog-handle"
          role="separator"
          tabindex="0"
          aria-orientation="vertical"
          [attr.aria-label]="resizeLabel()"
          [attr.aria-valuenow]="width()"
          [attr.aria-valuemin]="minWidth"
          [attr.aria-valuemax]="maxWidth()"
          (keydown)="onHandleKey($event)"
          (pointerdown)="onHandleDown($event)"
          (pointermove)="onHandleMove($event)"
        ></div>
      }
      <div class="bx-dialog-box">
        @if (heading()) {
          <h2 class="bx-dialog-heading" [id]="headingId">{{ heading() }}</h2>
        }
        <div class="bx-dialog-body"><ng-content /></div>
        <div class="bx-dialog-actions"><ng-content select="[bx-dialog-actions]" /></div>
      </div>
    </dialog>
  `,
  styles: `
    :host {
      display: contents;
    }
    .bx-dialog {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--bx-dialog-fg);
      inline-size: min(var(--bx-dialog-width), calc(100vw - 2 * var(--bx-space-4)));
      max-inline-size: none;
    }
    .bx-dialog.bx-dialog-side {
      position: fixed;
      inset-block: 0;
      inset-inline: auto 0;
      z-index: 20;
      margin: 0;
      inline-size: min(var(--bx-dialog-side-width), 100%);
      block-size: 100%;
      max-block-size: none;
    }
    .bx-dialog-side .bx-dialog-box {
      box-sizing: border-box;
      block-size: 100%;
      overflow: auto;
      align-content: start;
      border-block: 0;
      border-inline-end: 0;
      border-radius: 0;
    }
    .bx-dialog-handle {
      position: absolute;
      inset-block: 0;
      inset-inline-start: calc(-1 * var(--bx-space-3));
      inline-size: var(--bx-space-6);
      cursor: col-resize;
      touch-action: none;
    }
    .bx-dialog-handle:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    @media (max-width: 479.98px) {
      .bx-dialog.bx-dialog-side {
        inline-size: 100%;
      }
      .bx-dialog-handle {
        display: none;
      }
    }
    .bx-dialog::backdrop {
      background: var(--bx-dialog-backdrop);
    }
    .bx-dialog-box {
      display: grid;
      gap: var(--bx-dialog-gap);
      padding: var(--bx-dialog-padding);
      border: var(--bx-line-width) solid var(--bx-dialog-border);
      border-radius: var(--bx-dialog-radius);
      background: var(--bx-dialog-bg);
    }
    .bx-dialog-heading {
      margin: 0;
      font-family: var(--bx-font-display);
      font-size: var(--bx-font-size-lg);
      line-height: var(--bx-line-height-tight);
    }
    .bx-dialog-body {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .bx-dialog-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--bx-space-2);
    }
    .bx-dialog-actions:empty {
      display: none;
    }
  `,
})
export class BxDialog {
  readonly open = model(false);
  readonly heading = input('');
  readonly label = input('');
  readonly dismissible = input(false);
  readonly side = input(false, { transform: booleanAttribute });
  readonly resizeLabel = input('Resize');
  readonly closed = output<void>();
  /** The side sheet's width in px, when it opens and on each change; a modal dialog never emits it. */
  readonly sideWidth = output<number>();

  protected readonly minWidth = 280;
  protected readonly width = signal<number | null>(null);
  protected readonly maxWidth = signal(this.minWidth);

  protected readonly headingId = `bx-dialog-${nextDialogId++}-heading`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  private opener: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => {
      const open = this.open();
      const el = this.dialog().nativeElement;
      if (open && !el.open) {
        this.opener = el.ownerDocument.activeElement as HTMLElement | null;
        if (this.side()) {
          el.show();
          this.maxWidth.set(
            Math.max(this.minWidth, (el.ownerDocument.defaultView?.innerWidth ?? 0) - 48),
          );
          // Opening always tells the width, even the one it had when it last closed.
          const width = this.clamp(el.getBoundingClientRect().width);
          this.width.set(width);
          this.sideWidth.emit(width);
        } else {
          el.showModal();
        }
      } else if (!open && el.open) {
        el.close();
      }
    });
  }

  protected onBackdropClick(event: MouseEvent): void {
    // Only a click on the dialog itself is the backdrop; the box fills it, so inner clicks target a child.
    if (!this.dismissible() || event.target !== this.dialog().nativeElement) return;
    this.open.set(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    // A non-modal dialog gets no native cancel on Escape; the side sheet closes itself.
    if (!this.side() || event.key !== 'Escape') return;
    event.preventDefault();
    this.open.set(false);
  }

  protected onHandleKey(event: KeyboardEvent): void {
    // Docked at the inline end: the arrow towards the page widens the sheet.
    const width = this.width() ?? this.minWidth;
    const step = this.rtl() ? -16 : 16;
    const next = {
      ArrowLeft: width + step,
      ArrowRight: width - step,
      Home: this.minWidth,
      End: this.maxWidth(),
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.setWidth(next);
  }

  protected onHandleDown(event: PointerEvent): void {
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  protected onHandleMove(event: PointerEvent): void {
    const handle = event.target as HTMLElement;
    if (!handle.hasPointerCapture?.(event.pointerId)) return;
    const box = this.dialog().nativeElement.getBoundingClientRect();
    this.setWidth(this.rtl() ? event.clientX - box.left : box.right - event.clientX);
  }

  private rtl(): boolean {
    return getComputedStyle(this.dialog().nativeElement).direction === 'rtl';
  }

  private clamp(width: number): number {
    return Math.round(Math.min(this.maxWidth(), Math.max(this.minWidth, width)));
  }

  private setWidth(width: number): void {
    const next = this.clamp(width);
    if (next === this.width()) return;
    this.width.set(next);
    this.sideWidth.emit(next);
  }

  protected onClose(): void {
    if (this.open()) this.open.set(false);
    if (this.opener?.isConnected) this.opener.focus();
    this.opener = null;
    this.closed.emit();
  }
}
