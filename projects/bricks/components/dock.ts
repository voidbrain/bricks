import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  DOCK_GAP,
  DOCK_MIN_HEIGHT,
  DOCK_WIDTH,
  foldForRoom,
  moveBefore,
  placePanels,
  repairArrangement,
  roomTaken,
  type DockArrangement,
  type DockFloat,
  type DockRoom,
} from './dock-arrangement';
import { clampFloatingPanel } from './floating-panel';
import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';
import { BxMenu, type MenuItem } from './menu';
import { PanelDrag, keyMove, readKept, writeKept } from './panel-parts';
import { BxResizeHandle } from './resize-handle';

/**
 * The dock's words; English defaults, the app passes its own. `{panel}` is the panel's heading, `{position}` and
 * `{count}` its place in the column, `{size}` a width or height in px.
 */
export interface DockLabels {
  /** The grip: a button that opens the panel's menu. */
  arrange: string;
  up: string;
  down: string;
  float: string;
  dock: string;
  taller: string;
  shorter: string;
  wider: string;
  narrower: string;
  reset: string;
  close: string;
  /** The names of the resize handles. */
  width: string;
  panelWidth: string;
  panelHeight: string;
  /** After a floating panel's summary. */
  floating: string;
  /** The marked place a dragged panel drops into. */
  drop: string;
  /** What a screen reader says of a title after its name. */
  dockedHint: string;
  floatingHint: string;
  /** Results, announced. */
  moved: string;
  floated: string;
  docked: string;
  resized: string;
  /** `{panel}` lists the headings. */
  madeRoom: string;
  wasReset: string;
}

const ENGLISH: DockLabels = {
  arrange: 'Arrange {panel}',
  up: 'Move up',
  down: 'Move down',
  float: 'Float over the page',
  dock: 'Put back in the column',
  taller: 'Taller',
  shorter: 'Shorter',
  wider: 'Wider',
  narrower: 'Narrower',
  reset: 'Reset all panels',
  close: 'Close {panel}',
  width: 'Column width',
  panelWidth: '{panel} width',
  panelHeight: '{panel} height',
  floating: 'floating',
  drop: 'Drop here: {panel} snaps back',
  dockedHint: 'Up and down arrow keys move the panel in the column.',
  floatingHint: 'Arrow keys move the panel, with Shift in larger steps.',
  moved: '{panel} moved to position {position} of {count}.',
  floated: '{panel} floats over the page.',
  docked: '{panel} is back in the column, position {position} of {count}.',
  resized: '{panel}: {size} pixels.',
  madeRoom: '{panel} folded to make room.',
  wasReset: 'Panels are back as they were at first.',
};

/** An open panel shows at least this much of a longer content before other panels fold (px). */
const OPEN_ROOM = 200;
/** A panel dragged this close to the column (px) drops into it. */
const SNAP = 48;
/** A floating panel is as tall as its content, up to this share of the window, until the reader resizes it. */
const FLOAT_SHARE = 0.7;
/** What a menu choice adds to or takes from a size (px). */
const SIZE_STEP = 48;

/** A panel as laid out: its bar (borders included), its height now and its height with all its content (px). */
interface DockMeasure {
  readonly bar: number;
  readonly height: number;
  readonly natural: number;
}

/** What a move puts back after the render: the focus on a part of a panel, and where things were scrolled. */
interface DockPlace {
  readonly focus: HTMLElement | null;
  readonly scrolled: readonly { el: Element; top: number; left: number }[];
}

/**
 * F-056-T05: one panel of a `bx-dock`, its content in the template:
 * `<ng-template bxDockPanel="calendar" heading="Calendar" summary="Week">`. The id is a fixed name (`step`, not the
 * step's own id): the reader's arrangement is kept under it. A `closable` panel that appears is opened on top.
 */
@Directive({ selector: 'ng-template[bxDockPanel]' })
export class BxDockPanel {
  readonly id = input.required<string>({ alias: 'bxDockPanel' });
  readonly heading = input.required<string>();
  /** A few words after the heading, readable while the panel is folded. */
  readonly summary = input('');
  /** Gives the panel a close button (and Escape inside it); the app removes the panel on `closed`. */
  readonly closable = input(false, { transform: booleanAttribute });
  /** The panel takes the column's free height; mark one. */
  readonly fill = input(false, { transform: booleanAttribute });
  /** Folded to one line until the reader opens it. */
  readonly folded = input(false, { transform: booleanAttribute });
  /** A small control for the bar (`Week ▾`), shown while the panel is open in place of the summary. */
  readonly control = input<TemplateRef<unknown> | null>(null);
  readonly closed = output<void>();
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

let nextDockId = 0;

/**
 * F-056-T05 (owner 2026-12-22, for 𖣂 NERV's River page): a column of panels beside the page's content. A click on a
 * panel's title folds it to one line; dragged by its bar it moves in the column, or floats over the page until it is
 * dropped near the column again. The column and each panel resize at their edges, and the grip opens a menu with the
 * same actions, so nothing needs a drag. The column's box is `--bx-dock-height` tall whatever it holds: opening a
 * panel never moves the content beside it; when room is short other panels fold. With a `storageKey` the arrangement
 * is kept in localStorage. On a phone the app shows a panel's content its own way instead of drawing the dock.
 */
@Component({
  selector: 'bx-dock',
  imports: [BxIcon, BxIconButton, BxMenu, BxResizeHandle, NgTemplateOutlet],
  host: {
    '(window:resize)': 'view.set(viewSize())',
    '(document:keydown.escape)': 'cancelDrag($event)',
  },
  template: `
    <div class="bx-dock" role="group" tabindex="-1" [attr.aria-label]="label()" [style.inline-size.px]="width()">
      <div
        class="bx-dock-width"
        [bxResizeHandle]="width()"
        edge="start"
        [min]="limits.min"
        [max]="maxWidth()"
        [attr.aria-label]="words().width"
        (resized)="arrange({ width: $event })"
      ></div>
      <div class="bx-dock-list">
        @for (row of rows(); track row.id) {
          @if (drop()?.before === row.id) {
            <ng-container [ngTemplateOutlet]="dropPlace" />
          }
          <div
            role="group"
            class="bx-dock-panel"
            [class.bx-dock-open]="row.open"
            [class.bx-dock-floating]="row.over"
            [class.bx-dock-front]="row.id === front()"
            [class.bx-dock-fill]="row.fill"
            [class.bx-dock-sized]="row.basis !== null"
            [attr.data-panel]="row.id"
            [attr.aria-labelledby]="uid + row.id"
            [style.left.px]="row.over?.x"
            [style.top.px]="row.over?.y"
            [style.inline-size.px]="row.over?.width"
            [style.block-size.px]="row.open ? row.over?.height : null"
            [style.max-block-size.px]="row.cap"
            [style.flex-basis.px]="row.basis"
            [style.min-block-size.px]="row.over || !row.open ? null : row.need"
            (keydown.escape)="escape($event, row)"
            (focusin)="focusIn($event, row.id)"
            (focusout)="focusOut($event)"
          >
            <div
              class="bx-dock-bar"
              (pointerdown)="dragStart($event, row)"
              (pointermove)="dragMove($event, row)"
              (pointerup)="dragEnd($event, row)"
              (pointercancel)="dragCancel($event)"
            >
              <button
                type="button"
                class="bx-dock-grip"
                aria-haspopup="menu"
                [attr.aria-expanded]="menuOpen() && menuFor() === row.id"
                [attr.aria-label]="say('arrange', row)"
                (click)="openMenu($event, row)"
              >
                <bx-icon name="grip" />
              </button>
              <button
                type="button"
                class="bx-dock-title"
                [attr.aria-expanded]="row.open"
                [attr.aria-controls]="uid + row.id + '-body'"
                [attr.aria-describedby]="uid + (row.floating ? 'floating' : 'docked')"
                [title]="row.tip"
                (click)="toggle(row)"
                (keydown)="key($event, row)"
              >
                <span class="bx-dock-heading" [id]="uid + row.id">{{ row.panel.heading() }}</span
                >&ngsp;<span class="bx-dock-summary">{{ row.summary }}</span>
              </button>
              @if (row.control; as control) {
                <span class="bx-dock-control"><ng-container [ngTemplateOutlet]="control" /></span>
              }
              <bx-icon [name]="row.open ? 'chevron-down' : 'chevron-right'" />
              @if (row.panel.closable()) {
                <bx-icon-button
                  icon="close"
                  size="sm"
                  [label]="say('close', row)"
                  (pressed)="close(row)"
                />
              }
            </div>
            <div
              class="bx-dock-body"
              [id]="uid + row.id + '-body'"
              [hidden]="!row.open"
              [attr.tabindex]="row.scrolls ? 0 : null"
              [attr.role]="row.scrolls ? 'group' : null"
              [attr.aria-labelledby]="row.scrolls ? uid + row.id : null"
            >
              <div class="bx-dock-content">
                <ng-container [ngTemplateOutlet]="row.panel.template" />
              </div>
            </div>
            @if (row.open) {
              <div
                class="bx-dock-height"
                [bxResizeHandle]="row.height"
                edge="bottom"
                [min]="minHeight"
                [max]="row.maxHeight"
                [attr.aria-label]="say('panelHeight', row)"
                (resized)="setHeight(row, $event)"
              ></div>
              @if (row.floating; as float) {
                <div
                  class="bx-dock-side"
                  [bxResizeHandle]="float.width"
                  edge="end"
                  [min]="limits.min"
                  [max]="maxFloatWidth()"
                  [attr.aria-label]="say('panelWidth', row)"
                  (resized)="setWidth(row, $event)"
                ></div>
              }
            }
          </div>
        }
        @if (drop()?.before === null) {
          <ng-container [ngTemplateOutlet]="dropPlace" />
        }
      </div>
    </div>
    <ng-template #dropPlace>
      <div class="bx-dock-drop" aria-hidden="true">{{ dropText() }}</div>
    </ng-template>
    <bx-menu
      class="bx-dock-menu"
      [items]="menuItems()"
      [anchor]="menuAnchor()"
      [label]="menuName()"
      [(open)]="menuOpen"
      (chosen)="choose($event)"
    />
    <span hidden [id]="uid + 'docked'">{{ words().dockedHint }}</span>
    <span hidden [id]="uid + 'floating'">{{ words().floatingHint }}</span>
    <div class="bx-sr-only bx-dock-said" role="status" aria-live="polite">{{ announcement() }}</div>
    <div class="bx-sr-only bx-dock-room" role="status" aria-live="polite">{{ roomNews() }}</div>
  `,
  styles: `
    /* The gutter holds the width handle, so the dock never covers the content beside it. */
    :host {
      display: block;
      flex: none;
      inline-size: max-content;
      block-size: var(--bx-dock-height);
      padding-inline-start: var(--bx-space-4);
      box-sizing: border-box;
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    .bx-dock {
      position: relative;
      block-size: 100%;
    }
    .bx-dock-list {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-2);
      block-size: 100%;
      overflow: hidden auto;
    }
    .bx-dock-panel {
      display: flex;
      flex-direction: column;
      flex: none;
      box-sizing: border-box;
      min-inline-size: 0;
      position: relative;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
    }
    /* A height the reader set gives way last: the others shrink to their least height first. */
    .bx-dock-open {
      flex: 0 1000 auto;
    }
    .bx-dock-open.bx-dock-fill {
      flex-grow: 1;
    }
    .bx-dock-open.bx-dock-sized {
      flex-shrink: 1;
    }
    .bx-dock-front.bx-dock-open,
    .bx-dock-floating {
      border-color: var(--bx-accent);
    }
    .bx-dock-floating {
      position: fixed;
      z-index: 15;
      max-inline-size: 100vw;
      max-block-size: 100dvh;
      box-shadow: 0 8px 24px color-mix(in srgb, var(--bx-surface-sunken) 60%, transparent);
    }
    .bx-dock-floating.bx-dock-front {
      z-index: 16;
    }
    .bx-dock-menu {
      --bx-combobox-popover-z: 17;
    }
    .bx-dock-bar {
      position: relative;
      display: flex;
      align-items: center;
      flex: none;
      gap: var(--bx-space-2);
      min-block-size: 28px;
      padding-inline-end: var(--bx-space-1);
      --bx-icon-size: 12px;
      border-radius: inherit;
      background: color-mix(in srgb, var(--bx-text) 4%, var(--bx-surface-raised));
      cursor: grab;
      touch-action: none;
      user-select: none;
    }
    .bx-dock-open .bx-dock-bar {
      border-block-end: var(--bx-line-width) solid var(--bx-border);
      border-end-start-radius: 0;
      border-end-end-radius: 0;
    }
    .bx-dock-grip,
    .bx-dock-title {
      display: flex;
      align-items: center;
      min-block-size: 28px;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      cursor: inherit;
    }
    .bx-dock-grip {
      flex: none;
      justify-content: center;
      inline-size: 24px;
      margin-inline-end: calc(-1 * var(--bx-space-2));
      color: var(--bx-text-muted);
      --bx-icon-size: 14px;
    }
    .bx-dock-title {
      gap: var(--bx-space-2);
      min-inline-size: 0;
      border-radius: inherit;
      text-align: start;
      white-space: nowrap;
    }
    /* The whole bar presses the title, except the grip, the control and the close button above it. */
    .bx-dock-title::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
    }
    .bx-dock-grip,
    .bx-dock-control,
    .bx-dock-bar > bx-icon-button {
      position: relative;
      z-index: 1;
    }
    .bx-dock-control {
      flex: none;
      cursor: auto;
    }
    .bx-dock-bar > bx-icon {
      margin-inline-start: auto;
    }
    .bx-dock-grip:focus-visible,
    .bx-dock-title:focus-visible::after,
    .bx-dock-body:focus-visible,
    .bx-dock-width:focus-visible,
    .bx-dock-height:focus-visible,
    .bx-dock-side:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    /* Its ring goes round the whole bar, which it presses, and not through its words. */
    .bx-dock-title:focus-visible {
      outline: none;
    }
    .bx-dock-heading {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-dock-summary {
      flex: 1;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
    }
    .bx-dock-body {
      flex: 1;
      min-block-size: 0;
      overflow: auto;
    }
    /* A panel that scrolls keeps its scroll: at its end the page behind stays where it is. */
    .bx-dock-body[tabindex] {
      overscroll-behavior: contain;
    }
    .bx-dock-body[hidden] {
      display: none;
    }
    .bx-dock-content {
      display: flow-root;
      padding: var(--bx-space-2);
      overflow-wrap: anywhere;
    }
    .bx-dock-width,
    .bx-dock-height,
    .bx-dock-side {
      touch-action: none;
    }
    .bx-dock-width::before,
    .bx-dock-height::before {
      content: '';
      border-radius: var(--bx-radius-sm);
      background: var(--bx-border);
    }
    .bx-dock-width:hover::before,
    .bx-dock-height:hover::before {
      background: var(--bx-text-muted);
    }
    .bx-dock-width {
      position: absolute;
      inset-block: 0;
      inset-inline-start: calc(-1 * var(--bx-space-4));
      inline-size: var(--bx-space-4);
      display: grid;
      justify-content: center;
      cursor: col-resize;
    }
    .bx-dock-width::before {
      inline-size: 4px;
    }
    .bx-dock-height {
      flex: none;
      display: grid;
      place-content: center;
      block-size: 10px;
      cursor: row-resize;
    }
    .bx-dock-height::before {
      inline-size: 44px;
      block-size: 5px;
    }
    .bx-dock-side {
      position: absolute;
      inset-block: 28px 0;
      inset-inline-end: 0;
      inline-size: var(--bx-space-2);
      cursor: col-resize;
    }
    /* Over the dragged panel, so its words are always readable. */
    .bx-dock-drop {
      position: relative;
      z-index: 17;
      flex: none;
      display: grid;
      place-content: center;
      box-sizing: border-box;
      min-block-size: 54px;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: 2px dashed var(--bx-accent);
      border-radius: var(--bx-radius);
      background: color-mix(in srgb, var(--bx-accent) 8%, var(--bx-surface));
      color: var(--bx-accent);
      font-weight: var(--bx-font-weight-bold);
      text-align: center;
    }
  `,
})
export class BxDock {
  /** The column's name for screen readers. */
  readonly label = input.required<string>();
  /** The localStorage key the arrangement is kept under; empty keeps nothing. */
  readonly storageKey = input('');
  readonly labels = input<Partial<DockLabels>>({});

  protected readonly limits = DOCK_WIDTH;
  protected readonly minHeight = DOCK_MIN_HEIGHT;
  protected readonly uid = `bx-dock-${nextDockId++}-`;
  protected readonly words = computed<DockLabels>(() => ({ ...ENGLISH, ...this.labels() }));
  protected readonly announcement = signal('');
  private readonly panels = contentChildren(BxDockPanel);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** The kept arrangement with every panel placed; a closable panel that appears later opens on top, unfolded. */
  private readonly arrangement = linkedSignal<
    { key: string; panels: readonly { id: string; closable: boolean }[] },
    DockArrangement
  >({
    source: () => ({
      key: this.storageKey(),
      panels: this.panels().map((p) => ({ id: p.id(), closable: p.closable() })),
    }),
    computation: ({ key, panels }, previous) => {
      const same = previous?.source.key === key ? previous : undefined;
      const from = same?.value ?? repairArrangement(readKept(key));
      const opened = same ? this.opened(panels, same.source.panels) : [];
      return {
        ...from,
        order: placePanels(from.order, panels, opened),
        folded: { ...from.folded, ...Object.fromEntries(opened.map((id) => [id, false])) },
      };
    },
  });

  protected readonly view = signal(this.viewSize());
  private readonly measures = signal<{ room: number; panels: Record<string, DockMeasure> }>(
    { room: 0, panels: {} },
    { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) },
  );
  /** The panel last opened, unfolded, docked or dragged: it keeps its room and lies over other floating ones. */
  protected readonly front = signal<string | null>(null);
  /** The panel that holds the focus, or had it last: it never folds for room. */
  private readonly inUse = signal<string | null>(null);
  protected readonly roomNews = signal('');
  /** The panel being dragged, and the docked panel it would drop before (null: at the end). */
  private readonly lifted = signal<(DockFloat & { id: string }) | null>(null);
  protected readonly drop = signal<{ before: string | null } | null>(null);
  private readonly drag = new PanelDrag();

  protected readonly maxWidth = computed(() => {
    const half = Math.floor(this.view().width / 2);
    return half ? Math.max(DOCK_WIDTH.min, Math.min(DOCK_WIDTH.max, half)) : DOCK_WIDTH.max;
  });
  protected readonly maxFloatWidth = computed(() => Math.max(DOCK_WIDTH.min, this.view().width));
  protected readonly width = computed(() => Math.min(this.arrangement().width, this.maxWidth()));

  private readonly claims = computed(() => {
    const byId = new Map(this.panels().map((p) => [p.id(), p]));
    const { order, folded, heights } = this.arrangement();
    const { panels: measures } = this.measures();
    return order.flatMap((id): (DockRoom & { panel: BxDockPanel })[] => {
      const panel = byId.get(id);
      if (!panel) return [];
      const m = measures[id];
      const bar = m?.bar ?? 0;
      return [
        {
          id,
          panel,
          bar,
          need: Math.min(heights[id] ?? m?.natural ?? 0, bar + OPEN_ROOM),
          open: !(folded[id] ?? panel.folded()),
          closable: panel.closable(),
          fill: panel.fill() && heights[id] === undefined,
        },
      ];
    });
  });

  /** The docked panels folded for room, not by the reader. */
  private readonly short = linkedSignal<
    { docked: readonly DockRoom[]; room: number; keep: readonly (string | null)[] },
    ReadonlySet<string>
  >({
    source: () => ({
      docked: this.claims().filter((c) => !this.arrangement().floats[c.id]),
      room: this.measures().room,
      keep: [this.front(), this.inUse()],
    }),
    computation: ({ docked, room, keep }, previous) =>
      foldForRoom(docked, room, keep, previous?.value),
  });

  protected readonly rows = computed(() => {
    const claims = this.claims();
    const { heights, floats } = this.arrangement();
    const { room, panels: measures } = this.measures();
    const lifted = this.lifted();
    const view = this.view();
    const short = this.short();
    const fitted = claims
      .filter((c) => !floats[c.id])
      .map((c) => ({ ...c, open: c.open && !short.has(c.id) }));
    return claims.map((claim) => {
      const { id, panel } = claim;
      const kept = floats[id];
      const height = measures[id]?.height ?? 0;
      const floating = kept ? this.inView(kept, claim) : null;
      const open = claim.open && (!!kept || !short.has(id));
      const others = fitted.filter((c) => c.id !== id);
      /** Where it lies over the page, dragged or floating. */
      const over: DockFloat | null = lifted?.id === id ? lifted : floating;
      const control = open ? panel.control() : null;
      return {
        ...claim,
        open,
        height,
        floating,
        control,
        /** Longer than it shows: the keyboard needs a stop to scroll it. */
        scrolls: open && (measures[id]?.natural ?? 0) > height + 1,
        over,
        /** Never past the window's bottom; short of it while the reader has not resized a floating panel. */
        cap:
          over && view.height
            ? Math.floor(
                Math.min(view.height - over.y, over.height ? Infinity : view.height * FLOAT_SHARE),
              )
            : null,
        basis: kept || !open ? null : (heights[id] ?? null),
        maxHeight: Math.max(
          DOCK_MIN_HEIGHT,
          Math.floor(floating ? view.height - floating.y : room - roomTaken(others) - DOCK_GAP),
        ),
        tip: [panel.heading(), panel.summary()].filter(Boolean).join(' · '),
        summary: [control ? '' : panel.summary(), ...(floating ? [this.words().floating] : [])]
          .filter(Boolean)
          .join(' · '),
      };
    });
  });

  protected readonly menuOpen = signal(false);
  protected readonly menuFor = signal<string | null>(null);
  protected readonly menuAnchor = signal<HTMLElement | null>(null);
  private readonly menuRow = computed(() => this.rows().find((r) => r.id === this.menuFor()));
  protected readonly menuName = computed(() => {
    const row = this.menuRow();
    return row ? this.say('arrange', row) : '';
  });
  protected readonly menuItems = computed<readonly MenuItem[]>(() => {
    const row = this.menuRow();
    if (!row) return [];
    const words = this.words();
    const at = this.docked().indexOf(row.id);
    const width = row.floating?.width ?? this.width();
    const item = (value: keyof DockLabels, disabled = false) => ({
      value,
      label: words[value],
      disabled,
    });
    return [
      item('up', at < 1),
      item('down', at < 0 || at === this.docked().length - 1),
      item(row.floating ? 'dock' : 'float'),
      item('taller', !row.open || row.height >= row.maxHeight),
      item('shorter', !row.open || row.height <= DOCK_MIN_HEIGHT),
      item('wider', width >= (row.floating ? this.maxFloatWidth() : this.maxWidth())),
      item('narrower', width <= DOCK_WIDTH.min),
      item('reset'),
    ];
  });

  private known: readonly { id: string; closable: boolean }[] | null = null;
  /** What had the focus before each panel did. */
  private readonly openers = new Map<string, HTMLElement>();
  private place: DockPlace | null = null;
  /** The panels folded for room when last announced; null until the column is measured. */
  private announced: ReadonlySet<string> | null = null;
  private readonly sizes =
    typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this.measure());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sizes?.disconnect());
    afterRenderEffect(() => {
      const panels = this.panels().map((p) => ({ id: p.id(), closable: p.closable() }));
      untracked(() => this.follow(panels));
    });
    afterRenderEffect(() => {
      this.arrangement();
      // Now, not at the next frame: a panel opened where room is short never pushes the others out of sight.
      this.measure();
      const place = this.place;
      this.place = null;
      if (!place) return;
      for (const { el, top, left } of place.scrolled) el.scrollTo({ top, left });
      place.focus?.focus({ preventScroll: true });
    });
    afterRenderEffect(() => {
      const short = this.short();
      const { room } = this.measures();
      untracked(() => this.announceRoom(short, room));
    });
  }

  /**
   * Opens a panel the app has already given: unfolds it, brings it to the front and focuses it. For a click on another
   * step while the step's panel is there; a closable panel that just appears does all this by itself.
   */
  show(id: string): void {
    if (!this.known?.some((p) => p.id === id)) return;
    this.front.set(id);
    this.keepPlace(id, '.bx-dock-title');
    this.arrange({ folded: { ...this.arrangement().folded, [id]: false } });
  }

  /** Puts every panel back as the app first gave it, and forgets what was kept. */
  reset(): void {
    this.front.set(null);
    this.place ??= { focus: null, scrolled: this.scrolled() };
    const fresh = repairArrangement(null);
    writeKept(this.storageKey(), fresh);
    this.arrangement.set({ ...fresh, order: placePanels([], this.known ?? [], []) });
    this.announcement.set(this.words().wasReset);
  }

  protected arrange(change: Partial<DockArrangement>): void {
    this.arrangement.update((a) => ({ ...a, ...change }));
    writeKept(this.storageKey(), this.arrangement());
  }

  protected toggle(row: DockRow): void {
    if (this.drag.endsDrag()) return;
    if (!row.open) this.front.set(row.id);
    this.arrange({ folded: { ...this.arrangement().folded, [row.id]: row.open } });
  }

  protected close(row: DockRow): void {
    // Safari does not focus a clicked button: the panel being closed is the one in use all the same.
    this.inUse.set(row.id);
    row.panel.closed.emit();
  }

  protected escape(event: Event, row: DockRow): void {
    // During a drag it only cancels the drag, which the document's handler does.
    if (event.defaultPrevented || this.lifted() || !row.panel.closable()) return;
    event.preventDefault();
    this.close(row);
  }

  protected key(event: KeyboardEvent, row: DockRow): void {
    if (row.floating) {
      const to = keyMove(event, row.floating);
      if (!to) return;
      event.preventDefault();
      this.setFloat(row, this.inView({ ...row.floating, ...to }, row));
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.moveBy(row, event.key === 'ArrowUp' ? -1 : 1, '.bx-dock-title');
    }
  }

  protected openMenu(event: Event, row: DockRow): void {
    if (this.drag.endsDrag()) return;
    this.menuFor.set(row.id);
    this.menuAnchor.set(event.currentTarget as HTMLElement);
    this.menuOpen.set(true);
  }

  protected choose(choice: string): void {
    const row = this.menuRow();
    if (!row) return;
    const taller = (by: number) =>
      this.setHeight(
        row,
        Math.max(DOCK_MIN_HEIGHT, Math.min(row.maxHeight, row.height + by)),
        true,
      );
    switch (choice as keyof DockLabels) {
      case 'up':
        return this.moveBy(row, -1, '.bx-dock-grip');
      case 'down':
        return this.moveBy(row, 1, '.bx-dock-grip');
      case 'float':
        return this.floatBeside(row);
      case 'dock':
        return this.putIn(row, this.below(row.id));
      case 'taller':
        return taller(SIZE_STEP);
      case 'shorter':
        return taller(-SIZE_STEP);
      case 'wider':
        return this.widen(row, SIZE_STEP);
      case 'narrower':
        return this.widen(row, -SIZE_STEP);
      case 'reset':
        this.keepPlace(row.id, '.bx-dock-grip');
        return this.reset();
    }
  }

  protected setHeight(row: DockRow, height: number, announce = false): void {
    if (row.floating) this.setFloat(row, { ...row.floating, height });
    else this.arrange({ heights: { ...this.arrangement().heights, [row.id]: height } });
    if (announce) this.tell('resized', row, { size: height });
  }

  protected setWidth(row: DockRow, width: number): void {
    if (row.floating) this.setFloat(row, { ...row.floating, width });
    else this.arrange({ width });
  }

  private widen(row: DockRow, by: number): void {
    const max = row.floating ? this.maxFloatWidth() : this.maxWidth();
    const now = row.floating?.width ?? this.width();
    const width = Math.max(DOCK_WIDTH.min, Math.min(max, now + by));
    this.setWidth(row, width);
    this.tell('resized', row, { size: width });
  }

  protected dragStart(event: PointerEvent, row: DockRow): void {
    if ((event.target as Element).closest('bx-icon-button, .bx-dock-control')) return;
    const { left, top } = this.part(row.id)!.getBoundingClientRect();
    this.drag.start(event, { x: left, y: top });
  }

  protected dragMove(event: PointerEvent, row: DockRow): void {
    const to = this.drag.move(event);
    if (!to) return;
    const size = this.lifted() ?? this.part(row.id)!.getBoundingClientRect();
    const { width, height } = size as { width: number; height: number };
    this.front.set(row.id);
    // Held at the height it has; dropped, it takes its content's or the one the reader gave it.
    const place = this.inView({ ...this.resized(row), ...to, width }, row);
    this.lifted.set({ ...place, id: row.id, height });
    this.drop.set(this.dropAt(event, row.id));
  }

  protected dragEnd(event: PointerEvent, row: DockRow): void {
    const lifted = this.lifted();
    const drop = this.drop();
    if (!this.drag.end(event) || !lifted) return;
    this.putDown();
    if (drop) {
      this.keepPlace(row.id, '.bx-dock-title');
      return this.putIn(row, drop.before);
    }
    const { x, y, width } = lifted;
    this.setFloat(row, { ...this.resized(row), x, y, width });
    if (!row.floating) this.tell('floated', row);
  }

  protected dragCancel(event: PointerEvent): void {
    this.drag.cancel(event);
    this.putDown();
  }

  /** Escape, wherever the focus is: the panel goes back to where it was. */
  protected cancelDrag(event: Event): void {
    if (!this.lifted()) return;
    event.preventDefault();
    this.drag.abort();
    this.putDown();
  }

  private putDown(): void {
    this.lifted.set(null);
    this.drop.set(null);
  }

  /** Where in the column a drag at this point drops; null when it is not near the column. */
  private dropAt(event: PointerEvent, id: string): { before: string | null } | null {
    const box = this.host.querySelector('.bx-dock')!.getBoundingClientRect();
    if (
      event.clientX < box.left - SNAP ||
      event.clientX > box.right + SNAP ||
      event.clientY < box.top - SNAP ||
      event.clientY > box.bottom + SNAP
    )
      return null;
    const before = this.docked().find((other) => {
      if (other === id) return false;
      const { top, height } = this.part(other)!.getBoundingClientRect();
      return event.clientY < top + height / 2;
    });
    return { before: before ?? null };
  }

  /** The ids of the docked panels, from the top. */
  private docked(): readonly string[] {
    return this.rows()
      .filter((r) => !r.floating)
      .map((r) => r.id);
  }

  /** The docked panel under `id` in the order: where a floating panel goes back. */
  private below(id: string): string | null {
    const ids = this.rows().map((r) => r.id);
    const docked = this.docked();
    return ids.slice(ids.indexOf(id) + 1).find((other) => docked.includes(other)) ?? null;
  }

  private moveBy(row: DockRow, by: 1 | -1, focus: string): void {
    const docked = this.docked();
    const at = docked.indexOf(row.id);
    if (at + by < 0 || at + by >= docked.length) return;
    this.keepPlace(row.id, focus);
    this.putIn(row, docked[by < 0 ? at - 1 : at + 2] ?? null);
  }

  /** Docks the panel before another one (null: at the end) and says where it is. */
  private putIn(row: DockRow, before: string | null): void {
    const { [row.id]: was, ...floats } = this.arrangement().floats;
    this.front.set(row.id);
    this.arrange({ floats, order: moveBefore(this.arrangement().order, row.id, before) });
    const docked = this.docked();
    this.tell(was ? 'docked' : 'moved', row, {
      position: docked.indexOf(row.id) + 1,
      count: docked.length,
    });
  }

  private floatBeside(row: DockRow): void {
    const { left, top } = this.part(row.id)!.getBoundingClientRect();
    const width = this.width();
    this.front.set(row.id);
    const place = { ...this.resized(row), x: left - width - SNAP, y: top, width };
    this.setFloat(row, this.inView(place, row));
    this.tell('floated', row);
  }

  private setFloat(row: DockRow, float: DockFloat): void {
    this.arrange({ floats: { ...this.arrangement().floats, [row.id]: float } });
  }

  /** The height the reader gave the panel, if any. */
  private resized(row: DockRow): { height?: number } {
    const height = row.floating ? row.floating.height : this.arrangement().heights[row.id];
    return height === undefined ? {} : { height };
  }

  /** A floating panel brought inside the window; one the reader has not resized may end at its bottom edge. */
  private inView(float: DockFloat, { open, need, bar }: DockRoom): DockFloat {
    const view = this.view();
    const width = view.width ? Math.min(float.width, view.width) : float.width;
    const height = open ? (float.height ?? need) : bar;
    return { ...float, width, ...clampFloatingPanel(float, { width, height }, view) };
  }

  protected viewSize(): { width: number; height: number } {
    const { clientWidth: width, clientHeight: height } = document.documentElement;
    return { width, height };
  }

  protected say(word: keyof DockLabels, row: DockRow, values: Record<string, number> = {}): string {
    // The heading last, through a function: its own text is never read as a placeholder.
    return Object.entries(values)
      .reduce((text, [name, v]) => text.replaceAll(`{${name}}`, String(v)), this.words()[word])
      .replaceAll('{panel}', () => row.panel.heading());
  }

  private tell(word: keyof DockLabels, row: DockRow, values?: Record<string, number>): void {
    this.announcement.set(this.say(word, row, values));
  }

  protected dropText(): string {
    const row = this.rows().find((r) => r.id === this.lifted()?.id);
    return row ? this.say('drop', row) : '';
  }

  protected focusIn(event: FocusEvent, id: string): void {
    this.inUse.set(id);
    const from = event.relatedTarget;
    if (!(from instanceof HTMLElement) || this.part(id)!.contains(from)) return;
    // Walking between panels does not change who opened one.
    if (!this.host.contains(from) || !this.openers.has(id)) this.openers.set(id, from);
  }

  protected focusOut(event: FocusEvent): void {
    // Without a target the panel may be going away with the focus in it.
    if (event.relatedTarget) this.inUse.set(null);
  }

  /** Before the page's elements change order, which drops the focus and scroll positions. */
  private keepPlace(id: string, part: string): void {
    this.place = { focus: this.part(id, part), scrolled: this.scrolled() };
  }

  private scrolled(): DockPlace['scrolled'] {
    return [...this.host.querySelectorAll('.bx-dock-list, .bx-dock-panel *')]
      .filter((el) => el.scrollTop || el.scrollLeft)
      .map((el) => ({ el, top: el.scrollTop, left: el.scrollLeft }));
  }

  private announceRoom(short: ReadonlySet<string>, room: number): void {
    const before = this.announced;
    if (!room) return;
    this.announced = short;
    if (!before) return;
    const folded = this.claims().filter((c) => short.has(c.id) && !before.has(c.id));
    const names = folded.map((c) => c.panel.heading()).join(', ');
    // Emptied when one opens again, so the same words are announced the next time.
    if (names || [...before].some((id) => !short.has(id)))
      this.roomNews.set(names && this.words().madeRoom.replaceAll('{panel}', () => names));
  }

  private opened(
    now: readonly { id: string; closable: boolean }[],
    before: readonly { id: string }[],
  ): string[] {
    return now.filter((p) => p.closable && !before.some((b) => b.id === p.id)).map((p) => p.id);
  }

  /** After the panels changed: focus one the app opened, give the focus back for one that closed. */
  private follow(panels: readonly { id: string; closable: boolean }[]): void {
    const before = this.known;
    this.known = panels;
    this.sizes?.disconnect();
    for (const el of this.host.querySelectorAll('.bx-dock-list, .bx-dock-panel, .bx-dock-content'))
      this.sizes?.observe(el);
    if (!panels.some((p) => p.id === this.lifted()?.id)) this.putDown();
    if (!before) return;
    const [opened] = this.opened(panels, before);
    if (opened) {
      this.front.set(opened);
      this.part(opened, '.bx-dock-title')?.focus({ preventScroll: true });
      return;
    }
    const closed = this.inUse();
    if (closed === null || panels.some((p) => p.id === closed)) return;
    this.inUse.set(null);
    const active = document.activeElement;
    if (!active || active === document.body) this.focusBack(this.openers.get(closed));
    this.openers.delete(closed);
  }

  /** The focus to what opened a closed panel; when that is gone or folded away, to a panel's title, never nowhere. */
  private focusBack(opener: HTMLElement | undefined): void {
    for (const el of [
      opener,
      opener?.closest('[data-panel]')?.querySelector<HTMLElement>('.bx-dock-title'),
      this.host.querySelector<HTMLElement>('.bx-dock-title'),
      this.host.querySelector<HTMLElement>('.bx-dock'),
    ]) {
      el?.focus({ preventScroll: true });
      if (el && document.activeElement === el) return;
    }
  }

  private measure(): void {
    const panels: Record<string, DockMeasure> = { ...untracked(this.measures).panels };
    for (const el of this.host.querySelectorAll<HTMLElement>('.bx-dock-panel')) {
      const id = el.dataset['panel']!;
      const tall = (part: string) =>
        el.querySelector(`.bx-dock-${part}`)?.getBoundingClientRect().height ?? 0;
      const bar = Math.ceil(tall('bar') + el.offsetHeight - el.clientHeight);
      // Never from the height it has now: what it needs would then follow what it got.
      const content = tall('content');
      panels[id] = {
        bar,
        height: el.offsetHeight,
        natural: content ? Math.ceil(bar + content + tall('height')) : (panels[id]?.natural ?? 0),
      };
    }
    this.measures.set({ room: this.host.querySelector('.bx-dock-list')!.clientHeight, panels });
  }

  /** A panel's element, or a part of it. */
  private part(id: string, part = ''): HTMLElement | null {
    return this.host.querySelector(`[data-panel="${CSS.escape(id)}"] ${part}`);
  }
}

type DockRow = ReturnType<BxDock['rows']>[number];
