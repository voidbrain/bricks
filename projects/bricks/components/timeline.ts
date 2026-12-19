import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  TemplateRef,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { BxDisclosure } from './disclosure';
import { BxIcon } from './icon';
import { BxIconButton } from './icon-button';

export const TIMELINE_TONES = ['accent', 'info', 'ok', 'warn', 'danger', 'neutral'] as const;
export type TimelineTone = (typeof TIMELINE_TONES)[number];

/** F-058-T01: the kinds of agent action a timeline row shows, each with its icon and its words. */
export const TIMELINE_ACTION_KINDS = [
  'read',
  'edit',
  'write',
  'search',
  'run',
  'test-pass',
  'test-fail',
  'commit',
  'pull-request',
  'thinking',
  'message',
  'waiting',
  'error',
] as const;
export type TimelineActionKind = (typeof TIMELINE_ACTION_KINDS)[number];

const ACTION_ICON: Readonly<Record<TimelineActionKind, string>> = {
  read: 'read',
  edit: 'edit',
  write: 'write',
  search: 'search',
  run: 'terminal',
  'test-pass': 'test-pass',
  'test-fail': 'test-fail',
  commit: 'commit',
  'pull-request': 'pull-request',
  thinking: 'thinking',
  message: 'chat',
  waiting: 'waiting',
  error: 'error',
};

/** One agent action: what it acted on (`title`), its result in words, its time; `error` and `test-fail` are problems. */
export interface TimelineAction {
  readonly id: string;
  readonly kind: TimelineActionKind;
  readonly title: string;
  readonly result?: string;
  readonly time: string;
  readonly datetime?: string;
}

/** The words of action rows (English by default): each kind's name, the problem words, a fold's line, the buttons. */
export interface TimelineActionLabels {
  readonly kinds: Readonly<Record<TimelineActionKind, string>>;
  readonly failed: string;
  readonly error: string;
  /** A folded run's line: "read 12 files". */
  readonly fold: (kind: TimelineActionKind, count: number) => string;
  readonly expandAll: string;
  readonly collapseAll: string;
}

export const TIMELINE_ACTION_LABELS: TimelineActionLabels = {
  kinds: {
    read: 'Read',
    edit: 'Edit',
    write: 'Write',
    search: 'Search',
    run: 'Run command',
    'test-pass': 'Tests passed',
    'test-fail': 'Tests failed',
    commit: 'Commit',
    'pull-request': 'Pull request',
    thinking: 'Thinking',
    message: 'Message',
    waiting: 'Waiting for the owner',
    error: 'Error',
  },
  failed: 'failed',
  error: 'error',
  fold: (kind, n) =>
    ({
      read: `read ${n} files`,
      edit: `edited ${n} files`,
      write: `wrote ${n} files`,
      search: `${n} searches`,
      run: `ran ${n} commands`,
      'test-pass': `${n} test runs passed`,
      'test-fail': `${n} test runs failed`,
      commit: `${n} commits`,
      'pull-request': `${n} pull requests`,
      thinking: `thought ${n} times`,
      message: `${n} messages`,
      waiting: `waited ${n} times`,
      error: `${n} errors`,
    })[kind],
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
};

const isProblem = (kind: TimelineActionKind) => kind === 'error' || kind === 'test-fail';

/** One row of the timeline's action list: an action, or a fold of a run of actions of one kind. */
type ActionEntry =
  | { readonly fold: false; readonly action: TimelineAction }
  | {
      readonly fold: true;
      readonly id: string;
      readonly kind: TimelineActionKind;
      readonly actions: readonly TimelineAction[];
    };

/** Folds runs of two or more actions of one kind (never problems) into one entry each. */
export function foldTimelineActions(actions: readonly TimelineAction[]): ActionEntry[] {
  const out: ActionEntry[] = [];
  for (let i = 0; i < actions.length;) {
    const a = actions[i]!;
    let j = i + 1;
    if (!isProblem(a.kind)) while (j < actions.length && actions[j]!.kind === a.kind) j++;
    out.push(
      j - i > 1
        ? { fold: true, id: `fold:${a.id}`, kind: a.kind, actions: actions.slice(i, j) }
        : { fold: false, action: a },
    );
    i = j;
  }
  return out;
}

/** An action's details, drawn when its row opens: `<ng-template bxTimelineDetail let-action>…</ng-template>`. */
@Directive({ selector: 'ng-template[bxTimelineDetail]' })
export class BxTimelineDetail {
  readonly template = inject<TemplateRef<{ $implicit: TimelineAction }>>(TemplateRef);
}

/**
 * A vertical timeline: a list (`role="list"`, named by `label`) of `bx-timeline-item` rows on one line, in the
 * order the project gives them (soonest first for what is coming up, newest first for a chronicle). An empty
 * timeline renders nothing: the project shows its own empty text.
 */
@Component({
  selector: 'bx-timeline',
  imports: [NgTemplateOutlet, BxIconButton, forwardRef(() => BxTimelineItem)],
  host: {
    '[attr.role]': "actions() ? null : 'list'",
    '[attr.aria-label]': 'actions() ? null : label() || null',
    '[class.bx-tl-actions]': '!!actions()',
  },
  template: `
    @if (actions(); as list) {
      <div class="bx-tl-tools">
        <bx-icon-button icon="expand-all" size="sm" [label]="words().expandAll" (pressed)="setAll(true)" />
        <bx-icon-button icon="collapse-all" size="sm" [label]="words().collapseAll" (pressed)="setAll(false)" />
      </div>
      <div class="bx-tl-list" role="list" [attr.aria-label]="label() || null">
        @for (entry of entries(); track entryId(entry)) {
          @if (entry.fold) {
            <bx-timeline-item
              data-fold
              [kind]="entry.kind"
              [kindLabel]="kindWord(entry.kind)"
              [headline]="words().fold(entry.kind, entry.actions.length)"
              [time]="entry.actions[0]!.time"
              [datetime]="entry.actions[0]!.datetime ?? ''"
              [expandable]="true"
              [open]="isOpen(entry.id)"
              (openChange)="setOpen(entry.id, $event)"
            >
              <div bx-timeline-details role="list" class="bx-tl-folded">
                @for (a of entry.actions; track a.id) {
                  <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: a }" />
                }
              </div>
            </bx-timeline-item>
          } @else {
            <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: entry.action }" />
          }
        }
      </div>
    } @else {
      <ng-content />
    }
    <ng-template #row let-a>
      <bx-timeline-item
        [attr.data-action-id]="a.id"
        [kind]="a.kind"
        [kindLabel]="kindWord(a.kind)"
        [headline]="a.title"
        [result]="a.result ?? ''"
        [problem]="problemWord(a.kind)"
        [time]="a.time"
        [datetime]="a.datetime ?? ''"
        [expandable]="!!detail()"
        [open]="isOpen(a.id)"
        (openChange)="setOpen(a.id, $event)"
      >
        @if (detail(); as d) {
          <div bx-timeline-details>
            <ng-container [ngTemplateOutlet]="d.template" [ngTemplateOutletContext]="{ $implicit: a }" />
          </div>
        }
      </bx-timeline-item>
    </ng-template>
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--bx-timeline-gap);
      min-inline-size: 0;
      padding-inline-start: var(--bx-timeline-indent);
    }
    :host::before {
      content: '';
      position: absolute;
      inset-block: var(--bx-space-1);
      inset-inline-start: calc(var(--bx-timeline-marker-size) / 2);
      inline-size: var(--bx-line-width);
      background: var(--bx-timeline-line);
    }
    :host(.bx-tl-actions)::before {
      display: none;
    }
    :host(.bx-tl-actions) {
      padding-inline-start: 0;
    }
    .bx-tl-tools {
      display: flex;
      justify-content: flex-end;
      gap: var(--bx-space-1);
    }
    .bx-tl-list,
    .bx-tl-folded {
      display: flex;
      flex-direction: column;
      gap: var(--bx-timeline-gap);
      min-inline-size: 0;
    }
  `,
})
export class BxTimeline {
  readonly label = input<string>('');
  /**
   * F-058-T01: agent actions, oldest first; given, the timeline draws them as action rows itself (runs of one kind
   * folded), with Expand all and Collapse all, in place of projected items.
   */
  readonly actions = input<readonly TimelineAction[] | null>(null);
  readonly labels = input<Partial<TimelineActionLabels>>({});

  protected readonly detail = contentChild(BxTimelineDetail);
  protected readonly words = computed(() => ({ ...TIMELINE_ACTION_LABELS, ...this.labels() }));
  protected readonly entries = computed(() => foldTimelineActions(this.actions() ?? []));
  /** Open state per row and fold id; unset, a problem row is open and every other row closed. */
  private readonly opened = signal<ReadonlyMap<string, boolean>>(new Map());

  protected entryId(entry: ActionEntry): string {
    return entry.fold ? entry.id : entry.action.id;
  }

  protected kindWord(kind: TimelineActionKind): string {
    return this.words().kinds[kind];
  }

  protected problemWord(kind: TimelineActionKind): string {
    return kind === 'test-fail' ? this.words().failed : kind === 'error' ? this.words().error : '';
  }

  protected isOpen(id: string): boolean {
    const set = this.opened().get(id);
    if (set !== undefined) return set;
    const action = this.actions()?.find((a) => a.id === id);
    return !!action && isProblem(action.kind) && !!this.detail();
  }

  protected setOpen(id: string, open: boolean): void {
    this.opened.update((m) => new Map(m).set(id, open));
  }

  /** Expand all (true) or Collapse all (false): every row and every fold. */
  protected setAll(open: boolean): void {
    const ids = this.entries().flatMap((e) =>
      e.fold ? [e.id, ...e.actions.map((a) => a.id)] : [e.action.id],
    );
    this.opened.set(new Map(ids.map((id) => [id, open])));
  }
}

/**
 * One timeline row (`role="listitem"`): a `time` line (a `<time>`, with `datetime` when given), an optional
 * `[bx-timeline-meta]` slot beside it (a badge, a version), the projected body, an optional muted `detail` line and
 * an `[bx-timeline-actions]` slot. The marker's `tone` is a hint only: the text or a badge says the kind.
 */
@Component({
  selector: 'bx-timeline-item',
  imports: [NgTemplateOutlet, BxDisclosure, BxIcon],
  host: {
    role: 'listitem',
    '[attr.data-tone]': "problem() ? 'danger' : tone()",
    '[class.bx-tl-action]': '!!kind()',
  },
  template: `
    @if (kind(); as k) {
      <ng-template #head>
        <span class="bx-tl-kind" [attr.title]="kindLabel()">
          <bx-icon [name]="icon()" aria-hidden="true" />
          <span class="bx-sr-only">{{ kindLabel() }}</span>
        </span>
        <span class="bx-tl-title">{{ headline() }}</span>
        @if (problem()) {
          <span class="bx-tl-problem">{{ problem() }}</span>
        }
        @if (result()) {
          <span class="bx-tl-result">{{ result() }}</span>
        }
        <time class="bx-tl-time" [attr.datetime]="datetime() || null">{{ time() }}</time>
      </ng-template>
      @if (expandable()) {
        <bx-disclosure [open]="open()" (openChange)="open.set($event)">
          <span bx-disclosure-summary class="bx-tl-row">
            <ng-container [ngTemplateOutlet]="head" />
          </span>
          <ng-content select="[bx-timeline-details]" />
        </bx-disclosure>
      } @else {
        <div class="bx-tl-row"><ng-container [ngTemplateOutlet]="head" /></div>
      }
    } @else {
    <span class="bx-timeline-item-marker" aria-hidden="true"></span>
    <div class="bx-timeline-item-head">
      <time class="bx-timeline-item-time" [attr.datetime]="datetime() || null">{{ time() }}</time>
      <ng-content select="[bx-timeline-meta]" />
    </div>
    <div class="bx-timeline-item-body"><ng-content /></div>
    @if (detail()) {
      <div class="bx-timeline-item-detail">{{ detail() }}</div>
    }
    <div class="bx-timeline-item-actions"><ng-content select="[bx-timeline-actions]" /></div>
    }
  `,
  styles: `
    :host {
      --tone: var(--bx-accent);
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-inline-size: 0;
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-body);
      color: var(--bx-text);
    }
    :host([data-tone='info']) {
      --tone: var(--bx-info);
    }
    :host([data-tone='ok']) {
      --tone: var(--bx-ok);
    }
    :host([data-tone='warn']) {
      --tone: var(--bx-warn);
    }
    :host([data-tone='danger']) {
      --tone: var(--bx-danger);
    }
    :host([data-tone='neutral']) {
      --tone: var(--bx-text-muted);
    }
    .bx-timeline-item-marker {
      position: absolute;
      inset-block-start: calc((1lh - var(--bx-timeline-marker-size)) / 2);
      inset-inline-start: calc(-1 * var(--bx-timeline-indent));
      box-sizing: border-box;
      inline-size: var(--bx-timeline-marker-size);
      block-size: var(--bx-timeline-marker-size);
      border-radius: var(--bx-timeline-marker-radius);
      background: var(--tone);
    }
    .bx-timeline-item-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-timeline-item-time {
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-timeline-item-body {
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .bx-timeline-item-detail {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
      overflow-wrap: anywhere;
    }
    .bx-timeline-item-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
    }
    .bx-timeline-item-actions:empty {
      display: none;
    }
    /* F-058-T01: an action row: icon, title, problem word, result and time on one line that wraps at 390 px. */
    .bx-tl-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1) var(--bx-space-2);
      min-inline-size: 0;
      font-weight: var(--bx-font-weight-regular, 400);
    }
    .bx-tl-kind {
      display: inline-flex;
      color: var(--tone);
    }
    :host(.bx-tl-action:not([data-tone='danger'])) .bx-tl-kind {
      color: var(--bx-text-muted);
    }
    .bx-tl-title {
      flex: 1 1 8rem;
      min-inline-size: 0;
      color: var(--bx-text);
      overflow-wrap: anywhere;
    }
    .bx-tl-problem {
      color: var(--bx-danger);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-tl-result {
      color: var(--bx-text-muted);
    }
    :host([data-tone='danger']) .bx-tl-result {
      color: var(--bx-danger);
    }
    .bx-tl-time {
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-xs);
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class BxTimelineItem {
  /** The time as the project formats it (`09:30`, `2026-11-20`); `datetime` is the machine-readable value. */
  readonly time = input.required<string>();
  readonly datetime = input<string>('');
  readonly detail = input<string>('');
  readonly tone = input<TimelineTone>('accent');
  /** F-058-T01: an action row's kind (its icon); set, the row is an action row: `kindLabel`, `headline`, `result`. */
  readonly kind = input<TimelineActionKind | null>(null);
  /** The kind in words: read by screen readers and the icon's tooltip. */
  readonly kindLabel = input<string>('');
  readonly headline = input<string>('');
  readonly result = input<string>('');
  /** A problem's word ("failed", "error"): shown, and the row takes the danger tone. */
  readonly problem = input<string>('');
  /** The row opens to the content marked `bx-timeline-details`. */
  readonly expandable = input(false);
  readonly open = model(false);

  protected readonly icon = computed(() => {
    const k = this.kind();
    return k ? ACTION_ICON[k] : '';
  });
}
