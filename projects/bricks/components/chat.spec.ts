import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxChat, BxChatPopover, type ChatMessage } from './chat';

const MESSAGES: ChatMessage[] = [
  { id: 'm1', who: 'You', text: 'Which step is the counter panel?', own: true },
  { id: 'm2', who: 'Assistant', text: 'Invented step S-12, in review.' },
];

function chat(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(BxChat);
  fixture.componentRef.setInput('label', 'Chat');
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('BxChat (F-006-T09)', () => {
  it('lists the messages in a named log, own ones marked', () => {
    const { el } = chat({ messages: MESSAGES });
    const log = el.querySelector('bx-message-log')!;
    expect(log.getAttribute('role')).toBe('log');
    expect(log.getAttribute('aria-label')).toBe('Chat');
    expect([...el.querySelectorAll('bx-message')].map((m) => m.textContent)).toEqual([
      expect.stringContaining('Which step is the counter panel?'),
      expect.stringContaining('Invented step S-12'),
    ]);
  });

  it('emits send with the text; the host owns sending', () => {
    const { fixture, el } = chat({ messages: [] });
    const sent: string[] = [];
    fixture.componentInstance.send.subscribe((t) => sent.push(t));
    const input = el.querySelector('bx-composer input') as HTMLInputElement;
    input.value = 'When is the fix on?';
    input.dispatchEvent(new Event('input'));
    (
      el.querySelector('bx-composer button[type="submit"], bx-composer .send') as HTMLButtonElement
    ).click();
    expect(sent).toEqual(['When is the fix on?']);
  });

  it('says when an answer is pending, and shows an error line', () => {
    const { fixture, el } = chat({ messages: MESSAGES, pending: true, pendingText: 'Thinking…' });
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe('Thinking…');
    expect((el.querySelector('bx-composer input') as HTMLInputElement).disabled).toBe(true);
    fixture.componentRef.setInput('pending', false);
    fixture.componentRef.setInput('error', 'Could not send.');
    fixture.detectChanges();
    expect(el.querySelector('[role="status"]')).toBeNull();
    expect(el.querySelector('[role="alert"]')?.textContent?.trim()).toBe('Could not send.');
  });

  it('shows the context chip the host sets, which the user can clear', () => {
    const { fixture, el } = chat({ messages: [], context: 'S-12', contextLabel: 'About' });
    expect(el.querySelector('.bx-chat-context')?.textContent).toContain('About: S-12');
    let cleared = false;
    fixture.componentInstance.contextClear.subscribe(() => (cleared = true));
    const clear = el.querySelector('.bx-chat-context button') as HTMLButtonElement;
    expect(clear.getAttribute('aria-label')).toBe('Clear context');
    clear.click();
    expect(cleared).toBe(true);
  });
});

@Component({
  imports: [BxChatPopover, BxChat],
  template: `
    <bx-chat-popover buttonLabel="Chat with the assistant" [(open)]="open">
      <bx-chat label="Chat" [messages]="[]" />
    </bx-chat-popover>
  `,
})
class PopoverHost {
  readonly open = signal(false);
}

describe('BxChatPopover (F-006-T09)', () => {
  it('opens a named panel from its floating button and closes on Escape, focus back on the button', () => {
    const fixture = TestBed.createComponent(PopoverHost);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    document.body.append(el);
    const button = el.querySelector('.bx-chat-fab') as HTMLButtonElement;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Chat with the assistant');
    expect(el.querySelector('.bx-chat-panel')).toBeNull();

    button.click();
    fixture.detectChanges();
    const panel = el.querySelector('.bx-chat-panel') as HTMLElement;
    expect(fixture.componentInstance.open()).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-modal')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.querySelector('bx-chat')).not.toBeNull();

    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(el.querySelector('.bx-chat-panel')).toBeNull();
    expect(document.activeElement).toBe(button);

    button.click();
    fixture.detectChanges();
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.open()).toBe(false);
    el.remove();
  });
});

describe('BxChatPopover focus (B-103)', () => {
  const render = (open: boolean) => {
    const fixture = TestBed.createComponent(PopoverHost);
    fixture.componentInstance.open.set(open);
    const el = fixture.nativeElement as HTMLElement;
    const before = document.createElement('input');
    document.body.append(before, el);
    before.focus();
    fixture.detectChanges();
    const done = () => [before, el].forEach((n) => n.remove());
    return {
      fixture,
      el,
      before,
      done,
      field: () => el.querySelector('.bx-chat-panel :is(input, textarea)'),
    };
  };

  it('leaves the focus where it is when it is open at its first draw', () => {
    const { before, field, done } = render(true);
    expect(field()).not.toBeNull();
    expect(document.activeElement).toBe(before);
    done();
  });

  it('takes the focus when it is opened later, also after it was drawn open', () => {
    for (const first of [false, true]) {
      const { fixture, field, done } = render(first);
      const { open } = fixture.componentInstance;
      open.set(false);
      fixture.detectChanges();
      open.set(true);
      fixture.detectChanges();
      expect(document.activeElement).toBe(field());
      done();
    }
  });
});

@Component({
  imports: [BxChatPopover],
  template: `<bx-chat-popover buttonLabel="Chat" [bottomInset]="inset()" [(open)]="open" />`,
})
class InsetHost {
  readonly inset = signal(0);
  readonly open = signal(true);
}

describe('BxChatPopover bottomInset (F-006-T24)', () => {
  it('passes the page bottom panel height to its styles, 0 px by default', () => {
    const fixture = TestBed.createComponent(InsetHost);
    fixture.detectChanges();
    const host = (fixture.nativeElement as HTMLElement).querySelector(
      'bx-chat-popover',
    ) as HTMLElement;
    expect(host.style.getPropertyValue('--bx-chat-bottom-inset')).toBe('0px');
    fixture.componentInstance.inset.set(120);
    fixture.detectChanges();
    expect(host.style.getPropertyValue('--bx-chat-bottom-inset')).toBe('120px');
  });
});
