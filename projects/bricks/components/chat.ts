import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  model,
  output,
  viewChild,
  type TemplateRef,
} from '@angular/core';
import { BxComposer } from './composer';
import { BxIcon } from './icon';
import { BxMessage, BxMessageLog, type MessageTone } from './message';

/** One chat message: who wrote it and its text; `own` marks the person's own, `tone` a side bar (a hint only). */
export interface ChatMessage {
  readonly id: string;
  readonly who: string;
  readonly text: string;
  readonly own?: boolean;
  readonly time?: string;
  readonly datetime?: string;
  readonly tone?: MessageTone;
}

let nextChatId = 0;

/**
 * F-006-T09: a chat, for 𖣂 NERV's Home (F-130-T16) and Workshop (F-164-T57): a named message log, a pending line
 * (`role="status"`), an error line (`role="alert"`), an optional context chip the host sets and the user can clear,
 * and a composer. The host owns sending and receiving: `send` gives it the text, `messages` shows what it has.
 * `messageTemplate` draws a message's body in the host's way (a surface card, for example); its text otherwise.
 */
@Component({
  selector: 'bx-chat',
  imports: [NgTemplateOutlet, BxComposer, BxIcon, BxMessage, BxMessageLog],
  template: `
    <bx-message-log [label]="label()">
      @for (m of messages(); track m.id) {
        <bx-message
          [who]="m.who"
          [own]="m.own ?? false"
          [time]="m.time ?? ''"
          [datetime]="m.datetime ?? ''"
          [tone]="m.tone ?? 'none'"
        >
          @if (messageTemplate(); as tpl) {
            <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: m }" />
          } @else {
            {{ m.text }}
          }
        </bx-message>
      }
    </bx-message-log>
    @if (pending()) {
      <p class="bx-chat-line" role="status">{{ pendingText() }}</p>
    }
    @if (error()) {
      <p class="bx-chat-line bx-chat-error" role="alert">{{ error() }}</p>
    }
    @if (context()) {
      <span class="bx-chat-context">
        <span>{{ contextLabel() }}: {{ context() }}</span>
        <button type="button" [attr.aria-label]="clearContextLabel()" (click)="contextClear.emit()">
          <bx-icon name="close" />
        </button>
      </span>
    }
    <bx-composer
      [label]="composerLabel()"
      [placeholder]="placeholder()"
      [sendLabel]="sendLabel()"
      [disabled]="pending()"
      (send)="send.emit($event)"
    />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-2);
      min-inline-size: 0;
      color: var(--bx-text);
    }
    .bx-chat-line {
      margin: 0;
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
    }
    .bx-chat-error {
      color: var(--bx-danger);
    }
    .bx-chat-context {
      display: inline-flex;
      align-items: center;
      align-self: flex-start;
      gap: var(--bx-space-1);
      max-inline-size: 100%;
      padding: 0 0 0 var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-badge);
      background: var(--bx-surface-sunken);
      font-size: var(--bx-font-size-xs);
      overflow-wrap: anywhere;
    }
    .bx-chat-context button {
      display: inline-grid;
      place-items: center;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: 0;
      border: 0;
      background: none;
      color: var(--bx-text-muted);
      cursor: pointer;
      --bx-icon-size: 14px;
    }
    .bx-chat-context button:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
  `,
})
export class BxChat {
  /** Names the message log. */
  readonly label = input.required<string>();
  readonly messages = input<readonly ChatMessage[]>([]);
  /** An answer is on its way: the line says so and the composer waits. */
  readonly pending = input(false);
  readonly pendingText = input('Thinking…');
  /** Why the last send failed; empty for none. */
  readonly error = input('');
  /** What the chat is about (a step, a record), set by the host; empty for none. */
  readonly context = input('');
  readonly contextLabel = input('About');
  readonly clearContextLabel = input('Clear context');
  readonly composerLabel = input('Message');
  readonly placeholder = input('');
  readonly sendLabel = input('Send');
  readonly messageTemplate = input<TemplateRef<{ $implicit: ChatMessage }> | null>(null);
  readonly send = output<string>();
  readonly contextClear = output<void>();
}

/**
 * F-006-T09: a floating button in the page's corner that opens its projected content (a `bx-chat`) in a panel
 * anchored above it, a bottom sheet on a phone. The panel is a non-modal dialog: the page behind stays usable;
 * Escape or the button closes it and focus returns to the button. `[(open)]` lets the host open it. On a phone the
 * sheet covers that button, so it has a Close button of its own (B-102).
 */
@Component({
  selector: 'bx-chat-popover',
  imports: [BxIcon],
  host: { '[style.--bx-chat-bottom-inset]': 'bottomInset() + "px"' },
  template: `
    @if (open()) {
      <section
        #panel
        class="bx-chat-panel"
        role="dialog"
        aria-modal="false"
        tabindex="-1"
        [id]="panelId"
        [attr.aria-label]="panelLabel() || buttonLabel()"
        (keydown.escape)="close()"
      >
        <div class="bx-chat-close-row">
          <button type="button" class="bx-chat-close" [attr.aria-label]="closeLabel()" [attr.title]="closeLabel()" (click)="close()">
            <bx-icon name="close" />
          </button>
        </div>
        <ng-content />
      </section>
    }
    <button
      #fab
      type="button"
      class="bx-chat-fab"
      [attr.aria-label]="buttonLabel()"
      [attr.title]="buttonLabel()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? panelId : null"
      (click)="open() ? close() : open.set(true)"
    >
      <bx-icon [name]="open() ? 'close' : 'chat'" />
    </button>
  `,
  styles: `
    :host {
      position: fixed;
      inset-block-end: calc(var(--bx-space-4) + var(--bx-safe-bottom) + var(--bx-chat-bottom-inset, 0px));
      inset-inline-end: calc(var(--bx-space-4) + var(--bx-safe-right));
      z-index: 20;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--bx-space-2);
    }
    .bx-chat-fab {
      display: inline-grid;
      place-items: center;
      inline-size: 48px;
      block-size: 48px;
      padding: 0;
      border: var(--bx-line-width) solid var(--bx-accent);
      border-radius: 50%;
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      cursor: pointer;
      --bx-icon-size: 22px;
    }
    .bx-chat-fab:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-chat-panel {
      box-sizing: border-box;
      inline-size: min(24rem, calc(100vw - 2 * var(--bx-space-4)));
      max-block-size: calc(70vh - var(--bx-chat-bottom-inset, 0px));
      overflow: auto;
      padding: var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
    }
    .bx-chat-panel:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-chat-close-row {
      display: none;
    }
    .bx-chat-close {
      display: inline-grid;
      place-items: center;
      /* A finger's size at any pointer, which bx-icon-button has only for a coarse one. */
      inline-size: 44px;
      block-size: 44px;
      padding: 0;
      border: 0;
      border-radius: var(--bx-control-radius);
      background: none;
      color: var(--bx-text);
      cursor: pointer;
    }
    .bx-chat-close:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    @media (max-width: 479.98px) {
      /* It stays at the top while a long chat scrolls under it. */
      .bx-chat-close-row {
        position: sticky;
        inset-block-start: calc(-1 * var(--bx-space-3));
        z-index: 1;
        display: flex;
        justify-content: flex-end;
        margin-block-start: calc(-1 * var(--bx-space-3));
        background: var(--bx-surface-raised);
      }
      .bx-chat-panel {
        position: fixed;
        inset-inline: 0;
        inset-block-end: var(--bx-chat-bottom-inset, 0px);
        inline-size: auto;
        max-block-size: calc(70vh - var(--bx-chat-bottom-inset, 0px));
        padding-block-end: calc(var(--bx-space-3) + var(--bx-safe-bottom));
        border-radius: var(--bx-radius) var(--bx-radius) 0 0;
      }
    }
  `,
})
export class BxChatPopover {
  /** The floating button's name, such as "Chat with the assistant". */
  readonly buttonLabel = input.required<string>();
  /** The panel's name; the button's when empty. */
  readonly panelLabel = input('');
  /** The name of the Close button a phone's bottom sheet has. */
  readonly closeLabel = input('Close');
  /**
   * F-006-T24: the height in px of the page's own bottom panel (a bottom sheet, a docked detail panel). The button,
   * the open panel and the phone's bottom sheet sit that much higher, and the panel's max height shrinks by as much.
   */
  readonly bottomInset = input(0);
  readonly open = model(false);
  protected readonly panelId = `bx-chat-panel-${++nextChatId}`;
  private readonly fab = viewChild.required<ElementRef<HTMLButtonElement>>('fab');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  /** Null until the first draw: a panel the page draws already open leaves the focus where it is (B-103). */
  private wasOpen: boolean | null = null;

  constructor() {
    // Opening moves focus into the panel (its first field, else the panel itself), so a keyboard user starts there.
    afterRenderEffect(() => {
      const panel = this.panel()?.nativeElement;
      const open = this.open();
      if (open && panel && this.wasOpen === false) {
        const field = panel.querySelector<HTMLElement>('input, textarea, select');
        (field ?? panel).focus();
      }
      this.wasOpen = open;
    });
  }

  /** Closes the panel and returns focus to the floating button. */
  close(): void {
    this.open.set(false);
    this.fab().nativeElement.focus();
  }
}
