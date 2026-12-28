import {
  booleanAttribute,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  model,
  type OnInit,
  signal,
  untracked,
} from '@angular/core';
import { PanelDrag, keyMove, readKept, writeKept } from './panel-parts';

export interface FloatingPanelPlace {
  x: number;
  y: number;
}

interface FloatingPanelSize {
  width: number;
  height: number;
}

/** F-056-T01: a place moved inside its area so the whole panel shows; an unmeasured area (0 wide) changes nothing. */
export function clampFloatingPanel(
  place: FloatingPanelPlace,
  panel: FloatingPanelSize,
  area: FloatingPanelSize,
): FloatingPanelPlace {
  if (area.width <= 0 || area.height <= 0) return place;
  return {
    x: Math.max(0, Math.min(place.x, area.width - panel.width)),
    y: Math.max(0, Math.min(place.y, area.height - panel.height)),
  };
}

let nextTitleId = 0;

/**
 * F-056-T01: a floating panel over its positioned area (OpenBando's app-panel is the model). Drag it by its title bar
 * (pointer, or arrow keys on the focused title bar: 10 px, 50 px with Shift); a click on the title bar (not a drag)
 * minimises and restores it (`[(minimized)]`). With a `storageKey` its place and minimised state are kept in
 * localStorage and restored on load; it stays inside its area when the window shrinks. Content marked
 * `bx-floating-panel-actions` sits on the title bar after the title; `resizable` lets the reader resize it.
 */
@Component({
  selector: 'bx-floating-panel',
  host: {
    '[style.left.px]': 'place().x',
    '[style.top.px]': 'place().y',
    '[style.width.px]': 'width()',
    '[style.height.px]': 'minimized() ? null : height()',
    '[class.bx-floating-panel-min]': 'minimized()',
    '[class.bx-floating-panel-resizable]': 'resizable()',
    '(window:resize)': 'keepInside()',
    '(pointerdown)': 'press($event)',
    '(window:pointerup)': 'endResize()',
    '(window:pointercancel)': 'endResize()',
    '(window:mouseup)': 'endResize()',
  },
  template: `
    <div class="bx-fp" role="group" [attr.aria-labelledby]="titleId">
      <div class="bx-fp-bar">
        <button
          type="button"
          class="bx-fp-title"
          [id]="titleId"
          [attr.aria-expanded]="!minimized()"
          [attr.aria-controls]="titleId + '-body'"
          [attr.aria-describedby]="titleId + '-hint'"
          (pointerdown)="dragStart($event)"
          (pointermove)="dragMove($event)"
          (pointerup)="dragEnd($event)"
          (pointercancel)="dragCancel($event)"
          (click)="toggle()"
          (keydown)="key($event)"
        >
          {{ heading() }}
        </button>
        <span class="bx-fp-actions"><ng-content select="[bx-floating-panel-actions]" /></span>
      </div>
      <span class="bx-sr-only" [id]="titleId + '-hint'">{{ moveHint() }}</span>
      <div class="bx-fp-body" [id]="titleId + '-body'" [hidden]="minimized()"><ng-content /></div>
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      z-index: 15;
      display: block;
      box-sizing: border-box;
      min-inline-size: 12rem;
      max-inline-size: 100%;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
    }
    :host(.bx-floating-panel-resizable:not(.bx-floating-panel-min)) {
      resize: both;
      overflow: auto;
    }
    .bx-fp-bar {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding-inline-end: var(--bx-space-1);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
    }
    :host(.bx-floating-panel-min) .bx-fp-bar {
      border-block-end: 0;
    }
    .bx-fp-title {
      flex: 1 1 auto;
      min-inline-size: 0;
      min-block-size: 32px;
      padding: 0 var(--bx-space-2);
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-bold);
      text-align: start;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .bx-fp-title:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-fp-actions {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-fp-actions:empty {
      display: none;
    }
    .bx-fp-body {
      padding: var(--bx-space-2);
    }
  `,
})
export class BxFloatingPanel implements OnInit {
  /** The title on the title bar; it names the panel. */
  readonly heading = input.required<string>();
  /** What a screen reader says of the title button after its name: how the keyboard moves the panel (F-056-T04). */
  readonly moveHint = input('Arrow keys move the panel, with Shift in larger steps.');
  /**
   * The place (px from the area's top left): on load, unless the storage key holds one, and whenever the page sets it
   * later (F-056-T06). No value is the default place (16, 16). The page is told the place after a drag, after an arrow
   * key and when the panel is moved back inside its area: `[(x)]` and `[(y)]` keep the page's memory.
   */
  readonly x = model<number | undefined>(undefined);
  readonly y = model<number | undefined>(undefined);
  /** The size (px): no value is the natural size; the page is told a size the reader drew once, when the resize ends. */
  readonly width = model<number | undefined>(undefined);
  readonly height = model<number | undefined>(undefined);
  /** The localStorage key the place and minimised state are kept under; empty keeps nothing. */
  readonly storageKey = input('');
  /** Lets the reader resize the open panel by its corner. */
  readonly resizable = input(false, { transform: booleanAttribute });
  readonly minimized = model(false);

  protected readonly titleId = `bx-fp-title-${nextTitleId++}`;
  protected readonly place = signal<FloatingPanelPlace>({ x: 16, y: 16 });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly drag = new PanelDrag();

  /** What the page last had (set by it, or told to it): a change of an input that equals it is not the page's. */
  private seenPlace: { x?: number; y?: number } = {};
  private seenSize: { width?: number; height?: number } = {};
  /** A pointer is down on the panel's own corner, and the panel changed size while it was: the reader is resizing it. */
  private held = false;
  private resizing = false;

  constructor() {
    // After the first render the panel has a size: keep it inside its area.
    afterNextRender(() => this.keepInside());
    effect(() => {
      const [x, y] = [this.x(), this.y()];
      untracked(() => this.pageMoved(x, y));
    });
    effect(() => {
      const [width, height] = [this.width(), this.height()];
      untracked(() => this.pageSized(width, height));
    });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        if (this.held && this.resizable()) this.resizing = true;
        // Not shown, it has no size and no area: it keeps its place.
        if (this.host.offsetWidth) this.keepInside();
      });
      observer.observe(this.host);
      inject(DestroyRef).onDestroy(() => observer.disconnect());
    }
  }

  ngOnInit(): void {
    const kept = this.read();
    this.place.set(kept ? { x: kept.x, y: kept.y } : { x: this.x() ?? 16, y: this.y() ?? 16 });
    if (kept) this.minimized.set(kept.minimized);
    this.seenPlace = { x: this.x(), y: this.y() };
    this.seenSize = { width: this.width(), height: this.height() };
  }

  protected dragStart(event: PointerEvent): void {
    this.drag.start(event, this.place());
  }

  protected dragMove(event: PointerEvent): void {
    const to = this.drag.move(event);
    if (to) this.place.set(this.clamp(to));
  }

  protected dragEnd(event: PointerEvent): void {
    if (this.drag.end(event)) this.moved();
  }

  protected dragCancel(event: PointerEvent): void {
    if (this.drag.cancel(event)) this.moved();
  }

  protected toggle(): void {
    if (this.drag.endsDrag()) return;
    this.minimized.set(!this.minimized());
    this.write();
  }

  protected key(event: KeyboardEvent): void {
    const to = keyMove(event, this.place());
    if (!to) return;
    event.preventDefault();
    this.place.set(this.clamp(to));
    this.moved();
  }

  /** Moves the panel back inside its area (after load, when the window shrinks or the size changes). */
  protected keepInside(): void {
    const next = this.clamp(this.place());
    if (next.x === this.place().x && next.y === this.place().y) return;
    this.place.set(next);
    this.publishPlace();
  }

  /** The browser's resize corner is the panel's own; a press on the title or the content drags or works there. */
  protected press(event: PointerEvent): void {
    this.held = event.target === this.host;
  }

  /** The reader let go: a resize that went on while the pointer was down is told to the page, once. */
  protected endResize(): void {
    this.held = false;
    if (!this.resizing) return;
    this.resizing = false;
    this.publishSize({ width: this.host.offsetWidth, height: this.host.offsetHeight });
  }

  /** The reader moved the panel: kept under the storage key and told to the page. */
  private moved(): void {
    this.write();
    this.publishPlace();
  }

  private publishPlace(): void {
    const { x, y } = this.place();
    this.seenPlace = { x, y };
    this.x.set(x);
    this.y.set(y);
  }

  private publishSize(size: { width: number; height: number }): void {
    this.seenSize = size;
    this.width.set(size.width);
    this.height.set(size.height);
  }

  /** The page set the place after load: the panel goes there at once, inside its area, and the page is told what shows. */
  private pageMoved(x: number | undefined, y: number | undefined): void {
    if (x === this.seenPlace.x && y === this.seenPlace.y) return;
    this.seenPlace = { x, y };
    this.place.set(this.clamp({ x: x ?? 16, y: y ?? 16 }));
    this.write();
    const shown = this.place();
    if ((x !== undefined && x !== shown.x) || (y !== undefined && y !== shown.y)) {
      this.seenPlace = {
        x: x === undefined ? undefined : shown.x,
        y: y === undefined ? undefined : shown.y,
      };
      if (x !== undefined) this.x.set(shown.x);
      if (y !== undefined) this.y.set(shown.y);
    }
  }

  /** The page set the size after load: no value is the natural size; a size larger than the area is cut to it. */
  private pageSized(width: number | undefined, height: number | undefined): void {
    if (width === this.seenSize.width && height === this.seenSize.height) return;
    const area = this.area();
    const cut = (value: number | undefined, room: number) =>
      value === undefined || room <= 0 ? value : Math.min(value, room);
    const shown = { width: cut(width, area.clientWidth), height: cut(height, area.clientHeight) };
    this.seenSize = shown;
    if (shown.width !== width) this.width.set(shown.width);
    if (shown.height !== height) this.height.set(shown.height);
  }

  private area(): HTMLElement {
    return (
      (this.host.offsetParent as HTMLElement | null) ?? this.host.ownerDocument.documentElement
    );
  }

  private clamp(place: FloatingPanelPlace): FloatingPanelPlace {
    const area = this.area();
    return clampFloatingPanel(
      place,
      { width: this.host.offsetWidth, height: this.host.offsetHeight },
      { width: area.clientWidth, height: area.clientHeight },
    );
  }

  private read(): (FloatingPanelPlace & { minimized: boolean }) | null {
    const v = readKept(this.storageKey());
    if (!v || typeof v !== 'object') return null;
    const { x, y, minimized } = v as Record<string, unknown>;
    return typeof x === 'number' && typeof y === 'number'
      ? { x, y, minimized: minimized === true }
      : null;
  }

  private write(): void {
    writeKept(this.storageKey(), { ...this.place(), minimized: this.minimized() });
  }
}
