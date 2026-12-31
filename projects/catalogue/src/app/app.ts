import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { BxButton, BxThemeSwitch } from '@voidbrain/bricks/components';
import { THEMES, themeChoice } from '@voidbrain/bricks/themes';
import { startAppPing } from './app-ping';
import { CATALOGUE_STYLES } from './catalogue-styles';
import { pickSamples, pickSections } from './sections';
import { CatSemanticTokensSection } from './sections/semantic-tokens';
import { CatBrandAndSeriesSection } from './sections/brand-and-series';
import { CatButtonSection } from './sections/button';
import { CatFileTreeSection } from './sections/file-tree';
import { CatMenuSection } from './sections/menu';
import { CatMockCompareSection } from './sections/mock-compare';
import { CatDocumentViewSection } from './sections/document-view';
import { CatTerminalSection } from './sections/terminal';
import { CatCodeViewSection } from './sections/code-view';
import { CatModelViewerSection } from './sections/model-viewer';
import { CatGitGraphSection } from './sections/git-graph';
import { CatSchemaDiagramSection } from './sections/schema-diagram';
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
import { CatFigureSection } from './sections/figure';
import { CatEditableTableSection } from './sections/editable-table';
import { CatMarkdownEditorSection } from './sections/markdown-editor';
import { CatDateTimeAndCheckboxSection } from './sections/date-time-and-checkbox';
import { CatRangeSection } from './sections/range';
import { CatTagSection } from './sections/tag';
import { CatBadgeSection } from './sections/badge';
import { CatMeterSection } from './sections/meter';
import { CatSparklineSection } from './sections/sparkline';
import { CatRingMeterSection } from './sections/ring-meter';
import { CatLevelBarsSection } from './sections/level-bars';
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
import { CatSegmentedSection } from './sections/segmented';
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
    CatDocumentViewSection,
    CatTerminalSection,
    CatCodeViewSection,
    CatModelViewerSection,
    CatGitGraphSection,
    CatSchemaDiagramSection,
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
    CatFigureSection,
    CatEditableTableSection,
    CatMarkdownEditorSection,
    CatDateTimeAndCheckboxSection,
    CatRangeSection,
    CatTagSection,
    CatBadgeSection,
    CatMeterSection,
    CatSparklineSection,
    CatRingMeterSection,
    CatLevelBarsSection,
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
    CatSegmentedSection,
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
            Every theme takes a mode and an accent, simple and eva also take mono (greys only), blueprint draws in its own blue ink, hobo keeps its teal and grover its green: 50 combinations. Pick one to see every component in it.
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
      @defer (when drawn('semantic-tokens')) {
        <cat-semantic-tokens-section />
      }
      @defer (when drawn('brand-and-series')) {
        <cat-brand-and-series-section />
      }
      @defer (when drawn('button')) {
        <cat-button-section [key]="key" />
      }
      @defer (when drawn('file-tree')) {
        <cat-file-tree-section [key]="key" />
      }
      @defer (when drawn('menu')) {
        <cat-menu-section [key]="key" />
      }
      @defer (when drawn('mock-compare')) {
        <cat-mock-compare-section />
      }
      @defer (when drawn('document-view')) {
        <cat-document-view-section />
      }
      @defer (when drawn('terminal')) {
        <cat-terminal-section [key]="key" />
      }
      <!-- F-006-T11: Monaco is heavy (15 editors over the whole page slowed every full-page test on CI): the section
           loads when its button is pressed, so only the code view's own tests load Monaco. -->
      @if (drawn('code-view')) {
        @defer (when codeViewOpen().has(key)) {
          <cat-code-view-section [key]="key" />
        } @placeholder {
          <div>
            <h3>Code view</h3>
            <bx-button size="sm" (pressed)="openCodeView(key)">Load the code view (Monaco, about 1 MB)</bx-button>
          </div>
        }
      }
      @defer (when drawn('model-viewer')) {
        <cat-model-viewer-section [key]="key" />
      }
      @defer (when drawn('git-graph')) {
        <cat-git-graph-section [key]="key" />
      }
      @defer (when drawn('schema-diagram')) {
        <cat-schema-diagram-section [key]="key" />
      }
      @defer (when drawn('window-layout')) {
        <cat-window-layout-section [key]="key" />
      }
      @defer (when drawn('copy-block')) {
        <cat-copy-block-section [key]="key" />
      }
      @defer (when drawn('icon-buttons')) {
        <cat-icon-buttons-section />
      }
      @defer (when drawn('app-header')) {
        <cat-app-header-section [key]="key" />
      }
      @defer (when drawn('toolbar')) {
        <cat-toolbar-section [key]="key" />
      }
      @defer (when drawn('input-and-select')) {
        <cat-input-and-select-section [key]="key" />
      }
      @defer (when drawn('form-field')) {
        <cat-form-field-section />
      }
      @defer (when drawn('toggle')) {
        <cat-toggle-section />
      }
      @defer (when drawn('swipe-to-confirm')) {
        <cat-swipe-to-confirm-section />
      }
      @defer (when drawn('file-drop')) {
        <cat-file-drop-section />
      }
      @defer (when drawn('file-button')) {
        <cat-file-button-section />
      }
      @defer (when drawn('wiring-board')) {
        <cat-wiring-board-section [key]="key" />
      }
      @defer (when drawn('photo-strip')) {
        <cat-photo-strip-section />
      }
      @defer (when drawn('figure')) {
        <cat-figure-section />
      }
      @defer (when drawn('editable-table')) {
        <cat-editable-table-section />
      }
      @defer (when drawn('markdown-editor')) {
        <cat-markdown-editor-section />
      }
      @defer (when drawn('date-time-and-checkbox')) {
        <cat-date-time-and-checkbox-section />
      }
      @defer (when drawn('range')) {
        <cat-range-section />
      }
      @defer (when drawn('tag')) {
        <cat-tag-section [key]="key" />
      }
      @defer (when drawn('badge')) {
        <cat-badge-section />
      }
      @defer (when drawn('meter')) {
        <cat-meter-section />
      }
      @defer (when drawn('sparkline')) {
        <cat-sparkline-section />
      }
      @defer (when drawn('ring-meter')) {
        <cat-ring-meter-section />
      }
      @defer (when drawn('level-bars')) {
        <cat-level-bars-section />
      }
      @defer (when drawn('usage-meter')) {
        <cat-usage-meter-section />
      }
      @defer (when drawn('heartbeat-trace')) {
        <cat-heartbeat-trace-section />
      }
      @defer (when drawn('disclosure')) {
        <cat-disclosure-section />
      }
      @defer (when drawn('inline-alert')) {
        <cat-inline-alert-section />
      }
      @defer (when drawn('timeline')) {
        <cat-timeline-section [key]="key" />
      }
      @defer (when drawn('avatar')) {
        <cat-avatar-section />
      }
      @defer (when drawn('message-log-and-composer')) {
        <cat-message-log-and-composer-section [key]="key" />
      }
      @defer (when drawn('chat-inline-and-in-a-floating-popover')) {
        <cat-chat-inline-and-in-a-floating-popover-section [key]="key" />
      }
      @defer (when drawn('layout')) {
        <cat-layout-section />
      }
      @defer (when drawn('icons')) {
        <cat-icons-section />
      }
      @defer (when drawn('card')) {
        <cat-card-section [key]="key" />
      }
      @defer (when drawn('floating-panel')) {
        <cat-floating-panel-section [key]="key" />
      }
      @defer (when drawn('dock')) {
        <cat-dock-section [key]="key" />
      }
      @defer (when drawn('live-view-helper')) {
        <cat-live-view-helper-section />
      }
      @defer (when drawn('step-card-five-sizes')) {
        <cat-step-card-five-sizes-section />
      }
      @defer (when drawn('draft-bar')) {
        <cat-draft-bar-section />
      }
      @defer (when drawn('batch-band')) {
        <cat-batch-band-section />
      }
      @defer (when drawn('group-panel')) {
        <cat-group-panel-section [key]="key" />
      }
      @defer (when drawn('search-popover')) {
        <cat-search-popover-section />
      }
      @defer (when drawn('filter-chip')) {
        <cat-filter-chip-section />
      }
      @defer (when drawn('popover')) {
        <cat-popover-section [key]="key" />
      }
      @defer (when drawn('river')) {
        <cat-river-section />
      }
      @defer (when drawn('river-owner-kinds')) {
        <cat-river-owner-kinds-section />
      }
      @defer (when drawn('river-queue-status')) {
        <cat-river-queue-status-section />
      }
      @defer (when drawn('river-stacked-note')) {
        <cat-river-stacked-note-section />
      }
      @defer (when drawn('river-live-size')) {
        <cat-river-live-size-section />
      }
      @defer (when drawn('river-landing-board')) {
        <cat-river-landing-board-section />
      }
      @defer (on immediate) {
      }
      @defer (when drawn('river-as-the-approved-mock')) {
        <cat-river-as-the-approved-mock-section />
      }
      @defer (when drawn('topology-map')) {
        <cat-topology-map-section />
      }
      @defer (when drawn('river-what-if')) {
        <cat-river-what-if-section />
      }
      @defer (when drawn('work-graph')) {
        <cat-work-graph-section [key]="key" />
      }
      @defer (when drawn('gantt-timeline')) {
        <cat-gantt-timeline-section [key]="key" />
      }
      @defer (when drawn('calendar')) {
        <cat-calendar-section [key]="key" />
      }
      @defer (when drawn('loading')) {
        <cat-loading-section />
      }
      @defer (when drawn('sortable-list')) {
        <cat-sortable-list-section [key]="key" />
      }
      @defer (when drawn('list-row')) {
        <cat-list-row-section />
      }
      @defer (when drawn('tabs')) {
        <cat-tabs-section [key]="key" />
      }
      @defer (when drawn('tabs-on-a-title-line')) {
        <cat-tabs-on-a-title-line-section [key]="key" />
      }
      @defer (when drawn('segmented')) {
        <cat-segmented-section />
      }
      @defer (when drawn('language-switch')) {
        <cat-language-switch-section />
      }
      @defer (when drawn('tool-palette')) {
        <cat-tool-palette-section />
      }
      @defer (when drawn('nav-bar')) {
        <cat-nav-bar-section />
      }
      @defer (when drawn('status-row')) {
        <cat-status-row-section />
      }
      @defer (when drawn('approval-card')) {
        <cat-approval-card-section [key]="key" />
      }
      @defer (when drawn('empty-state')) {
        <cat-empty-state-section [key]="key" />
      }
      @defer (when drawn('filter-bar-and-data-table')) {
        <cat-filter-bar-and-data-table-section [key]="key" />
      }
      @defer (when drawn('dialog')) {
        <cat-dialog-section [key]="key" />
      }
      @defer (when drawn('side-sheet')) {
        <cat-side-sheet-section [key]="key" />
      }
      @defer (when drawn('toast')) {
        <cat-toast-section [key]="key" />
      }
      @defer (when drawn('charts')) {
        <cat-charts-section [key]="key" />
      }
      @defer (when drawn('theme-switch')) {
        <cat-theme-switch-section [key]="key" />
      }
      @defer (when drawn('blueprint-pages')) {
        <cat-blueprint-pages-section [key]="key" />
      }
      @defer (when drawn('surfaces')) {
        <cat-surfaces-section [key]="key" />
      }
      @defer (when drawn('status-card-in-the-pages-words')) {
        <cat-status-card-in-the-pages-words-section />
      }
    </ng-template>
  `,
  styles: [':host { display: block; }', CATALOGUE_STYLES],
})
export class App {
  protected readonly allThemes = THEMES;
  private readonly picked = pickSections(globalThis.location?.search ?? '');
  protected readonly drawn = pickSamples(globalThis.location?.search ?? '');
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
