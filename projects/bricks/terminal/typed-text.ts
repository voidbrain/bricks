import type { Terminal } from '@xterm/xterm';

/** What the terminal gets for Backspace. */
const DEL = '\x7f';

/** What Return with Shift sends: Claude Code and a shell's line editor start a new line with it, and do not run. */
const NEW_LINE = '\x1b\r';

/** What has to be typed so that `before` becomes `now`; what stands after the caret stays as it is. */
export function typedChange(before: string, now: string, caret = now.length): string {
  const rest = now.slice(caret);
  const kept = before.endsWith(rest) ? rest.length : 0;
  const from = [...before.slice(0, before.length - kept)];
  const to = [...now.slice(0, now.length - kept)];
  let same = 0;
  while (same < from.length && same < to.length && from[same] === to[same]) same++;
  return DEL.repeat(from.length - same) + to.slice(same).join('');
}

/**
 * B-144: sends the text of the keys that the system's text input handles (keyCode 229: predictions, an input method, a
 * phone's keyboard). The emulator compares its hidden field with a copy a moment later, so fast keys came twice and a
 * corrected letter sent the whole line again. Here each change is read when it happens. A composition, and every key
 * that the emulator reads itself, stay the emulator's.
 */
export function sendTypedText(term: Terminal, field: HTMLTextAreaElement): void {
  /** The key of this change went out already, by the emulator. */
  let sent = false;
  /** A composition, until the emulator has read its end. */
  let composing = false;
  let before = field.value;

  // The system must not change a line that the program has already read.
  field.setAttribute('autocomplete', 'off');
  field.setAttribute('writingsuggestions', 'false');

  term.attachCustomKeyEventHandler((ev) => {
    // B-144-T02: the emulator sends Return with Shift as a plain Return, so a program cannot start a new line with it.
    if (
      ev.key === 'Enter' &&
      ev.shiftKey &&
      !ev.ctrlKey &&
      !ev.altKey &&
      !ev.metaKey &&
      !ev.isComposing
    ) {
      if (ev.type === 'keydown') {
        ev.preventDefault();
        term.input(NEW_LINE);
      }
      return false;
    }
    if (ev.type === 'keydown') sent = ev.keyCode !== 229;
    else if (ev.type === 'keyup') sent = false;
    return ev.type !== 'keydown' || ev.keyCode !== 229;
  });
  field.addEventListener('compositionstart', () => (composing = true));
  // After the emulator's own timer, which was set first.
  field.addEventListener('compositionend', () => setTimeout(() => (composing = false)));
  field.addEventListener('beforeinput', (ev) => {
    before = field.value;
    if (ev.inputType === 'insertReplacementText') ev.preventDefault();
  });
  field.addEventListener('input', (ev) => {
    const was = before;
    before = field.value;
    if (composing || (ev as InputEvent).isComposing) return;
    if (sent) {
      sent = false;
      return;
    }
    const text = typedChange(was, field.value, field.selectionEnd);
    if (text) term.input(text);
  });
}
