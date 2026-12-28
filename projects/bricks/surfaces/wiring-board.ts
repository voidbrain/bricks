import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  BxButton,
  BxCard,
  BxDisclosure,
  BxIcon,
  BxIconButton,
  BxToolbar,
} from '@voidbrain/bricks/components';
import {
  applyBoardOps,
  boardProps,
  type BoardItem,
  type BoardOp,
  type BoardPad,
  type BoardSide,
  type BoardSurface,
  BOARD_SIDES,
  WIRE_KINDS,
  WIRING_TONES,
  type WiringTone,
} from '@voidbrain/bricks/contract';
import { padPoint, type Point } from './board-lines';
import { distanceTo, halfway, partName, wiringLanes } from './wiring-lanes';
import { ZOOMS, ZOOM_START, boardExtent, boardViewBox, type Extent } from './board-view';

/** The wiring board's words; English defaults, the consumer passes its own. */
export interface WiringBoardLabels {
  part: string;
  note: string;
  pads: string;
  pad: string;
  of: string;
  addPart: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  labelField: string;
  wiringList: string;
  wires: string;
  noWires: string;
  addPad: string;
  padPart: string;
  padSide: string;
  padLabel: string;
  addWire: string;
  wireFrom: string;
  wireTo: string;
  removePad: string;
  removeWire: string;
  n: string;
  s: string;
  e: string;
  w: string;
  instructions: string;
  readOnlyInstructions: string;
  invalid: string;
  /** F-090-T02: the legend's name, each kind's words, "to" between a wire's two pads, and the word before a warning. */
  legend: string;
  plus: string;
  ground: string;
  signal: string;
  motor: string;
  unsure: string;
  to: string;
  warning: string;
  /** F-090-T03: the line above the board before a wire is picked, on a read-only board and on one the owner edits. */
  pickWireOrPad: string;
  pickWire: string;
  /** F-043-T04: the marks' legend, each tone in words, and the form that sets one. */
  tones: string;
  toneOk: string;
  toneWarn: string;
  toneDanger: string;
  toneInfo: string;
  setTone: string;
  toneOf: string;
  tone: string;
  noTone: string;
}

const ENGLISH: WiringBoardLabels = {
  part: 'Part',
  note: 'Note',
  pads: 'pads',
  pad: 'Pad',
  of: 'of',
  addPart: 'Add part',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  resetView: 'Reset view',
  labelField: 'Label',
  wiringList: 'Wiring list',
  wires: 'Wires',
  noWires: 'No wires yet',
  addPad: 'Add pad',
  padPart: 'Part',
  padSide: 'Side',
  padLabel: 'Pad label',
  addWire: 'Add wire',
  wireFrom: 'From pad',
  wireTo: 'To pad',
  removePad: 'Remove pad',
  removeWire: 'Remove wire',
  n: 'north',
  s: 'south',
  e: 'east',
  w: 'west',
  instructions:
    'Arrow keys move a part (Shift: further), Enter on a part edits its label. Enter or Space on a pad picks it, and on a pad of another part wires the two; Escape drops the pick. On the board itself, arrow keys pan. On a wire, arrow keys go to the next one, Enter or Space picks it and says its two ends, Escape lets go. The Wiring list under the board adds and removes pads and wires.',
  readOnlyInstructions:
    'On the board, left and right arrow keys pan. On a wire, arrow keys go to the next one, Enter or Space picks it and says its two ends, Escape lets go.',
  invalid: 'Invalid wiring board',
  legend: 'Kinds of wire',
  plus: 'Plus',
  ground: 'Ground',
  signal: 'Signal and data',
  motor: 'Motor phase',
  unsure: 'Not sure',
  to: 'to',
  warning: 'Warning',
  pickWireOrPad: 'Pick a wire or a pad to see both ends.',
  pickWire: 'Pick a wire to see both ends.',
  tones: 'Marks',
  toneOk: 'Good',
  toneWarn: 'To check',
  toneDanger: 'Damaged',
  toneInfo: 'Good to know',
  setTone: 'Set mark',
  toneOf: 'Part, pad or wire',
  tone: 'Mark',
  noTone: 'None',
};

/** F-043-T04: each tone's sign, so its colour is never the only cue, and its word. */
const TONE_SIGN: Record<WiringTone, string> = { ok: '✓', warn: '?', danger: '×', info: 'i' };
const TONE_WORD = {
  ok: 'toneOk',
  warn: 'toneWarn',
  danger: 'toneDanger',
  info: 'toneInfo',
} as const satisfies Record<WiringTone, keyof WiringBoardLabels>;

type Props = BoardSurface['props'];
const STEP = 10;
const BIG_STEP = 50;
/** F-090-T03: how near a press is to the wire it picks, and how far it may move before it is a drag, in pixels. */
const REACH = { finger: 24, other: 8 };
const STILL = 6;
/** F-090-T01: the line a part's name stands on, from the top of its place. */
const NAME_BASE = 16;
/** F-090-T03: the room the view leaves around what the keyboard is on. */
const SHOWN = 16;
/** The room around a read-only drawing, and the most it is enlarged on a wide page. */
const EDGE = 10;
const LARGEST = 1.1;
const OUT: Record<BoardSide, Point> = {
  n: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  e: { x: 1, y: 0 },
  w: { x: -1, y: 0 },
};

/** F-090-T01: what a read-only board draws: its items, the names above its parts, its wires and a little room. */
function drawingExtent(items: readonly BoardItem[], wires: readonly Point[]): Extent {
  const [xs, ys] = [wires.map((p) => p.x), wires.map((p) => p.y)];
  const boxes = [...items, ...items.map(partName).filter((n) => n !== null)];
  const x = Math.min(...xs, ...items.map((i) => i.x)) - EDGE;
  const y = Math.min(...boxes.map((i) => i.y - EDGE / 2), ...ys.map((at) => at - EDGE));
  const right = Math.max(...xs, ...boxes.map((i) => i.x + i.w)) + EDGE;
  const bottom = Math.max(...ys, ...boxes.map((i) => i.y + i.h)) + EDGE;
  return { x, y, w: right - x, h: bottom - y };
}

/** A label's words inside a sentence. */
function small(words: string): string {
  return words.charAt(0).toLowerCase() + words.slice(1);
}

/** F-043-T04: where a wire's tone mark stands when a warning's mark has its middle: halfway along its first half. */
function markBeside(points: readonly Point[]): { tx: number; ty: number } {
  const middle = halfway(points);
  let n = 1;
  while (n < points.length - 1 && distanceTo(points.slice(n - 1, n + 1), middle) > 0.01) n++;
  const { x, y } = halfway([...points.slice(0, n), middle]);
  return { tx: x, ty: y };
}

/** The first `<prefix>-<n>` not in `used`. */
function freeId(used: Iterable<string>, prefix: string): string {
  const taken = new Set(used);
  let n = 1;
  while (taken.has(`${prefix}-${n}`)) n++;
  return `${prefix}-${n}`;
}

let nextWiringId = 0;

/**
 * `bx-wiring-board` (F-043-T03): a wiring diagram on the board engine of `bx-board-card` (one board rules and operations
 * family, `applyBoardOps(props, ops, 'wiring')`, the same zoom, pan and pad geometry helpers). Parts carry labelled pads
 * on their four sides; a wire joins a pad of one part to a pad of another and follows them when a part moves. The owner
 * edits by pointer (drag a part, drag the board to pan, press a pad then another) or by keys, and the Wiring list under
 * the board does every edit with plain form controls. Each edit is a validated `BoardOp` emitted as `changed`.
 * F-090-T01: a part's name stands outside its box (`partName`); a read-only board is as tall as its drawing (an editable one keeps
 * `--bx-board-height`), a finger on it scrolls the page, and it pans sideways only when zoomed in. F-090-T02: a wire may
 * carry a `kind` (each drawn with its own colour and line, named in a legend) and a `warning`, drawn in the danger tone
 * with a mark and written under the board. F-090-T03: each wire has its own lane; a press near one, or on its pad when
 * the board is read-only, or Enter on it picks it: the others fade and its two ends are said above the board.
 * F-043-T04: a part, a pad or a wire may carry a `tone`, a state such as damaged: a round mark with its own sign in the
 * tone's token, named in a legend, in the Wiring list and in the accessible name.
 */
@Component({
  selector: 'bx-wiring-board',
  imports: [BxCard, BxButton, BxDisclosure, BxIcon, BxIconButton, BxToolbar],
  template: `
    @let l = words();
    <bx-card [label]="title()">
      <h3 class="bx-wiring-board-title" [attr.aria-level]="headingLevel() === 3 ? null : headingLevel()">{{ title() }}</h3>
      @if (state(); as b) {
        <bx-toolbar class="bx-wiring-board-toolbar" [label]="title()">
          @if (!b.readOnly) {
            <bx-button size="sm" (pressed)="addPart()">{{ l.addPart }}</bx-button>
          }
          <bx-button size="sm" [disabled]="zoomAt() === zooms.length - 1" (pressed)="zoomBy(1)">
            {{ l.zoomIn }}
          </bx-button>
          <bx-button size="sm" [disabled]="zoomAt() === 0" (pressed)="zoomBy(-1)">{{ l.zoomOut }}</bx-button>
          <bx-button size="sm" (pressed)="resetView()">{{ l.resetView }}</bx-button>
        </bx-toolbar>
        @if (legend().length) {
          <ul class="bx-wiring-board-legend" [attr.aria-label]="l.legend">
            @for (kind of legend(); track kind) {
              <li>
                <svg viewBox="0 0 34 8" aria-hidden="true">
                  <path class="bx-wiring-board-wire" [attr.data-kind]="kind" d="M0 4H34" />
                </svg>
                {{ l[kind] }}
              </li>
            }
          </ul>
        }
        @if (toned().length) {
          <ul class="bx-wiring-board-legend bx-wiring-board-tones" [attr.aria-label]="l.tones">
            @for (t of toned(); track t) {
              <li>
                <span class="bx-wiring-board-tone-sign" aria-hidden="true" [attr.data-tone]="t">{{ sign[t] }}</span>
                {{ l[toneWord[t]] }}
              </li>
            }
          </ul>
        }
        @if (wires().length) {
          <p class="bx-wiring-board-picked" role="status" [attr.data-room]="longest()" [class.bx-wiring-board-muted]="!followed()">
            <span>{{ followed()?.said ?? (b.readOnly ? l.pickWireOrPad : l.pickWire) }}</span>
          </p>
        }
        @if (editing(); as e) {
          <label class="bx-wiring-board-label-edit">
            <span>{{ l.labelField }}</span>
            <input
              class="bx-wiring-board-label-field"
              type="text"
              maxlength="200"
              [value]="e.text"
              (input)="editing.set({ id: e.id, text: $any($event.target).value })"
              (keydown)="onLabelKey($event)"
            />
          </label>
        }
        <svg
          class="bx-wiring-board-board"
          [class.bx-wiring-board-drawing]="b.readOnly"
          [class.bx-wiring-board-following]="followed()"
          [style.aspect-ratio]="drawn()?.ratio"
          [style.max-block-size.px]="drawn()?.height"
          tabindex="0"
          role="group"
          [attr.aria-label]="title()"
          [attr.aria-describedby]="helpId"
          [attr.viewBox]="viewBox()"
          (focusin)="onFocus($event)"
          (keydown)="onBoardKey($event)"
          (pointerdown)="onBoardDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
          (pointercancel)="onPointerUp($event)"
        >
          <!-- F-043-T04: under every wire, so a tone never hides the lane beside it. -->
          @for (k of drawnWires(); track k.id) {
            @if (k.tone) {
              <path
                class="bx-wiring-board-wire-tone"
                aria-hidden="true"
                [attr.data-tone]="k.tone"
                [attr.data-followed]="k.id === followed()?.id ? '' : null"
                [attr.d]="k.d"
              />
            }
          }
          @for (k of drawnWires(); track k.id) {
            <path class="bx-wiring-board-halo" aria-hidden="true" [attr.d]="k.d" />
            <path
              class="bx-wiring-board-wire"
              role="button"
              [attr.tabindex]="k.id === stop() ? 0 : -1"
              [attr.aria-pressed]="k.id === followed()?.id"
              (focus)="wireStop.set(k.id)"
              (click)="onWireClick($event, k.id)"
              (keydown)="onWireKey($event, k.id)"
              [attr.data-wire-id]="k.id"
              [attr.data-kind]="k.kind"
              [attr.data-warning]="k.warning ? '' : null"
              [attr.aria-label]="k.name"
              [attr.d]="k.d"
            />
            @if (k.warning) {
              <g class="bx-wiring-board-warning-mark" aria-hidden="true" [attr.transform]="'translate(' + k.mx + ' ' + k.my + ')'">
                <path d="M0 -10L10 8H-10Z" />
                <text y="5" text-anchor="middle">!</text>
              </g>
            }
            @if (k.tone; as t) {
              <g
                class="bx-wiring-board-tone-mark bx-wiring-board-wire-mark"
                aria-hidden="true"
                [attr.data-tone]="t"
                [attr.transform]="'translate(' + k.tx + ' ' + k.ty + ')'"
              >
                <circle r="7" />
                <text y="4" text-anchor="middle">{{ sign[t] }}</text>
              </g>
            }
            @if (k.label) {
              <text class="bx-wiring-board-wire-label" [attr.x]="k.mx" [attr.y]="k.my - (k.tone ? 12 : 6)" text-anchor="middle" aria-hidden="true">
                {{ k.label }}
              </text>
            }
          }
          @for (i of b.items; track i.id) {
            <g
              class="bx-wiring-board-item"
              [class.bx-wiring-board-note]="i.kind === 'note'"
              [attr.data-board-id]="i.id"
              [attr.data-tone]="i.tone"
              [attr.role]="b.readOnly ? 'img' : 'button'"
              [attr.tabindex]="b.readOnly ? null : 0"
              [attr.aria-label]="name(i)"
              (keydown)="onPartKey($event, i)"
              (pointerdown)="onPartDown($event, i)"
            >
              <rect [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" rx="4" />
              @if (i.kind === 'note') {
                <text [attr.x]="i.x + i.w / 2" [attr.y]="i.y + i.h / 2 + 5" text-anchor="middle" aria-hidden="true">
                  {{ i.label }}
                </text>
              } @else {
                <!-- F-090-T01: outside the box, clear of its pads and their wires. -->
                <text class="bx-wiring-board-part-label" [attr.x]="nameOf(i).x" [attr.y]="nameOf(i).y + nameBase" aria-hidden="true">
                  {{ i.label }}
                </text>
              }
              @if (i.tone; as t) {
                <!-- On the corner, where no pad stands, and under a long name. -->
                <g
                  class="bx-wiring-board-tone-mark"
                  aria-hidden="true"
                  [attr.data-tone]="t"
                  [attr.transform]="'translate(' + (i.x + i.w) + ' ' + (i.y + 4) + ')'"
                >
                  <circle r="8" />
                  <text y="4" text-anchor="middle">{{ sign[t] }}</text>
                </g>
              }
            </g>
          }
          @for (p of pads(); track p.key) {
            <g
              class="bx-wiring-board-pad"
              [class.bx-wiring-board-end]="followed()?.pads.includes(p.key)"
              [attr.data-kind]="followed()?.pads.includes(p.key) ? followed()?.kind : null"
              [attr.data-pad]="p.key"
              [attr.data-tone]="p.pad.tone"
              [attr.role]="b.readOnly ? 'img' : 'button'"
              [attr.tabindex]="b.readOnly ? null : 0"
              [attr.aria-label]="p.name"
              [attr.aria-pressed]="b.readOnly ? null : picked() === p.key"
              (keydown)="onPadKey($event, p.part, p.pad)"
              (pointerdown)="onPadDown($event, p.part, p.pad)"
            >
              <circle [attr.cx]="p.x" [attr.cy]="p.y" [attr.r]="p.pad.tone ? 7 : 5" />
              @if (p.pad.tone; as t) {
                <text class="bx-wiring-board-pad-sign" [attr.x]="p.x" [attr.y]="p.y + 4" text-anchor="middle" aria-hidden="true">
                  {{ sign[t] }}
                </text>
              }
              <text class="bx-wiring-board-pad-label" [attr.x]="p.tx" [attr.y]="p.ty" [attr.text-anchor]="p.anchor" aria-hidden="true">
                {{ p.pad.label }}
              </text>
            </g>
          }
        </svg>
        <p class="bx-sr-only" [id]="helpId">{{ b.readOnly ? l.readOnlyInstructions : l.instructions }}</p>
        @if (warned().length) {
          <ul class="bx-wiring-board-warnings">
            @for (k of warned(); track k.id) {
              <li>
                <bx-icon name="warning" [label]="l.warning" />
                <span>{{ k.ends }}: {{ k.warning }}</span>
              </li>
            }
          </ul>
        }
        <bx-disclosure class="bx-wiring-board-wiring-panel" [summary]="l.wiringList">
          <ul class="bx-wiring-board-wiring-list">
            @for (i of parts(); track i.id) {
              <li>
                <strong>{{ i.label || i.id }}</strong
                >{{ i.tone ? ': ' + inWords(i.tone) : '' }}
                <ul>
                  @for (p of i.pads ?? []; track p.id) {
                    <li>
                      {{ p.label }} ({{ l[p.side] }}){{ p.tone ? ': ' + inWords(p.tone) : '' }}
                      @if (!b.readOnly) {
                        <bx-icon-button
                          size="sm"
                          icon="close"
                          [label]="l.removePad + ' ' + p.label + ' ' + l.of + ' ' + (i.label || i.id)"
                          (pressed)="edit({ op: 'unpad', by: author(), id: i.id, pad: p.id })"
                        />
                      }
                    </li>
                  }
                </ul>
              </li>
            }
            <li>
              <strong>{{ l.wires }}</strong>
              <ul>
                @for (k of wires(); track k.id) {
                  <li>
                    {{ k.text }}
                    @if (!b.readOnly) {
                      <bx-icon-button
                        size="sm"
                        icon="close"
                        [label]="l.removeWire + ' ' + k.text"
                        (pressed)="edit({ op: 'disconnect', by: author(), id: k.id })"
                      />
                    }
                  </li>
                } @empty {
                  <li class="bx-wiring-board-muted">{{ l.noWires }}</li>
                }
              </ul>
            </li>
          </ul>
          @if (!b.readOnly) {
            <fieldset class="bx-wiring-board-wiring-form">
              <legend>{{ l.addPad }}</legend>
              <label>
                {{ l.padPart }}
                <select name="pad-part" (change)="padPart.set(value($event))">
                  @for (i of parts(); track i.id) {
                    <option [value]="i.id" [selected]="padPartId() === i.id">{{ i.label || i.id }}</option>
                  }
                </select>
              </label>
              <label>
                {{ l.padSide }}
                <select name="pad-side" (change)="padSide.set($any(value($event)))">
                  @for (sd of sides; track sd) {
                    <option [value]="sd" [selected]="padSide() === sd">{{ l[sd] }}</option>
                  }
                </select>
              </label>
              <label>
                {{ l.padLabel }}
                <input name="pad-label" type="text" maxlength="40" [value]="padLabel()" (input)="padLabel.set(value($event))" />
              </label>
              <bx-button size="sm" [disabled]="!padPartId()" (pressed)="addPad()">{{ l.addPad }}</bx-button>
            </fieldset>
            <fieldset class="bx-wiring-board-wiring-form">
              <legend>{{ l.addWire }}</legend>
              @for (end of ['from', 'to']; track end) {
                <label>
                  {{ end === 'from' ? l.wireFrom : l.wireTo }}
                  <select [name]="'wire-' + end" (change)="(end === 'from' ? wireFrom : wireTo).set(value($event))">
                    @for (p of pads(); track p.key) {
                      <option [value]="p.key" [selected]="(end === 'from' ? wireFromKey() : wireToKey()) === p.key">
                        {{ p.short }}
                      </option>
                    }
                  </select>
                </label>
              }
              <bx-button size="sm" [disabled]="pads().length < 2" (pressed)="addWire()">{{ l.addWire }}</bx-button>
            </fieldset>
            <fieldset class="bx-wiring-board-wiring-form">
              <legend>{{ l.setTone }}</legend>
              <label>
                {{ l.toneOf }}
                <select name="tone-of" (change)="toneOf.set(value($event))">
                  @for (t of toneTargets(); track t.key) {
                    <option [value]="t.key" [selected]="toneTarget()?.key === t.key">{{ t.text }}</option>
                  }
                </select>
              </label>
              <label>
                {{ l.tone }}
                <select name="tone" (change)="tone.set($any(value($event)))">
                  <option value="" [selected]="tone() === ''">{{ l.noTone }}</option>
                  @for (t of tones; track t) {
                    <option [value]="t" [selected]="tone() === t">{{ l[toneWord[t]] }}</option>
                  }
                </select>
              </label>
              <bx-button size="sm" [disabled]="!toneTarget()" (pressed)="setTone()">{{ l.setTone }}</bx-button>
            </fieldset>
          }
        </bx-disclosure>
      } @else {
        <p class="bx-wiring-board-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-wiring-board-title {
      margin: 0;
      /* F-009-T05: a card title takes the display font. */
      font-family: var(--bx-font-display);
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-wiring-board-toolbar,
    .bx-wiring-board-wiring-form {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-wiring-board-label-edit {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .bx-wiring-board-label-field,
    .bx-wiring-board-wiring-form input,
    .bx-wiring-board-wiring-form select {
      min-block-size: 32px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    .bx-wiring-board-label-field {
      flex: 1 1 auto;
      min-inline-size: 0;
    }
    .bx-wiring-board-board {
      display: block;
      inline-size: 100%;
      block-size: var(--bx-board-height);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      touch-action: none;
      user-select: none;
      /* Else the browser holds the page to a label that moves with the drawing, and a drag scrolls it. */
      overflow-anchor: none;
    }
    /* F-090-T01: as tall as what it draws, and a finger up or down it scrolls the page. */
    .bx-wiring-board-drawing {
      block-size: auto;
      touch-action: pan-y pinch-zoom;
    }
    .bx-wiring-board-board:focus-visible,
    .bx-wiring-board-item:focus-visible,
    .bx-wiring-board-pad:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: 2px;
    }
    /* F-090-T03: a wire's own box is much larger than its line, so the focus follows the line. */
    .bx-wiring-board-wire:focus-visible {
      outline: none;
    }
    .bx-wiring-board-halo {
      fill: none;
      stroke: none;
    }
    .bx-wiring-board-halo:has(+ .bx-wiring-board-wire:focus-visible) {
      stroke: var(--bx-focus);
      stroke-width: 11;
    }
    .bx-wiring-board-picked {
      display: grid;
      margin: 0;
      font-size: var(--bx-font-size-sm);
    }
    /* The room of the longest wire's words, so the drawing stays under the finger that picks one. */
    .bx-wiring-board-picked::after {
      content: attr(data-room);
      visibility: hidden;
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wiring-board-picked span,
    .bx-wiring-board-picked::after {
      grid-area: 1 / 1;
    }
    .bx-wiring-board-picked:not(.bx-wiring-board-muted) {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wiring-board-item rect {
      fill: var(--bx-surface-raised);
      stroke: var(--bx-text-muted);
      stroke-width: 1.5;
    }
    .bx-wiring-board-item.bx-wiring-board-note rect {
      fill: color-mix(in srgb, var(--bx-warn) 18%, var(--bx-surface-raised));
      stroke: var(--bx-border);
    }
    .bx-wiring-board-item text,
    .bx-wiring-board-wire-label {
      fill: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    .bx-wiring-board-item .bx-wiring-board-part-label {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wiring-board-wire {
      fill: none;
      stroke: var(--bx-wiring-kind, var(--bx-text));
      stroke-width: 2;
      stroke-linecap: round;
    }
    /* F-090-T02: each kind has its own colour and its own line, so colour is never the only cue. */
    [data-kind='plus'] {
      --bx-wiring-kind: var(--bx-series-orange);
    }
    [data-kind='signal'] {
      --bx-wiring-kind: var(--bx-series-blue);
    }
    [data-kind='motor'] {
      --bx-wiring-kind: var(--bx-series-violet);
    }
    [data-kind='unsure'] {
      --bx-wiring-kind: var(--bx-series-neutral);
    }
    .bx-wiring-board-wire[data-kind='plus'] {
      stroke-width: 4;
    }
    .bx-wiring-board-wire[data-kind='ground'] {
      stroke-dasharray: 9 4;
      stroke-linecap: butt;
    }
    .bx-wiring-board-wire[data-kind='motor'] {
      stroke-width: 2.5;
      stroke-dasharray: 9 3 2 3;
      stroke-linecap: butt;
    }
    .bx-wiring-board-wire[data-kind='unsure'] {
      stroke-dasharray: 0 5;
    }
    .bx-wiring-board-wire[data-warning] {
      stroke: var(--bx-danger);
      stroke-width: 4;
    }
    .bx-wiring-board-following .bx-wiring-board-wire {
      opacity: 0.3;
    }
    .bx-wiring-board-following .bx-wiring-board-wire[aria-pressed='true'] {
      opacity: 1;
      stroke-width: 5;
    }
    .bx-wiring-board-warning-mark path {
      fill: var(--bx-danger);
      stroke: var(--bx-surface);
      stroke-width: 2;
      paint-order: stroke;
    }
    .bx-wiring-board-warning-mark text {
      fill: var(--bx-on-status);
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-medium);
    }
    /* F-043-T04: each tone's token; the sign on it says the same without colour. */
    [data-tone='ok'] {
      --bx-wiring-tone: var(--bx-ok);
    }
    [data-tone='warn'] {
      --bx-wiring-tone: var(--bx-warn);
    }
    [data-tone='danger'] {
      --bx-wiring-tone: var(--bx-danger);
    }
    [data-tone='info'] {
      --bx-wiring-tone: var(--bx-info);
    }
    .bx-wiring-board-item[data-tone] rect {
      stroke: var(--bx-wiring-tone);
      stroke-width: 3;
    }
    .bx-wiring-board-wire-tone {
      fill: none;
      stroke: var(--bx-wiring-tone);
      stroke-width: 11;
      stroke-linecap: round;
      opacity: 0.35;
      pointer-events: none;
    }
    .bx-wiring-board-following .bx-wiring-board-wire-tone:not([data-followed]) {
      opacity: 0.12;
    }
    .bx-wiring-board-tone-mark {
      pointer-events: none;
    }
    .bx-wiring-board-tone-mark circle {
      fill: var(--bx-wiring-tone);
      stroke: var(--bx-surface);
      stroke-width: 1.5;
    }
    .bx-wiring-board-tone-mark text,
    .bx-wiring-board-pad-sign {
      fill: var(--bx-on-status);
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      pointer-events: none;
    }
    .bx-wiring-board-tone-sign {
      inline-size: 1.4em;
      border-radius: 50%;
      background: var(--bx-wiring-tone);
      color: var(--bx-on-status);
      font-weight: var(--bx-font-weight-bold);
      line-height: 1.4;
      text-align: center;
    }
    .bx-wiring-board-legend,
    .bx-wiring-board-warnings {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1) var(--bx-space-4);
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--bx-font-size-sm);
    }
    .bx-wiring-board-legend li,
    .bx-wiring-board-warnings li {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-wiring-board-legend svg {
      inline-size: 34px;
      block-size: 8px;
    }
    .bx-wiring-board-warnings bx-icon {
      flex: none;
      color: var(--bx-danger);
    }
    .bx-wiring-board-pad circle {
      fill: var(--bx-surface);
      stroke: var(--bx-text);
      stroke-width: 1.5;
      cursor: crosshair;
    }
    .bx-wiring-board-pad[aria-pressed='true'] circle {
      fill: var(--bx-accent);
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .bx-wiring-board-pad-label {
      fill: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
      pointer-events: none;
    }
    .bx-wiring-board-end circle {
      r: 7px;
      fill: var(--bx-wiring-kind, var(--bx-text));
    }
    /* A pad keeps its tone's fill, under its sign, when it is picked or its wire is: the ring says so. */
    .bx-wiring-board-pad[data-tone] circle {
      r: 7px;
      fill: var(--bx-wiring-tone);
    }
    .bx-wiring-board-end[data-tone] circle {
      stroke: var(--bx-wiring-kind, var(--bx-text));
      stroke-width: 3;
    }
    .bx-wiring-board-end .bx-wiring-board-pad-label {
      fill: var(--bx-text);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-wiring-board-wiring-panel {
      display: grid;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .bx-wiring-board-wiring-list,
    .bx-wiring-board-wiring-list ul {
      margin: var(--bx-space-1) 0;
      padding-inline-start: var(--bx-space-4);
    }
    .bx-wiring-board-wiring-list li {
      overflow-wrap: anywhere;
    }
    .bx-wiring-board-wiring-form {
      margin: var(--bx-space-2) 0 0;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
    }
    .bx-wiring-board-wiring-form label {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-wiring-board-muted {
      color: var(--bx-text-muted);
    }
  `,
})
export class BxWiringBoard {
  /** The wiring board's props (`BoardSurface['props']` under the `'wiring'` rules). */
  readonly board = input<unknown>();
  readonly labels = input<Partial<WiringBoardLabels>>({});
  /** The title's heading level, 2 to 6; anything else is 3 (F-090-T01). */
  readonly headingLevel = input<number, unknown>(3, {
    transform: (v: unknown) => ([2, 3, 4, 5, 6].includes(Number(v)) ? Number(v) : 3),
  });
  /** Who the owner's edits are attributed to. */
  readonly author = input('owner');
  /** Each edit, validated and already applied here; the consumer saves it. */
  readonly changed = output<BoardOp>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly uid = nextWiringId++;
  protected readonly helpId = `bx-wiring-${this.uid}-help`;
  protected readonly zooms = ZOOMS;
  protected readonly sides = BOARD_SIDES;
  protected readonly words = computed<WiringBoardLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  private readonly valid = computed<Props | null>(() => {
    try {
      return boardProps(this.board(), 'wiring');
    } catch {
      return null;
    }
  });
  protected readonly title = computed(() => this.valid()?.title ?? 'Wiring');
  /** The board as edited here; a new payload replaces it. Named `state` so the input keeps the name `board`. */
  protected readonly state = linkedSignal<Props | null, Props | null>({
    source: this.valid,
    computation: (p) => p,
  });
  protected readonly editing = signal<{ id: string; text: string } | null>(null);
  /** The pad picked to start a wire, as `<part> <pad>`. */
  protected readonly picked = linkedSignal<unknown, string | null>({
    source: this.valid,
    computation: () => null,
  });
  /** F-090-T03: the wire picked to follow, and the one the Tab key stops at. */
  private readonly pickedWire = linkedSignal<unknown, string | null>({
    source: this.valid,
    computation: () => null,
  });
  protected readonly wireStop = signal('');
  protected readonly zoomAt = linkedSignal<unknown, number>({
    source: this.valid,
    computation: () => ZOOM_START,
  });
  private readonly pan = linkedSignal<unknown, Point>({
    source: this.valid,
    computation: () => ({ x: 0, y: 0 }),
  });
  /** Whether a part is being dragged. */
  private readonly moving = signal(false);
  private readonly lanes = computed(() => {
    const b = this.state();
    return wiringLanes(b?.items ?? [], b?.links ?? [], this.moving());
  });
  private readonly extent = computed(() => {
    const b = this.valid();
    return b?.readOnly && b.items.length
      ? drawingExtent(
          b.items,
          [...this.lanes().values()].flatMap((k) => k.points),
        )
      : boardExtent(b?.items ?? []);
  });
  protected readonly viewBox = computed(() => {
    const [x, y, w, h] = boardViewBox(this.extent(), this.zoomAt(), this.pan()).split(' ');
    const e = this.extent();
    // F-090-T01: a read-only drawing always shows its whole height, so the page's own scrolling reaches all of it.
    return this.valid()?.readOnly ? `${x} ${e.y} ${w} ${e.h}` : `${x} ${y} ${w} ${h}`;
  });
  /** A read-only drawing's shape and its most height, at the zoom. */
  protected readonly drawn = computed(() => {
    if (!this.valid()?.readOnly) return null;
    const { w, h } = this.extent();
    const zoom = ZOOMS[this.zoomAt()]!;
    return { ratio: `${w / zoom} / ${h}`, height: h * zoom * LARGEST };
  });
  protected readonly nameBase = NAME_BASE;
  protected readonly tones = WIRING_TONES;
  protected readonly sign = TONE_SIGN;
  protected readonly toneWord = TONE_WORD;

  protected readonly padPart = signal('');
  protected readonly padSide = signal<BoardSide>('n');
  protected readonly padLabel = signal('');
  protected readonly wireFrom = signal('');
  protected readonly wireTo = signal('');
  protected readonly toneOf = signal('');
  protected readonly tone = signal<WiringTone | ''>('');

  protected readonly parts = computed(
    () => this.state()?.items.filter((i) => i.kind === 'box') ?? [],
  );
  protected readonly padPartId = computed(() => this.padPart() || this.parts()[0]?.id || '');
  protected readonly pads = computed(() => {
    const l = this.words();
    return this.parts().flatMap((i) =>
      (i.pads ?? []).map((pad) => {
        const at = padPoint(i, pad.id)!;
        const o = OUT[pad.side];
        // The label sits inside the part, beside its pad.
        const inset = pad.side === 'n' || pad.side === 's' ? 16 : 9;
        return {
          key: `${i.id} ${pad.id}`,
          part: i,
          pad,
          x: at.x,
          y: at.y,
          tx: at.x - o.x * inset,
          ty: at.y - o.y * inset + 4,
          anchor: pad.side === 'e' ? 'end' : pad.side === 'w' ? 'start' : 'middle',
          name: `${l.pad} ${pad.label} ${l.of} ${i.label || i.id}, ${l[pad.side]}${this.after(pad.tone)}`,
          short: `${i.label || i.id} ${pad.label}`,
        };
      }),
    );
  });
  protected readonly wireFromKey = computed(() => this.wireFrom() || this.pads()[0]?.key || '');
  protected readonly wireToKey = computed(() => this.wireTo() || this.pads()[1]?.key || '');
  protected readonly wires = computed(() => {
    const b = this.state();
    if (!b) return [];
    const byId = new Map(b.items.map((i) => [i.id, i]));
    return b.links.map((k) => {
      const from = byId.get(k.from)!;
      const to = byId.get(k.to)!;
      const { d, points } = this.lanes().get(k.id)!;
      const middle = halfway(points);
      const l = this.words();
      const end = (i: BoardItem, id: string) =>
        `${i.label || i.id} ${i.pads!.find((p) => p.id === id)!.label}`;
      const [first, last] = [end(from, k.fromPad!), end(to, k.toPad!)];
      const kind = k.kind ?? null;
      // The words after a wire's two ends: its label, what it carries, what is wrong with it.
      const carries = [k.label, kind && small(l[kind]), k.tone && this.inWords(k.tone)]
        .filter(Boolean)
        .map((word, n) => `${n ? ', ' : ': '}${word}`)
        .join('');
      const about = carries + (k.warning ? `. ${l.warning}: ${k.warning}` : '');
      return {
        kind,
        warning: k.warning ?? '',
        ends: `${first} ${l.to} ${last}`,
        name: `${first} ${l.to} ${last}${about}`,
        id: k.id,
        label: k.label ?? '',
        said: `${first} ${l.to} ${last}${carries}`,
        pads: [`${k.from} ${k.fromPad}`, `${k.to} ${k.toPad}`],
        points,
        d,
        mx: middle.x,
        my: middle.y,
        tone: k.tone ?? null,
        // A warning's mark has the middle.
        ...(k.warning ? markBeside(points) : { tx: middle.x, ty: middle.y }),
        text: `${first} → ${last}${about}`,
      };
    });
  });

  protected readonly warned = computed(() => this.wires().filter((k) => k.warning));
  /** The wires as drawn: one with a warning lies over the others. */
  protected readonly drawnWires = computed(() => [
    ...this.wires().filter((k) => !k.warning),
    ...this.warned(),
  ]);
  /** F-090-T03: the wire picked, and the one the Tab key stops at: the last one focused, else the first. */
  protected readonly followed = computed(() =>
    this.wires().find((k) => k.id === this.pickedWire()),
  );
  protected readonly longest = computed(() =>
    this.wires().reduce((most, k) => (k.said.length > most.length ? k.said : most), ''),
  );
  protected readonly stop = computed(() => {
    const drawn = this.drawnWires();
    return (drawn.find((k) => k.id === this.wireStop()) ?? drawn[0])?.id;
  });
  /** The kinds the board has, in the contract's order. */
  protected readonly legend = computed(() => {
    const kinds = new Set(this.wires().map((k) => k.kind));
    return WIRE_KINDS.filter((kind) => kinds.has(kind));
  });

  /** F-043-T04: the tones the board has, in the contract's order. */
  protected readonly toned = computed(() => {
    const has = new Set([
      ...this.parts().flatMap((i) => [i.tone, ...(i.pads ?? []).map((p) => p.tone)]),
      ...this.wires().map((k) => k.tone),
    ]);
    return WIRING_TONES.filter((t) => has.has(t));
  });
  /** What the form can mark: every part, pad and wire. */
  protected readonly toneTargets = computed<
    { key: string; text: string; at: { id: string; pad?: string } }[]
  >(() => [
    ...this.parts().map((i) => ({ key: `part ${i.id}`, text: i.label || i.id, at: { id: i.id } })),
    ...this.pads().map((p) => ({
      key: `pad ${p.key}`,
      text: p.short,
      at: { id: p.part.id, pad: p.pad.id },
    })),
    ...this.wires().map((k) => ({ key: `wire ${k.id}`, text: k.ends, at: { id: k.id } })),
  ]);
  protected readonly toneTarget = computed(() => {
    const all = this.toneTargets();
    return all.find((t) => t.key === this.toneOf()) ?? all[0];
  });

  private drag: {
    pointer: number;
    id: string | null;
    x: number;
    y: number;
    ox: number;
    oy: number;
    /** On the board itself: the pad pressed, if any, and whether the pointer has moved from where it was. */
    pad?: string | null;
    moved?: boolean;
  } | null = null;

  constructor() {
    afterRenderEffect({
      write: () => {
        if (this.editing())
          this.host.querySelector<HTMLInputElement>('input.bx-wiring-board-label-field')?.focus();
      },
    });
  }

  protected nameOf(i: BoardItem): Point {
    return partName(i)!;
  }

  protected name(i: BoardItem): string {
    const l = this.words();
    if (i.kind === 'note') return `${l.note}: ${i.label}`;
    return `${l.part}: ${i.label}, ${i.pads?.length ?? 0} ${l.pads}${this.after(i.tone)}`;
  }

  /** A tone's word inside a sentence. */
  protected inWords(tone: WiringTone): string {
    return small(this.words()[TONE_WORD[tone]]);
  }

  /** What a tone adds to a name. */
  private after(tone: WiringTone | undefined): string {
    return tone ? `, ${this.inWords(tone)}` : '';
  }

  protected setTone(): void {
    const target = this.toneTarget();
    if (target)
      this.edit({ op: 'tone', by: this.author(), ...target.at, tone: this.tone() || null });
  }

  protected value(event: Event): string {
    return (event.target as HTMLInputElement | HTMLSelectElement).value;
  }

  /** Applies one of the owner's edits here and emits it; an edit the board rules refuse changes nothing. */
  protected edit(op: BoardOp): boolean {
    const b = this.state();
    if (!b || b.readOnly) return false;
    const r = applyBoardOps(b, [op], 'wiring');
    if (!r.ok) return false;
    this.state.set(r.props);
    this.changed.emit(op);
    return true;
  }

  protected addPart(): void {
    const b = this.state();
    if (!b) return;
    const [vx, vy, vw, vh] = this.viewBox().split(' ').map(Number) as [
      number,
      number,
      number,
      number,
    ];
    const item = {
      id: freeId([...b.items.map((i) => i.id), ...b.links.map((k) => k.id)], 'part'),
      kind: 'box' as const,
      x: Math.round(vx + (vw - 140) / 2),
      y: Math.round(vy + (vh - 100) / 2),
      w: 140,
      h: 100,
      label: this.words().part,
    };
    if (this.edit({ op: 'add', by: this.author(), item }))
      this.editing.set({ id: item.id, text: item.label });
  }

  protected addPad(): void {
    const part = this.parts().find((i) => i.id === this.padPartId());
    if (!part) return;
    const pad: BoardPad = {
      id: freeId(
        (part.pads ?? []).map((p) => p.id),
        'pad',
      ),
      label: this.padLabel().trim(),
      side: this.padSide(),
    };
    if (this.edit({ op: 'pad', by: this.author(), id: part.id, pad })) this.padLabel.set('');
  }

  protected addWire(): void {
    this.wire(this.wireFromKey(), this.wireToKey());
  }

  /** Wires two pads given as `<part> <pad>`; false when the rules refuse (the same part, an unknown pad). */
  private wire(fromKey: string, toKey: string): boolean {
    const b = this.state();
    // B-138-T01: ids may hold spaces, so the ends are looked up by key, never split from it.
    const [a, z] = [fromKey, toKey].map((key) => this.pads().find((p) => p.key === key));
    if (!b || !a || !z) return false;
    const [from, fromPad, to, toPad] = [a.part.id, a.pad.id, z.part.id, z.pad.id];
    const id = freeId([...b.items.map((i) => i.id), ...b.links.map((k) => k.id)], 'wire');
    return this.edit({ op: 'connect', by: this.author(), link: { id, from, to, fromPad, toPad } });
  }

  /** A press on a pad: picks it, drops it when picked again, or wires it to the pad picked on another part. */
  private pick(part: BoardItem, pad: BoardPad): void {
    const key = `${part.id} ${pad.id}`;
    const picked = this.picked();
    if (picked === null) this.picked.set(key);
    else if (picked === key) this.picked.set(null);
    else if (
      this.pads().find((p) => p.key === picked)?.part.id !== part.id &&
      this.wire(picked, key)
    )
      this.picked.set(null);
  }

  protected zoomBy(step: number): void {
    this.zoomAt.update((z) => Math.max(0, Math.min(ZOOMS.length - 1, z + step)));
    if (this.state()?.readOnly) this.panTo(this.pan().x, 0);
  }

  protected resetView(): void {
    this.zoomAt.set(ZOOM_START);
    this.pan.set({ x: 0, y: 0 });
  }

  private arrow(event: KeyboardEvent, d: number): Point | null {
    const move = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[
      event.key
    ];
    return move ? { x: move[0]!, y: move[1]! } : null;
  }

  protected onBoardKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.pickedWire.set(null);
    if (event.target !== event.currentTarget) return;
    const m = this.arrow(event, (event.shiftKey ? BIG_STEP : STEP * 4) / ZOOMS[this.zoomAt()]!);
    // Up and down a read-only drawing are the page's.
    if (!m || (m.y && this.state()?.readOnly)) return;
    event.preventDefault();
    const p = this.pan();
    this.panTo(p.x + m.x, p.y + m.y);
  }

  /** Moves the view; a read-only drawing only sideways, and never off its own edge (F-090-T01). */
  private panTo(x: number, y: number): void {
    const { w } = this.extent();
    const room = Math.max(0, (w - w / ZOOMS[this.zoomAt()]!) / 2);
    this.pan.set(
      this.state()?.readOnly ? { x: Math.max(-room, Math.min(room, x)), y: 0 } : { x, y },
    );
  }

  protected onPartKey(event: KeyboardEvent, i: BoardItem): void {
    if (this.state()?.readOnly) return;
    const m = this.arrow(event, event.shiftKey ? BIG_STEP : STEP);
    if (m) {
      event.preventDefault();
      event.stopPropagation();
      this.edit({ op: 'move', by: this.author(), id: i.id, x: i.x + m.x, y: i.y + m.y });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.editing.set({ id: i.id, text: i.label });
    }
  }

  protected onPadKey(event: KeyboardEvent, part: BoardItem, pad: BoardPad): void {
    if (this.state()?.readOnly) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.pick(part, pad);
    } else if (event.key === 'Escape') this.picked.set(null);
  }

  protected onLabelKey(event: KeyboardEvent): void {
    const e = this.editing();
    if (!e || (event.key !== 'Enter' && event.key !== 'Escape')) return;
    event.preventDefault();
    if (event.key === 'Enter')
      this.edit({ op: 'label', by: this.author(), id: e.id, label: e.text.trim() });
    this.editing.set(null);
    this.host.querySelector<SVGGElement>(`[data-board-id="${CSS.escape(e.id)}"]`)?.focus();
  }

  /** Pointer position in board units, or null where the browser cannot tell (no layout). */
  private point(event: PointerEvent): Point | null {
    const svg = this.host.querySelector<SVGSVGElement>('svg.bx-wiring-board-board');
    const m = svg?.getScreenCTM?.();
    if (!svg || !m) return null;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  protected onPadDown(event: PointerEvent, part: BoardItem, pad: BoardPad): void {
    if (this.state()?.readOnly || event.button !== 0) return;
    event.stopPropagation();
    this.pick(part, pad);
  }

  protected onPartDown(event: PointerEvent, i: BoardItem): void {
    if (this.state()?.readOnly || event.button !== 0) return;
    const p = this.point(event);
    if (!p) return;
    event.stopPropagation();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.drag = { pointer: event.pointerId, id: i.id, x: p.x, y: p.y, ox: i.x, oy: i.y };
  }

  protected onBoardDown(event: PointerEvent): void {
    if (event.button !== 0 || this.drag) return;
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    const pan = this.pan();
    this.drag = {
      pointer: event.pointerId,
      id: null,
      x: event.clientX,
      y: event.clientY,
      ox: pan.x,
      oy: pan.y,
      pad: (event.target as Element).closest?.('[data-pad]')?.getAttribute('data-pad') ?? null,
    };
  }

  /** Board units in one pixel. */
  private unit(): number {
    const svg = this.host.querySelector<SVGSVGElement>('svg.bx-wiring-board-board')!;
    const m = svg.getScreenCTM?.();
    return m?.a ? 1 / m.a : 1;
  }

  /** F-090-T03: a press on a pad picks its wire, a press elsewhere the nearest wire in reach. */
  private pickNear(event: PointerEvent, pad: string | null): void {
    const p = this.point(event);
    if (!p) return;
    const reach = (event.pointerType === 'touch' ? REACH.finger : REACH.other) * this.unit();
    const [near] = this.wires()
      .filter((k) => !pad || k.pads.includes(pad))
      .map((k) => ({ id: k.id, away: pad ? 0 : distanceTo(k.points, p) }))
      .filter((k) => k.away <= reach)
      .sort((a, b) => a.away - b.away);
    if (near) this.follow(near.id);
  }

  /** Picks a wire, or lets go of it when it is the one picked. */
  private follow(id: string): void {
    this.pickedWire.update((was) => (was === id ? null : id));
    this.wireStop.set(id);
  }

  /** A click without a pointer, as a screen reader or voice control sends it; a press has already picked its wire. */
  protected onWireClick(event: MouseEvent, id: string): void {
    if (event.detail === 0) this.follow(id);
  }

  /** The part of the board in the frame: more than the view box when the frame is wider or taller than it. */
  private seen(): Extent {
    const [x, y, w, h] = this.viewBox().split(' ').map(Number) as [number, number, number, number];
    const frame = this.host.querySelector('svg.bx-wiring-board-board')!.getBoundingClientRect();
    const all = Math.max(w, frame.width * this.unit());
    const tall = Math.max(h, frame.height * this.unit());
    return { x: x - (all - w) / 2, y: y - (tall - h) / 2, w: all, h: tall };
  }

  /** The view follows the keyboard: it moves as little as shows the wire, part or pad that has the focus. */
  protected onFocus(event: FocusEvent): void {
    const at = event.target as Element;
    if (!at.matches(':focus-visible')) return;
    const wire = this.wires().find((k) => k.id === at.getAttribute('data-wire-id'));
    const pad = this.pads().find((p) => p.key === at.getAttribute('data-pad'));
    const part = this.state()?.items.find((i) => i.id === at.getAttribute('data-board-id'));
    const points =
      wire?.points ??
      (pad ? [pad] : part ? [part, { x: part.x + part.w, y: part.y + part.h }] : null);
    if (!points) return;
    const { x, y, w, h } = this.seen();
    // What is larger than the frame shows its middle.
    const middle = wire
      ? halfway(wire.points)
      : { x: part ? part.x + part.w / 2 : 0, y: part ? part.y + part.h / 2 : 0 };
    const by = (k: 'x' | 'y', from: number, size: number) => {
      const all = points.map((p) => p[k]);
      let [low, high] = [Math.min(...all), Math.max(...all)];
      if (high - low > size) low = high = middle[k];
      const room = Math.min(SHOWN, (size - high + low) / 2);
      [low, high] = [low - room, high + room];
      return low < from ? low - from : high > from + size ? high - from - size : 0;
    };
    const move = { x: by('x', x, w), y: by('y', y, h) };
    if (move.x || move.y) this.panTo(this.pan().x + move.x, this.pan().y + move.y);
  }

  protected onWireKey(event: KeyboardEvent, id: string): void {
    const m = this.arrow(event, 1);
    if (m) {
      const drawn = this.drawnWires();
      const at = drawn.findIndex((k) => k.id === id) + m.x + m.y;
      const next = drawn[(at + drawn.length) % drawn.length]!.id;
      this.wireStop.set(next);
      this.host.querySelector<SVGPathElement>(`[data-wire-id="${CSS.escape(next)}"]`)?.focus();
    } else if (event.key === 'Enter' || event.key === ' ') this.follow(id);
    else if (event.key === 'Escape') this.pickedWire.set(null);
    else return;
    event.preventDefault();
  }

  protected onPointerMove(event: PointerEvent): void {
    const d = this.drag;
    if (!d || event.pointerId !== d.pointer) return;
    if (d.id === null) {
      if (!d.moved && Math.hypot(event.clientX - d.x, event.clientY - d.y) < STILL) return;
      d.moved = true;
      const scale = this.unit();
      this.panTo(d.ox - (event.clientX - d.x) * scale, d.oy - (event.clientY - d.y) * scale);
      return;
    }
    const p = this.point(event);
    const b = this.state();
    if (!p || !b) return;
    const x = Math.round(d.ox + p.x - d.x);
    const y = Math.round(d.oy + p.y - d.y);
    this.moving.set(true);
    this.state.set({ ...b, items: b.items.map((i) => (i.id === d.id ? { ...i, x, y } : i)) });
  }

  protected onPointerUp(event: PointerEvent): void {
    const d = this.drag;
    if (!d || event.pointerId !== d.pointer) return;
    this.drag = null;
    if (d.id === null) {
      // A finger that scrolls the page ends in pointercancel.
      if (!d.moved && event.type === 'pointerup') this.pickNear(event, d.pad ?? null);
      return;
    }
    this.moving.set(false);
    const b = this.state()!;
    const item = b.items.find((i) => i.id === d.id);
    if (!item || (item.x === d.ox && item.y === d.oy)) return;
    // Back to where it started, then the move as one validated edit.
    this.state.set({
      ...b,
      items: b.items.map((i) => (i.id === d.id ? { ...i, x: d.ox, y: d.oy } : i)),
    });
    this.edit({ op: 'move', by: this.author(), id: item.id, x: item.x, y: item.y });
  }
}
