import { Directive, ElementRef, inject, input, output } from '@angular/core';

/** An arrow key resizes by this much (px). */
const KEY_STEP = 16;

/**
 * F-056-T05: a handle on one edge of its parent element that resizes it, shared by `bx-dialog`'s side sheet and
 * `bx-dock`: a focusable separator, dragged or moved with the arrow keys, Home (smallest) and End (largest). It emits
 * the new size in px, within its limits and only when it changed; the parent applies it. Name it with `aria-label`.
 */
@Directive({
  selector: '[bxResizeHandle]',
  host: {
    role: 'separator',
    tabindex: '0',
    '[attr.aria-orientation]': "edge() === 'bottom' ? 'horizontal' : 'vertical'",
    '[attr.aria-valuenow]': 'size()',
    '[attr.aria-valuemin]': 'min()',
    '[attr.aria-valuemax]': 'max()',
    '(keydown)': 'onKey($event)',
    '(pointerdown)': 'onDown($event)',
    '(pointermove)': 'onMove($event)',
  },
})
export class BxResizeHandle {
  readonly size = input.required<number | null>({ alias: 'bxResizeHandle' });
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  /** The parent's edge the handle sits on; `start` and `end` follow the reading direction. */
  readonly edge = input.required<'start' | 'end' | 'bottom'>();
  readonly resized = output<number>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** From the pointer to the edge it grabbed, so a press alone never resizes. */
  private grab = 0;

  protected onKey(event: KeyboardEvent): void {
    const size = this.size() ?? this.min();
    const [smaller, larger] =
      this.edge() === 'bottom'
        ? ['ArrowUp', 'ArrowDown']
        : this.onLeft()
          ? ['ArrowRight', 'ArrowLeft']
          : ['ArrowLeft', 'ArrowRight'];
    const next = {
      [smaller]: size - KEY_STEP,
      [larger]: size + KEY_STEP,
      Home: this.min(),
      End: this.max(),
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.resize(next);
  }

  protected onDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    this.host.setPointerCapture?.(event.pointerId);
    this.grab = (this.size() ?? 0) - this.sizeAt(event);
  }

  protected onMove(event: PointerEvent): void {
    if (this.host.hasPointerCapture?.(event.pointerId)) this.resize(this.sizeAt(event) + this.grab);
  }

  private resize(size: number): void {
    const next = Math.round(Math.max(this.min(), Math.min(this.max(), size)));
    if (next !== this.size()) this.resized.emit(next);
  }

  /** The parent's size with this edge at the pointer. */
  private sizeAt(event: PointerEvent): number {
    const box = this.host.parentElement!.getBoundingClientRect();
    if (this.edge() === 'bottom') return event.clientY - box.top;
    return this.onLeft() ? box.right - event.clientX : event.clientX - box.left;
  }

  private onLeft(): boolean {
    return (this.edge() === 'start') !== (getComputedStyle(this.host).direction === 'rtl');
  }
}
