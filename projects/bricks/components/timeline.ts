import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { BxButton } from './button';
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
  /** F-058-T02: the action has not ended: "running" in place of its result; the same `id` gets the result later. */
  readonly running?: boolean;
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
  readonly running: string;
  /** The button back to the newest row, with how many actions came meanwhile (0: none). */
  readonly latest: (count: number) => string;
  /** What a screen reader hears of `count` updates; `what` names the failures and questions, else the newest. */
  readonly added: (count: number, what: string) => string;
  /** The words of a compact tick strip: how many actions, and how many of them failed, wait or run. */
  readonly summary: (
    count: number,
    of: { readonly failed: number; readonly waiting: number; readonly running: number },
  ) => string;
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
  running: 'running',
  latest: (n) => (n ? `Jump to latest (${n} new)` : 'Jump to latest'),
  added: (n, what) => (n === 1 ? what : `${n} updates: ${what}`),
  summary: (n, { failed, waiting, running }) =>
    [
      `${n} ${n === 1 ? 'action' : 'actions'}`,
      failed && `${failed} failed`,
      waiting && `${waiting} waiting`,
      running && `${running} running`,
    ]
      .filter(Boolean)
      .join(', '),
};

/** New actions are said at most this often. */
const SAY_EVERY_MS = 5000;
/** This close to the end of the list counts as being there. */
const AT_END_PX = 24;

/** How long the list waits for what a reader began: a scroll the browser reports late, a row that opens. */
const READER_MS = 500;

export const isProblem = (kind: TimelineActionKind): boolean =>
  kind === 'error' || kind === 'test-fail';

/** One row of the timeline's action list: an action, or a fold of a run of actions of one kind. */
type ActionEntry =
  | { readonly fold: false; readonly action: TimelineAction }
  | {
      readonly fold: true;
      readonly id: string;
      readonly kind: TimelineActionKind;
      readonly actions: readonly TimelineAction[];
    };

/** An entry's id: its action's, or its fold's. */
export const timelineEntryId = (entry: ActionEntry): string =>
  entry.fold ? entry.id : entry.action.id;

/** Folds runs of two or more actions of one kind (never problems or a running one) into one entry each. */
export function foldTimelineActions(actions: readonly TimelineAction[]): ActionEntry[] {
  const out: ActionEntry[] = [];
  for (let i = 0; i < actions.length;) {
    const a = actions[i]!;
    let j = i + 1;
    if (!isProblem(a.kind) && !a.running)
      while (j < actions.length && actions[j]!.kind === a.kind && !actions[j]!.running) j++;
    out.push(
      j - i > 1
        ? { fold: true, id: `fold:${a.id}`, kind: a.kind, actions: actions.slice(i, j) }
        : { fold: false, action: a },
    );
    i = j;
  }
  return out;
}

/** The ids of an entry's actions. */
const idsOf = (entry: ActionEntry): readonly string[] =>
  entry.fold ? entry.actions.map((a) => a.id) : [entry.action.id];

/**
 * Keeps the focus on an action whose row or tick is replaced by its fold's: the focused element leaves the page, and
 * `moved` then names the entry that holds one of its actions now.
 */
export class TimelineFocus {
  private element: HTMLElement | null = null;
  private ids: readonly string[] = [];

  /** `id`: the entry, or the action inside a fold, that got the focus. */
  on(element: EventTarget | null, id: string, entries: readonly ActionEntry[]): void {
    const entry = entries.find((e) => timelineEntryId(e) === id);
    this.element = element as HTMLElement | null;
    this.ids = entry ? idsOf(entry) : [id];
  }

  /** The focus went elsewhere, unless its element is being taken off the page. */
  off(): void {
    const element = this.element;
    queueMicrotask(() => {
      if (this.element === element && element?.isConnected) this.element = null;
    });
  }

  moved(entries: readonly ActionEntry[]): ActionEntry | undefined {
    if (!this.element || this.element.isConnected) return undefined;
    this.element = null;
    return entries.find((e) => idsOf(e).some((id) => this.ids.includes(id)));
  }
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
  imports: [NgTemplateOutlet, BxButton, BxIconButton, forwardRef(() => BxTimelineItem)],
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
      <div
        class="bx-tl-list"
        role="list"
        [class.bx-tl-follow]="follow()"
        [attr.tabindex]="follow() ? 0 : null"
        [attr.aria-label]="label() || null"
        (scroll)="onScroll()"
        (focusin)="onFocus($event)"
        (focusout)="focus.off()"
      >
        @for (entry of entries(); track entryId(entry)) {
          @if (entry.fold) {
            <bx-timeline-item
              [attr.data-fold]="entry.id"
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
      @if (follow()) {
        @if (!atEnd()) {
          <div class="bx-tl-latest">
            <bx-button size="sm" (pressed)="toLatest()">{{ words().latest(fresh()) }}</bx-button>
          </div>
        }
        <span class="bx-tl-said bx-sr-only" aria-live="polite">{{ said() }}</span>
      }
    } @else {
      <ng-content />
    }
    <ng-template #row let-a>
      <bx-timeline-item
        [attr.data-action-id]="a.id"
        [kind]="a.kind"
        [kindLabel]="kindWord(a.kind)"
        [headline]="a.title"
        [result]="a.running ? words().running : (a.result ?? '')"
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
    .bx-tl-follow {
      max-block-size: var(--bx-log-max-height);
      overflow-y: auto;
      /* A scrollbar that takes up space has it from the start: one that comes later would wrap the rows. */
      scrollbar-gutter: stable;
      /* A row brought into view stays clear of the button laid over the end. */
      scroll-padding-block-end: calc(24px + 2 * var(--bx-space-2));
    }
    .bx-tl-latest {
      position: absolute;
      inset-inline: 0;
      inset-block-end: var(--bx-space-2);
      display: flex;
      justify-content: center;
      pointer-events: none;
    }
    .bx-tl-latest > * {
      pointer-events: auto;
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

  /**
   * F-058-T02: a live job: the actions scroll in a box of `--bx-log-max-height` that keeps the newest in view while
   * the reader is at the end. Scrolled up, it stays, and a button leads back to the newest. New actions are said politely.
   */
  readonly follow = input(false, { transform: booleanAttribute });

  protected readonly detail = contentChild(BxTimelineDetail);
  protected readonly words = computed(() => ({ ...TIMELINE_ACTION_LABELS, ...this.labels() }));
  protected readonly entries = computed(() => foldTimelineActions(this.actions() ?? []));
  /** Open state per row and fold id; unset, a problem row is open and every other row closed. */
  private readonly opened = signal<ReadonlyMap<string, boolean>>(new Map());

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  /** Following: the reader is at the end, and has not opened a row that needs the room. */
  protected readonly atEnd = signal(true);
  protected readonly focus = new TimelineFocus();
  protected readonly said = signal('');
  /** The actions the reader has had in view at the end. */
  private readonly seen = signal<ReadonlySet<string>>(new Set());
  protected readonly fresh = computed(
    () => (this.actions() ?? []).filter((a) => !this.seen().has(a.id)).length,
  );
  /** The last list drawn, by id (null before the first); what is not said yet; the pause between two announcements. */
  private known: ReadonlyMap<string, TimelineAction> | null = null;
  private readonly unsaid = new Map<string, TimelineAction>();
  private pause: ReturnType<typeof setTimeout> | null = null;
  private lastTop = 0;
  /** How far the list could scroll when it last went to its end, or the reader did. */
  private lastEnd = 0;
  /** The reader is at the list: it does not move until they have done, or `READER_MS` have passed. */
  private reader: ReturnType<typeof setTimeout> | null = null;
  /** What they do moves up. */
  private leaving = false;
  /** The rows the reader opened, each with its size as last seen (null: not yet). */
  private readonly reading = new Map<string, { width: number; height: number } | null>();

  constructor() {
    afterRenderEffect(() => {
      const actions = this.actions();
      untracked(() => {
        this.keepFocus();
        if (this.follow() && actions) this.onActions(actions);
      });
    });
    const rows = computed(() => (this.follow() && this.actions() ? this.entries() : null));
    afterRenderEffect((onCleanup) => {
      const list = rows() ? this.list() : null;
      if (!list) return;
      const end = new AbortController();
      const on = (type: string, up: (event: Event) => boolean) =>
        list.addEventListener(type, (e) => this.onReader(up(e)), {
          passive: true,
          signal: end.signal,
        });
      on('wheel', (e) => (e as WheelEvent).deltaY < 0);
      on('touchmove', () => true);
      on('keydown', (e) => ['ArrowUp', 'PageUp', 'Home'].includes((e as KeyboardEvent).key));
      on('click', () => false);
      onCleanup(() => end.abort());
      // Rows grow with no new action too: a style or a font that loads late, a narrower panel, a hidden tab that opens.
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.catchUp());
      for (const box of [list, ...list.children]) observer.observe(box);
      onCleanup(() => observer.disconnect());
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.pause ?? undefined);
      clearTimeout(this.reader ?? undefined);
    });
  }

  /** Opens an action's row (and the run it is folded in), or a folded run, brings it into view and focuses it. */
  reveal(id: string): void {
    const entry = this.entries().find(
      (e) => this.entryId(e) === id || (e.fold && e.actions.some((a) => a.id === id)),
    );
    if (!entry) return;
    this.open([this.entryId(entry), id], true);
    afterNextRender(
      () => {
        this.focusRow(id)?.scrollIntoView?.({ block: 'nearest' });
        const list = this.list();
        if (!list) return;
        // Reading an older row: the list stays there. The newest one leaves it following, if its end shows.
        this.atEnd.set(entry === this.entries().at(-1) && this.endShows(list));
        this.lastTop = list.scrollTop;
      },
      { injector: this.injector },
    );
  }

  private list(): HTMLElement | null {
    return this.host.querySelector<HTMLElement>('.bx-tl-list');
  }

  private endShows(list: HTMLElement): boolean {
    return list.scrollHeight - list.scrollTop - list.clientHeight <= AT_END_PX;
  }

  /** Focuses a row by its action's or fold's id, without scrolling. */
  private focusRow(id: string): HTMLElement | undefined {
    const row = [...this.host.querySelectorAll<HTMLElement>('bx-timeline-item')].find(
      (r) => r.dataset['actionId'] === id || r.dataset['fold'] === id,
    );
    const target = row?.querySelector<HTMLElement>('summary') ?? row;
    if (target && target === row) target.tabIndex = -1;
    target?.focus({ preventScroll: true });
    return target;
  }

  protected onFocus(event: FocusEvent): void {
    const row = (event.target as HTMLElement).closest<HTMLElement>('bx-timeline-item');
    const id = row?.dataset['actionId'] ?? row?.dataset['fold'];
    if (id) this.focus.on(event.target, id, this.entries());
  }

  /** The focused row has just folded into a run, or a run grew a new one: the focus goes with it. */
  private keepFocus(): void {
    const entry = this.focus.moved(this.entries());
    if (entry) this.focusRow(this.entryId(entry));
  }

  /** New actions, or a new result: keep the end in view for a reader who is there, and say what is new. */
  private onActions(actions: readonly TimelineAction[]): void {
    const before = this.known;
    // The first draw, or nothing in common with the last list: another job.
    const other = !before || (before.size > 0 && !actions.some((a) => before.has(a.id)));
    this.known = new Map(actions.map((a) => [a.id, a]));
    if (other) {
      this.unsaid.clear();
      this.said.set('');
    } else {
      for (const a of actions) {
        const was = before.get(a.id);
        // Worth saying: a new action, and one that has just failed or come to wait for an answer.
        if (!was || (was.kind !== a.kind && this.matters(a))) this.unsaid.set(a.id, a);
        else if (this.unsaid.has(a.id)) this.unsaid.set(a.id, a);
      }
      if (this.unsaid.size && !this.pause) this.say();
    }
    if (other) this.scrollToEnd(false);
    else this.catchUp(true);
  }

  /** Goes to the end for a reader who is there, once the list has grown and they are not busy in it. */
  private catchUp(smooth = false): void {
    const list = this.list();
    if (!list) return;
    if (this.readingGrew(list)) this.stay(list);
    if (!this.atEnd() || this.reader) return;
    if (list.scrollHeight - list.clientHeight === this.lastEnd) this.markSeen();
    else this.scrollToEnd(smooth);
  }

  /** The reader scrolls (`up`: away from the end) or presses a row, which grows before it says so. */
  private onReader(up: boolean): void {
    this.leaving ||= up;
    clearTimeout(this.reader ?? undefined);
    this.reader = setTimeout(() => {
      this.reader = null;
      this.leaving = false;
      this.catchUp();
    }, READER_MS);
  }

  private matters(a: TimelineAction): boolean {
    return isProblem(a.kind) || a.kind === 'waiting';
  }

  private say(): void {
    this.pause = null;
    const all = [...this.unsaid.values()];
    if (!all.length) return;
    const matter = all.filter((a) => this.matters(a));
    const what = (matter.length ? matter : all.slice(-1)).map((a) =>
      [`${this.kindWord(a.kind)} ${a.title}`, a.running ? '' : a.result].filter(Boolean).join(', '),
    );
    const text = this.words().added(all.length, what.join('; '));
    // The same words twice would change nothing, and so not be said: a space no one hears makes them differ.
    this.said.update((was) => (was === text ? text + '\u00a0' : text));
    this.unsaid.clear();
    this.pause = setTimeout(() => this.say(), SAY_EVERY_MS);
  }

  private scrollToEnd(smooth: boolean): void {
    this.atEnd.set(true);
    this.markSeen();
    const list = this.list();
    if (!list) return;
    this.lastEnd = list.scrollHeight - list.clientHeight;
    const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    if (smooth && !still) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
    else {
      list.scrollTop = list.scrollHeight;
      // The browser reports this scroll a moment later; the reader may scroll up before.
      this.lastTop = list.scrollTop;
    }
  }

  protected toLatest(): void {
    // Their own choice: what they did before it, and the rows they opened, hold the list back no more.
    clearTimeout(this.reader ?? undefined);
    this.reader = null;
    this.leaving = false;
    this.reading.clear();
    this.scrollToEnd(true);
    // The button goes away: the focus stays with the list.
    this.list()?.focus({ preventScroll: true });
  }

  private markSeen(): void {
    this.seen.set(new Set(this.known?.keys()));
  }

  /** Only a move up leaves the end: a list that grows, or is still scrolling down to its end, has not left it. */
  protected onScroll(): void {
    const list = this.list()!;
    const top = list.scrollTop;
    // The scroll of `reveal`, which has already decided.
    if (top === this.lastTop && !this.leaving) return;
    if (this.endShows(list)) {
      this.atEnd.set(true);
      this.lastEnd = list.scrollHeight - list.clientHeight;
      this.markSeen();
    } else if (top < this.lastTop || this.leaving) this.atEnd.set(false);
    this.lastTop = top;
  }

  protected entryId(entry: ActionEntry): string {
    return timelineEntryId(entry);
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
    // A run that folds a row the reader had opened stays open.
    const run = this.entries().find((e) => e.fold && e.id === id);
    if (run?.fold) return run.actions.some((a) => this.opened().get(a.id));
    const action = this.actions()?.find((a) => a.id === id);
    return !!action && isProblem(action.kind) && !!this.detail();
  }

  /** The reader opened or closed a row. */
  protected setOpen(id: string, open: boolean): void {
    this.open([id], open);
    this.afterReader();
  }

  private open(ids: readonly string[], open: boolean): void {
    this.opened.update((m) => new Map([...m, ...ids.map((id) => [id, open] as const)]));
    for (const id of ids)
      if (open) this.reading.set(id, null);
      else this.reading.delete(id);
  }

  /** Rows the reader opened may push the end out of view: the list then stays where they read. */
  private afterReader(): void {
    if (!this.follow()) return;
    afterNextRender(
      () => {
        const list = this.list();
        if (!list) return;
        this.readingGrew(list);
        this.stay(list);
      },
      { injector: this.injector },
    );
  }

  /** Leaves the list where it is: it goes on following only if its end shows. */
  private stay(list: HTMLElement): void {
    if (this.endShows(list)) this.lastEnd = list.scrollHeight - list.clientHeight;
    else this.atEnd.set(false);
  }

  /**
   * Whether an action's row the reader opened, and has not left above the view, is taller than last seen: its details
   * arrived late. Not one that wraps in a narrower panel, nor a hidden one (no height).
   */
  private readingGrew(list: HTMLElement): boolean {
    let grew = false;
    for (const row of list.querySelectorAll<HTMLElement>('[data-action-id]')) {
      const id = row.dataset['actionId']!;
      const was = this.reading.get(id);
      if (was === undefined) continue;
      const { top, width, height } = row.getBoundingClientRect();
      if (!height) continue;
      this.reading.set(id, { width, height });
      if (was && was.width === width && height > was.height)
        grew ||= top + was.height > list.getBoundingClientRect().top;
    }
    return grew;
  }

  /** Expand all (true) or Collapse all (false): every row and every fold. */
  protected setAll(open: boolean): void {
    const ids = this.entries().flatMap((e) =>
      e.fold ? [e.id, ...e.actions.map((a) => a.id)] : [e.action.id],
    );
    this.open(ids, open);
    this.afterReader();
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
        <span class="bx-tl-end">
          @if (problem()) {
            <span class="bx-tl-problem">{{ problem() }}</span>
          }
          @if (result()) {
            <span class="bx-tl-result">{{ result() }}</span>
          }
          <time class="bx-tl-time" [attr.datetime]="datetime() || null">{{ time() }}</time>
        </span>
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
      flex: 1;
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
    /* B-116: where the row wraps, these go together and stay at its end. */
    .bx-tl-end {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--bx-space-1) var(--bx-space-2);
      min-inline-size: 0;
      margin-inline-start: auto;
    }
    .bx-tl-problem {
      color: var(--bx-danger);
      font-weight: var(--bx-font-weight-bold);
    }
    .bx-tl-result {
      min-inline-size: 0;
      color: var(--bx-text-muted);
      overflow-wrap: anywhere;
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
