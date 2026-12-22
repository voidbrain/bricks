/** The column's width in px (F-056-T05): one width for every panel, 320 unless the reader drags it. */
export const DOCK_WIDTH = { start: 320, min: 240, max: 560 } as const;
/** The least height a reader can give an open panel, its bar included (px). */
export const DOCK_MIN_HEIGHT = 80;
/** The space between docked panels, `--bx-space-2` (px). */
export const DOCK_GAP = 8;

export interface DockFloat {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  /** Missing until the reader resizes the panel: as tall as its content. */
  readonly height?: number;
}

/** What the reader arranged, by panel id; a panel not named keeps what the app gives it. */
export interface DockArrangement {
  readonly width: number;
  readonly order: readonly string[];
  readonly folded: Readonly<Record<string, boolean>>;
  readonly heights: Readonly<Record<string, number>>;
  readonly floats: Readonly<Record<string, DockFloat>>;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

/** `value`'s entries that `read` accepts. */
function entries<T>(value: unknown, read: (entry: unknown) => T | undefined): Record<string, T> {
  return Object.fromEntries(
    Object.entries(record(value)).flatMap(([id, entry]) => {
      const kept = read(entry);
      return kept === undefined ? [] : [[id, kept]];
    }),
  );
}

const height = (value: unknown) =>
  Number.isFinite(value) ? Math.max(DOCK_MIN_HEIGHT, value as number) : undefined;

function float(value: unknown): DockFloat | undefined {
  const { x, y, width, height: tall } = record(value);
  if (![x, y, width].every(Number.isFinite)) return undefined;
  const place = {
    x: x as number,
    y: y as number,
    width: Math.max(DOCK_WIDTH.min, width as number),
  };
  const h = height(tall);
  return h === undefined ? place : { ...place, height: h };
}

/**
 * A kept arrangement made safe to use: anything of the wrong kind is dropped and sizes are brought within limits.
 * A name the app has no panel for stays (a closed panel comes back as it was) and draws nothing.
 */
export function repairArrangement(value: unknown): DockArrangement {
  const { width, order, folded, heights, floats } = record(value);
  return {
    width: Number.isFinite(width)
      ? clamp(width as number, DOCK_WIDTH.min, DOCK_WIDTH.max)
      : DOCK_WIDTH.start,
    order: Array.isArray(order)
      ? [...new Set(order.filter((id): id is string => typeof id === 'string'))]
      : [],
    folded: entries(folded, (v) => (typeof v === 'boolean' ? v : undefined)),
    heights: entries(heights, height),
    floats: entries(floats, float),
  };
}

/**
 * The order with every panel in it: `opened` ones and closable ones not placed yet on top, another new one after the
 * panel the app gives before it.
 */
export function placePanels(
  order: readonly string[],
  panels: readonly { readonly id: string; readonly closable: boolean }[],
  opened: readonly string[],
): readonly string[] {
  const next = order.filter((id) => !opened.includes(id));
  const resident = panels.filter((p) => !p.closable).map((p) => p.id);
  resident.forEach((id, i) => {
    if (!next.includes(id)) next.splice(i ? next.indexOf(resident[i - 1]!) + 1 : 0, 0, id);
  });
  const top = panels.filter((p) => !next.includes(p.id)).map((p) => p.id);
  return [...top, ...next];
}

/** The order with `id` just before `before`, or at the end when that is null. */
export function moveBefore(
  order: readonly string[],
  id: string,
  before: string | null,
): readonly string[] {
  if (id === before) return order;
  const next = order.filter((other) => other !== id);
  next.splice(before === null ? next.length : next.indexOf(before), 0, id);
  return next;
}

/** A docked panel's claim on the column, in px. */
export interface DockRoom {
  readonly id: string;
  readonly open: boolean;
  readonly closable: boolean;
  readonly fill: boolean;
  /** The least height it can be read at while open, and its height folded. */
  readonly need: number;
  readonly bar: number;
}

/**
 * The open panels to fold so that the rest fit in `room`: those already folded for it (`before`), so a change
 * elsewhere swaps nothing; then those that are always there from the top, the one that fills the column, and those
 * the app opened from the bottom. Never one of `keep`: the one just opened and the one in use.
 */
export function foldForRoom(
  panels: readonly DockRoom[],
  room: number,
  keep: readonly (string | null)[],
  before: ReadonlySet<string> = new Set(),
): ReadonlySet<string> {
  const folded = new Set<string>();
  if (room <= 0) return folded;
  let used = roomTaken(panels);
  const others = panels.filter((p) => p.open && !keep.includes(p.id));
  const ranked = [
    ...others.filter((o) => !o.closable && !o.fill),
    ...others.filter((o) => !o.closable && o.fill),
    ...others.filter((o) => o.closable).reverse(),
  ];
  for (const p of [
    ...ranked.filter((o) => before.has(o.id)),
    ...ranked.filter((o) => !before.has(o.id)),
  ]) {
    if (used <= room) break;
    folded.add(p.id);
    used -= p.need - p.bar;
  }
  return folded;
}

/** The least height these panels take together, the gaps between them included. */
export function roomTaken(panels: readonly DockRoom[]): number {
  return (
    panels.reduce((sum, p) => sum + (p.open ? p.need : p.bar), 0) +
    DOCK_GAP * Math.max(0, panels.length - 1)
  );
}
