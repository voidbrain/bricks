import {
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

let nextDialogId = 0;

/**
 * A modal on the native `<dialog>` element: `showModal` gives the focus trap, the inert page and Escape-to-close;
 * on close focus returns to the opener. `[(open)]` carries the open state, `heading` names it (or `label` when there
 * is no heading), the body and a `[bx-dialog-actions]` slot hold the content, and `closed` reports every close. A
 * backdrop click closes only when the consumer opts in with `dismissible` (default false).
 */
@Component({
  selector: 'bx-dialog',
  template: `
    <dialog
      #dlg
      class="dialog"
      [attr.aria-labelledby]="heading() ? headingId : null"
      [attr.aria-label]="heading() ? null : label()"
      (click)="onBackdropClick($event)"
      (close)="onClose()"
    >
      <div class="box">
        @if (heading()) {
          <h2 class="heading" [id]="headingId">{{ heading() }}</h2>
        }
        <div class="body"><ng-content /></div>
        <div class="actions"><ng-content select="[bx-dialog-actions]" /></div>
      </div>
    </dialog>
  `,
  styles: `
    :host {
      display: contents;
    }
    .dialog {
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--bx-dialog-fg);
      inline-size: min(var(--bx-dialog-width), calc(100vw - 2 * var(--bx-space-4)));
      max-inline-size: none;
    }
    .dialog::backdrop {
      background: var(--bx-dialog-backdrop);
    }
    .box {
      display: grid;
      gap: var(--bx-dialog-gap);
      padding: var(--bx-dialog-padding);
      border: var(--bx-line-width) solid var(--bx-dialog-border);
      border-radius: var(--bx-dialog-radius);
      background: var(--bx-dialog-bg);
    }
    .heading {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      line-height: var(--bx-line-height-tight);
    }
    .body {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--bx-space-2);
    }
    .actions:empty {
      display: none;
    }
  `,
})
export class BxDialog {
  readonly open = model(false);
  readonly heading = input('');
  readonly label = input('');
  readonly dismissible = input(false);
  readonly closed = output<void>();

  protected readonly headingId = `bx-dialog-${nextDialogId++}-heading`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  private opener: HTMLElement | null = null;

  constructor() {
    afterRenderEffect(() => {
      const open = this.open();
      const el = this.dialog().nativeElement;
      if (open && !el.open) {
        this.opener = el.ownerDocument.activeElement as HTMLElement | null;
        el.showModal();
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

  protected onClose(): void {
    if (this.open()) this.open.set(false);
    if (this.opener?.isConnected) this.opener.focus();
    this.opener = null;
    this.closed.emit();
  }
}
