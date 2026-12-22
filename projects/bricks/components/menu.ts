import {
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';

/** One choice in a `bx-menu`; a disabled item stays in the list, is announced as disabled and cannot be chosen. */
export interface MenuItem {
  readonly label: string;
  readonly value: string;
  readonly disabled?: boolean;
}

/** A point in viewport pixels (for example a right click's `clientX` and `clientY`). */
export interface MenuPoint {
  readonly x: number;
  readonly y: number;
}

/** The gap kept between the menu and the viewport's edges, in pixels. */
const EDGE = 8;
/** What can say that it opens a menu. */
const BUTTON = 'button, [role="button"]';
/** What each marked button's menus say: open or not. */
const SAID = new WeakMap<HTMLElement, Map<BxMenu, boolean>>();

/**
 * B-097-T01: says on a button that it opens a menu and whether one is open; `open` null takes this menu's word away.
 * A button that opens something else, or says its own state, is left as it is.
 */
function say(button: HTMLElement, menu: BxMenu, open: boolean | null): void {
  let menus = SAID.get(button);
  if (!menus) {
    const own = ['aria-haspopup', 'aria-expanded'].some((a) => button.hasAttribute(a));
    if (own || open === null) return;
    SAID.set(button, (menus = new Map()));
  }
  if (open === null) menus.delete(menu);
  else menus.set(menu, open);
  if (menus.size) {
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', String([...menus.values()].includes(true)));
  } else {
    button.removeAttribute('aria-haspopup');
    button.removeAttribute('aria-expanded');
    SAID.delete(button);
  }
}

/**
 * A menu popup (F-030-T01): `items` at an `anchor` element (below it, or above when there is no room) or at a `point`,
 * always kept inside the viewport. `role="menu"` with `menuitem`s; opening focuses the first enabled item, or the menu
 * itself when every item is disabled. ArrowUp and ArrowDown move (skipping disabled items, wrapping), Home and End
 * jump, Enter and Space choose (`chosen` emits the value). Escape, Tab and a pointer press outside close it; every
 * close returns focus to the element that had it when the menu opened. `[(open)]` carries the open state; `label`
 * names the menu for screen readers. The button it opens from (the anchor, or the one in it) gets `aria-haspopup`
 * and `aria-expanded`, unless it has either of its own (B-097-T01).
 */
@Component({
  selector: 'bx-menu',
  template: `
    @if (open()) {
      <div
        #menu
        class="bx-menu"
        role="menu"
        tabindex="-1"
        [attr.aria-label]="label()"
        [style.left.px]="position().x"
        [style.top.px]="position().y"
        (keydown)="onKey($event)"
      >
        @for (item of items(); track item.value) {
          <button
            type="button"
            role="menuitem"
            class="bx-menu-item"
            tabindex="-1"
            [attr.aria-disabled]="item.disabled ? 'true' : null"
            (click)="choose(item)"
          >
            {{ item.label }}
          </button>
        }
      </div>
    }
  `,
  styles: `
    /* An overlay at a viewport point, never in flow; the same surface as the listbox popovers. */
    .bx-menu {
      position: fixed;
      z-index: var(--bx-combobox-popover-z);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      /* B-027-T01: its natural width wherever it opens, measured before it moves, so no label wraps for want of room. */
      inline-size: max-content;
      min-inline-size: 160px;
      max-inline-size: calc(100vw - 16px);
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-listbox-border);
      border-radius: var(--bx-radius);
      background: var(--bx-listbox-bg);
      color: var(--bx-text);
    }
    .bx-menu-item {
      display: block;
      min-block-size: 32px;
      padding: var(--bx-space-1) var(--bx-space-3);
      border: 0;
      border-radius: var(--bx-radius);
      background: none;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .bx-menu-item:hover:not([aria-disabled]),
    .bx-menu-item:focus-visible {
      background: color-mix(in srgb, var(--bx-listbox-active) 12%, var(--bx-listbox-bg));
    }
    .bx-menu:focus-visible,
    .bx-menu-item:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-menu-item[aria-disabled] {
      color: var(--bx-text-muted);
      cursor: not-allowed;
    }
  `,
  host: { '(document:pointerdown)': 'onOutside($event)' },
})
export class BxMenu {
  readonly items = input.required<readonly MenuItem[]>();
  readonly open = model(false);
  readonly anchor = input<HTMLElement | null>(null);
  readonly point = input<MenuPoint | null>(null);
  readonly label = input('Menu');
  readonly chosen = output<string>();

  protected readonly position = signal<MenuPoint>({ x: 0, y: 0 });
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');
  private opener: HTMLElement | null = null;
  private placed: HTMLElement | null = null;
  /** The opener, kept after the menu closes. */
  private readonly openedBy = signal<HTMLElement | null>(null);

  constructor() {
    // Once the menu is in the page: remember the opener, place it inside the viewport and focus the first enabled item.
    afterRenderEffect(() => {
      const el = this.menu()?.nativeElement;
      this.items();
      if (!el) {
        this.placed = null;
        return;
      }
      // B-063-T01: items that change while it is open change its size: place it again, focus stays where it is.
      if (el === this.placed) {
        this.position.set(this.place(el.getBoundingClientRect()));
        const at = document.activeElement;
        if (at === el || !el.contains(at)) this.focusFirst(el);
        return;
      }
      this.placed = el;
      const active = document.activeElement;
      this.opener = active instanceof HTMLElement && !el.contains(active) ? active : this.anchor();
      this.openedBy.set(this.opener);
      this.position.set(this.place(el.getBoundingClientRect()));
      this.focusFirst(el);
    });
    afterRenderEffect((onCleanup) => {
      const button = this.anchorButton();
      if (!button) return;
      say(button, this, this.open() && !this.usablePoint());
      onCleanup(() => say(button, this, null));
    });
  }

  /** The button that opens this menu: the anchor, the one in it that opened it last, or the only one in it. */
  private anchorButton(): HTMLElement | null {
    const anchor = this.anchor();
    const last = this.openedBy();
    if (!anchor || anchor.matches(BUTTON)) return anchor;
    if (last?.matches(BUTTON) && anchor.contains(last)) return last;
    const all = anchor.querySelectorAll<HTMLElement>(BUTTON);
    return all.length === 1 ? all[0]! : null;
  }

  /** The first enabled item, or the menu itself when there is none: its keys work only with the focus inside. */
  private focusFirst(menu: HTMLElement): void {
    (this.enabled()[0] ?? menu).focus();
  }

  /** The point to open at. B-029-T01: one without numbers (an event with no coordinates, as a synthetic contextmenu
   * Event has) would set no left or top; the menu then opens at its anchor instead. */
  private usablePoint(): MenuPoint | null {
    const point = this.point();
    return point && Number.isFinite(point.x) && Number.isFinite(point.y) ? point : null;
  }

  private place(size: DOMRect): MenuPoint {
    const width = size.width,
      height = size.height;
    const maxX = Math.max(EDGE, window.innerWidth - width - EDGE),
      maxY = Math.max(EDGE, window.innerHeight - height - EDGE);
    const clamp = (v: number, max: number) => Math.min(Math.max(v, EDGE), max);
    const point = this.usablePoint();
    if (point) return { x: clamp(point.x, maxX), y: clamp(point.y, maxY) };
    const rect = this.anchor()?.getBoundingClientRect();
    if (!rect) return { x: EDGE, y: EDGE };
    const below = rect.bottom + 4;
    const y = below + height <= window.innerHeight - EDGE ? below : rect.top - 4 - height;
    return { x: clamp(rect.left, maxX), y: clamp(y, maxY) };
  }

  private enabled(): HTMLElement[] {
    const el = this.menu()?.nativeElement;
    return el
      ? [...el.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled])')]
      : [];
  }

  protected choose(item: MenuItem): void {
    if (item.disabled) return;
    this.chosen.emit(item.value);
    this.close();
  }

  protected onKey(event: KeyboardEvent): void {
    const enabled = this.enabled();
    const at = enabled.indexOf(document.activeElement as HTMLElement);
    const move = (i: number) => {
      event.preventDefault();
      enabled[(i + enabled.length) % enabled.length]?.focus();
    };
    switch (event.key) {
      case 'ArrowDown':
        return move(at + 1);
      case 'ArrowUp':
        return move(at < 0 ? -1 : at - 1);
      case 'Home':
        return move(0);
      case 'End':
        return move(-1);
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const index = [...this.menu()!.nativeElement.querySelectorAll('[role="menuitem"]')].indexOf(
          document.activeElement as Element,
        );
        const item = this.items()[index];
        if (item) this.choose(item);
        return;
      }
      case 'Escape':
      case 'Tab':
        event.preventDefault();
        this.close();
        return;
    }
  }

  protected onOutside(event: Event): void {
    const el = this.menu()?.nativeElement;
    if (!el || el.contains(event.target as Node)) return;
    this.close();
  }

  private close(): void {
    this.open.set(false);
    const opener = this.opener;
    this.opener = null;
    opener?.focus();
  }
}
