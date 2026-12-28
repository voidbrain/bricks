import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { BxButton, BxCard, BxIcon, BxIconButton, BxToolbar } from '@voidbrain/bricks/components';
import { isIconName } from '@voidbrain/bricks/foundations';
import {
  applyBoardOps,
  validateSurfaceResult,
  type BoardItem,
  type BoardItemKind,
  type BoardOp,
  type BoardSurface,
  type BoardVersion,
  type BoardLinkColor,
  type BoardLinkStyle,
  type BoardPoint,
  BOARD_LIMITS,
  BOARD_LINK_COLORS,
  BOARD_LINK_STYLES,
  BOARD_SIDES,
} from '@voidbrain/bricks/contract';
import { inkPaths, strokeShape, touchedStrokes, withPoint } from './board-ink';
import { linkEnds, nearestSide, type Point } from './board-lines';
import { boardRoutes, roundedPath } from './board-routes';
import { itemBox, lassoed } from './board-shapes';
import { ZOOMS, ZOOM_START, boardExtent, boardViewBox, openingShift } from './board-view';

/** The board card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface BoardLabels {
  box: string;
  note: string;
  group: string;
  text: string;
  project: string;
  ellipse: string;
  line: string;
  /** An image item's kind word; its alt text follows it as the accessible name (F-080-T01). */
  image: string;
  /** The button that takes a picture off the board; the picture's alt text follows it (F-080-T02). */
  removeImage: string;
  addBox: string;
  addNote: string;
  addText: string;
  addProject: string;
  addEllipse: string;
  addLine: string;
  /** The freehand lasso tool's name (F-054-T05). */
  lasso: string;
  /** A freehand stroke's kind word, the pen and eraser tools' names with their keys, and the undo button (F-082-T01). */
  stroke: string;
  pen: string;
  eraser: string;
  undo: string;
  descriptionField: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  labelField: string;
  connections: string;
  solid: string;
  dashed: string;
  dotted: string;
  styleField: string;
  /** The arrow colours' names, their select, its empty choice and the legend (F-054-T06). */
  green: string;
  orange: string;
  blue: string;
  violet: string;
  neutral: string;
  red: string;
  teal: string;
  pink: string;
  yellow: string;
  lime: string;
  strong: string;
  colorField: string;
  noColor: string;
  legend: string;
  /** The field that says what a colour means, after the colour's name. */
  means: string;
  fromSideField: string;
  toSideField: string;
  centre: string;
  n: string;
  s: string;
  e: string;
  w: string;
  instructions: string;
  /** The instructions of a version 2 board, which also resizes and describes (F-054). */
  instructionsV2: string;
  readOnlyInstructions: string;
  invalid: string;
}

const ENGLISH: BoardLabels = {
  box: 'Box',
  note: 'Note',
  group: 'Group',
  text: 'Text',
  project: 'Project',
  ellipse: 'Ellipse',
  line: 'Line',
  image: 'Image',
  removeImage: 'Remove image',
  addBox: 'Add box',
  addNote: 'Add note',
  addText: 'Add text',
  addProject: 'Add project',
  addEllipse: 'Add ellipse',
  addLine: 'Add line',
  lasso: 'Lasso',
  stroke: 'Stroke',
  pen: 'Pen (P)',
  eraser: 'Eraser (E)',
  undo: 'Undo stroke',
  descriptionField: 'Description',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  resetView: 'Reset view',
  labelField: 'Label',
  connections: 'Connections',
  solid: 'solid',
  dashed: 'dashed',
  dotted: 'dotted',
  styleField: 'Style',
  green: 'green',
  orange: 'orange',
  blue: 'blue',
  violet: 'violet',
  neutral: 'neutral',
  red: 'red',
  teal: 'teal',
  pink: 'pink',
  yellow: 'yellow',
  lime: 'lime',
  strong: 'strong',
  colorField: 'Colour',
  noColor: 'None',
  legend: 'Legend',
  means: 'means',
  fromSideField: 'Start side',
  toSideField: 'End side',
  centre: 'Centre',
  n: 'North',
  s: 'South',
  e: 'East',
  w: 'West',
  instructions:
    'Arrow keys move an item (Shift: further), Space selects it, C connects the selected item to this one, Enter edits its label, Escape clears the selection. On the board itself, arrow keys pan.',
  instructionsV2:
    "Arrow keys move an item (Shift: further), Alt with arrow keys resizes it or moves a line's end, Space selects it, C connects the selected item to this one, Enter edits its label, D a project card's description, S a line's style, Delete or Backspace removes a stroke, or an image with its arrows, Escape clears the selection. On the board itself, arrow keys pan; with the Lasso on, drawing around items selects them (Shift adds). P picks up the pen, which draws freehand, and E the eraser, which removes the strokes it touches; Control or Command with Z removes your last one, and Escape puts the tool down. The Connections list under the board sets each arrow's style, colour and the sides it meets, and removes images.",
  readOnlyInstructions: 'On the board, arrow keys pan.',
  invalid: 'Invalid surface',
};

type Props = BoardSurface['props'];
const STEP = 10;
const BIG_STEP = 50;
/** The kinds an Add button makes: an image comes from a consumer or a model (it needs a source), a stroke from the pen. */
type AddedKind = Exclude<BoardItemKind, 'group' | 'image' | 'stroke'>;
/** What a press on the board does instead of moving an item or panning: F-054-T05's lasso, F-082-T01's pen and eraser. */
type BoardTool = 'lasso' | 'pen' | 'eraser';
const SIZES: Record<AddedKind, { w: number; h: number }> = {
  box: { w: 120, h: 60 },
  note: { w: 160, h: 80 },
  text: { w: 160, h: 40 },
  project: { w: 200, h: 100 },
  ellipse: { w: 140, h: 80 },
  /** A line from its start to 120 units right (F-054-T05). */
  line: { w: 120, h: 0 },
};
/** F-054-T06: the theme token each arrow colour is drawn with. */
const COLOR_TOKENS: Record<BoardLinkColor, string> = {
  green: 'var(--bx-series-green)',
  orange: 'var(--bx-series-orange)',
  blue: 'var(--bx-series-blue)',
  violet: 'var(--bx-series-violet)',
  neutral: 'var(--bx-series-neutral)',
  red: 'var(--bx-danger)',
  teal: 'var(--bx-series-teal)',
  pink: 'var(--bx-series-pink)',
  yellow: 'var(--bx-series-yellow)',
  lime: 'var(--bx-series-lime)',
  strong: 'var(--bx-text)',
};
/** The resize handle's side, in board units. */
const HANDLE = 12;

/** The first `<prefix>-<n>` not yet used on the board. */
function freeId(props: Props, prefix: string): string {
  const used = new Set([...props.items.map((i) => i.id), ...props.links.map((l) => l.id)]);
  let n = 1;
  while (used.has(`${prefix}-${n}`)) n++;
  return `${prefix}-${n}`;
}

/** F-054-T08: the diagram look is never drawn smaller than this; a narrow screen opens on its top card and pans. */
const READABLE = 0.7;
/** How long the arrow keys rest before the arrows are routed again. */
const KEYS_REST = 200;
/** The room a letter of a group's title takes, in board units, with some to spare. */
const TITLE_LETTER = 9;
/** The room kept between a group's title and an arrow or a card. */
const TITLE_ROOM = 8;

/** F-054-T07: each arrow's route on a board with the diagram look; none on any other board. */
function routesOf(b: Props | null): ReadonlyMap<string, Point[]> {
  return b?.look === 'diagram' ? boardRoutes(b.items, b.links) : new Map();
}

/** The longest straight run of a route: where its label goes. */
function longestRun(points: readonly Point[]): readonly [Point, Point] {
  const runs = points.slice(1).map((q, i) => [points[i]!, q] as const);
  const length = ([p, q]: readonly [Point, Point]) => Math.abs(q.x - p.x) + Math.abs(q.y - p.y);
  return runs.reduce((a, b) => (length(b) > length(a) ? b : a));
}

/** A point under the pointer, with its pressure when a pen says it: a mouse and a finger have none to tell. */
function inkPoint(p: Point, event: PointerEvent): BoardPoint {
  const pressure = Math.round(event.pressure * 100) / 100;
  return event.pointerType === 'pen' && pressure > 0 ? { ...p, pressure } : p;
}

let nextBoardId = 0;

/** A size within the board's limits: from the least size up, or for a line's end either way (F-054-T05). */
function clampSize(i: BoardItem, v: number): number {
  const { minSize, maxSize } = BOARD_LIMITS;
  return Math.min(maxSize, Math.max(i.kind === 'line' ? -maxSize : minSize, v));
}

/**
 * `nerv-board-card` (F-021-T07): boxes, sticky notes, group frames and arrows on a board both the owner and a model
 * edit. The owner edits by pointer (drag an item; drag the board to pan) or by keys (arrows move, Space selects, C
 * connects, Enter labels; arrows on the board pan); every change is a validated `BoardOp` emitted as `changed`, made
 * by `author`. A model changes a board only through `applyBoardOps` in the consumer. `readOnly` (a generated view
 * such as a code graph) keeps pan and zoom only.
 */
@Component({
  selector: 'bx-board-card',
  imports: [BxCard, BxButton, BxIcon, BxIconButton, BxToolbar],
  template: `
    @let l = words();
    <bx-card [label]="title()">
      <h3 class="bx-board-card-title">{{ title() }}</h3>
      @if (board(); as b) {
        <bx-toolbar class="bx-board-card-toolbar" [label]="title()">
          @if (!b.readOnly) {
            <bx-button size="sm" (pressed)="add('box')">{{ l.addBox }}</bx-button>
            <bx-button size="sm" (pressed)="add('note')">{{ l.addNote }}</bx-button>
            @if (version() === 2) {
              <bx-button size="sm" (pressed)="add('text')">{{ l.addText }}</bx-button>
              <bx-button size="sm" (pressed)="add('project')">{{ l.addProject }}</bx-button>
              <bx-button size="sm" (pressed)="add('ellipse')">{{ l.addEllipse }}</bx-button>
              <bx-button size="sm" (pressed)="add('line')">{{ l.addLine }}</bx-button>
              <bx-icon-button size="sm" kind="toggle" icon="lasso" [label]="l.lasso" [on]="tool() === 'lasso'" (onChange)="pick('lasso', $event)" />
              <bx-icon-button size="sm" kind="toggle" icon="edit" [label]="l.pen" [on]="tool() === 'pen'" (onChange)="pick('pen', $event)" />
              <bx-icon-button size="sm" kind="toggle" icon="eraser" [label]="l.eraser" [on]="tool() === 'eraser'" (onChange)="pick('eraser', $event)" />
              <bx-button size="sm" [disabled]="!lastStroke()" (pressed)="undoStroke()">{{ l.undo }}</bx-button>
            }
            <bx-button size="sm" [disabled]="!selected().length" (pressed)="groupSelected()">
              {{ l.group }}
            </bx-button>
          }
          <bx-button size="sm" [disabled]="zoomAt() === zooms.length - 1" (pressed)="zoomBy(1)">
            {{ l.zoomIn }}
          </bx-button>
          <bx-button size="sm" [disabled]="zoomAt() === 0" (pressed)="zoomBy(-1)">{{ l.zoomOut }}</bx-button>
          <bx-button size="sm" (pressed)="resetView()">{{ l.resetView }}</bx-button>
        </bx-toolbar>
        @if (editing(); as e) {
          <label class="bx-board-card-label-edit">
            <span>{{ e.field === 'label' ? l.labelField : l.descriptionField }}</span>
            <input
              class="bx-board-card-label-field"
              type="text"
              [attr.maxlength]="e.field === 'label' ? 200 : 500"
              [value]="e.text"
              (input)="editing.set({ id: e.id, field: e.field, text: $any($event.target).value })"
              (keydown)="onLabelKey($event)"
            />
          </label>
        }
        <div #frame class="bx-board-card-frame" [class.bx-board-card-diagram-frame]="diagram()">
          <svg
            class="bx-board-card-board"
            [class.bx-board-card-diagram]="diagram()"
            [attr.data-tool]="tool()"
            [style.aspect-ratio]="diagram() ? extent().w + ' / ' + extent().h : null"
            [style.min-block-size.px]="diagram() ? round(extent().h * readable) : null"
            [attr.preserveAspectRatio]="diagram() ? 'xMidYMid slice' : null"
            tabindex="0"
            role="group"
            [attr.aria-label]="title()"
            [attr.aria-describedby]="helpId"
            [attr.viewBox]="viewBox()"
            (keydown)="onBoardKey($event)"
            (pointerdown)="onBoardDown($event)"
            (pointermove)="onPointerMove($event)"
            (pointerup)="onPointerUp($event)"
            (pointercancel)="onPointerUp($event)"
          >
            <defs>
              <marker [attr.id]="arrowId" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path class="bx-board-card-arrow" d="M0 0L10 5L0 10z" />
              </marker>
              @for (c of legend(); track c.color) {
                <marker [attr.id]="arrowId + '-' + c.color" [style.--bx-board-arrow]="tokens[c.color]" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
                  <path class="bx-board-card-arrow" d="M0 0L10 5L0 10z" />
                </marker>
              }
            </defs>
            @for (i of groups(); track i.id) {
              <g
                class="bx-board-card-item bx-board-card-group"
                [attr.data-board-id]="i.id"
                [attr.role]="b.readOnly ? 'img' : 'button'"
                [attr.tabindex]="b.readOnly ? null : 0"
                [attr.aria-label]="name(i)"
                [attr.aria-pressed]="b.readOnly ? null : isSelected(i.id)"
                (keydown)="onItemKey($event, i)"
                (pointerdown)="onItemDown($event, i)"
              >
                <rect [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" rx="8" />
                <text [attr.x]="titleAt().get(i.id) ?? i.x + 8" [attr.y]="i.y + 18" aria-hidden="true">{{ i.label }}</text>
              </g>
            }
            @for (k of lines(); track k.id) {
              @if (k.path) {
                <path
                  class="bx-board-card-link"
                  [attr.d]="k.path"
                  [attr.data-link-id]="k.id"
                  [attr.data-style]="k.style"
                  [attr.data-color]="k.color"
                  [style.--bx-board-arrow]="k.color ? tokens[k.color] : null"
                  [attr.stroke-dasharray]="dashes[k.style]"
                  [attr.marker-end]="'url(#' + arrowId + (k.color ? '-' + k.color : '') + ')'"
                />
              } @else {
                <line
                  class="bx-board-card-link"
                  [attr.data-link-id]="k.id"
                  [attr.data-style]="k.style"
                  [attr.data-color]="k.color"
                  [style.--bx-board-arrow]="k.color ? tokens[k.color] : null"
                  [attr.stroke-dasharray]="dashes[k.style]"
                  [attr.x1]="k.x1"
                  [attr.y1]="k.y1"
                  [attr.x2]="k.x2"
                  [attr.y2]="k.y2"
                  [attr.marker-end]="'url(#' + arrowId + (k.color ? '-' + k.color : '') + ')'"
                />
              }
              @if (k.label) {
                <text class="bx-board-card-link-label" [attr.x]="k.mx" [attr.y]="k.my - 4" text-anchor="middle" aria-hidden="true">
                  {{ k.label }}
                </text>
              }
            }
            @for (i of shapeLines(); track i.id) {
              <g
                class="bx-board-card-item bx-board-card-shape-line"
                [attr.data-board-id]="i.id"
                [attr.role]="b.readOnly ? 'img' : 'button'"
                [attr.tabindex]="b.readOnly ? null : 0"
                [attr.aria-label]="name(i)"
                [attr.aria-pressed]="b.readOnly ? null : isSelected(i.id)"
                (keydown)="onItemKey($event, i)"
                (pointerdown)="onItemDown($event, i)"
              >
                <line class="bx-board-card-hit" [attr.x1]="i.x" [attr.y1]="i.y" [attr.x2]="i.x + i.w" [attr.y2]="i.y + i.h" />
                <line
                  class="bx-board-card-stroke"
                  [attr.data-style]="i.style ?? 'solid'"
                  [attr.stroke-dasharray]="dashes[i.style ?? 'solid']"
                  [attr.x1]="i.x"
                  [attr.y1]="i.y"
                  [attr.x2]="i.x + i.w"
                  [attr.y2]="i.y + i.h"
                />
                @if (i.label) {
                  <text class="bx-board-card-link-label" [attr.x]="i.x + i.w / 2" [attr.y]="i.y + i.h / 2 - 6" text-anchor="middle" aria-hidden="true">
                    {{ i.label }}
                  </text>
                }
              </g>
            }
            @for (i of cards(); track i.id) {
              <g
                class="bx-board-card-item"
                [class.bx-board-card-note]="i.kind === 'note'"
                [class.bx-board-card-free]="i.kind === 'text'"
                [class.bx-board-card-project]="i.kind === 'project'"
                [style.--bx-board-item]="i.color ? tokens[i.color] : null"
                [class.bx-board-card-ellipse]="i.kind === 'ellipse'"
                [attr.data-board-id]="i.id"
                [attr.role]="b.readOnly ? 'img' : 'button'"
                [attr.tabindex]="b.readOnly ? null : 0"
                [attr.aria-label]="name(i)"
                [attr.aria-description]="i.kind === 'project' && i.description ? i.description : null"
                [attr.aria-pressed]="b.readOnly ? null : isSelected(i.id)"
                (keydown)="onItemKey($event, i)"
                (pointerdown)="onItemDown($event, i)"
              >
                @if (i.kind === 'ellipse') {
                  <ellipse [attr.cx]="i.x + i.w / 2" [attr.cy]="i.y + i.h / 2" [attr.rx]="i.w / 2" [attr.ry]="i.h / 2" />
                } @else {
                  <rect [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" rx="4" />
                }
                @if (i.kind === 'image') {
                  <image
                    [attr.href]="i.imageUrl"
                    [attr.x]="i.x"
                    [attr.y]="i.y"
                    [attr.width]="i.w"
                    [attr.height]="i.h"
                    aria-hidden="true"
                  />
                }
                <foreignObject [attr.x]="i.x" [attr.y]="i.y" [attr.width]="i.w" [attr.height]="i.h" aria-hidden="true">
                  @if (i.kind === 'project') {
                    <div class="bx-board-card-text">
                      <div class="bx-board-card-project-head">
                        @if (i.icon) {
                          @if (isIcon(i.icon)) {
                            <bx-icon [name]="i.icon" />
                          } @else {
                            <span class="bx-board-card-project-icon">{{ i.icon }}</span>
                          }
                        }
                        <strong>{{ i.label }}</strong>
                      </div>
                      @if (i.description) {
                        <p class="bx-board-card-project-description">{{ i.description }}</p>
                      }
                    </div>
                  } @else {
                    <div class="bx-board-card-text">{{ i.label }}</div>
                  }
                </foreignObject>
              </g>
            }
            @for (s of strokes(); track s.item.id) {
              <g
                class="bx-board-card-item bx-board-card-ink"
                [attr.data-board-id]="s.item.id"
                [attr.role]="b.readOnly ? 'img' : 'button'"
                [attr.tabindex]="b.readOnly ? null : 0"
                [attr.aria-label]="name(s.item)"
                [attr.aria-pressed]="b.readOnly ? null : isSelected(s.item.id)"
                (keydown)="onItemKey($event, s.item)"
                (pointerdown)="onItemDown($event, s.item)"
              >
                @for (p of s.paths; track $index) {
                  <path class="bx-board-card-hit" [attr.d]="p.d" />
                }
                @for (p of s.paths; track $index) {
                  <path class="bx-board-card-stroke" [attr.d]="p.d" [style.stroke-width]="p.width" />
                }
                @if (s.item.label) {
                  <text class="bx-board-card-link-label" [attr.x]="s.item.x + s.item.w / 2" [attr.y]="s.item.y - 6" text-anchor="middle" aria-hidden="true">
                    {{ s.item.label }}
                  </text>
                }
              </g>
            }
            @for (p of inkPath(); track $index) {
              <path class="bx-board-card-stroke bx-board-card-drawing" [attr.d]="p.d" [style.stroke-width]="p.width" aria-hidden="true" />
            }
            @if (lassoPath(); as path) {
              <polygon class="bx-board-card-lasso" [attr.points]="path" aria-hidden="true" />
            }
            @if (version() === 2 && !b.readOnly) {
              @for (k of lines(); track k.id) {
                <circle
                  class="bx-board-card-end"
                  [attr.data-end-for]="k.id + ' from'"
                  [attr.cx]="k.x1"
                  [attr.cy]="k.y1"
                  r="5"
                  aria-hidden="true"
                  (pointerdown)="onEndDown($event, k.id, 'from')"
                />
                <circle
                  class="bx-board-card-end"
                  [attr.data-end-for]="k.id + ' to'"
                  [attr.cx]="k.x2"
                  [attr.cy]="k.y2"
                  r="5"
                  aria-hidden="true"
                  (pointerdown)="onEndDown($event, k.id, 'to')"
                />
              }
              @for (i of b.items; track i.id) {
                @if (isSelected(i.id) && i.kind !== 'stroke') {
                  <rect
                    class="bx-board-card-handle"
                    [attr.data-handle-for]="i.id"
                    [attr.x]="i.x + i.w - handle / 2"
                    [attr.y]="i.y + i.h - handle / 2"
                    [attr.width]="handle"
                    [attr.height]="handle"
                    aria-hidden="true"
                    (pointerdown)="onHandleDown($event, i)"
                  />
                }
              }
            }
          </svg>
        </div>
        <p class="bx-sr-only" [id]="helpId">{{
            b.readOnly ? l.readOnlyInstructions : version() === 2 ? l.instructionsV2 : l.instructions
          }}</p>
        @if (legend().length) {
          <ul class="bx-board-card-legend" [attr.aria-label]="l.legend">
            @for (c of legend(); track c.color) {
              <li>
                <span class="bx-board-card-swatch" [attr.data-style]="c.style" [style.--bx-board-arrow]="tokens[c.color]" aria-hidden="true"></span>
                {{ c.text }}
              </li>
            }
          </ul>
        }
        @if (version() === 2 && (!b.readOnly || legend().length)) {
          <details class="bx-board-card-connections-panel">
            <summary>{{ l.connections }} ({{ lines().length }})</summary>
            @if (!b.readOnly && legend().length) {
              <div class="bx-board-card-meanings">
                @for (c of legend(); track c.color) {
                  <label>
                    {{ l[c.color] }} {{ l.means }}
                    <input
                      type="text"
                      maxlength="80"
                      [attr.data-legend]="c.color"
                      [value]="c.label"
                      (change)="setMeaning(c.color, $event)"
                    />
                  </label>
                }
              </div>
            }
            <ul class="bx-board-card-connections" [attr.aria-label]="l.connections">
              @for (k of lines(); track k.id) {
                <li [attr.data-link-row]="k.id">
                  @if (b.readOnly) {
                    {{ k.text }}
                  } @else {
                  <fieldset>
                  <legend class="bx-board-card-connection-text">{{ k.text }}</legend>
                  <label>
                    {{ l.styleField }}
                    <select (change)="setArrow(k.id, 'style', $event)">
                      @for (st of styles; track st) {
                        <option [value]="st" [selected]="k.style === st">{{ l[st] }}</option>
                      }
                    </select>
                  </label>
                  <label>
                    {{ l.fromSideField }}
                    <select (change)="setArrow(k.id, 'fromSide', $event)">
                      <option value="" [selected]="!k.fromSide">{{ l.centre }}</option>
                      @for (sd of sides; track sd) {
                        <option [value]="sd" [selected]="k.fromSide === sd">{{ l[sd] }}</option>
                      }
                    </select>
                  </label>
                  <label>
                    {{ l.toSideField }}
                    <select (change)="setArrow(k.id, 'toSide', $event)">
                      <option value="" [selected]="!k.toSide">{{ l.centre }}</option>
                      @for (sd of sides; track sd) {
                        <option [value]="sd" [selected]="k.toSide === sd">{{ l[sd] }}</option>
                      }
                    </select>
                  </label>
                  <label>
                    {{ l.colorField }}
                    <select data-field="color" (change)="setArrow(k.id, 'color', $event)">
                      <option value="" [selected]="!k.color">{{ l.noColor }}</option>
                      @for (c of colors; track c) {
                        <option [value]="c" [selected]="k.color === c">{{ l[c] }}</option>
                      }
                    </select>
                  </label>
                </fieldset>
                  }
                </li>
              }
              @if (!b.readOnly) {
                @for (i of images(); track i.id) {
                  <li class="bx-board-card-image-row">
                    <span>{{ i.alt }}</span>
                    <bx-icon-button
                      size="sm"
                      icon="close"
                      [label]="l.removeImage + ': ' + i.alt"
                      (pressed)="removeImage(i.id)"
                    />
                  </li>
                }
              }
            </ul>
          </details>
        } @else {
          <ul class="bx-board-card-connections bx-sr-only" [attr.aria-label]="l.connections">
            @for (k of lines(); track k.id) {
              <li>{{ k.text }}</li>
            }
          </ul>
        }
      } @else {
        <p class="bx-board-card-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-board-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-board-card-toolbar {
      gap: var(--bx-space-2);
    }
    .bx-board-card-label-edit {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
      font-size: var(--bx-font-size-sm);
    }
    .bx-board-card-label-field {
      flex: 1 1 auto;
      min-inline-size: 0;
      min-block-size: 32px;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    .bx-board-card-board {
      display: block;
      inline-size: 100%;
      block-size: var(--bx-board-height);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface);
      touch-action: none;
      user-select: none;
    }
    .bx-board-card-board:focus-visible,
    .bx-board-card-item:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: 2px;
    }
    .bx-board-card-item rect,
    .bx-board-card-item ellipse {
      fill: var(--bx-surface-raised);
      stroke: var(--bx-border);
      stroke-width: 1;
    }
    .bx-board-card-item.bx-board-card-ellipse .bx-board-card-text {
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    .bx-board-card-shape-line .bx-board-card-stroke {
      stroke: var(--bx-text);
      stroke-width: 2;
      stroke-linecap: round;
    }
    .bx-board-card-shape-line .bx-board-card-hit {
      stroke: transparent;
      stroke-width: 12;
    }
    .bx-board-card-shape-line[aria-pressed='true'] .bx-board-card-stroke {
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .bx-board-card-ink path,
    .bx-board-card-drawing {
      fill: none;
      stroke: var(--bx-text);
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .bx-board-card-drawing {
      pointer-events: none;
    }
    .bx-board-card-ink .bx-board-card-hit {
      stroke: transparent;
      stroke-width: 14;
      pointer-events: stroke;
    }
    .bx-board-card-ink[aria-pressed='true'] .bx-board-card-hit {
      stroke: color-mix(in srgb, var(--bx-accent) 35%, var(--bx-surface));
    }
    .bx-board-card-board[data-tool],
    .bx-board-card-board[data-tool] .bx-board-card-item {
      cursor: crosshair;
    }
    .bx-board-card-lasso {
      fill: color-mix(in srgb, var(--bx-accent) 10%, transparent);
      stroke: var(--bx-accent);
      stroke-width: 1.5;
      stroke-dasharray: 6 4;
      pointer-events: none;
    }
    .bx-board-card-item.bx-board-card-note rect {
      fill: color-mix(in srgb, var(--bx-warn) 18%, var(--bx-surface-raised));
    }
    .bx-board-card-item.bx-board-card-free rect {
      fill: transparent;
      stroke: none;
    }
    .bx-board-card-item.bx-board-card-project rect {
      stroke: var(--bx-text-muted);
      stroke-width: 1.5;
    }
    .bx-board-card-project-head {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-board-card-project-icon {
      font-size: var(--bx-chart-font-size-md);
    }
    .bx-board-card-project-description {
      margin: var(--bx-space-1) 0 0;
      color: var(--bx-text-muted);
    }
    .bx-board-card-end {
      fill: var(--bx-surface-raised);
      stroke: var(--bx-accent);
      stroke-width: 1.5;
      cursor: crosshair;
    }
    .bx-board-card-connections-panel {
      font-size: var(--bx-font-size-sm);
    }
    .bx-board-card-connections-panel summary {
      cursor: pointer;
    }
    .bx-board-card-connections-panel ul {
      margin: var(--bx-space-2) 0 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: var(--bx-space-2);
    }
    .bx-board-card-connections-panel fieldset {
      margin: 0;
      padding: 0;
      border: none;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1) var(--bx-space-3);
    }
    .bx-board-card-connection-text {
      float: inline-start;
      padding: 0;
      flex: 1 1 12rem;
      overflow-wrap: anywhere;
    }
    .bx-board-card-image-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-3);
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .bx-board-card-legend {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr));
      gap: var(--bx-space-1) var(--bx-space-4);
      margin: 0;
      padding: 0;
      list-style: none;
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-board-card-legend li {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-board-card-swatch {
      flex: none;
      position: relative;
      inline-size: 32px;
      margin-inline-end: 6px;
      border-block-start: 2px solid;
      color: var(--bx-board-arrow);
    }
    .bx-board-card-swatch::after {
      content: '';
      position: absolute;
      inset-block-start: -6px;
      inset-inline-start: 100%;
      border-block: 5px solid transparent;
      border-inline-start: 8px solid;
    }
    .bx-board-card-swatch[data-style='dashed'] {
      border-block-start-style: dashed;
    }
    .bx-board-card-swatch[data-style='dotted'] {
      border-block-start-style: dotted;
    }
    .bx-board-card-meanings {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2) var(--bx-space-3);
      margin-block-start: var(--bx-space-2);
    }
    .bx-board-card-meanings input {
      max-inline-size: 100%;
    }
    .bx-board-card-meanings input,
    .bx-board-card-connections-panel select {
      min-block-size: 32px;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
    }
    .bx-board-card-handle {
      fill: var(--bx-accent);
      stroke: var(--bx-surface);
      cursor: nwse-resize;
    }
    .bx-board-card-item.bx-board-card-group rect {
      fill: none;
      stroke: var(--bx-text-muted);
      stroke-dasharray: 6 4;
    }
    .bx-board-card-item[aria-pressed='true'] rect,
    .bx-board-card-item[aria-pressed='true'] ellipse,
    .bx-board-card-item.bx-board-card-free[aria-pressed='true'] rect {
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .bx-board-card-item[role='button'] {
      cursor: grab;
    }
    .bx-board-card-diagram {
      block-size: auto;
      border: 0;
    }
    .bx-board-card-diagram:focus-visible {
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-board-card-diagram-frame {
      overflow: clip;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
    }
    /* The board takes every touch: on a phone it leaves page beside it to scroll by. */
    @media (max-width: 40rem), (max-height: 30rem) {
      .bx-board-card-diagram-frame {
        max-block-size: 60svh;
      }
    }
    /* The drag ends would hide the arrow heads: they show under the pointer. */
    .bx-board-card-diagram .bx-board-card-end:not(:hover) {
      opacity: 0;
    }
    .bx-board-card-diagram .bx-board-card-item.bx-board-card-project rect {
      stroke: var(--bx-board-item, var(--bx-text-muted));
    }
    .bx-board-card-diagram .bx-board-card-item.bx-board-card-project[aria-pressed='true'] rect {
      stroke: var(--bx-accent);
    }
    .bx-board-card-diagram .bx-board-card-project .bx-board-card-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 0 var(--bx-space-2);
      line-height: 1.25;
      text-align: center;
    }
    .bx-board-card-diagram .bx-board-card-project-head {
      justify-content: center;
      font-size: var(--bx-chart-font-size-lg);
    }
    .bx-board-card-diagram .bx-board-card-project-description {
      margin: 0;
    }
    .bx-board-card-diagram .bx-board-card-item.bx-board-card-group rect {
      fill: color-mix(in srgb, var(--bx-surface-raised) 60%, var(--bx-surface));
      stroke: color-mix(in srgb, var(--bx-text-muted) 55%, var(--bx-surface));
      stroke-dasharray: none;
      /* Its inside is the board: a press there pans, as on an unfilled frame. */
      pointer-events: stroke;
    }
    .bx-board-card-diagram .bx-board-card-group text {
      fill: var(--bx-text-muted);
    }
    /* B-123: the board is drawn smaller on a phone, so its text keeps the charts' sizes in every theme. */
    text {
      fill: var(--bx-text);
      font-family: var(--bx-font);
      font-size: var(--bx-chart-font-size-sm);
    }
    .bx-board-card-link {
      fill: none;
      stroke: var(--bx-board-arrow, var(--bx-text-muted));
      stroke-width: 1.5;
      stroke-linecap: round;
    }
    .bx-board-card-link[data-color] {
      stroke-width: 2;
    }
    .bx-board-card-arrow {
      fill: var(--bx-board-arrow, var(--bx-text-muted));
    }
    .bx-board-card-link-label {
      fill: var(--bx-text-muted);
    }
    .bx-board-card-text {
      box-sizing: border-box;
      block-size: 100%;
      padding: var(--bx-space-2);
      overflow: hidden;
      color: var(--bx-text);
      font-size: var(--bx-chart-font-size-sm);
      overflow-wrap: anywhere;
    }
    .bx-board-card-muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxBoardCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<BoardLabels>>({});
  /** The consumer's pattern for an image item's `imageUrl` (F-080-T01); default relative paths only. */
  readonly imageUrlPattern = input<RegExp | undefined>(undefined);
  /** Who the owner's edits are attributed to. */
  readonly author = input('owner');
  /** Each edit, validated and already applied here; the consumer saves it. */
  readonly changed = output<BoardOp>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly uid = nextBoardId++;
  protected readonly helpId = `bx-board-${this.uid}-help`;
  protected readonly arrowId = `bx-board-${this.uid}-arrow`;
  protected readonly zooms = ZOOMS;
  protected readonly handle = HANDLE;
  protected readonly styles = BOARD_LINK_STYLES;
  protected readonly colors = BOARD_LINK_COLORS;
  protected readonly tokens = COLOR_TOKENS;
  protected readonly sides = BOARD_SIDES;
  /** F-054-T03: the line pattern of each arrow style; the connections list says the style in words too. */
  protected readonly dashes: Record<BoardLinkStyle, string | null> = {
    solid: null,
    dashed: '8 5',
    dotted: '0.5 4',
  };
  protected readonly isIcon = isIconName;
  protected readonly words = computed<BoardLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  private readonly validSurface = computed(() => {
    const r = validateSurfaceResult(this.surface(), { imageUrlPattern: this.imageUrlPattern() });
    return r.ok && r.surface.component === 'nerv-board-card' ? r.surface : null;
  });
  private readonly valid = computed(() => this.validSurface()?.props ?? null);
  /** The board's surface version: 2 adds resize, text labels and project cards (F-054). */
  protected readonly version = computed<BoardVersion>(() => this.validSurface()?.version ?? 1);
  protected readonly title = computed(() => this.valid()?.title ?? 'Board');
  /** The board as edited here; a new payload replaces it. */
  protected readonly board = linkedSignal<Props | null, Props | null>({
    source: this.valid,
    computation: (p) => p,
  });
  protected readonly selected = linkedSignal<unknown, string[]>({
    source: this.valid,
    computation: () => [],
  });
  protected readonly editing = signal<{
    id: string;
    field: 'label' | 'description';
    text: string;
  } | null>(null);
  protected readonly zoomAt = linkedSignal<unknown, number>({
    source: this.valid,
    computation: () => ZOOM_START,
  });
  private readonly pan = linkedSignal<unknown, { x: number; y: number }>({
    source: this.valid,
    computation: () => ({ x: 0, y: 0 }),
  });
  /** The board's extent when it arrived, so editing does not move the view. */
  protected readonly diagram = computed(() => this.valid()?.look === 'diagram');
  protected readonly readable = READABLE;
  protected readonly round = Math.round;
  protected readonly extent = computed(() =>
    boardExtent(this.valid()?.items ?? [], [...this.firstRoutes().values()].flat()),
  );
  /** The width the board has on the page, in pixels; 0 until it is measured. */
  private readonly frame = signal(0);
  private readonly frameBox = viewChild<ElementRef<HTMLElement>>('frame');
  private readonly shift = computed(() =>
    this.diagram() ? openingShift(this.extent(), this.valid()!.items, this.frame(), READABLE) : 0,
  );
  protected readonly viewBox = computed(() => {
    const { x, y } = this.pan();
    return boardViewBox(this.extent(), this.zoomAt(), { x: x + this.shift(), y });
  });

  protected readonly groups = computed(
    () => this.board()?.items.filter((i) => i.kind === 'group') ?? [],
  );
  protected readonly cards = computed(
    () => this.board()?.items.filter((i) => !['group', 'line', 'stroke'].includes(i.kind)) ?? [],
  );
  /** F-080-T02: the pictures, each with its remove button in the Connections list. */
  protected readonly images = computed(
    () => this.board()?.items.filter((i) => i.kind === 'image') ?? [],
  );
  /** F-054-T05: line items, drawn over the arrows and under the cards. */
  protected readonly shapeLines = computed(
    () => this.board()?.items.filter((i) => i.kind === 'line') ?? [],
  );
  /** F-082-T01: the freehand strokes, drawn over everything else. */
  protected readonly strokes = computed(() =>
    (this.board()?.items ?? [])
      .filter((i) => i.kind === 'stroke')
      .map((item) => ({ item, paths: inkPaths(item.points!, item) })),
  );
  /** The last stroke this author drew that is still on the board: what undo takes off. */
  protected readonly lastStroke = computed(() =>
    this.strokes()
      .filter((s) => s.item.by === this.author())
      .at(-1),
  );
  /** The tool in hand, if any. */
  protected readonly tool = signal<BoardTool | null>(null);
  /** The stroke being drawn, in board units. */
  private readonly ink = signal<readonly BoardPoint[]>([]);
  protected readonly inkPath = computed(() => (this.ink().length ? inkPaths(this.ink()) : []));
  /** The lasso being drawn, in board units. */
  private readonly lassoPoints = signal<Point[] | null>(null);
  protected readonly lassoPath = computed(
    () =>
      this.lassoPoints()
        ?.map((p) => `${Math.round(p.x)},${Math.round(p.y)}`)
        .join(' ') ?? null,
  );
  /** F-054-T06: the colours the arrows use, each with the board's text for it (`text`: its name when it has none). */
  protected readonly legend = computed(() => {
    const b = this.board();
    const used = new Set(b?.links.map((k) => k.color));
    // In the board's own order, then the colours it says nothing about.
    const order = new Set([...(b?.legend ?? []).map((e) => e.color), ...BOARD_LINK_COLORS]);
    return [...order]
      .filter((c) => used.has(c))
      .map((color) => {
        const label = b?.legend?.find((e) => e.color === color)?.label ?? '';
        // The sample line is dashed or dotted when every arrow of its colour is.
        const styles = new Set(b!.links.filter((k) => k.color === color).map((k) => k.style));
        const style = styles.size === 1 ? ([...styles][0] ?? 'solid') : 'solid';
        return { color, label, style, text: label || this.words()[color] };
      });
  });
  /** A press or the arrow keys move or resize an item: the arrows wait for the drop, or for a pause in the keys. */
  private readonly moving = signal(false);
  private keysRest?: ReturnType<typeof setTimeout>;
  /** F-054-T07: the board as it arrived with its routes; the view leaves room for them. */
  private readonly first = linkedSignal<
    { board: Props | null; moving: boolean },
    { board: Props | null; routes: ReadonlyMap<string, Point[]> }
  >({
    source: () => ({ board: this.valid(), moving: this.moving() }),
    // A consumer may hand each key's move back as a new board: that waits too.
    computation: ({ board, moving }, before) =>
      before && (moving || before.value.board === board)
        ? before.value
        : { board, routes: routesOf(board) },
  });
  private readonly firstRoutes = computed(() => this.first().routes);
  private readonly routes = linkedSignal<
    { board: Props | null; moving: boolean },
    ReadonlyMap<string, Point[]>
  >({
    source: () => ({ board: this.board(), moving: this.moving() }),
    computation: ({ board, moving }, before) =>
      moving && before
        ? before.value
        : board === this.valid()
          ? this.firstRoutes()
          : routesOf(board),
  });
  /** F-054-T08: where each group's title starts in the diagram look: the first place no arrow or card is in. */
  protected readonly titleAt = computed(() => {
    const b = this.board();
    const found = new Map<string, number>();
    if (!b || !this.diagram()) return found;
    const taken = [
      ...[...this.routes().values()].flatMap((r) =>
        r.slice(1).map((q, i) => ({
          x: Math.min(q.x, r[i]!.x),
          y: Math.min(q.y, r[i]!.y),
          w: Math.abs(q.x - r[i]!.x),
          h: Math.abs(q.y - r[i]!.y),
        })),
      ),
      ...this.cards(),
    ];
    for (const g of this.groups()) {
      const width = g.label.length * TITLE_LETTER;
      const free = (x: number) =>
        taken.every(
          (t) =>
            t.x >= x + width + TITLE_ROOM ||
            t.x + t.w <= x - TITLE_ROOM ||
            t.y >= g.y + 22 + TITLE_ROOM ||
            t.y + t.h <= g.y + 8 - TITLE_ROOM,
        );
      for (let x = g.x + 8; x + width < g.x + g.w; x += 10)
        if (free(x)) {
          found.set(g.id, x);
          break;
        }
    }
    return found;
  });
  protected readonly lines = computed(() => {
    const b = this.board();
    if (!b) return [];
    const byId = new Map(b.items.map((i) => [i.id, i]));
    const ends = linkEnds(b.items, b.links);
    const routes = this.routes();
    const l = this.words();
    const v2 = this.version() === 2;
    const meaning = new Map(this.legend().map((c) => [c.color, c.text]));
    return b.links.map((k) => {
      const from = byId.get(k.from)!;
      const to = byId.get(k.to)!;
      const route = routes.get(k.id);
      const { start, tip } = route ? { start: route[0]!, tip: route.at(-1)! } : ends.get(k.id)!;
      const middle = route ? longestRun(route) : [start, tip];
      const style = k.style ?? 'solid';
      return {
        id: k.id,
        style,
        color: k.color ?? null,
        fromSide: k.fromSide,
        toSide: k.toSide,
        label: k.label ?? '',
        x1: start.x,
        y1: start.y,
        x2: tip.x,
        y2: tip.y,
        path: route ? roundedPath(route) : null,
        mx: (middle[0]!.x + middle[1]!.x) / 2,
        my: (middle[0]!.y + middle[1]!.y) / 2,
        text: `${from.alt || from.label || from.id} → ${to.alt || to.label || to.id}${k.label ? `: ${k.label}` : ''}${v2 ? `, ${l[style]}` : ''}${k.color ? `, ${meaning.get(k.color)}` : ''}`,
      };
    });
  });

  private drag: {
    pointer: number;
    id: string | null;
    /** Resizing from the handle rather than moving. */
    resize?: boolean;
    /** Dragging an arrow end: the link and which end. */
    end?: { link: string; which: 'from' | 'to' };
    /** Drawing a lasso (F-054-T05) or a stroke, or erasing (F-082-T01). */
    tool?: BoardTool;
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.keysRest));
    afterRenderEffect((onCleanup) => {
      const el = this.frameBox()?.nativeElement;
      if (!el || !this.diagram() || typeof ResizeObserver !== 'function') return;
      const observer = new ResizeObserver(([e]) => this.frame.set(e!.contentRect.width));
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
    // The label field takes focus when it opens.
    afterRenderEffect({
      write: () => {
        if (this.editing())
          this.host.querySelector<HTMLInputElement>('input.bx-board-card-label-field')?.focus();
      },
    });
  }

  protected name(i: BoardItem): string {
    const l = this.words();
    const kind = {
      box: l.box,
      note: l.note,
      group: l.group,
      text: l.text,
      project: l.project,
      ellipse: l.ellipse,
      line: l.line,
      image: l.image,
      stroke: l.stroke,
    }[i.kind];
    const group = i.group ? this.board()?.items.find((g) => g.id === i.group) : undefined;
    const where = group ? `, in ${group.label}` : '';
    // A line says its style in words, as an arrow does.
    if (i.kind === 'line')
      return `${kind}${i.label ? `: ${i.label}` : ''}, ${l[i.style ?? 'solid']}${where}`;
    if (i.kind === 'image') return `${kind}: ${i.alt}${where}`;
    // The pen gives no label: a stroke without one is told by its place among the strokes.
    if (i.kind === 'stroke' && !i.label)
      return `${kind} ${this.strokes().findIndex((s) => s.item.id === i.id) + 1}${where}`;
    return `${kind}: ${i.label}${where}`;
  }

  protected isSelected(id: string): boolean {
    return this.selected().includes(id);
  }

  /** Applies one of the owner's edits here and emits it; an edit the board rules refuse changes nothing. */
  private edit(op: BoardOp): boolean {
    const b = this.board();
    if (!b || b.readOnly) return false;
    const r = applyBoardOps(b, [op], this.version(), this.imageUrlPattern());
    if (!r.ok) return false;
    this.board.set(r.props);
    this.changed.emit(op);
    return true;
  }

  /** F-082-T01: takes a tool in hand in place of the one before, or puts it down. */
  protected pick(tool: BoardTool, on: boolean): void {
    this.tool.set(on ? tool : null);
  }

  protected undoStroke(): void {
    const last = this.lastStroke();
    if (last) this.removeStroke(last.item.id);
  }

  private removeStroke(id: string): void {
    if (this.edit({ op: 'remove', by: this.author(), id }))
      this.selected.update((s) => s.filter((x) => x !== id));
  }

  /** The tools' keys, on the board and on its items. */
  private onToolKey(event: KeyboardEvent): void {
    if (this.version() !== 2 || this.board()?.readOnly || event.altKey) return;
    const key = event.key.toLowerCase();
    if (event.ctrlKey || event.metaKey) {
      if (key !== 'z' || event.shiftKey || !this.lastStroke()) return;
      event.preventDefault();
      // An item in focus may be the stroke that goes.
      this.focusBoard();
      this.undoStroke();
    } else if (key === 'p' || key === 'e') {
      event.preventDefault();
      const tool = key === 'p' ? 'pen' : 'eraser';
      this.pick(tool, this.tool() !== tool);
    } else if (key === 'escape') this.tool.set(null);
  }

  private focusBoard(): void {
    this.host.querySelector<SVGSVGElement>('svg.bx-board-card-board')?.focus();
  }

  /** The stroke just drawn becomes an item, as one validated edit. */
  private endStroke(): void {
    const drawn = this.ink();
    const b = this.board();
    this.ink.set([]);
    if (!b || !drawn.length) return;
    const item = {
      id: freeId(b, 'stroke'),
      kind: 'stroke' as const,
      label: '',
      ...strokeShape(drawn),
    };
    this.edit({ op: 'add', by: this.author(), item });
  }

  private erase(from: Point, to: Point): void {
    for (const id of touchedStrokes(this.board()?.items ?? [], from, to)) this.removeStroke(id);
  }

  protected add(kind: AddedKind): void {
    const b = this.board();
    if (!b) return;
    const [vx, vy, vw, vh] = this.viewBox().split(' ').map(Number) as [
      number,
      number,
      number,
      number,
    ];
    const { w, h } = SIZES[kind];
    const item = {
      id: freeId(b, kind),
      kind,
      x: Math.round(vx + (vw - w) / 2),
      y: Math.round(vy + (vh - h) / 2),
      w,
      h,
      label: '',
    };
    if (this.edit({ op: 'add', by: this.author(), item }))
      this.editing.set({ id: item.id, field: 'label', text: '' });
  }

  protected groupSelected(): void {
    const b = this.board();
    const members = b?.items.filter((i) => this.isSelected(i.id) && i.kind !== 'group') ?? [];
    if (!b || !members.length) return;
    const boxes = members.map(itemBox);
    const x = Math.min(...boxes.map((i) => i.x)) - 20;
    const y = Math.min(...boxes.map((i) => i.y)) - 30;
    const w = Math.max(...boxes.map((i) => i.x + i.w)) + 20 - x;
    const h = Math.max(...boxes.map((i) => i.y + i.h)) + 20 - y;
    const group = {
      id: freeId(b, 'group'),
      kind: 'group' as const,
      x,
      y,
      w,
      h,
      label: this.words().group,
    };
    if (!this.edit({ op: 'add', by: this.author(), item: group })) return;
    this.edit({ op: 'group', by: this.author(), ids: members.map((i) => i.id), group: group.id });
    this.selected.set([]);
  }

  protected zoomBy(step: number): void {
    this.zoomAt.update((z) => Math.max(0, Math.min(ZOOMS.length - 1, z + step)));
  }

  protected resetView(): void {
    this.zoomAt.set(ZOOM_START);
    this.pan.set({ x: 0, y: 0 });
  }

  protected onBoardKey(event: KeyboardEvent): void {
    this.onToolKey(event);
    if (event.target !== event.currentTarget) return;
    const d = (event.shiftKey ? BIG_STEP : STEP * 4) / ZOOMS[this.zoomAt()]!;
    const move = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[
      event.key
    ];
    if (!move) return;
    event.preventDefault();
    this.pan.update((p) => ({ x: p.x + move[0]!, y: p.y + move[1]! }));
  }

  protected onItemKey(event: KeyboardEvent, i: BoardItem): void {
    if (this.board()?.readOnly) return;
    const d = event.shiftKey ? BIG_STEP : STEP;
    const move = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[
      event.key
    ];
    if (move) {
      event.preventDefault();
      event.stopPropagation();
      this.waitForKeys();
      if (event.altKey) {
        if (this.version() === 2) this.resize(i, i.w + move[0]!, i.h + move[1]!);
        return;
      }
      this.edit({ op: 'move', by: this.author(), id: i.id, x: i.x + move[0]!, y: i.y + move[1]! });
      return;
    }
    if (event.key === ' ') {
      event.preventDefault();
      this.selected.update((s) => (s.includes(i.id) ? s.filter((x) => x !== i.id) : [...s, i.id]));
    } else if (event.key === 'c' || event.key === 'C') {
      const [from] = this.selected();
      if (this.selected().length !== 1 || from === i.id) return;
      event.preventDefault();
      const link = { id: freeId(this.board()!, 'link'), from: from!, to: i.id };
      if (this.edit({ op: 'connect', by: this.author(), link })) this.selected.set([]);
    } else if (event.key === 'Enter' && i.kind !== 'image') {
      event.preventDefault();
      this.editing.set({ id: i.id, field: 'label', text: i.label });
    } else if ((event.key === 'd' || event.key === 'D') && i.kind === 'project') {
      event.preventDefault();
      this.editing.set({ id: i.id, field: 'description', text: i.description ?? '' });
    } else if ((event.key === 's' || event.key === 'S') && i.kind === 'line') {
      // F-054-T05: S steps a line through solid, dashed and dotted.
      event.preventDefault();
      const at = BOARD_LINK_STYLES.indexOf(i.style ?? 'solid');
      const style = BOARD_LINK_STYLES[(at + 1) % BOARD_LINK_STYLES.length]!;
      this.edit({ op: 'arrow', by: this.author(), id: i.id, style });
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && i.kind === 'image') {
      event.preventDefault();
      this.removeImage(i.id);
    } else if ((event.key === 'Delete' || event.key === 'Backspace') && i.kind === 'stroke') {
      event.preventDefault();
      this.focusBoard();
      this.removeStroke(i.id);
    } else if (event.key === 'Escape') {
      this.selected.set([]);
    }
  }

  /** F-080-T02: takes a picture and its arrows off; what had the focus goes with it, so the board takes it. */
  protected removeImage(id: string): void {
    if (!this.edit({ op: 'remove', by: this.author(), id })) return;
    this.selected.update((s) => s.filter((x) => x !== id));
    this.host.querySelector<SVGSVGElement>('svg.bx-board-card-board')?.focus();
  }

  /** Routing takes too long to do at each key: the arrows of a diagram follow when the keys rest. */
  private waitForKeys(): void {
    if (!this.diagram()) return;
    clearTimeout(this.keysRest);
    this.moving.set(true);
    this.keysRest = setTimeout(() => this.moving.set(false), KEYS_REST);
  }

  /** Resizes an item within the board's size limits, as one validated edit; a line's end moves either way. */
  private resize(i: BoardItem, w: number, h: number): void {
    const clamp = (v: number) => clampSize(i, v);
    const [cw, ch] = [clamp(w), clamp(h)];
    if (cw !== i.w || ch !== i.h)
      this.edit({ op: 'resize', by: this.author(), id: i.id, w: cw, h: ch });
  }

  protected onLabelKey(event: KeyboardEvent): void {
    const e = this.editing();
    if (!e || (event.key !== 'Enter' && event.key !== 'Escape')) return;
    event.preventDefault();
    if (event.key === 'Enter')
      this.edit(
        e.field === 'label'
          ? { op: 'label', by: this.author(), id: e.id, label: e.text.trim() }
          : { op: 'describe', by: this.author(), id: e.id, description: e.text.trim() },
      );
    this.editing.set(null);
    this.host.querySelector<SVGGElement>(`[data-board-id="${CSS.escape(e.id)}"]`)?.focus();
  }

  /** Pointer position in board units, or null where the browser cannot tell (no layout). */
  private point(event: PointerEvent): { x: number; y: number } | null {
    const svg = this.host.querySelector<SVGSVGElement>('svg.bx-board-card-board');
    const m = svg?.getScreenCTM?.();
    if (!svg || !m) return null;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  protected onItemDown(event: PointerEvent, i: BoardItem): void {
    // With a tool in hand, a press on an item starts the tool on the board instead.
    if (this.board()?.readOnly || event.button !== 0 || this.tool()) return;
    const p = this.point(event);
    if (!p) return;
    event.stopPropagation();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.drag = { pointer: event.pointerId, id: i.id, x: p.x, y: p.y, ox: i.x, oy: i.y };
  }

  /** The pen and the eraser work over the handles and arrow ends too. */
  private inking(): boolean {
    return this.tool() === 'pen' || this.tool() === 'eraser';
  }

  protected onHandleDown(event: PointerEvent, i: BoardItem): void {
    if (event.button !== 0 || this.inking()) return;
    const p = this.point(event);
    if (!p) return;
    event.stopPropagation();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.drag = {
      pointer: event.pointerId,
      id: i.id,
      resize: true,
      x: p.x,
      y: p.y,
      ox: i.w,
      oy: i.h,
    };
  }

  /** F-054-T06: what a colour means; an empty field takes the text off. */
  protected setMeaning(color: BoardLinkColor, event: Event): void {
    const label = (event.target as HTMLInputElement).value.trim() || null;
    this.edit({ op: 'legend', by: this.author(), color, label });
  }

  protected setArrow(
    id: string,
    key: 'style' | 'color' | 'fromSide' | 'toSide',
    event: Event,
  ): void {
    const value = (event.target as HTMLSelectElement).value;
    this.edit(
      key === 'style'
        ? { op: 'arrow', by: this.author(), id, style: value as BoardLinkStyle }
        : ({ op: 'arrow', by: this.author(), id, [key]: value || null } as BoardOp),
    );
  }

  protected onEndDown(event: PointerEvent, link: string, which: 'from' | 'to'): void {
    if (event.button !== 0 || this.inking()) return;
    const p = this.point(event);
    if (!p) return;
    event.stopPropagation();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.drag = {
      pointer: event.pointerId,
      id: null,
      end: { link, which },
      x: p.x,
      y: p.y,
      ox: 0,
      oy: 0,
    };
  }

  protected onBoardDown(event: PointerEvent): void {
    if (event.button !== 0 || this.drag) return;
    const p = this.point(event);
    if (!p) return;
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    const tool = this.tool();
    if (tool && this.version() === 2 && !this.board()?.readOnly) {
      this.drag = { pointer: event.pointerId, id: null, tool, x: p.x, y: p.y, ox: 0, oy: 0 };
      if (tool === 'lasso') this.lassoPoints.set([p]);
      else if (tool === 'pen') this.ink.set(withPoint([], inkPoint(p, event)));
      else this.erase(p, p);
      return;
    }
    const pan = this.pan();
    this.drag = {
      pointer: event.pointerId,
      id: null,
      x: event.clientX,
      y: event.clientY,
      ox: pan.x,
      oy: pan.y,
    };
  }

  protected onPointerMove(event: PointerEvent): void {
    const d = this.drag;
    if (!d || event.pointerId !== d.pointer || d.end) return;
    if (d.tool) {
      const p = this.point(event);
      if (!p) return;
      if (d.tool === 'lasso') this.lassoPoints.update((ps) => [...(ps ?? []), p]);
      else if (d.tool === 'pen') this.ink.update((ps) => withPoint(ps, inkPoint(p, event)));
      else {
        this.erase(d, p);
        Object.assign(d, p);
      }
      return;
    }
    if (d.id === null) {
      // Pan: the board follows the pointer, in board units at the current zoom.
      const svg = this.host.querySelector<SVGSVGElement>('svg.bx-board-card-board')!;
      const scale =
        1 /
        (svg.getScreenCTM?.()?.a ||
          (svg.getBoundingClientRect().width || 1) / Number(this.viewBox().split(' ')[2]));
      this.pan.set({
        x: d.ox - (event.clientX - d.x) * scale,
        y: d.oy - (event.clientY - d.y) * scale,
      });
      return;
    }
    const p = this.point(event);
    const b = this.board();
    if (!p || !b) return;
    const x = Math.round(d.ox + p.x - d.x);
    const y = Math.round(d.oy + p.y - d.y);
    const item = b.items.find((i) => i.id === d.id);
    if (!item) return;
    const patch = d.resize ? { w: clampSize(item, x), h: clampSize(item, y) } : { x, y };
    clearTimeout(this.keysRest);
    this.moving.set(true);
    this.board.set({ ...b, items: b.items.map((i) => (i.id === d.id ? { ...i, ...patch } : i)) });
  }

  protected onPointerUp(event: PointerEvent): void {
    const d = this.drag;
    if (!d || event.pointerId !== d.pointer) return;
    this.drag = null;
    this.moving.set(false);
    if (d.tool === 'pen') return this.endStroke();
    if (d.tool === 'eraser') return;
    if (d.tool) {
      // The items the closed path encloses become the selection; Shift adds them to it.
      const ids = lassoed(this.board()?.items ?? [], this.lassoPoints() ?? []);
      this.lassoPoints.set(null);
      this.selected.update((s) => (event.shiftKey ? [...new Set([...s, ...ids])] : ids));
      return;
    }
    if (d.end) {
      // The end snaps to the side of its item nearest where it was dropped.
      const p = this.point(event);
      const b = this.board();
      const link = b?.links.find((k) => k.id === d.end!.link);
      const item = link && b?.items.find((i) => i.id === link[d.end!.which]);
      if (!p || !item) return;
      const key = d.end.which === 'from' ? 'fromSide' : 'toSide';
      this.edit({ op: 'arrow', by: this.author(), id: link.id, [key]: nearestSide(item, p) });
      return;
    }
    if (d.id === null) return;
    const item = this.board()?.items.find((i) => i.id === d.id);
    if (d.resize) {
      if (!item || (item.w === d.ox && item.h === d.oy)) return;
      const b = this.board()!;
      this.board.set({
        ...b,
        items: b.items.map((i) => (i.id === d.id ? { ...i, w: d.ox, h: d.oy } : i)),
      });
      this.edit({ op: 'resize', by: this.author(), id: item.id, w: item.w, h: item.h });
      return;
    }
    if (!item || (item.x === d.ox && item.y === d.oy)) return;
    // Back to where it started, then the move as one validated edit.
    const b = this.board()!;
    this.board.set({
      ...b,
      items: b.items.map((i) => (i.id === d.id ? { ...i, x: d.ox, y: d.oy } : i)),
    });
    this.edit({ op: 'move', by: this.author(), id: item.id, x: item.x, y: item.y });
  }
}
