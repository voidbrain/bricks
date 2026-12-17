/**
 * The inline span, in viewport px, a tooltip beside `from` may use: the nearest clipping ancestor's content box,
 * within the screen (B-038). Shared by `bx-icon-button` and `bx-tool-palette`.
 */
export function clipBounds(from: HTMLElement): { start: number; end: number } {
  let start = 0;
  let end = document.documentElement.clientWidth;
  for (let el = from.parentElement; el; el = el.parentElement) {
    if (getComputedStyle(el).overflowX === 'visible') continue;
    const r = el.getBoundingClientRect();
    start = Math.max(start, r.left + el.clientLeft);
    end = Math.min(end, r.left + el.clientLeft + el.clientWidth);
    break;
  }
  return { start, end };
}
