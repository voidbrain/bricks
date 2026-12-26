import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { BxButton, BxThemeSwitch } from '@voidbrain/bricks/components';
import { THEMES, themeChoice } from '@voidbrain/bricks/themes';
import { startAppPing } from './app-ping';
import { CATALOGUE_STYLES } from './catalogue-styles';
import { pickSections } from './sections';
import { CatSemanticTokensSection } from './sections/semantic-tokens';
import { CatBrandAndSeriesSection } from './sections/brand-and-series';
import { CatButtonSection } from './sections/button';
import { CatFileTreeSection } from './sections/file-tree';
import { CatMenuSection } from './sections/menu';
import { CatMockCompareSection } from './sections/mock-compare';
import { CatTerminalSection } from './sections/terminal';
import { CatCodeViewSection } from './sections/code-view';
import { CatModelViewerSection } from './sections/model-viewer';
import { CatGitGraphSection } from './sections/git-graph';
import { CatWindowLayoutSection } from './sections/window-layout';
import { CatCopyBlockSection } from './sections/copy-block';
import { CatIconButtonsSection } from './sections/icon-buttons';
import { CatAppHeaderSection } from './sections/app-header';
import { CatToolbarSection } from './sections/toolbar';
import { CatInputAndSelectSection } from './sections/input-and-select';
import { CatFormFieldSection } from './sections/form-field';
import { CatToggleSection } from './sections/toggle';
import { CatSwipeToConfirmSection } from './sections/swipe-to-confirm';
import { CatFileDropSection } from './sections/file-drop';
import { CatFileButtonSection } from './sections/file-button';
import { CatWiringBoardSection } from './sections/wiring-board';
import { CatPhotoStripSection } from './sections/photo-strip';
import { CatEditableTableSection } from './sections/editable-table';
import { CatMarkdownEditorSection } from './sections/markdown-editor';
import { CatDateTimeAndCheckboxSection } from './sections/date-time-and-checkbox';
import { CatRangeSection } from './sections/range';
import { CatTagSection } from './sections/tag';
import { CatBadgeSection } from './sections/badge';
import { CatMeterSection } from './sections/meter';
import { CatSparklineSection } from './sections/sparkline';
import { CatRingMeterSection } from './sections/ring-meter';
import { CatUsageMeterSection } from './sections/usage-meter';
import { CatHeartbeatTraceSection } from './sections/heartbeat-trace';
import { CatDisclosureSection } from './sections/disclosure';
import { CatInlineAlertSection } from './sections/inline-alert';
import { CatTimelineSection } from './sections/timeline';
import { CatAvatarSection } from './sections/avatar';
import { CatMessageLogAndComposerSection } from './sections/message-log-and-composer';
import { CatChatInlineAndInAFloatingPopoverSection } from './sections/chat-inline-and-in-a-floating-popover';
import { CatLayoutSection } from './sections/layout';
import { CatIconsSection } from './sections/icons';
import { CatCardSection } from './sections/card';
import { CatDockSection } from './sections/dock';
import { CatFloatingPanelSection } from './sections/floating-panel';
import { CatLiveViewHelperSection } from './sections/live-view-helper';
import { CatStepCardFiveSizesSection } from './sections/step-card-five-sizes';
import { CatDraftBarSection } from './sections/draft-bar';
import { CatBatchBandSection } from './sections/batch-band';
import { CatGroupPanelSection } from './sections/group-panel';
import { CatSearchPopoverSection } from './sections/search-popover';
import { CatFilterChipSection } from './sections/filter-chip';
import { CatPopoverSection } from './sections/popover';
import { CatRiverSection } from './sections/river';
import { CatRiverOwnerKindsSection } from './sections/river-owner-kinds';
import { CatRiverLandingBoardSection } from './sections/river-landing-board';
import { CatRiverQueueStatusSection } from './sections/river-queue-status';
import { CatRiverStackedNoteSection } from './sections/river-stacked-note';
import { CatRiverLiveSizeSection } from './sections/river-live-size';
import { CatRiverAsTheApprovedMockSection } from './sections/river-as-the-approved-mock';
import { CatTopologyMapSection } from './sections/topology-map';
import { CatRiverWhatIfSection } from './sections/river-what-if';
import { CatWorkGraphSection } from './sections/work-graph';
import { CatGanttTimelineSection } from './sections/gantt-timeline';
import { CatCalendarSection } from './sections/calendar';
import { CatLoadingSection } from './sections/loading';
import { CatSortableListSection } from './sections/sortable-list';
import { CatListRowSection } from './sections/list-row';
import { CatTabsSection } from './sections/tabs';
import { CatTabsOnATitleLineSection } from './sections/tabs-on-a-title-line';
import { CatLanguageSwitchSection } from './sections/language-switch';
import { CatToolPaletteSection } from './sections/tool-palette';
import { CatNavBarSection } from './sections/nav-bar';
import { CatStatusRowSection } from './sections/status-row';
import { CatApprovalCardSection } from './sections/approval-card';
import { CatEmptyStateSection } from './sections/empty-state';
import { CatFilterBarAndDataTableSection } from './sections/filter-bar-and-data-table';
import { CatDialogSection } from './sections/dialog';
import { CatSideSheetSection } from './sections/side-sheet';
import { CatToastSection } from './sections/toast';
import { CatChartsSection } from './sections/charts';
import { CatThemeSwitchSection } from './sections/theme-switch';
import { CatBlueprintPagesSection } from './sections/blueprint-pages';
import { CatSurfacesSection } from './sections/surfaces';
import { CatStatusCardInThePagesWordsSection } from './sections/status-card-in-the-pages-words';

/**
 * The bricks catalogue: every component and surface in every theme, side by side, and a Theme · Mode · Accent
 * switcher whose preview shows them in any of the 20 variant combinations. The browser suite
 * (e2e/catalogue.spec.ts) runs axe on this page and checks each theme defines every semantic token.
 * Each section is its own component, loaded after the first paint (B-020).
 */
@Component({
  selector: 'cat-root',
  imports: [
    BxButton,
    BxThemeSwitch,
    NgTemplateOutlet,
    CatSemanticTokensSection,
    CatBrandAndSeriesSection,
    CatButtonSection,
    CatFileTreeSection,
    CatMenuSection,
    CatMockCompareSection,
    CatTerminalSection,
    CatCodeViewSection,
    CatModelViewerSection,
    CatGitGraphSection,
    CatWindowLayoutSection,
    CatCopyBlockSection,
    CatIconButtonsSection,
    CatAppHeaderSection,
    CatToolbarSection,
    CatInputAndSelectSection,
    CatFormFieldSection,
    CatToggleSection,
    CatSwipeToConfirmSection,
    CatFileDropSection,
    CatFileButtonSection,
    CatWiringBoardSection,
    CatPhotoStripSection,
    CatEditableTableSection,
    CatMarkdownEditorSection,
    CatDateTimeAndCheckboxSection,
    CatRangeSection,
    CatTagSection,
    CatBadgeSection,
    CatMeterSection,
    CatSparklineSection,
    CatRingMeterSection,
    CatUsageMeterSection,
    CatHeartbeatTraceSection,
    CatDisclosureSection,
    CatInlineAlertSection,
    CatTimelineSection,
    CatAvatarSection,
    CatMessageLogAndComposerSection,
    CatChatInlineAndInAFloatingPopoverSection,
    CatLayoutSection,
    CatIconsSection,
    CatCardSection,
    CatFloatingPanelSection,
    CatDockSection,
    CatLiveViewHelperSection,
    CatStepCardFiveSizesSection,
    CatDraftBarSection,
    CatBatchBandSection,
    CatGroupPanelSection,
    CatSearchPopoverSection,
    CatFilterChipSection,
    CatPopoverSection,
    CatRiverSection,
    CatRiverOwnerKindsSection,
    CatRiverLandingBoardSection,
    CatRiverQueueStatusSection,
    CatRiverStackedNoteSection,
    CatRiverLiveSizeSection,
    CatRiverAsTheApprovedMockSection,
    CatTopologyMapSection,
    CatRiverWhatIfSection,
    CatWorkGraphSection,
    CatGanttTimelineSection,
    CatCalendarSection,
    CatLoadingSection,
    CatSortableListSection,
    CatListRowSection,
    CatTabsSection,
    CatTabsOnATitleLineSection,
    CatLanguageSwitchSection,
    CatToolPaletteSection,
    CatNavBarSection,
    CatStatusRowSection,
    CatApprovalCardSection,
    CatEmptyStateSection,
    CatFilterBarAndDataTableSection,
    CatDialogSection,
    CatSideSheetSection,
    CatToastSection,
    CatChartsSection,
    CatThemeSwitchSection,
    CatBlueprintPagesSection,
    CatSurfacesSection,
    CatStatusCardInThePagesWordsSection,
  ],
  template: `
    <header class="page-head">
      <h1>Bricks catalogue</h1>
      <p>Every foundation, component and genUI surface in every theme. Themes: {{ allThemes.join(', ') }}.</p>
    </header>
    <main class="bx-safe-area">
      @for (theme of themes; track theme) {
        <section class="theme" [attr.data-bx-theme]="theme" [attr.aria-labelledby]="'theme-' + theme">
          <h2 [id]="'theme-' + theme">Theme: {{ theme }}</h2>
          <ng-container *ngTemplateOutlet="body; context: { $implicit: theme }" />
        </section>
      }

      @if (variants) {
        <section class="variants" aria-labelledby="theme-variants" data-testid="variants">
          <h2 id="theme-variants">Theme · Mode · Accent</h2>
          <p class="flush">
            Every theme takes a mode and an accent, simple and eva also take mono (greys only), blueprint draws in its own blue ink, and hobo keeps its teal: 48 combinations. Pick one to see every component in it.
          </p>
          <bx-theme-switch
            class="controls"
            data-testid="theme-switcher"
            idPrefix="variant"
            [(choice)]="variant"
            [target]="previewEl"
          />
          <div
            class="variant"
            data-testid="variant-preview"
            #previewEl
          >
            <ng-container *ngTemplateOutlet="body; context: { $implicit: 'variant' }" />
          </div>
        </section>
      }
    </main>

    <ng-template #body let-key>
      @defer (on immediate) {
        <cat-semantic-tokens-section />
      }
      @defer (on immediate) {
        <cat-brand-and-series-section />
      }
      @defer (on immediate) {
        <cat-button-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-file-tree-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-menu-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-mock-compare-section />
      }
      @defer (on immediate) {
        <cat-terminal-section [key]="key" />
      }
      <!-- F-006-T11: Monaco is heavy (15 editors over the whole page slowed every full-page test on CI): the section
           loads when its button is pressed, so only the code view's own tests load Monaco. -->
      @defer (when codeViewOpen().has(key)) {
        <cat-code-view-section [key]="key" />
      } @placeholder {
        <div>
          <h3>Code view</h3>
          <bx-button size="sm" (pressed)="openCodeView(key)">Load the code view (Monaco, about 1 MB)</bx-button>
        </div>
      }
      @defer (on immediate) {
        <cat-model-viewer-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-git-graph-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-window-layout-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-copy-block-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-icon-buttons-section />
      }
      @defer (on immediate) {
        <cat-app-header-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-toolbar-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-input-and-select-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-form-field-section />
      }
      @defer (on immediate) {
        <cat-toggle-section />
      }
      @defer (on immediate) {
        <cat-swipe-to-confirm-section />
      }
      @defer (on immediate) {
        <cat-file-drop-section />
      }
      @defer (on immediate) {
        <cat-file-button-section />
      }
      @defer (on immediate) {
        <cat-wiring-board-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-photo-strip-section />
      }
      @defer (on immediate) {
        <cat-editable-table-section />
      }
      @defer (on immediate) {
        <cat-markdown-editor-section />
      }
      @defer (on immediate) {
        <cat-date-time-and-checkbox-section />
      }
      @defer (on immediate) {
        <cat-range-section />
      }
      @defer (on immediate) {
        <cat-tag-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-badge-section />
      }
      @defer (on immediate) {
        <cat-meter-section />
      }
      @defer (on immediate) {
        <cat-sparkline-section />
      }
      @defer (on immediate) {
        <cat-ring-meter-section />
      }
      @defer (on immediate) {
        <cat-usage-meter-section />
      }
      @defer (on immediate) {
        <cat-heartbeat-trace-section />
      }
      @defer (on immediate) {
        <cat-disclosure-section />
      }
      @defer (on immediate) {
        <cat-inline-alert-section />
      }
      @defer (on immediate) {
        <cat-timeline-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-avatar-section />
      }
      @defer (on immediate) {
        <cat-message-log-and-composer-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-chat-inline-and-in-a-floating-popover-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-layout-section />
      }
      @defer (on immediate) {
        <cat-icons-section />
      }
      @defer (on immediate) {
        <cat-card-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-floating-panel-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-dock-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-live-view-helper-section />
      }
      @defer (on immediate) {
        <cat-step-card-five-sizes-section />
      }
      @defer (on immediate) {
        <cat-draft-bar-section />
      }
      @defer (on immediate) {
        <cat-batch-band-section />
      }
      @defer (on immediate) {
        <cat-group-panel-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-search-popover-section />
      }
      @defer (on immediate) {
        <cat-filter-chip-section />
      }
      @defer (on immediate) {
        <cat-popover-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-river-section />
      }
      @defer (on immediate) {
        <cat-river-owner-kinds-section />
      }
      @defer (on immediate) {
        <cat-river-queue-status-section />
        <cat-river-stacked-note-section />
        <cat-river-live-size-section />
        <cat-river-landing-board-section />
      }
      @defer (on immediate) {
      }
      @defer (on immediate) {
        <cat-river-as-the-approved-mock-section />
      }
      @defer (on immediate) {
        <cat-topology-map-section />
      }
      @defer (on immediate) {
        <cat-river-what-if-section />
      }
      @defer (on immediate) {
        <cat-work-graph-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-gantt-timeline-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-calendar-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-loading-section />
      }
      @defer (on immediate) {
        <cat-sortable-list-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-list-row-section />
      }
      @defer (on immediate) {
        <cat-tabs-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-tabs-on-a-title-line-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-language-switch-section />
      }
      @defer (on immediate) {
        <cat-tool-palette-section />
      }
      @defer (on immediate) {
        <cat-nav-bar-section />
      }
      @defer (on immediate) {
        <cat-status-row-section />
      }
      @defer (on immediate) {
        <cat-approval-card-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-empty-state-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-filter-bar-and-data-table-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-dialog-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-side-sheet-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-toast-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-charts-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-theme-switch-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-blueprint-pages-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-surfaces-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-status-card-in-the-pages-words-section />
      }
    </ng-template>
  `,
  styles: [':host { display: block; }', CATALOGUE_STYLES],
})
export class App {
  protected readonly allThemes = THEMES;
  private readonly picked = pickSections(globalThis.location?.search ?? '');
  protected readonly themes = this.picked.themes;
  protected readonly variants = this.picked.variant;
  /** F-006-T11: the sections (by key) whose code view button was pressed. */
  protected readonly codeViewOpen = signal<ReadonlySet<string>>(new Set());
  protected openCodeView(key: string): void {
    this.codeViewOpen.update((open) => new Set([...open, key]));
  }
  /** The switcher's choice, set on the preview's data-bx-theme, -mode and -accent by bx-theme-switch (F-056-T03). */
  protected readonly variant = signal(
    themeChoice({ theme: 'simple', mode: 'dark', accent: 'orange' }),
  );

  constructor() {
    inject(DestroyRef).onDestroy(startAppPing());
  }
}
