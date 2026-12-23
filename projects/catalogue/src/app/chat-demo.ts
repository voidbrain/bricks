import { Component, input, signal } from '@angular/core';
import { BxChat, BxChatPopover, type ChatMessage } from '@voidbrain/bricks/components';

/**
 * F-006-T09: a chat inline and the same chat in a floating popover, with invented messages. Sending appends the
 * text and an invented answer (no network). The popover sits in its own box here, so each theme shows its own.
 */
@Component({
  selector: 'cat-chat-demo',
  imports: [BxChat, BxChatPopover],
  template: `
    <bx-chat
      [attr.data-testid]="'chat-inline-' + theme()"
      [label]="'Chat (' + theme() + ')'"
      [messages]="messages()"
      [context]="context()"
      placeholder="Ask about a step"
      (send)="send($event)"
      (contextClear)="context.set('')"
    />
    <div class="chat-pop-box" [attr.data-testid]="'chat-popover-' + theme()">
      <bx-chat-popover buttonLabel="Chat with the assistant" [(open)]="open">
        <bx-chat
          [label]="'Chat in a popover (' + theme() + ')'"
          [messages]="messages()"
          (send)="send($event)"
        />
      </bx-chat-popover>
    </div>
    <div class="chat-pop-box" lang="it" [attr.data-testid]="'chat-inset-' + theme()">
      <bx-chat-popover buttonLabel="Chatta con l'assistente" closeLabel="Chiudi" [bottomInset]="120" [(open)]="insetOpen">
        <bx-chat
          [label]="'Chat sopra un pannello (' + theme() + ')'"
          [messages]="messages()"
          placeholder="Chiedi di un passo"
          sendLabel="Invia"
          composerLabel="Messaggio"
          (send)="send($event)"
        />
      </bx-chat-popover>
      <div class="chat-bottom-panel" data-testid="chat-bottom-panel">
        Pannello in basso della pagina, alto 120 px
      </div>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--bx-space-3);
    }
    /* A transform makes this box the popover's containing block, so each theme's button stays in its own box. */
    .chat-pop-box {
      position: relative;
      transform: translateZ(0);
      min-block-size: 30rem;
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius);
    }
    /* F-006-T24: the page's own bottom panel; the popover's bottomInset keeps it clear. */
    .chat-bottom-panel {
      position: absolute;
      inset-inline: 0;
      inset-block-end: 0;
      block-size: 120px;
      box-sizing: border-box;
      padding: var(--bx-space-3);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
    }
  `,
})
export class ChatDemo {
  readonly theme = input.required<string>();
  protected readonly open = signal(false);
  protected readonly insetOpen = signal(false);
  protected readonly context = signal('S-12');
  protected readonly messages = signal<readonly ChatMessage[]>([
    { id: 'm1', who: 'You', text: 'Which step is the counter panel?', own: true, time: '09:12' },
    {
      id: 'm2',
      who: 'Assistant',
      text: 'Invented step S-12: the counter panel, in review.',
      time: '09:12',
    },
  ]);
  private next = 3;

  protected send(text: string): void {
    const at = this.next;
    this.next += 2;
    this.messages.update((m) => [
      ...m,
      { id: `m${at}`, who: 'You', text, own: true },
      { id: `m${at + 1}`, who: 'Assistant', text: 'Invented answer: noted.' },
    ]);
  }
}
