import { CATALOGUE_STYLES } from './catalogue-styles';
import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import { BxThemeSwitch } from '@voidbrain/bricks/components';
import { THEMES, themeChoice } from '@voidbrain/bricks/themes';
import { CatSemanticTokensSection } from './sections/semantic-tokens';
import { CatBrandAndSeriesSection } from './sections/brand-and-series';
import { CatButtonSection } from './sections/button';
import { CatFileTreeSection } from './sections/file-tree';
import { CatMenuSection } from './sections/menu';
import { CatMockCompareSection } from './sections/mock-compare';
import { CatCopyBlockSection } from './sections/copy-block';
import { CatIconButtonsSection } from './sections/icon-buttons';
import { CatToolbarSection } from './sections/toolbar';
import { CatInputAndSelectSection } from './sections/input-and-select';
import { CatFormFieldSection } from './sections/form-field';
import { CatToggleSection } from './sections/toggle';
import { CatSwipeToConfirmSection } from './sections/swipe-to-confirm';
import { CatDateTimeAndCheckboxSection } from './sections/date-time-and-checkbox';
import { CatTagSection } from './sections/tag';
import { CatBadgeSection } from './sections/badge';
import { CatMeterSection } from './sections/meter';
import { CatRingMeterSection } from './sections/ring-meter';
import { CatDisclosureSection } from './sections/disclosure';
import { CatInlineAlertSection } from './sections/inline-alert';
import { CatTimelineSection } from './sections/timeline';
import { CatAvatarSection } from './sections/avatar';
import { CatMessageLogAndComposerSection } from './sections/message-log-and-composer';
import { CatChatInlineAndInAFloatingPopoverSection } from './sections/chat-inline-and-in-a-floating-popover';
import { CatLayoutSection } from './sections/layout';
import { CatIconsSection } from './sections/icons';
import { CatCardSection } from './sections/card';
import { CatLiveViewHelperSection } from './sections/live-view-helper';
import { CatStepCardSection } from './sections/step-card';
import { CatDraftBarSection } from './sections/draft-bar';
import { CatBatchBandSection } from './sections/batch-band';
import { CatGroupPanelSection } from './sections/group-panel';
import { CatSearchPopoverSection } from './sections/search-popover';
import { CatRiverSection } from './sections/river';
import { CatRiverAsTheApprovedMockSection } from './sections/river-as-the-approved-mock';
import { CatRiverWhatIfSection } from './sections/river-what-if';
import { CatWorkGraphSection } from './sections/work-graph';
import { CatGanttTimelineSection } from './sections/gantt-timeline';
import { CatCalendarSection } from './sections/calendar';
import { CatLoadingSection } from './sections/loading';
import { CatSortableListSection } from './sections/sortable-list';
import { CatListRowSection } from './sections/list-row';
import { CatTabsSection } from './sections/tabs';
import { CatStatusRowSection } from './sections/status-row';
import { CatApprovalCardSection } from './sections/approval-card';
import { CatEmptyStateSection } from './sections/empty-state';
import { CatFilterBarAndDataTableSection } from './sections/filter-bar-and-data-table';
import { CatDialogSection } from './sections/dialog';
import { CatSideSheetSection } from './sections/side-sheet';
import { CatToastSection } from './sections/toast';
import { CatChartsSection } from './sections/charts';
import { CatSurfacesSection } from './sections/surfaces';
import { CatFileDropSection } from './sections/file-drop';
import { CatPhotoStripSection } from './sections/photo-strip';
import { CatEditableTableSection } from './sections/editable-table';
import { CatMarkdownEditorSection } from './sections/markdown-editor';
import { CatFilterChipSection } from './sections/filter-chip';
import { CatLanguageSwitchSection } from './sections/language-switch';
import { CatThemeSwitchSection } from './sections/theme-switch';

@Component({
  selector: 'cat-root',
  imports: [
    BxThemeSwitch,
    NgTemplateOutlet,
    CatSemanticTokensSection,
    CatBrandAndSeriesSection,
    CatButtonSection,
    CatFileTreeSection,
    CatMenuSection,
    CatMockCompareSection,
    CatCopyBlockSection,
    CatIconButtonsSection,
    CatToolbarSection,
    CatInputAndSelectSection,
    CatFormFieldSection,
    CatToggleSection,
    CatSwipeToConfirmSection,
    CatDateTimeAndCheckboxSection,
    CatTagSection,
    CatBadgeSection,
    CatMeterSection,
    CatRingMeterSection,
    CatDisclosureSection,
    CatInlineAlertSection,
    CatTimelineSection,
    CatAvatarSection,
    CatMessageLogAndComposerSection,
    CatChatInlineAndInAFloatingPopoverSection,
    CatLayoutSection,
    CatIconsSection,
    CatCardSection,
    CatLiveViewHelperSection,
    CatStepCardSection,
    CatDraftBarSection,
    CatBatchBandSection,
    CatGroupPanelSection,
    CatSearchPopoverSection,
    CatRiverSection,
    CatRiverAsTheApprovedMockSection,
    CatRiverWhatIfSection,
    CatWorkGraphSection,
    CatGanttTimelineSection,
    CatCalendarSection,
    CatLoadingSection,
    CatSortableListSection,
    CatListRowSection,
    CatTabsSection,
    CatStatusRowSection,
    CatApprovalCardSection,
    CatEmptyStateSection,
    CatFilterBarAndDataTableSection,
    CatDialogSection,
    CatSideSheetSection,
    CatToastSection,
    CatChartsSection,
    CatSurfacesSection,
    CatFileDropSection,
    CatPhotoStripSection,
    CatEditableTableSection,
    CatMarkdownEditorSection,
    CatFilterChipSection,
    CatLanguageSwitchSection,
    CatThemeSwitchSection,
  ],
  template: `
    <header class="page-head">
      <h1>Bricks catalogue</h1>
      <p>Every foundation, component and genUI surface in every theme. Themes: {{ themes.join(', ') }}.</p>
    </header>
    <main class="bx-safe-area">
      @for (theme of themes; track theme) {
        <section class="theme" [attr.data-bx-theme]="theme" [attr.aria-labelledby]="'theme-' + theme">
          <h2 [id]="'theme-' + theme">Theme: {{ theme }}</h2>
          <ng-container *ngTemplateOutlet="body; context: { $implicit: theme }" />
        </section>
      }

      <section class="variants" aria-labelledby="theme-variants" data-testid="variants">
        <h2 id="theme-variants">Theme · Mode · Accent</h2>
        <p class="flush">
          Every theme takes a mode and an accent, and simple and eva also take mono (greys only): 44 combinations. Pick one to see every component in it.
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
        <cat-copy-block-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-icon-buttons-section />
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
        <cat-tag-section [key]="key" />
      }
      @defer (on immediate) {
        <cat-badge-section />
      }
      @defer (on immediate) {
        <cat-meter-section />
      }
      @defer (on immediate) {
        <cat-ring-meter-section />
      }
      @defer (on immediate) {
        <cat-disclosure-section />
      }
      @defer (on immediate) {
        <cat-inline-alert-section />
      }
      @defer (on immediate) {
        <cat-timeline-section />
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
        <cat-live-view-helper-section />
      }
      @defer (on immediate) {
        <cat-step-card-section />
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
        <cat-river-section />
      }
      @defer (on immediate) {
        <cat-river-as-the-approved-mock-section />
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
        <cat-language-switch-section />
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
        <cat-surfaces-section [key]="key" />
      }
    </ng-template>
  `,
  styles: [':host { display: block; }', CATALOGUE_STYLES],
})
export class App {
  protected readonly themes = THEMES;
  /** The switcher's choice, set on the preview's data-bx-theme, -mode and -accent by bx-theme-switch (F-056-T03). */
  protected readonly variant = signal(
    themeChoice({ theme: 'simple', mode: 'dark', accent: 'orange' }),
  );
}
