import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import type { IconName } from '@voidbrain/bricks/foundations';
import { BxIcon } from './icon';

export interface TabItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
  /** Tablist only: the id of the host's own panel for this tab, named by the tab's `aria-controls`. */
  readonly controls?: string;
  /** F-033-T51: words after the label for a screen reader only (what a mark in the label means). */
  readonly note?: string;
  /** F-033-T44: a mark before the label, in the tab's own colour; `note` says what it means, in the tooltip too. */
  readonly icon?: IconName;
  /** A host test id, set as the tab's `data-testid`. */
  readonly testId?: string;
}

/** Marks an `ng-template` as the panel of the `bx-tabs` tab with this id: `<ng-template bxTabPanel="list">`. */
@Directive({ selector: 'ng-template[bxTabPanel]' })
export class BxTabPanel {
  readonly bxTabPanel = input.required<string>();
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

let nextTabsId = 0;

/**
 * The ARIA tabs pattern: a named tablist of tabs over one panel per tab, each panel labelled by its tab and hidden
 * unless selected. Roving tabindex with automatic activation: ArrowLeft and ArrowRight (wrapping, past disabled
 * tabs), Home and End move focus and select; a click selects. `[(selected)]` carries the selected tab id and emits
 * `selectedChange`; panels come from `bxTabPanel` templates. The consumer decides what a selection does.
 * `tablistOnly` (F-003-T10) draws the tablist alone, so a host places it on a title line and draws the views
 * itself: each tab's `aria-controls` names the host panel id in `controls`, and the host labels its panels with
 * `tabId(id)`. With `oneLine` the tabs never wrap: the line scrolls to the selected one (F-095-T05).
 */
@Component({
  selector: 'bx-tabs',
  imports: [NgTemplateOutlet, BxIcon],
  template: `
    <div
      class="bx-tabs-tablist"
      role="tablist"
      [class.bx-tabs-one-line]="oneLine()"
      [attr.aria-label]="label()"
    >
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          role="tab"
          class="bx-tabs-tab"
          [id]="tabId(tab.id)"
          [attr.aria-selected]="tab.id === selected()"
          [attr.aria-controls]="tablistOnly() ? (tab.controls ?? null) : panelId(tab.id)"
          [attr.data-testid]="tab.testId ?? null"
          [attr.title]="tab.icon && tab.note ? tab.label + ' ' + tab.note : null"
          [tabindex]="tab.id === selected() ? 0 : -1"
          [disabled]="tab.disabled ?? false"
          (click)="choose(tab.id)"
          (keydown)="onKey($event, tab.id)"
        >
          @if (tab.icon) {
            <bx-icon class="bx-tabs-icon" [name]="tab.icon" />
          }
          {{ tab.label }}
          @if (tab.note) {
            &ngsp;<span class="bx-sr-only">{{ tab.note }}</span>
          }
        </button>
      }
    </div>
    @if (!tablistOnly()) {
      @for (tab of tabs(); track tab.id) {
        <div
          role="tabpanel"
          class="bx-tabs-panel"
          [id]="panelId(tab.id)"
          [attr.aria-labelledby]="tabId(tab.id)"
          [hidden]="tab.id !== selected()"
          tabindex="0"
        >
          <ng-container *ngTemplateOutlet="panelFor(tab.id)" />
        </div>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .bx-tabs-tablist {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-tabs-gap);
    }
    /* The padding keeps the focus ring of a tab, which the scrolling line would cut off. */
    .bx-tabs-one-line {
      --bx-tabs-ring: calc(var(--bx-focus-width) + var(--bx-focus-offset));
      flex-wrap: nowrap;
      overflow-x: auto;
      padding: var(--bx-tabs-ring);
      margin-block: calc(-1 * var(--bx-tabs-ring));
      scrollbar-width: none;
    }
    .bx-tabs-one-line .bx-tabs-tab {
      flex: none;
      white-space: nowrap;
    }
    .bx-tabs-tab {
      padding: var(--bx-tabs-tab-padding);
      border: var(--bx-line-width) solid var(--bx-tabs-tab-border);
      border-radius: var(--bx-tabs-tab-radius);
      background: var(--bx-tabs-tab-bg);
      color: var(--bx-tabs-tab-fg);
      font: inherit;
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-tight);
      cursor: pointer;
      transition: background var(--bx-duration-fast) var(--bx-easing-standard);
    }
    .bx-tabs-tab[aria-selected='true'] {
      background: var(--bx-tabs-active-bg);
      border-color: var(--bx-tabs-active-border);
      color: var(--bx-tabs-active-fg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-tabs-icon {
      --bx-icon-size: 12px;
      margin-block: -2px;
    }
    .bx-tabs-tab:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .bx-tabs-panel {
      padding: var(--bx-tabs-panel-padding);
      min-inline-size: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      .bx-tabs-tab {
        transition: none;
      }
    }
  `,
})
export class BxTabs {
  readonly tabs = input.required<readonly TabItem[]>();
  /** Names the tablist. */
  readonly label = input.required<string>();
  readonly selected = model.required<string>();
  /** Draws the tablist without panels; the host draws the views (F-003-T10). */
  readonly tablistOnly = input(false);
  /** F-095-T05: the tabs stand on one line that scrolls sideways, instead of wrapping. */
  readonly oneLine = input(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly uid = nextTabsId++;
  private readonly panels = contentChildren(BxTabPanel);
  private readonly ids = computed(() =>
    this.tabs()
      .map((t) => t.id)
      .join('\n'),
  );

  constructor() {
    afterRenderEffect(() => {
      const [oneLine, id] = [this.oneLine(), this.selected()];
      // Not for a new label: a reader who scrolled the line keeps their place.
      this.ids();
      if (oneLine) this.reveal(id);
    });
  }

  /** Scrolls the line, never the page, until the tab stands in it with its focus ring. */
  private reveal(id: string): void {
    const tab = this.host.querySelector<HTMLElement>(`#${CSS.escape(this.tabId(id))}`);
    const line = tab?.parentElement;
    if (!tab || !line) return;
    const ring = parseFloat(getComputedStyle(line).paddingInlineStart) || 0;
    const [t, l] = [tab.getBoundingClientRect(), line.getBoundingClientRect()];
    if (t.left - ring < l.left) line.scrollLeft += t.left - ring - l.left;
    else if (t.right + ring > l.right) line.scrollLeft += t.right + ring - l.right;
  }

  // B-014: encoded, so an id with a space ("Queue 1") stays one valid IDREF; distinct ids stay distinct.
  /** The DOM id of the tab with this id, for a host panel's `aria-labelledby`. */
  tabId(id: string): string {
    return `bx-tabs-${this.uid}-tab-${encodeURIComponent(id)}`;
  }

  protected panelId(id: string): string {
    return `bx-tabs-${this.uid}-panel-${encodeURIComponent(id)}`;
  }

  protected panelFor(id: string): TemplateRef<unknown> | null {
    return this.panels().find((panel) => panel.bxTabPanel() === id)?.template ?? null;
  }

  protected choose(id: string): void {
    const tab = this.tabs().find((item) => item.id === id);
    if (!tab || tab.disabled || id === this.selected()) return;
    this.selected.set(id);
  }

  protected onKey(event: KeyboardEvent, id: string): void {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const enabled = this.tabs().filter((tab) => !tab.disabled);
    if (enabled.length === 0) return;
    const i = enabled.findIndex((tab) => tab.id === id);
    const next =
      event.key === 'Home'
        ? enabled[0]!
        : event.key === 'End'
          ? enabled[enabled.length - 1]!
          : enabled[(i + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length]!;
    this.choose(next.id);
    this.host.querySelector<HTMLElement>(`#${CSS.escape(this.tabId(next.id))}`)?.focus();
  }
}
