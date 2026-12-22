import {
  booleanAttribute,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  model,
  type OnInit,
  numberAttribute,
  signal,
} from '@angular/core';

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

/** A press that moves this far (px) on the title bar is a drag, not a click. */
const DRAG_START = 4;
/** An arrow key moves the panel this far (px); with Shift, five times as far. */
const KEY_STEP = 10;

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
    '[class.bx-floating-panel-min]': 'minimized()',
    '[class.bx-floating-panel-resizable]': 'resizable()',
    '(window:resize)': 'keepInside()',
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
  /** The place on load (px from the area's top left), unless the storage key holds one. */
  readonly x = input(16, { transform: numberAttribute });
  readonly y = input(16, { transform: numberAttribute });
  /** The localStorage key the place and minimised state are kept under; empty keeps nothing. */
  readonly storageKey = input('');
  /** Lets the reader resize the open panel by its corner. */
  readonly resizable = input(false, { transform: booleanAttribute });
  readonly minimized = model(false);

  protected readonly titleId = `bx-fp-title-${nextTitleId++}`;
  protected readonly place = signal<FloatingPanelPlace>({ x: 16, y: 16 });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private press: { id: number; x: number; y: number; from: FloatingPanelPlace } | null = null;
  private dragged = false;

  constructor() {
    // After the first render the panel has a size: keep it inside its area.
    afterNextRender(() => this.keepInside());
  }

  ngOnInit(): void {
    const kept = this.read();
    this.place.set(kept ? { x: kept.x, y: kept.y } : { x: this.x(), y: this.y() });
    if (kept) this.minimized.set(kept.minimized);
  }

  protected dragStart(event: PointerEvent): void {
    if (event.button !== 0) return;
    this.press = { id: event.pointerId, x: event.clientX, y: event.clientY, from: this.place() };
    this.dragged = false;
  }

  protected dragMove(event: PointerEvent): void {
    const press = this.press;
    if (!press || event.pointerId !== press.id) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!this.dragged && Math.hypot(dx, dy) < DRAG_START) return;
    if (!this.dragged) (event.target as Element).setPointerCapture?.(press.id);
    this.dragged = true;
    this.place.set(this.clamp({ x: press.from.x + dx, y: press.from.y + dy }));
  }

  protected dragEnd(event: PointerEvent): void {
    if (!this.press || event.pointerId !== this.press.id) return;
    this.press = null;
    if (this.dragged) this.write();
  }

  /** No click follows a cancelled drag: the next one is a key or a new press, and it counts (F-056-T04). */
  protected dragCancel(event: PointerEvent): void {
    if (event.pointerId !== this.press?.id) return;
    this.dragEnd(event);
    this.dragged = false;
  }

  protected toggle(): void {
    // The click that ends a drag is not a click on the title bar.
    if (this.dragged) {
      this.dragged = false;
      return;
    }
    this.minimized.set(!this.minimized());
    this.write();
  }

  protected key(event: KeyboardEvent): void {
    const step = event.shiftKey ? KEY_STEP * 5 : KEY_STEP;
    const by: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = by[event.key];
    if (!move) return;
    event.preventDefault();
    const { x, y } = this.place();
    this.place.set(this.clamp({ x: x + move[0], y: y + move[1] }));
    this.write();
  }

  /** Moves the panel back inside its area (after load, or when the window shrinks). */
  protected keepInside(): void {
    const next = this.clamp(this.place());
    if (next.x !== this.place().x || next.y !== this.place().y) this.place.set(next);
  }

  private clamp(place: FloatingPanelPlace): FloatingPanelPlace {
    const area =
      (this.host.offsetParent as HTMLElement | null) ?? this.host.ownerDocument.documentElement;
    return clampFloatingPanel(
      place,
      { width: this.host.offsetWidth, height: this.host.offsetHeight },
      { width: area.clientWidth, height: area.clientHeight },
    );
  }

  private read(): (FloatingPanelPlace & { minimized: boolean }) | null {
    const key = this.storageKey();
    if (!key || typeof localStorage === 'undefined') return null;
    try {
      const v = JSON.parse(localStorage.getItem(key) ?? 'null') as unknown;
      if (!v || typeof v !== 'object') return null;
      const { x, y, minimized } = v as Record<string, unknown>;
      return typeof x === 'number' && typeof y === 'number'
        ? { x, y, minimized: minimized === true }
        : null;
    } catch {
      return null;
    }
  }

  private write(): void {
    const key = this.storageKey();
    if (!key || typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify({ ...this.place(), minimized: this.minimized() }));
    } catch {
      // A full or blocked storage keeps nothing; the panel still works.
    }
  }
}
