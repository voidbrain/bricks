import type { FloatingPanelPlace } from './floating-panel';

/** A press that moves this far (px) on the title bar is a drag, not a click. */
const DRAG_START = 4;
/** An arrow key moves the panel this far (px); with Shift, five times as far. */
const KEY_STEP = 10;

/** A panel dragged by its title bar, shared by `bx-floating-panel` and `bx-dock` (F-056-T05). */
export class PanelDrag {
  private press: { id: number; x: number; y: number; from: FloatingPanelPlace } | null = null;
  private dragged = false;
  private aborted = false;

  start(event: PointerEvent, from: FloatingPanelPlace): void {
    if (event.button !== 0) return;
    this.press = { id: event.pointerId, x: event.clientX, y: event.clientY, from };
    this.dragged = false;
    this.aborted = false;
    // From the press on, or a quick first move that leaves the bar is lost; the click still reaches what was pressed.
    (event.target as Element).setPointerCapture?.(event.pointerId);
  }

  /** Where the drag has the panel now; null while the press is still a click. */
  move(event: PointerEvent): FloatingPanelPlace | null {
    const press = this.press;
    if (!press || this.aborted || event.pointerId !== press.id) return null;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!this.dragged && Math.hypot(dx, dy) < DRAG_START) return null;
    this.dragged = true;
    return { x: press.from.x + dx, y: press.from.y + dy };
  }

  /** Whether this event ended a drag (not a click, nor another pointer). */
  end(event: PointerEvent): boolean {
    if (event.pointerId !== this.press?.id) return false;
    this.press = null;
    // The click that ends a drag comes at once, or never: the next one counts.
    setTimeout(() => (this.dragged = false));
    return this.dragged && !this.aborted;
  }

  /** Ends the drag with the pointer still down: what it does until it is released counts for nothing. */
  abort(): void {
    this.aborted = true;
  }

  /** No click follows a cancelled drag: the next one is a key or a new press, and it counts (F-056-T04). */
  cancel(event: PointerEvent): boolean {
    const ended = this.end(event);
    if (ended) this.dragged = false;
    return ended;
  }

  /** Whether a click is the one that ends a drag, which is not a click on the title bar. */
  endsDrag(): boolean {
    const ends = this.dragged;
    this.dragged = false;
    return ends;
  }
}

/** Where an arrow key moves a panel; null for any other key. */
export function keyMove(event: KeyboardEvent, from: FloatingPanelPlace): FloatingPanelPlace | null {
  const step = event.shiftKey ? KEY_STEP * 5 : KEY_STEP;
  const by: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
  };
  const move = by[event.key];
  return move ? { x: from.x + move[0], y: from.y + move[1] } : null;
}

/** The JSON kept in localStorage under `key`; null for no key, nothing kept or a value that is not JSON. */
export function readKept(key: string): unknown {
  if (!key || typeof localStorage === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

export function writeKept(key: string, value: unknown): void {
  if (!key || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage keeps nothing; the panel still works.
  }
}
