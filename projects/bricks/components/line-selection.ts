import { effect, signal, type Signal } from '@angular/core';

/** A press that moves this far, in px, is a drag and not a click. */
const DRAG = 4;
/** How far beside a line a finger still means it, in px. */
const NEAR = [6, 12];
/** What takes a finger's press itself, however near a line is. */
const OWN_PRESS =
  'button, a, input, select, textarea, summary, [data-batch-id], [data-pool-step], [data-node-id]';

/** The lines of `host` that share a way at a point: their ids (`data-line`), a line each. */
type LineAt = (x: number, y: number) => string;

export interface LineSelection {
  /** The ids of the line selected, a row each; empty with none. */
  readonly at: Signal<string>;
  has(id: string): boolean;
  /** Keeps what still exists of it. */
  keep(exists: (id: string) => boolean): void;
}

/**
 * F-098: the line a reader selected in `host`, one at a time: by a click or a tap on it, by Enter or Space where the
 * keyboard is on it. A click anywhere else on the page or Escape lets it go, and still does its own work: nothing is
 * stopped here. A drag or a scroll keeps it. Call it in an injection context.
 */
export function lineSelection(host: HTMLElement, lineAt?: LineAt): LineSelection {
  const at = signal('');
  let from: readonly [number, number] | null = null;
  /** What was pressed: an area that captures the pointer to be dragged gets the click in its place. */
  let pressed: Element | null = null;
  let dragged = false;
  let touch = false;

  const lineOf = (target: EventTarget | null): string => {
    const line =
      target instanceof Element && host.contains(target) && target.closest('[data-line]');
    return (line && line.getAttribute('data-line')) || '';
  };
  /** A finger is wider than a line: the nearest one beside it, unless something there takes the press. */
  const near = (x: number, y: number, target: EventTarget | null): string => {
    if (!(target instanceof Element && host.contains(target)) || target.closest(OWN_PRESS))
      return '';
    for (const d of NEAR)
      for (const [dx, dy] of [
        [-d, 0],
        [d, 0],
        [0, -d],
        [0, d],
      ] as const) {
        const id = lineOf(document.elementFromPoint(x + dx, y + dy));
        if (id) return lineAt?.(x + dx, y + dy) || id;
      }
    return '';
  };

  const down = (event: PointerEvent) => {
    from = [event.clientX, event.clientY];
    pressed = event.target instanceof Element ? event.target : null;
    dragged = false;
    // Not every browser says it at the click.
    touch = event.pointerType === 'touch';
  };
  const move = (event: PointerEvent) => {
    if (from && Math.hypot(event.clientX - from[0], event.clientY - from[1]) >= DRAG)
      dragged = true;
  };
  const click = (event: MouseEvent) => {
    const [drag, finger, own] = from ? [dragged, touch, pressed] : [false, false, null];
    from = null;
    if (drag) return;
    const { clientX: x, clientY: y } = event;
    const target = own?.isConnected ? own : event.target;
    const id = lineOf(target);
    if (id) at.set(lineAt?.(x, y) || id);
    else at.set(finger ? near(x, y, target) : '');
  };
  const cancel = () => (from = null);
  const key = (event: KeyboardEvent) => {
    // The click a key makes is no end of a drag.
    from = null;
    if (event.key === 'Escape') at.set('');
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const id = lineOf(event.target);
    // A line of another component on the page takes the selection over.
    if (id || (event.target instanceof Element && event.target.closest('[data-line]'))) at.set(id);
  };

  effect((onCleanup) => {
    // Before anything on the page can stop the event.
    const how = { capture: true, passive: true };
    document.addEventListener('pointerdown', down, how);
    document.addEventListener('pointermove', move, how);
    document.addEventListener('pointercancel', cancel, how);
    document.addEventListener('click', click, how);
    document.addEventListener('keydown', key, how);
    onCleanup(() => {
      document.removeEventListener('pointerdown', down, how);
      document.removeEventListener('pointermove', move, how);
      document.removeEventListener('pointercancel', cancel, how);
      document.removeEventListener('click', click, how);
      document.removeEventListener('keydown', key, how);
    });
  });

  return {
    at: at.asReadonly(),
    has: (id) => at().split('\n').includes(id),
    keep: (exists) => at.set(at().split('\n').filter(exists).join('\n')),
  };
}
