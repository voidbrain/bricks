/**
 * The inline span, in viewport px, a tooltip or popover beside `from` may use: the nearest clipping ancestor's
 * content box, within the screen (B-038, B-133). Shared by `bx-icon-button`, `bx-tool-palette` and `bx-popover`.
 */
export function clipBounds(from: HTMLElement): { start: number; end: number } {
  let start = 0;
  let end = document.documentElement.clientWidth;
  for (let el = from.parentElement; el; el = el.parentElement) {
    const overflow = getComputedStyle(el).overflowX;
    if (!overflow || overflow === 'visible') continue;
    const r = el.getBoundingClientRect();
    start = Math.max(start, r.left + el.clientLeft);
    end = Math.min(end, r.left + el.clientLeft + el.clientWidth);
    break;
  }
  return { start, end };
}
