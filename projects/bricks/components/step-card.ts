import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  booleanAttribute,
  DestroyRef,
  ElementRef,
  afterEveryRender,
  computed,
  inject,
  input,
  output,
  signal,
  type TemplateRef,
} from '@angular/core';
import { projectPrefix } from './project-prefix';
import { BxIcon } from './icon';
import { BxLevelBars, type BxLevel } from './level-bars';
import { highlightParts, type TextPart } from './highlight-parts';
import type { WorkGraphAreaStyle, WorkGraphNodeState } from './work-graph-layout';
import type { WorkGraphHighlight, WorkGraphRole } from './work-graph';

export type StepCardSize = 'full' | 'row' | 'block' | 'bar' | 'box';
export const STEP_CARD_SIZES: readonly StepCardSize[] = ['full', 'row', 'block', 'bar', 'box'];

export type StepCardTone = 'accent' | 'ok' | 'warn' | 'danger' | 'neutral';

/** One step item model rendered across all five bx-step-card sizes. */
export interface StepCardItem {
  readonly id: string;
  readonly title: string;
  /** Optional queue rank (1 first). */
  readonly rank?: number;
  /** Optional short project icon/mark (e.g. emoji). */
  readonly projectMark?: string;
  readonly projectLabel?: string;
  readonly area?: string;
  /** B-122: the host's words for the area the edge stands for; in the accessible name (the hover is `tooltip`). */
  readonly areaLabel?: string;
  readonly areaStyle?: WorkGraphAreaStyle | null;
  readonly state?: WorkGraphNodeState;
  readonly stateWord?: string;
  /** Optional hours / slack / critical summary text. */
  readonly meta?: string;
  readonly queue?: string;
  /** F-099-T01: on the box, the host's words for who runs the step, for the work going on now, and for a note on it. */
  readonly runner?: string;
  readonly working?: string;
  readonly note?: string;
  readonly roleWord?: string;
  readonly tone?: StepCardTone;
  /** Optional inclusive ISO start/end dates (YYYY-MM-DD) for bar and block sizes. */
  readonly start?: string;
  readonly end?: string;
  readonly subtitle?: string;
  readonly critical?: boolean;
  /** F-006-T18: the step's category icon (a bricks icon name, such as `code`) and its label, its accessible name. */
  readonly categoryIcon?: string;
  readonly categoryLabel?: string;
  /** F-102-T01: a level as small bars after the category icon, its words in the card's name; the bar size has no room. */
  readonly level?: BxLevel;
  /**
   * F-017-T25: the host's words for a step done but not finished (in an open PR, or merged and waiting to be
   * verified); the full card draws diagonal stripes and a muted id and title, and shows these words.
   */
  readonly waiting?: string;
  /**
   * F-033-T30: the owner's step: the two-line row draws the face icon before its mark (decorative: the host's words,
   * such as "owner check", say it).
   */
  readonly owner?: boolean;
  /**
   * F-029-T14: the host's words for a draft (a step waiting for Confirm); the block card draws a dashed border and
   * shows these words before the title, so the dash is never the only cue.
   */
  readonly draft?: string;
  /**
   * F-017-T31: the host's hover text (what the step waits on, its forecast start): the title of the full card, the row
   * and the box; none keeps the card's present titles.
   */
  readonly tooltip?: string;
}

const TONE_TOKEN: Record<StepCardTone, string> = {
  accent: 'var(--bx-accent)',
  ok: 'var(--bx-ok)',
  warn: 'var(--bx-warn)',
  danger: 'var(--bx-danger)',
  neutral: 'var(--bx-text-muted)',
};

export const AREA_COLOR_TOKEN: Record<WorkGraphAreaStyle['colorSlot'], string> = {
  'series-blue': 'var(--bx-series-blue)',
  'series-green': 'var(--bx-series-green)',
  'series-orange': 'var(--bx-series-orange)',
  'series-violet': 'var(--bx-series-violet)',
  info: 'var(--bx-info)',
  accent: 'var(--bx-accent)',
  'text-muted': 'var(--bx-text-muted)',
};

const CUSTOM_PROPERTY = /^--[A-Za-z0-9_-]+$/;

/** F-029-T16: an area's colour: its `colorToken` when it names a custom property, else its slot's token. */
export function areaColor(style: WorkGraphAreaStyle): string {
  const token = style.colorToken;
  return token !== undefined && CUSTOM_PROPERTY.test(token)
    ? `var(${token})`
    : AREA_COLOR_TOKEN[style.colorSlot];
}

/**
 * One step card component in five sizes: full (graph card), row (lists), block (calendar/Timeline),
 * bar (Gantt), and box (treemap). Token-only CSS, keyboard and screen-reader accessible.
 */
@Component({
  selector: 'bx-step-card',
  imports: [NgTemplateOutlet, BxIcon, BxLevelBars],
  template: `
    <div
      class="bx-sc"
      [attr.data-size]="size()"
      [attr.data-state]="item().state ?? null"
      [attr.data-tone]="item().tone ?? null"
      [attr.data-highlight]="highlight()"
      [attr.data-role]="role()"
      [attr.data-step-id]="item().id"
      [attr.data-waiting]="size() === 'full' && item().waiting ? '' : null"
      [attr.data-draft]="size() === 'block' && item().draft ? '' : null"
      [class.bx-step-card-selected]="selected()"
      [class.bx-step-card-critical]="item().critical === true"
      [class.bx-step-card-has-zone]="size() === 'full' && (!!item().areaStyle || !!item().projectMark)"
      [class.bx-step-card-fit]="fit()"
      [style.--bx-sc-tone]="toneVar()"
      [attr.data-area-pattern]="size() === 'bar' ? (item().areaStyle?.pattern ?? null) : null"
    >
      @if (size() === 'full' && (item().areaStyle || item().projectMark)) {
        <span
          class="bx-sc-zone bx-wg-area-zone"
          [attr.data-area-pattern]="item().areaStyle?.pattern ?? 'solid'"
          [style.--bx-sc-area-bg]="areaBg()"
          [attr.title]="item().projectLabel || item().areaStyle?.area || item().area || null"
          [attr.aria-label]="areaZoneAriaLabel()"
          role="img"
        >
          @if (item().projectMark) {
            <span aria-hidden="true">{{ item().projectMark }}</span>
          }
        </span>
      }

      @if (size() === 'full' && (handleTemplate() || selectable() || menu())) {
        <span class="bx-sc-bar">
          @if (handleTemplate(); as handle) {
            <ng-container
              [ngTemplateOutlet]="handle"
              [ngTemplateOutletContext]="{ $implicit: handleContext() ?? item() }"
            />
          }
          @if (selectable()) {
            <input
              type="checkbox"
              class="bx-sc-check"
              [checked]="selected()"
              [attr.aria-label]="
                selectLabel() +
                ' ' +
                item().id +
                ' ' +
                item().title +
                (pickNumber() ? ', ' + pickLabel() + ' ' + pickNumber() : '')
              "
              (click)="onToggle($event)"
            />
            @if (pickNumber()) {
              <span class="bx-sc-pick" aria-hidden="true">{{ pickNumber() }}</span>
            }
          }
          @if (menu()) {
            <button
              type="button"
              class="bx-sc-more bx-wg-more"
              aria-haspopup="menu"
              [attr.aria-label]="menuLabel() + ' ' + item().id + ' ' + item().title"
              (click)="menuRequest.emit(item().id)"
            >
              <bx-icon name="more" />
            </button>
          }
        </span>
      }

      @if (size() === 'bar') {
        <button
          type="button"
          class="bx-sc-btn bx-sc-bar-btn"
          [attr.data-testid]="buttonTestId()"
          [attr.title]="ariaLabel() || barAriaLabel()"
          [attr.aria-label]="ariaLabel() || barAriaLabel()"
          [attr.aria-describedby]="describedBy()"
          (click)="open.emit(item().id)"
          (keydown)="cardKey.emit($event)"
        >
          @if (item().projectMark) {
            <span class="bx-sc-mark" aria-hidden="true">{{ item().projectMark }}</span>
          }
          <span class="bx-sc-bar-label" [class.bx-sc-bar-cut]="cut()">{{ item().title }}</span>
          @if (cut()) {
            <span class="bx-sc-bar-placeholder" aria-hidden="true" data-testid="bx-sc-bar-placeholder">{{
              barPlaceholder()
            }}</span>
          }
        </button>
      } @else if (size() === 'block') {
        <button
          type="button"
          class="bx-sc-btn bx-sc-block-btn"
          [attr.data-testid]="buttonTestId()"
          [attr.draggable]="draggable() ? 'true' : null"
          [attr.aria-label]="ariaLabel() || blockAriaLabel()"
          [attr.title]="ariaLabel() || blockAriaLabel()"
          (click)="open.emit(item().id)"
          (keydown)="cardKey.emit($event)"
          (dragstart)="cardDragStart.emit($event)"
        >
          <span class="bx-sc-block-head">
            @if (item().draft) {
              <span class="bx-sc-draft">{{ item().draft }}</span>&ngsp;
            }
            @if (item().projectMark) {
              <span class="bx-sc-mark" aria-hidden="true">{{ item().projectMark }}</span>
            }
            @if (item().categoryIcon) {
              <bx-icon class="bx-sc-cat" [name]="item().categoryIcon!" [label]="item().categoryLabel ?? ''" [attr.title]="item().categoryLabel || null" />
            }
            @if (item().level; as level) {
              <bx-level-bars [level]="level" />&ngsp;
            }
            <span class="bx-sc-id">{{ item().title }}</span>
          </span>
          <!-- B-010-T01: a space between the parts, so the text read in the name is "title subtitle meta". -->
          @if (item().subtitle) {
            &ngsp;<span class="bx-sc-sub">{{ item().subtitle }}</span>
          }
          @if (item().meta) {
            &ngsp;<span class="bx-sc-meta-text">{{ item().meta }}</span>
          }
        </button>
      } @else if (size() === 'box') {
        <button
          type="button"
          class="bx-sc-btn bx-sc-box-btn bx-wg-title"
          [attr.data-testid]="buttonTestId()"
          [attr.aria-label]="ariaLabel() || boxAriaLabel()"
          [attr.title]="item().tooltip || null"
          (click)="open.emit(item().id)"
          (keydown)="cardKey.emit($event)"
        >
          <!-- B-043-T01: a space between the parts, so the text read in the name is "category id title". -->
          <span class="bx-sc-box-line"
            ><span class="bx-sc-pill">
            @if (item().projectMark) {
              <span class="bx-sc-mark" aria-hidden="true">{{ item().projectMark }}</span>&ngsp;
            }
            @if (item().categoryIcon) {
              <bx-icon
                class="bx-sc-cat"
                [name]="item().categoryIcon!"
                [label]="item().categoryLabel ?? ''"
                [attr.title]="item().categoryLabel || null"
              />&ngsp;
            }
            @if (item().level; as level) {
              <bx-level-bars [level]="level" />&ngsp;
            }
            <span class="bx-sc-id">{{ item().id }}</span>
            &ngsp;<span class="bx-sc-title">{{ item().title }}</span>
          </span></span>
          @if (item().meta || item().queue || item().runner || item().working || item().note) {
            &ngsp;<span class="bx-sc-box-line bx-sc-marks">
              @if (item().meta) {
                <span>{{ item().meta }}</span>&ngsp;
              }
              @if (item().queue) {
                <span class="bx-sc-now"><bx-icon name="runner" />{{ item().queue }}</span>&ngsp;
              }
              @if (item().runner) {
                <span>{{ item().runner }}</span>&ngsp;
              }
              @if (item().working) {
                <span class="bx-sc-now"><bx-icon name="play" />{{ item().working }}</span>&ngsp;
              }
              @if (item().note) {
                <span><bx-icon name="edit" [attr.title]="item().note" /></span>
              }
            </span>
          }
        </button>
      } @else if (size() === 'row' && twoLines()) {
        <!-- F-033-T26: two lines, as NERV's mock: mark, ID and title cut on the first; the host's words, then the meta. -->
        <button
          type="button"
          class="bx-sc-btn bx-sc-row-btn bx-sc-two"
          [attr.data-wrap-meta]="wrapMeta() ? '' : null"
          [attr.data-testid]="buttonTestId()"
          [attr.title]="item().tooltip || null"
          [attr.aria-label]="ariaLabel() || fullAriaLabel()"
          (click)="open.emit(item().id)"
          (keydown)="cardKey.emit($event)"
        >
          <span class="bx-sc-line">
            @if (item().owner) {
              <bx-icon class="bx-sc-owner" name="face" />&ngsp;
            }
            @if (item().projectMark) {
              <span class="bx-sc-mark" aria-hidden="true">{{ item().projectMark }}</span>&ngsp;
            }
            @if (item().categoryIcon) {
              <bx-icon class="bx-sc-cat" [name]="item().categoryIcon!" [label]="item().categoryLabel ?? ''" />&ngsp;
            }
            @if (item().level; as level) {
              <bx-level-bars [level]="level" />&ngsp;
            }
            <span class="bx-sc-id"
              >@if (prefix()) {<span class="bx-sc-prefix">{{ prefix() }}</span>}<ng-container *ngTemplateOutlet="marked; context: { $implicit: item().id.slice(prefix().length) }" /></span
            >
            &ngsp;<span class="bx-sc-title"><ng-container *ngTemplateOutlet="marked; context: { $implicit: item().title }" /></span>
          </span>
          &ngsp;<span class="bx-sc-line">
            <span class="bx-sc-row-state" [attr.title]="item().stateWord || null">{{ item().stateWord }}</span>
            @if (item().meta) {
              <!-- F-033-T33: a long meta is cut with an ellipsis; its whole text in the tooltip and the name. -->
              &ngsp;<span class="bx-sc-meta-text" [attr.title]="item().meta">{{ item().meta }}</span>
            }
          </span>
        </button>
      } @else if (size() === 'row' && plain()) {
        <span class="bx-sc-btn bx-sc-row-btn" [attr.title]="item().tooltip || null">
          @if (item().projectLabel) {
            <span class="bx-sr-only">{{ item().projectLabel }}</span>&ngsp;
          }
          <ng-container [ngTemplateOutlet]="rowBody" />
        </span>
      } @else if (size() === 'row') {
        <button
          type="button"
          class="bx-sc-btn bx-sc-row-btn"
          [attr.data-testid]="buttonTestId()"
          [attr.title]="item().tooltip || null"
          [attr.aria-label]="ariaLabel() || fullAriaLabel()"
          (click)="open.emit(item().id)"
          (keydown)="cardKey.emit($event)"
        >
          <ng-container [ngTemplateOutlet]="rowBody" />
        </button>
      } @else {
        <button
          type="button"
          class="bx-sc-btn bx-sc-full-btn bx-wg-title"
          [attr.data-testid]="buttonTestId()"
          [attr.aria-label]="ariaLabel()"
          [attr.title]="item().tooltip || null"
          (click)="open.emit(item().id)"
          (keydown)="cardKey.emit($event)"
        >
          @if (bodyTemplate(); as tpl) {
            <ng-container
              [ngTemplateOutlet]="tpl"
              [ngTemplateOutletContext]="{ $implicit: bodyContext() ?? item(), selected: selected() }"
            />
          } @else {
            <span class="bx-sc-id">
              @if (item().rank !== undefined) {
                <span class="bx-sc-rank bx-wg-rank">{{ item().rank }}</span>
              }
              <ng-container *ngTemplateOutlet="marked; context: { $implicit: item().id }" />
              @if (item().categoryIcon) {
              <bx-icon class="bx-sc-cat" [name]="item().categoryIcon!" [label]="item().categoryLabel ?? ''" [attr.title]="item().categoryLabel || null" />
              }
            @if (item().level; as level) {
              <bx-level-bars [level]="level" />&ngsp;
            }
              @if (item().queue) {
                <span class="bx-sc-queue bx-wg-queue"><bx-icon name="runner" />{{ item().queue }}</span>
              }
            </span>
            <span class="bx-sc-title"><ng-container *ngTemplateOutlet="marked; context: { $implicit: item().title }" /></span>
          }
        </button>
        <!-- F-017-T27: the host's actions (bx-work-graph's move buttons) sit in the foot beside the meta, never over it. -->
        <span class="bx-sc-foot">
        @if (item().state || item().meta || item().roleWord || item().stateWord || item().waiting) {
          <span class="bx-sc-meta bx-wg-node-meta">
            @if (item().state) {
              <ng-container [ngTemplateOutlet]="glyph" [ngTemplateOutletContext]="{ $implicit: item().state }" />
            }
            @if (item().roleWord) {
              <span class="bx-sc-role bx-wg-role">{{ item().roleWord }}</span>
            }
            @if (item().stateWord) {
              <span>{{ item().stateWord }}</span>
            }
            @if (item().waiting) {
              <span class="bx-sc-waiting">{{ item().waiting }}</span>
            }
            @if (item().meta) {
              <span>{{ item().meta }}</span>
            }
          </span>
        }
        <ng-content select="[bxStepCardActions]" />
        </span>
      }

      <ng-template #rowBody>
          <!-- B-025-T01: a space between the parts, so the text read in the name is "category id title state meta". -->
          <!-- B-033-T01: the mark too, so a word or letter mark is read apart from the ID. -->
          @if (item().projectMark) {
            <span class="bx-sc-mark" aria-hidden="true">{{ item().projectMark }}</span>&ngsp;
          }
          @if (item().categoryIcon) {
              <bx-icon class="bx-sc-cat" [name]="item().categoryIcon!" [label]="item().categoryLabel ?? ''" [attr.title]="item().categoryLabel || null" />&ngsp;
          }
            @if (item().level; as level) {
              <bx-level-bars [level]="level" />&ngsp;
            }
          <span class="bx-sc-id"><ng-container *ngTemplateOutlet="marked; context: { $implicit: item().id }" /></span>
          &ngsp;<span class="bx-sc-title"><ng-container *ngTemplateOutlet="marked; context: { $implicit: item().title }" /></span>
          @if (item().state) {
            &ngsp;<span class="bx-sc-row-state">
              <ng-container [ngTemplateOutlet]="glyph" [ngTemplateOutletContext]="{ $implicit: item().state }" />
              @if (item().stateWord) {
                <span>{{ item().stateWord }}</span>
              }
            </span>
          }
          @if (item().meta) {
            &ngsp;<span class="bx-sc-meta-text">{{ item().meta }}</span>
          }
      </ng-template>
      <!-- One line: whitespace between the parts would show inside the text. -->
      <ng-template #marked let-text
        >@for (part of parts(text); track $index) {@if (part.match) {<mark>{{ part.text }}</mark>} @else {{{ part.text }}}}</ng-template
      >
      <ng-template #glyph let-st>
        <svg
          class="bx-sc-glyph bx-wg-glyph"
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          [attr.data-glyph]="st"
        >
          @switch (st) {
            @case ('done') {
              <rect x="1" y="1" width="14" height="14" rx="1" />
              <path d="M 4 8 L 7 11 L 12 5" />
            }
            @case ('available') {
              <polygon points="8,1 15,8 8,15 1,8" />
            }
            @case ('locked') {
              <rect x="2" y="6" width="12" height="9" rx="1" />
              <path d="M 5 6 V 4 A 3 3 0 0 1 11 4 V 6" />
            }
            @default {
              <polygon points="8,1 15,14 1,14" />
              <path d="M 8 5 V 10" />
            }
          }
        </svg>
      </ng-template>
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    /* F-033-T30: a host may set the border's colour (bx-batch-band outlines the step now in the accent). */
    .bx-sc {
      position: relative;
      box-sizing: border-box;
      border: var(--bx-line-width) solid var(--bx-sc-border, var(--bx-border));
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      display: grid;
      gap: var(--bx-space-1);
    }
    .bx-sc[data-size='full'] {
      padding: var(--bx-space-2);
      min-block-size: 88px;
      align-content: space-between;
    }
    /* F-017-T25: done but not finished: diagonal stripes and a muted id and title, restored on hover and focus;
       the host's words stay on the card, so the pattern is never the only cue. */
    .bx-sc[data-waiting] {
      background: repeating-linear-gradient(
        135deg,
        var(--bx-surface-raised) 0 8px,
        var(--bx-surface-sunken) 8px 16px
      );
    }
    .bx-sc[data-waiting] .bx-sc-id,
    .bx-sc[data-waiting] .bx-sc-title {
      color: var(--bx-text-muted);
    }
    .bx-sc[data-waiting]:hover .bx-sc-id,
    .bx-sc[data-waiting]:hover .bx-sc-title,
    .bx-sc[data-waiting]:focus-within .bx-sc-id,
    .bx-sc[data-waiting]:focus-within .bx-sc-title {
      color: var(--bx-text);
    }
    /* F-033-T29: a fitted full card (a slot card) is as tall as its content. */
    .bx-sc[data-size='full'].bx-step-card-fit {
      min-block-size: 0;
    }
    .bx-sc[data-size='full'].bx-step-card-has-zone {
      padding-inline-start: calc(var(--bx-space-2) + 20px);
    }
    /* F-033-T30 (owner 2026-12-14, "try area"): the edge carries the host's area pattern too, over the edge colour. B-122: 8 px
       wide, the pattern a paler tone of the same colour: an edge with gaps was read as a dashed state. */
    :host([data-edge-pattern]) .bx-sc[data-size='row']::before {
      --bx-sc-edge-pale: color-mix(
        in srgb,
        var(--bx-sc-edge, var(--bx-sc-tone, var(--bx-border))) 45%,
        var(--bx-surface-raised)
      );
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-start: -8px;
      inline-size: 8px;
      pointer-events: none;
    }
    :host([data-edge-pattern='stripe']) .bx-sc[data-size='row']::before {
      background: repeating-linear-gradient(0deg, transparent 0 4px, var(--bx-sc-edge-pale) 4px 6px);
    }
    :host([data-edge-pattern='diag']) .bx-sc[data-size='row']::before {
      background: repeating-linear-gradient(45deg, transparent 0 3px, var(--bx-sc-edge-pale) 3px 5px);
    }
    :host([data-edge-pattern='dots']) .bx-sc[data-size='row']::before {
      background: radial-gradient(circle, var(--bx-sc-edge-pale) 1px, transparent 1.5px) 0 0 / 4px 4px;
    }
    :host([data-edge-pattern='grid']) .bx-sc[data-size='row']::before {
      background:
        repeating-linear-gradient(0deg, transparent 0 3px, var(--bx-sc-edge-pale) 3px 4px),
        repeating-linear-gradient(90deg, transparent 0 2px, var(--bx-sc-edge-pale) 2px 3px);
    }
    :host([data-edge-pattern='band']) .bx-sc[data-size='row']::before {
      background: repeating-linear-gradient(0deg, transparent 0 8px, var(--bx-sc-edge-pale) 8px 12px);
    }
    /* B-124-T01: forced colours drop the pale mix of the area's colour, so all six patterns looked alike: the pattern is
       drawn in the text colour, which the user's palette keeps. */
    @media (forced-colors: active) {
      :host([data-edge-pattern]) .bx-sc[data-size='row']::before {
        --bx-sc-edge-pale: CanvasText;
        forced-color-adjust: none;
      }
    }
    /* F-033-T30: a host's edge colour (bx-batch-band's step category) wins over the card's own tone. */
    .bx-sc[data-size='row'] {
      padding: var(--bx-space-1) var(--bx-space-2);
      border-inline-start: 8px solid var(--bx-sc-edge, var(--bx-sc-tone, var(--bx-border)));
    }
    .bx-sc[data-size='block'] {
      padding: var(--bx-space-1) var(--bx-space-2);
      border-inline-start: 3px solid var(--bx-sc-tone, var(--bx-accent));
    }
    /* F-029-T14: a draft block is dashed all round; its words say it too. */
    .bx-sc[data-draft] {
      border-style: dashed;
    }
    .bx-sc-draft {
      flex: none;
      color: var(--bx-text-muted);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-sc[data-size='bar'] {
      padding: 0;
      border-color: var(--bx-sc-tone, var(--bx-accent));
      background: var(--bx-sc-tone, var(--bx-accent));
      color: var(--bx-on-status, var(--bx-on-accent));
      overflow: hidden;
    }
    /* F-029-T04: a bar in an area's colour carries its pattern too, as the work graph's zone does. */
    .bx-sc[data-size='bar'][data-area-pattern='stripe'] {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-sc[data-size='bar'][data-area-pattern='diag'] {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-sc[data-size='box'] {
      /* B-062-T01: the box fills its host (a treemap tile); alone it stays at its content or 72px. */
      block-size: 100%;
      min-block-size: min(72px, 100%);
      padding: var(--bx-space-1);
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      border-inline-start: 4px solid var(--bx-sc-tone, var(--bx-border));
      background: var(
        --bx-sc-fill,
        color-mix(in srgb, var(--bx-sc-tone, transparent) 14%, var(--bx-surface-raised))
      );
      overflow: hidden;
    }
    .bx-sc[data-state='available']:not([data-size='bar']) {
      border-color: var(--bx-accent);
    }
    .bx-sc[data-state='done']:not([data-size='bar']) {
      border-color: var(--bx-ok);
    }
    .bx-sc[data-state='blocked']:not([data-size='bar']) {
      border-color: var(--bx-warn);
      border-style: dotted;
    }
    .bx-sc[data-state='locked']:not([data-size='bar']) {
      border-style: dashed;
    }
    .bx-sc.bx-step-card-selected,
    .bx-sc[data-role='focus'],
    .bx-sc[data-highlight='lineage'] {
      border-color: var(--bx-accent);
      box-shadow: inset 0 0 0 1px var(--bx-accent);
    }
    .bx-sc[data-highlight='dim'] {
      color: var(--bx-text-muted);
    }
    .bx-sc-zone {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      inline-size: 20px;
      display: grid;
      place-items: center;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-on-accent);
      background: var(--bx-sc-area-bg, var(--bx-accent));
      border-start-start-radius: var(--bx-radius-sm);
      border-end-start-radius: var(--bx-radius-sm);
    }
    .bx-sc-zone[data-area-pattern='stripe'] {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-sc-zone[data-area-pattern='diag'] {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0 4px,
        color-mix(in srgb, var(--bx-surface) 25%, transparent) 4px 6px
      );
    }
    .bx-sc-bar {
      position: absolute;
      inset-block-start: var(--bx-space-1);
      inset-inline-end: var(--bx-space-1);
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .bx-sc-check {
      inline-size: 24px;
      block-size: 24px;
      margin: 0;
      accent-color: var(--bx-accent);
      cursor: pointer;
    }
    .bx-sc-pick {
      padding-inline: 2px;
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-sc-more {
      display: inline-grid;
      place-items: center;
      inline-size: 24px;
      block-size: 24px;
      padding: 0;
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: transparent;
      color: var(--bx-text-muted);
      cursor: pointer;
    }
    .bx-sc-more:hover,
    .bx-sc-more:focus-visible {
      color: var(--bx-accent);
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 1px;
    }
    .bx-sc-btn {
      display: grid;
      gap: 2px;
      inline-size: 100%;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      min-width: 0;
    }
    span.bx-sc-btn {
      cursor: inherit;
    }
    .bx-sc-btn:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus);
      outline-offset: 2px;
      border-radius: var(--bx-radius-sm);
    }
    /* B-034-T01: the whole title shows; a row too narrow for its meta puts it on a second line, inside the row. */
    .bx-sc-row-btn {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px var(--bx-space-2);
    }
    .bx-sc-row-btn .bx-sc-title {
      flex: 1 1 8rem;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    /* B-077-T01: a state word longer than the row wraps inside it. */
    .bx-sc-row-btn .bx-sc-row-state {
      min-inline-size: 0;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    .bx-sc-row-btn .bx-sc-meta-text {
      min-inline-size: 0;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    .bx-sc-two {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }
    .bx-sc-two .bx-sc-line {
      display: flex;
      align-items: baseline;
      gap: var(--bx-space-2);
      min-inline-size: 0;
      white-space: nowrap;
    }
    .bx-sc-two .bx-sc-owner,
    .bx-sc-two .bx-sc-mark,
    .bx-sc-two .bx-sc-cat,
    .bx-sc-two .bx-sc-id {
      flex: none;
    }
    .bx-sc-owner {
      align-self: center;
      color: var(--bx-warn);
    }
    .bx-sc-two .bx-sc-title {
      flex: 1 1 0;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-sc-two .bx-sc-row-state,
    .bx-sc-two .bx-sc-meta-text {
      display: block;
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    /* B-077-T01: each is as wide as its words; when both do not fit, the state word keeps up to 60% and the meta 40%. */
    .bx-sc-two .bx-sc-row-state {
      flex: 3 1 0;
      max-inline-size: max-content;
      white-space: nowrap;
    }
    .bx-sc-two .bx-sc-meta-text {
      flex: 2 1 0;
      max-inline-size: max-content;
      margin-inline-start: auto;
      white-space: nowrap;
    }
    /* B-077-T02: with wrapMeta the meta wraps inside the card instead of being cut, so its end stays visible. */
    .bx-sc-two[data-wrap-meta] .bx-sc-line:last-child {
      align-items: flex-start;
    }
    .bx-sc-two[data-wrap-meta] .bx-sc-row-state,
    .bx-sc-two[data-wrap-meta] .bx-sc-meta-text {
      overflow: visible;
      text-overflow: clip;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    .bx-sc-two[data-wrap-meta] .bx-sc-meta-text {
      text-align: end;
    }
    .bx-sc-row-state {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      white-space: nowrap;
    }
    .bx-sc-bar-btn {
      display: flex;
      align-items: center;
      gap: var(--bx-space-1);
      padding: 2px var(--bx-space-2);
      min-block-size: 24px;
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-medium);
      color: var(--bx-on-status, var(--bx-on-accent));
    }
    .bx-sc-bar-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* F-029-T02: a cut title keeps its place, so it is measured again as the bar grows; the placeholder sits on it. */
    .bx-sc-bar-btn:has(.bx-sc-bar-cut) {
      position: relative;
    }
    .bx-sc-bar-cut {
      visibility: hidden;
    }
    .bx-sc-bar-placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* B-023-T01: a block card takes its cell's width; each line is cut with an ellipsis, the whole text in its title. */
    .bx-sc[data-size='block'],
    .bx-sc-block-btn {
      grid-template-columns: minmax(0, 1fr);
    }
    .bx-sc-block-btn > span {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-sc-block-head .bx-sc-id {
      min-inline-size: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bx-sc-block-head .bx-sc-mark {
      flex: none;
    }
    .bx-sc-block-head {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-sc-sub {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      overflow-wrap: anywhere;
    }
    /* F-099-T01: the whole box is the button. What does not fit goes whole: the marks' line into a second column, a
       mark onto a second line, and both are clipped. */
    .bx-sc-box-btn {
      display: flex;
      flex-flow: column wrap;
      justify-content: flex-end;
      align-content: flex-start;
      gap: 2px 0;
      min-block-size: 0;
      overflow: hidden;
    }
    .bx-sc-box-line {
      flex: none;
      inline-size: 100%;
      min-inline-size: 0;
    }
    .bx-sc-marks {
      --bx-icon-size: 1em;
      display: flex;
      flex-wrap: wrap;
      gap: 8px 4px;
      block-size: calc(1lh + 4px);
      overflow: hidden;
      font-size: var(--bx-font-size-xs);
      line-height: var(--bx-line-height-tight);
      white-space: nowrap;
    }
    /* A strut, so a first mark wider than the box goes onto the second line too. */
    .bx-sc-marks::before {
      content: '';
      block-size: calc(1lh + 4px);
      margin-inline-end: -4px;
    }
    .bx-sc-marks > span {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 2px;
      padding: 2px var(--bx-space-1);
      border-radius: var(--bx-radius-sm);
      background: color-mix(in srgb, var(--bx-surface) 90%, transparent);
    }
    .bx-sc-marks > .bx-sc-now {
      color: var(--bx-accent);
    }
    .bx-sc-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      max-inline-size: 100%;
      padding: 2px var(--bx-space-1);
      border-radius: var(--bx-radius-sm);
      background: color-mix(in srgb, var(--bx-surface) 90%, transparent);
      font-size: var(--bx-font-size-xs);
    }
    .bx-sc-pill .bx-sc-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-sc-id {
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
      white-space: nowrap;
    }
    /* F-033-T58: beside its project's mark an ID does not say the project again; the name and a copy keep it. */
    .bx-sc-prefix {
      font-size: 0;
    }
    .bx-sc-rank {
      display: inline-block;
      min-inline-size: 16px;
      padding: 0 3px;
      margin-inline-end: 2px;
      border-radius: var(--bx-radius-sm);
      background: var(--bx-surface-sunken);
      color: var(--bx-text-muted);
      text-align: center;
      font-size: var(--bx-font-size-xs);
    }
    /* F-006-T18: the step category icon, muted, at the size of the small text it sits beside. */
    .bx-sc-cat {
      --bx-icon-size: 1em;
      color: var(--bx-text-muted);
      margin-inline: 2px;
    }
    bx-level-bars {
      color: var(--bx-text-muted);
      margin-inline: 2px;
    }
    .bx-sc-queue {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      --bx-icon-size: 1em;
      padding: 0 var(--bx-space-1);
      margin-inline-start: 4px;
      border-radius: var(--bx-radius-sm);
      border: var(--bx-line-width) solid var(--bx-accent);
      color: var(--bx-accent);
      font-size: var(--bx-font-size-xs);
    }
    .bx-sc-title {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text);
      overflow-wrap: anywhere;
    }
    /* F-017-T27: a full card's title wraps on up to three lines, then ends in an ellipsis. */
    .bx-sc-full-btn .bx-sc-title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      overflow: hidden;
    }
    mark {
      background: none;
      color: inherit;
      font-weight: var(--bx-font-weight-bold);
      text-decoration: underline;
    }
    .bx-sc-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 2px var(--bx-space-1);
    }
    .bx-sc-foot:empty {
      display: none;
    }
    .bx-sc-meta {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
    }
    .bx-sc-meta-text {
      font-size: var(--bx-font-size-xs);
      color: var(--bx-text-muted);
      white-space: nowrap;
    }
    .bx-sc-role {
      font-weight: var(--bx-font-weight-bold);
      color: var(--bx-accent);
    }
    .bx-sc-glyph {
      inline-size: 12px;
      block-size: 12px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.5;
      flex-shrink: 0;
    }
  `,
})
export class BxStepCard {
  readonly item = input.required<StepCardItem>();
  readonly size = input<StepCardSize>('full');
  /** F-033-T26: a row on two lines (mark, ID and title cut with an ellipsis; then `stateWord` and `meta`). */
  readonly twoLines = input(false);
  /** B-077-T02: in a two-line row the second line wraps instead of being cut with an ellipsis (the meta's end stays visible). */
  readonly wrapMeta = input(false, { transform: booleanAttribute });
  /**
   * F-100-T01: a one-line row that is no button and takes no focus, for a place that is the control itself (an option
   * of a listbox); its words, the project's name first, are read as text.
   */
  readonly plain = input(false, { transform: booleanAttribute });
  /** F-017-T36: text to mark in the ID and title of a full card and a row (a search's words); empty marks nothing. */
  readonly mark = input('');
  readonly selected = input(false);
  readonly selectable = input(false);
  readonly menu = input(false);
  readonly highlight = input<WorkGraphHighlight | null>(null);
  readonly role = input<WorkGraphRole | null>(null);
  readonly selectLabel = input('Select');
  /** F-017-T32: the place the host picked this card in (1 first), shown beside the checkbox; null shows none. */
  readonly pickNumber = input<number | null>(null);
  readonly pickLabel = input('picked as');
  readonly menuLabel = input('More actions for');
  readonly buttonTestId = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null);
  /** F-029-T02: the id of what describes the bar (bx-gantt's details), on the bar's button. */
  readonly describedBy = input<string | null>(null);
  /**
   * F-029-T02: in the bar size, what the bar shows instead of a title that does not fit (bx-gantt passes a neutral
   * mark); null keeps the title cut with an ellipsis.
   */
  readonly barPlaceholder = input<string | null>(null);
  /** F-029-T02: the bar's title does not fit and a placeholder stands for it. */
  protected readonly cut = signal(false);
  readonly draggable = input(false);
  readonly handleTemplate = input<TemplateRef<{ $implicit: unknown }> | null>(null);
  readonly handleContext = input<unknown>(null);
  /** F-033-T29: a full card as tall as its content (a one-line slot card), without the 88 px minimum. */
  readonly fit = input(false, { transform: booleanAttribute });
  readonly bodyTemplate = input<TemplateRef<{ $implicit: unknown; selected: boolean }> | null>(
    null,
  );
  readonly bodyContext = input<unknown>(null);

  readonly open = output<string>();
  readonly selectedChange = output<boolean>();
  readonly selectionToggle = output<{ id: string; range: boolean }>();
  readonly menuRequest = output<string>();
  readonly cardKey = output<KeyboardEvent>();
  readonly cardDragStart = output<DragEvent>();

  constructor() {
    // F-029-T02: whether the title fits is a measure (CSS cannot tell a cut text from a whole one): after each render,
    // and when the bar's size changes.
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    let observer: ResizeObserver | null = null;
    const measure = () => {
      const label = host.querySelector<HTMLElement>('.bx-sc-bar-label');
      const cut =
        !!label && this.barPlaceholder() !== null && label.scrollWidth > label.clientWidth + 1;
      if (cut !== this.cut()) this.cut.set(cut);
      if (
        label &&
        !observer &&
        this.barPlaceholder() !== null &&
        typeof ResizeObserver !== 'undefined'
      ) {
        observer = new ResizeObserver(measure);
        observer.observe(label);
      }
    };
    afterEveryRender(measure);
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  protected parts(text: string): readonly TextPart[] {
    return highlightParts(text, this.mark());
  }

  protected readonly areaBg = computed(() => {
    const style = this.item().areaStyle;
    return style ? areaColor(style) : 'var(--bx-accent)';
  });

  protected readonly toneVar = computed(() => {
    const it = this.item();
    if (it.tone) return TONE_TOKEN[it.tone];
    if (it.areaStyle) return areaColor(it.areaStyle);
    return 'var(--bx-accent)';
  });

  protected readonly areaZoneAriaLabel = computed(() => {
    const it = this.item();
    const area = it.areaStyle?.area ?? it.area ?? '';
    return [it.projectLabel, area].filter(Boolean).join(' · ') || 'Area';
  });

  protected readonly barAriaLabel = computed(() => {
    const it = this.item();
    const dates = it.start && it.end ? `, ${it.start} to ${it.end}` : '';
    return `${it.title}${dates}`;
  });

  protected readonly blockAriaLabel = computed(() => {
    const it = this.item();
    // B-010-T01: the words the block shows, in their order, then its date, so the name holds the visible text.
    return [it.draft, it.level?.label, it.title, it.categoryLabel, it.subtitle, it.meta, it.start]
      .filter(Boolean)
      .join(', ');
  });

  protected readonly boxAriaLabel = computed(() => {
    const it = this.item();
    return [
      it.projectLabel,
      it.categoryIcon ? it.categoryLabel : null,
      it.level?.label,
      it.id,
      it.title,
      it.meta,
      it.queue,
      it.runner,
      it.working,
      it.note,
    ]
      .filter(Boolean)
      .join(' · ');
  });

  protected readonly prefix = computed(() =>
    this.item().projectMark ? projectPrefix(this.item().id) : '',
  );
  protected readonly fullAriaLabel = computed(() => {
    const it = this.item();
    // B-025-T01: the row's words in the order it shows them (the category icon first), so the name holds the text.
    // B-033-T01: axe reads the hidden mark as shown text; a word or letter mark (not an emoji) is named too.
    const mark =
      it.projectMark && /\p{L}/u.test(it.projectMark) && it.projectMark !== it.projectLabel
        ? it.projectMark
        : undefined;
    return [
      it.projectLabel,
      mark,
      it.categoryLabel,
      it.level?.label,
      it.id,
      it.title,
      it.stateWord,
      it.meta,
      it.areaLabel,
    ]
      .filter(Boolean)
      .join(' · ');
  });

  protected onToggle(ev: MouseEvent): void {
    ev.stopPropagation();
    this.selectedChange.emit(!this.selected());
    this.selectionToggle.emit({ id: this.item().id, range: ev.shiftKey });
  }
}
