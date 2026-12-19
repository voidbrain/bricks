import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, signal, viewChildren } from '@angular/core';
import {
  BADGE_TONES,
  BUTTON_VARIANTS,
  BxAlert,
  BxAvatar,
  BxAvatarStack,
  BxBadge,
  BxButton,
  BxCard,
  BxCheckbox,
  BxCombobox,
  BxDialog,
  BxDisclosure,
  BxFormField,
  BxIcon,
  BxInput,
  BxBarChart,
  BxDonutChart,
  BxSunburstChart,
  BxLineChart,
  BxListRow,
  BxStackedBarChart,
  BxMeter,
  BxRingMeter,
  BxHeartbeatTrace,
  BxSelect,
  BxSkeleton,
  BxSortableActions,
  BxSortableList,
  BxAppHeader,
  BxSpinner,
  BxStat,
  BxSwipeConfirm,
  BxFileDrop,
  BxPhotoStrip,
  type PhotoStripPhoto,
  BxEditTable,
  BxMarkdownEditor,
  type EditColumn,
  type EditRow,
  BxTabPanel,
  BxLanguageSwitch,
  BxToolPalette,
  type PaletteTool,
  BxNavBar,
  type NavBarItem,
  BxTabs,
  BxToolbar,
  BxToolbarGroup,
  BxToolbarOverflow,
  BxTag,
  BxTimeline,
  BxTimelineItem,
  BxToast,
  BxToggle,
  BxIconButton,
  BxCopyBlock,
  BxThemeSwitch,
  BxMockCompare,
  BxFloatingPanel,
  BxSparkline,
  BxGitGraph,
  type GitCommit,
  BxTimelineDetail,
  type TimelineAction,
  BxWindowLayout,
  BxWindow,
  type WindowRect,
  type MockPicture,
  BxFileTree,
  type FileTreeEntry,
  BxMenu,
  type MenuItem,
  type MenuPoint,
  BxGantt,
  BxCalendar,
  BxStepCard,
  BxDraftBar,
  BxBatchBand,
  BxGroupPanel,
  type GroupPanelAction,
  BxRiver,
  BxTrainPanel,
  BxTopologyMap,
  BxSearchPopover,
  BxFilterChip,
  BxPopover,
  BxWorkGraph,
  STEP_CARD_SIZES,
  type BatchBandItem,
  type RiverBatch,
  type RiverBlocker,
  type RiverPoolGroup,
  type RiverPoolStep,
  type RiverTrain,
  type TopologyLink,
  type TopologyNode,
  type TopologyPacket,
  type SearchResult,
  workGraphAreaStyle,
  type BarChartDatum,
  type CalendarDayMark,
  type CalendarMarkKind,
  type CalendarNightSlot,
  type CalendarSession,
  type GanttItem,
  type GanttLabels,
  type GanttNavLabels,
  moveGanttGroup,
  moveGanttItem,
  type GanttMarker,
  type StepCardItem,
  type ComboboxOption,
  type ComboboxSort,
  type DonutChartSlice,
  type SunburstNode,
  type LineChartBand,
  type LineChartMarker,
  type LineChartSeries,
  type StackedBarSeries,
  type SelectOption,
  type SortableItem,
  type AppHeaderLink,
  type TabItem,
  type WorkGraphEdge,
  type WorkGraphHighlight,
  type WorkGraphKanbanColumn,
  type WorkGraphLabels,
  type WorkGraphMatrixFold,
  type WorkGraphTreemapSizeBy,
  type WorkGraphNode,
} from '@voidbrain/bricks/components';
import { BxTerminal } from '@voidbrain/bricks/terminal';
import { BxModelViewer } from '@voidbrain/bricks/model-viewer';
import {
  BxApprovalCard,
  BxDataTable,
  BxEmptyState,
  BxFilterBar,
  BxStatusRow,
  type FilterDefinition,
  type TableColumn,
  type TableRow,
} from '@voidbrain/bricks/patterns';
import { ICON_NAMES } from '@voidbrain/bricks/foundations';
import { THEMES, themeChoice } from '@voidbrain/bricks/themes';
import { SEMANTIC_TOKENS } from '@voidbrain/bricks/tokens';
import { BxStatusCard, BxSurface, BxWiringBoard } from '@voidbrain/bricks/surfaces';
import { ChatDemo } from './chat-demo';
import { pickSections } from './sections';
import { CommsDemo } from './comms-demo';
import { LiveDemo } from './live-demo';
import { placeholder, samples, status as statusSample, wiringSample } from './samples';

/** Invented relay rows for the data-table demo; the filter bar narrows them, the table sorts them. */
const TABLE_ROWS: readonly TableRow[] = [
  { id: 'north', cells: { name: 'Relay north', channel: 'ch-1', queue: '12' } },
  { id: 'south', cells: { name: 'Relay south', channel: 'ch-2', queue: '4' } },
  { id: 'east', cells: { name: 'Relay east', channel: 'ch-1', queue: '9' } },
  { id: 'west', cells: { name: 'Relay west', channel: 'ch-2', queue: '2' } },
];

/** F-052: a small invented page drawing (a header bar and three cards) as an SVG data URL. */
function page(sheet: string, ink: string): string {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${sheet}"/>` +
        `<rect x="8" y="8" width="144" height="12" fill="${ink}"/><rect x="8" y="30" width="44" height="60" fill="none" stroke="${ink}"/>` +
        `<rect x="58" y="30" width="44" height="60" fill="none" stroke="${ink}"/><rect x="108" y="30" width="44" height="60" fill="none" stroke="${ink}"/></svg>`,
    )
  );
}

const SPRITE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
      '<rect width="8" height="8" fill="#1d3b5a"/><rect x="2" y="1" width="4" height="4" fill="#f2c79b"/>' +
      '<rect x="2" y="1" width="4" height="1" fill="#5a3a1d"/><rect x="3" y="3" width="1" height="1" fill="#000"/>' +
      '<rect x="5" y="3" width="1" height="1" fill="#000"/><rect x="1" y="5" width="6" height="3" fill="#3a7d44"/></svg>',
  );

/**
 * The bricks catalogue: every component and surface in every theme, side by side, and a Theme · Mode · Accent
 * switcher whose preview shows them in any of the 20 variant combinations. The browser suite
 * (e2e/catalogue.spec.ts) runs axe on this page and checks each theme defines every semantic token.
 */
@Component({
  selector: 'cat-root',
  imports: [
    BxAlert,
    BxFileTree,
    BxMenu,
    BxApprovalCard,
    BxAvatar,
    BxAvatarStack,
    BxBadge,
    BxButton,
    BxCard,
    BxCheckbox,
    BxCombobox,
    BxDataTable,
    BxDialog,
    BxDisclosure,
    BxEmptyState,
    BxFilterBar,
    BxFormField,
    BxIcon,
    BxInput,
    BxBarChart,
    BxDonutChart,
    BxSunburstChart,
    BxLineChart,
    BxListRow,
    BxStackedBarChart,
    BxMeter,
    BxRingMeter,
    BxHeartbeatTrace,
    BxSelect,
    BxSkeleton,
    BxSortableActions,
    BxSortableList,
    BxAppHeader,
    BxSpinner,
    BxStat,
    BxSwipeConfirm,
    BxFileDrop,
    BxWiringBoard,
    BxPhotoStrip,
    BxEditTable,
    BxMarkdownEditor,
    BxStatusRow,
    BxSurface,
    BxStatusCard,
    BxTabPanel,
    BxLanguageSwitch,
    BxToolPalette,
    BxNavBar,
    BxTabs,
    BxToolbar,
    BxToolbarGroup,
    BxToolbarOverflow,
    BxTag,
    BxTimeline,
    BxTimelineItem,
    BxToast,
    BxToggle,
    BxIconButton,
    BxCopyBlock,
    BxThemeSwitch,
    BxMockCompare,
    BxFloatingPanel,
    BxSparkline,
    BxTerminal,
    BxModelViewer,
    BxGitGraph,
    BxTimelineDetail,
    BxWindowLayout,
    BxWindow,
    BxGantt,
    BxCalendar,
    BxStepCard,
    BxDraftBar,
    BxBatchBand,
    BxGroupPanel,
    BxSearchPopover,
    BxFilterChip,
    BxPopover,
    BxRiver,
    BxTrainPanel,
    BxTopologyMap,
    BxWorkGraph,
    ChatDemo,
    CommsDemo,
    LiveDemo,
    NgTemplateOutlet,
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
            Every theme takes a mode and an accent, simple and eva also take mono (greys only), and blueprint draws in its own blue ink: 46 combinations. Pick one to see every component in it.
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
      <h3>Semantic tokens</h3>
      <ul class="swatches">
        @for (token of colourTokens; track token) {
          <li><span class="swatch" [style.background]="'var(' + token + ')'"></span><code>{{ token }}</code></li>
        }
      </ul>

      <h3>Brand and series</h3>
      <div class="row" data-testid="brand-series">
        <span class="brand">Relay mark</span>
        <span class="series-green">uplink 12</span>
        <span class="series-orange">queue 4</span>
        <span class="series-blue">downlink 9</span>
        <span class="series-neutral">shared 3</span>
      </div>

      <h3>Button</h3>
      <div class="row">
        @for (variant of buttonVariants; track variant) {
          <bx-button [variant]="variant">{{ variant }}</bx-button>
        }
        <bx-button variant="primary" [disabled]="true">disabled</bx-button>
      </div>
      <div class="row" data-testid="compact-buttons">
        <bx-button size="sm">compact</bx-button>
        <bx-button size="sm" variant="primary">compact primary</bx-button>
        <bx-button size="sm" variant="ghost">compact ghost</bx-button>
      </div>
      <div class="row" data-testid="pressed-buttons">
        <bx-button size="sm" variant="ghost" [on]="true"
          ><span aria-hidden="true">🛰</span> Telemetry</bx-button
        >
        <bx-button size="sm" variant="ghost" [on]="false"
          ><span aria-hidden="true">📍</span> Waypoints</bx-button
        >
      </div>
      <div class="row" data-testid="expand-button">
        <bx-button
          size="sm"
          [expanded]="!!shownDetails()[key]"
          [controls]="'button-details-' + key"
          (pressed)="toggleDetails(key)"
          >Details</bx-button
        >
        @if (shownDetails()[key]) {
          <p class="hint" [id]="'button-details-' + key">Shown by the Details button (aria-expanded).</p>
        }
      </div>

      <h3>File tree</h3>
      <div class="row" data-testid="file-tree-demo">
        <bx-file-tree
          [label]="'Project files (' + key + ')'"
          [entries]="fileTree()"
          [maxName]="24"
          [expanded]="fileTreeOpen()[key] ?? []"
          (expandedChange)="setFileTreeOpen(key, $event)"
          [(selected)]="fileTreeSelected"
          (opened)="loadFolder($event)"
        />
        <span class="hint" data-testid="file-tree-selected">selected: {{ fileTreeSelected() || 'none' }}</span>
      </div>

      <h3>Menu</h3>
      <div class="row" data-testid="menu-demo">
        <span #menuOpener
          ><bx-button size="sm" (pressed)="menuAt.set(null); openMenu.set(key)">Step actions</bx-button></span
        >
        <p
          class="hint"
          data-testid="menu-area"
          (contextmenu)="$event.preventDefault(); menuAt.set({ x: $event.clientX, y: $event.clientY }); openMenu.set(key)"
        >
          Right click here for the same menu at the pointer.
        </p>
        <bx-menu
          [label]="'Step actions (' + key + ')'"
          [items]="menuItems"
          [anchor]="menuOpener"
          [point]="menuAt()"
          [open]="openMenu() === key"
          (openChange)="openMenu.set($event ? key : '')"
          (chosen)="menuChosen.set($event)"
        />
        <span class="hint" data-testid="menu-chosen">chosen: {{ menuChosen() || 'none' }}</span>
      </div>

      <h3>Mock compare</h3>
      <div data-testid="mock-compare">
        <bx-mock-compare
          [pictures]="mockPictures"
          [built]="mockBuilt"
          state="Not yet: waits for the owner's acceptance"
          [(mode)]="mockCompareMode"
        />
      </div>
      <div data-testid="mock-compare-empty">
        <bx-mock-compare [pictures]="[mockPictures[0]]" state="Not yet: no screenshot of the build" />
      </div>

      <h3>Terminal</h3>
      <p class="hint">
        Typed keys and pastes come back as the host's echo; no shell behind it. An app using it installs
        <code>&#64;xterm/xterm</code> and <code>&#64;xterm/addon-fit</code>, imports it from
        <code>&#64;voidbrain/bricks/terminal</code> and its styles from
        <code>&#64;voidbrain/bricks/styles/terminal.css</code>.
      </p>
      <div data-testid="terminal">
        <bx-terminal
          #term
          [label]="'Relay shell (' + key + ')'"
          (key)="term.write($event === '\r' ? '\r\n' : $event)"
          (pasted)="term.write($event)"
          (resized)="terminalSize.set($event.cols + ' × ' + $event.rows)"
        />
        <span class="hint" data-testid="terminal-size">{{ terminalSize() }}</span>
      </div>

      <h3>Model viewer</h3>
      <p class="hint">
        Invented parts. three.js loads when a viewer first renders. An app using it installs <code>three</code> and
        imports it from <code>&#64;voidbrain/bricks/model-viewer</code>.
      </p>
      <div class="model-demo" data-testid="model-viewer">
        <div class="field">
          <label [for]="'model-' + key">Part ({{ key }})</label>
          <bx-select [selectId]="'model-' + key" [options]="partOptions" [(value)]="modelFile" />
        </div>
        <bx-model-viewer [label]="'Part preview (' + key + ')'" [fileName]="modelFile()" [data]="modelData()" />
        <bx-model-viewer [label]="'Broken part (' + key + ')'" fileName="broken.glb" [data]="brokenModel" />
      </div>

      <h3>Git graph</h3>
      <p class="hint">An invented history of {{ gitHistory.length }} commits; only the rows in view are drawn.</p>
      <div class="git-demo" data-testid="git-graph">
        <bx-git-graph
          [label]="'Relay history (' + key + ')'"
          [commits]="gitHistory"
          [(selected)]="gitSelected"
        />
      </div>
      <p class="hint" data-testid="git-selected">selected: {{ gitSelected() ?? 'none' }}</p>

      <h3>Window layout</h3>
      <p class="hint">
        Drag a title bar or an edge: edges snap within 12 px, a shared edge resizes both windows. Focus a window:
        Alt+arrows move it, Alt+Shift+arrows resize it, Alt+1, 2, 3 tile one column, side by side, two by two. Below 720
        px, tabs.
      </p>
      <div class="window-demo" data-testid="window-layout">
        <bx-window-layout [label]="'Windows (' + key + ')'" [layout]="windowLayouts()[key] ?? windowStart"
          (layoutChange)="setWindowLayout(key, $event)"
        >
          <ng-template bxWindow="build" bxWindowTitle="Build log"><p class="hint">npm run build · done in 4 s</p></ng-template>
          <ng-template bxWindow="tests" bxWindowTitle="Tests"><p class="hint">42 passed, 1 failed</p></ng-template>
          <ng-template bxWindow="notes" bxWindowTitle="Notes"><p class="hint">Relay north answers again.</p></ng-template>
        </bx-window-layout>
      </div>

      <h3>Copy block</h3>
      <div data-testid="copy-block">
        <bx-copy-block
          text="npm run check:fast && npm test && npm run build && npm run test:browser -- --grep calendar"
          [copyLabel]="'Copy the commands (' + key + ')'"
        />
      </div>

      <h3>Icon buttons</h3>
      <div class="row" role="toolbar" aria-label="Workshop tools" data-testid="icon-buttons">
        <bx-icon-button icon="collapse-all" label="Collapse all" size="sm" />
        <bx-icon-button icon="expand-all" label="Expand all" size="sm" />
        <bx-icon-button icon="show-done" label="Show done" size="sm" kind="switch" />
        <bx-icon-button icon="hide-to-verify" label="Hide to verify" size="sm" kind="toggle" [on]="true" />
        <bx-icon-button icon="dependency-lines" label="Dependency lines" size="sm" kind="toggle" />
        <bx-icon-button icon="flow-lines" label="Flow lines" size="sm" kind="toggle" [on]="true" />
        <bx-icon-button icon="chain" label="Chain" size="sm" [disabled]="true" />
        <bx-icon-button icon="area" label="Area" size="sm" />
        <bx-icon-button icon="record" label="Record" size="sm" />
      </div>
      <div class="row" role="group" aria-label="Workshop views">
        @for (view of workshopViews; track view.icon) {
          <bx-icon-button [icon]="view.icon" [label]="view.label" kind="toggle" [on]="view.icon === 'graph'" />
        }
      </div>

      <h3>App header</h3>
      <!-- F-064-T02: brand left, links right; a plain click emits linkSelect and the host routes. -->
      <bx-app-header
        [brand]="appHeaderBrand"
        [links]="appHeaderLinks"
        [current]="appHeaderCurrent()"
        [label]="'Main navigation (' + key + ')'"
        (linkSelect)="appHeaderCurrent.set($event.id)"
        data-testid="app-header"
      />
      <p class="hint" data-testid="app-header-current">linkSelect: {{ appHeaderCurrent() }}</p>

      <h3>Toolbar</h3>
      <!-- F-051-T01: groups on one row apart by a separator; a group moves whole to the next line when out of room. -->
      <bx-toolbar [label]="'Workshop toolbar (' + key + ')'" data-testid="toolbar-demo">
        <bx-toolbar-group label="Views">
          @for (view of workshopViews; track view.icon) {
            <bx-icon-button [icon]="view.icon" [label]="view.label" size="sm" kind="toggle" [on]="view.icon === 'graph'" />
          }
        </bx-toolbar-group>
        <bx-toolbar-group label="Show">
          <bx-icon-button icon="collapse-all" label="Collapse all" size="sm" />
          <bx-icon-button icon="expand-all" label="Expand all" size="sm" />
          <bx-toggle>Show done</bx-toggle>
        </bx-toolbar-group>
        <bx-toolbar-group label="Filters">
          <label>Zoom <bx-select [options]="toolbarZoom" /></label>
          <label>Find <bx-input placeholder="Relay name" /></label>
        </bx-toolbar-group>
        <bx-toolbar-group label="Actions">
          <bx-button size="sm">Commit</bx-button>
        </bx-toolbar-group>
      </bx-toolbar>

      <h4>Overflow (F-006-T22)</h4>
      <!-- F-006-T22: a phone row keeps Find, Zoom and ⋯; the rest sits behind ⋯. -->
      <bx-toolbar [label]="'River toolbar (' + key + ')'" data-testid="toolbar-overflow">
        <bx-toolbar-group label="Find">
          <bx-icon-button icon="search" label="Find a step" size="sm" />
        </bx-toolbar-group>
        <bx-toolbar-group label="Zoom">
          <label>Zoom <bx-select [options]="toolbarZoom" /></label>
        </bx-toolbar-group>
        <bx-toolbar-overflow label="More tools">
          <bx-button size="sm">Stack all</bx-button>
          <bx-toggle>Lines</bx-toggle>
          <bx-button size="sm">+ Queue</bx-button>
        </bx-toolbar-overflow>
      </bx-toolbar>

      <h3>Input and select</h3>
      <div class="controls">
        <div class="field">
          <label [for]="'filter-' + key">Filter query ({{ key }})</label>
          <bx-input
            [inputId]="'filter-' + key"
            placeholder="Type a station code"
            [(value)]="filterText"
          />
        </div>
        <div class="field">
          <label [for]="'invalid-' + key">Invalid sample ({{ key }})</label>
          <bx-input
            [inputId]="'invalid-' + key"
            value="bad-port"
            [invalid]="true"
          />
        </div>
        <div class="field">
          <label [for]="'channel-' + key">Channel ({{ key }})</label>
          <bx-select
            [selectId]="'channel-' + key"
            [options]="channelOptions"
            [(value)]="selectedChannel"
          />
        </div>
        <div class="field">
          <label [for]="'grouped-channel-' + key">Grouped route ({{ key }})</label>
          <bx-select
            [selectId]="'grouped-channel-' + key"
            [options]="groupedRouteOptions"
            [(value)]="selectedRoute"
          />
        </div>
        <div class="field" data-testid="number-input">
          <label [for]="'dose-' + key">Dose in mg ({{ key }})</label>
          <bx-input
            [inputId]="'dose-' + key"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.25"
            [(value)]="dose"
          />
        </div>
        <div class="field" data-testid="number-select">
          <label [for]="'interval-' + key">Interval ({{ key }})</label>
          <bx-select [selectId]="'interval-' + key" [options]="intervalOptions" [(value)]="interval" />
        </div>
        <p class="hint" data-testid="number-values">
          dose {{ dose() === null ? 'empty' : dose() }} · interval
          {{ interval() === null ? 'none' : interval() }}
        </p>
        <div class="field">
          <label [for]="'model-' + key">Model combobox ({{ key }})</label>
          <bx-combobox
            [inputId]="'model-' + key"
            [listboxLabel]="'Models (' + key + ')'"
            [sortLabel]="'Sort models (' + key + ')'"
            placeholder="Filter by name, group or description"
            [options]="modelOptions"
            [(value)]="selectedModel"
            [(sort)]="modelSort"
          />
        </div>
      </div>

      <h3>Form field</h3>
      <div class="controls" data-testid="form-fields">
        <bx-form-field label="Station code" hint="Letters and digits, up to 12 characters.">
          <bx-input placeholder="relay-01" />
        </bx-form-field>
        <bx-form-field label="Port" [required]="true" error="Enter a number between 1 and 65535.">
          <bx-input value="bad-port" />
        </bx-form-field>
        <bx-form-field label="Channel" hint="The relay listens on this channel.">
          <bx-select [options]="channelOptions" [(value)]="selectedChannel" />
        </bx-form-field>
      </div>

      <h3>Toggle</h3>
      <div class="row">
        <bx-toggle>Telemetry relay</bx-toggle>
        <bx-toggle [checked]="true">Auto reconnect</bx-toggle>
        <bx-toggle [disabled]="true">Maintenance lock</bx-toggle>
      </div>

      <h3>Swipe to confirm</h3>
      <div class="swipe-demo">
        <bx-swipe-confirm
          label="Land #12"
          hint="Swipe to land"
          (confirm)="swipeConfirmed.set(swipeConfirmed() + 1)"
        />
        <p class="hint" aria-live="polite">Confirmations: {{ swipeConfirmed() }}</p>
        <bx-swipe-confirm label="Land #13" hint="Swipe to land" [disabled]="true" />
      </div>

      <h3>File drop</h3>
      <div class="file-drop-demo" data-testid="file-drop">
        <bx-file-drop
          accept=".stl,.3mf,.glb"
          [maxBytes]="1048576"
          [labels]="fileDropLabels"
          (filesChosen)="filesTaken.set(namesOf($event))"
        />
        <p class="hint" aria-live="polite">Taken: {{ filesTaken() || 'none' }}</p>
        <bx-file-drop [disabled]="true" [labels]="{ choose: 'Choose files (disabled)' }" />
      </div>

      <h3>Wiring board</h3>
      <div class="wiring-demo" data-testid="wiring-board">
        <bx-wiring-board [board]="wiringFor(key)" (changed)="wiringEvent.set($event.op)" />
        <p class="hint" aria-live="polite">Last edit: {{ wiringEvent() || 'none' }}</p>
      </div>

      <h3>Photo strip</h3>
      <div class="photo-strip-demo" data-testid="photo-strip">
        <bx-photo-strip
          [photos]="photos()"
          [maxBytes]="5242880"
          [labels]="photoStripLabels"
          (filesChosen)="addPhotos($event)"
          (photoRemoved)="removePhoto($event)"
        />
        <bx-photo-strip
          [photos]="firstPhoto()"
          [busy]="true"
          error="Could not remove the photo. Try again."
          [labels]="{ choose: 'Add photos (busy)' }"
        />
      </div>

      <h3>Editable table</h3>
      <div class="edit-table-demo" data-testid="edit-table">
        <bx-edit-table caption="Bill of materials" [columns]="bomColumns" [(rows)]="bomRows" />
        <p class="hint" aria-live="polite">Rows: {{ bomRows().length }}</p>
      </div>

      <h3>Markdown editor</h3>
      <div class="markdown-editor-demo" data-testid="markdown-editor">
        <bx-markdown-editor label="Build notes" hint="Markdown: # heading, **bold**, - list" [(value)]="notes" />
      </div>

      <h3>Date, time and checkbox</h3>
      <div class="controls" data-testid="date-time-checkbox">
        <bx-form-field label="Cycle date">
          <bx-input type="date" value="2026-06-15" min="2026-01-01" max="2026-12-31" />
        </bx-form-field>
        <bx-form-field label="Cycle time">
          <bx-input type="time" value="08:30" min="06:00" max="22:00" [step]="900" />
        </bx-form-field>
        <div class="row">
          <bx-checkbox>Active schedule</bx-checkbox>
          <bx-checkbox [checked]="true">Repeat daily</bx-checkbox>
          <bx-checkbox [disabled]="true">Locked</bx-checkbox>
        </div>
      </div>

      <h3>Tag</h3>
      <div class="row">
        <bx-tag>sector-north</bx-tag>
        <bx-tag [removable]="true" [removeLabel]="'Remove sector-east in ' + key">sector-east</bx-tag>
      </div>

      <h3>Badge</h3>
      <div class="row">
        @for (tone of tones; track tone) {
          <bx-badge [tone]="tone">{{ tone }}</bx-badge>
        }
      </div>
      <div class="row" data-testid="outline-badges">
        <bx-badge tone="ok" appearance="outline">Seat one: approve ✓</bx-badge>
        <bx-badge tone="danger" appearance="outline">Seat two: reject ✗</bx-badge>
        <bx-badge tone="warn" appearance="outline">Seat three: pending</bx-badge>
        <bx-badge tone="neutral" appearance="outline">Seat four: abstain ·</bx-badge>
        <bx-badge tone="ok" appearance="dashed">Peer: approve (shadow)</bx-badge>
      </div>

      <h3>Meter</h3>
      <div class="bx-stack bx-gap-2" data-testid="meters">
        <span class="hint">Budget 30 of 120, forecast mark at 90</span>
        <bx-meter label="Budget used" [value]="30" [max]="120" [threshold]="90" />
        <span class="hint">Sync 62 %, threshold 75 %</span>
        <bx-meter label="Sync" [value]="62" [threshold]="75" tone="warn" valueText="62 percent, below the 75 percent threshold" />
        <span class="hint">Storage 92 %</span>
        <bx-meter label="Storage" [value]="92" tone="danger" />
      </div>

      <h3>Sparkline</h3>
      <div class="bx-stack bx-gap-2" data-testid="sparklines">
        <span class="hint">CPU over the last minute, 0 to 100 %, one sample missing</span>
        <bx-sparkline label="CPU, last minute" [values]="sparkCpu" [min]="0" [max]="100" />
        <span class="hint">Memory, filled, 40 px high</span>
        <bx-sparkline label="Memory, last minute" [values]="sparkMemory" tone="warn" [fill]="true" [height]="40" />
      </div>

      <h3>Ring meter</h3>
      <div class="bx-cluster bx-gap-2" data-testid="ring-meters">
        <bx-ring-meter label="Session 64% used, resets 14:00" text="S" [value]="64" />
        <bx-ring-meter
          label="Week 27% used, 30% expected, resets Tue 01:00"
          text="W"
          [value]="27"
          [threshold]="30"
          tone="warn"
        />
        <bx-ring-meter label="Month 91% used" text="M" [value]="91" tone="danger" size="sm" />
        <bx-ring-meter label="Opus week usage unknown" text="O" [value]="null" size="sm" />
      </div>

      <h3>Heartbeat trace</h3>
      <div class="bx-stack bx-gap-2" data-testid="heartbeat-traces">
        <bx-heartbeat-trace label="Relay A heartbeat" [beats]="[0, 900, 1850, 2800, 3700, 4650, 5600, 6500, 7450]" />
        <bx-heartbeat-trace label="Relay B heartbeat" state="late" [rate]="24" />
        <bx-heartbeat-trace label="Relay C heartbeat" state="stopped" [rate]="60" />
      </div>

      <h3>Disclosure</h3>
      <bx-disclosure summary="Show the route brief" data-testid="disclosure">
        <p class="flush">Three relays, two waypoints, one fallback channel.</p>
      </bx-disclosure>

      <h3>Inline alert</h3>
      <div class="bx-stack bx-gap-2" data-testid="alerts">
        <bx-alert tone="warn">
          Shadow mode: the extra seat votes, but its vote is not counted.
          <bx-button bx-alert-actions size="sm">Details</bx-button>
        </bx-alert>
        <bx-alert tone="info">A note read in place, with no live announcement.</bx-alert>
        <bx-alert tone="danger" announce="assertive">Relay unreachable: retry in 30 s.</bx-alert>
      </div>

      <h3>Timeline</h3>
      <bx-timeline label="Coming up" data-testid="timeline">
        <bx-timeline-item time="09:30" datetime="2026-11-27T09:30" detail="in 2 hours">
          <bx-badge bx-timeline-meta tone="neutral" appearance="outline">Reminder</bx-badge>
          Water the basil on the balcony
          <bx-button bx-timeline-actions size="sm">Edit</bx-button>
          <bx-button bx-timeline-actions size="sm" variant="ghost">Cancel</bx-button>
        </bx-timeline-item>
        <bx-timeline-item time="11:00" datetime="2026-11-27T11:00" detail="in 3 hours" tone="info">
          <bx-badge bx-timeline-meta tone="info">Trigger</bx-badge>
          Check the relay queue
        </bx-timeline-item>
        <bx-timeline-item time="2026-11-20" tone="ok" detail="release notes · relay log">
          <span bx-timeline-meta class="hint">v2.1</span>
          Second relay joined the mesh.
        </bx-timeline-item>
      </bx-timeline>

      <h4>A coding job as action rows</h4>
      <div class="job-demo" data-testid="timeline-actions">
        <bx-timeline [label]="'Coding job F-141-T02 (' + key + ')'" [actions]="jobActions">
          <ng-template bxTimelineDetail let-action>
            <pre class="job-detail">{{ jobDetail(action.id) }}</pre>
          </ng-template>
        </bx-timeline>
      </div>

      <h3>Avatar</h3>
      <div class="row" data-testid="avatars">
        <bx-avatar-stack label="Crew on the relay node">
          <bx-avatar name="Robin Vale" [src]="sprite" [pixelated]="true" />
          <bx-avatar name="Sam Okafor" />
          <bx-avatar name="Kit" />
        </bx-avatar-stack>
        <bx-avatar name="Robin Vale" size="md" [src]="sprite" [pixelated]="true" />
        <bx-avatar name="Sam Okafor" size="md" />
        <span class="row"><bx-avatar name="Kit" [decorative]="true" /> Kit (decorative avatar)</span>
      </div>

      <h3>Message log and composer</h3>
      <cat-comms-demo [theme]="key" />

      <h3>Chat, inline and in a floating popover</h3>
      <cat-chat-demo [theme]="key" />

      <h3>Layout</h3>
      <div class="bx-stack bx-gap-4" data-testid="layout-stack">
        <div class="bx-cluster bx-gap-2">
          <bx-badge tone="info">cluster</bx-badge>
          <bx-badge tone="ok">wraps</bx-badge>
          <bx-badge tone="warn">on a phone</bx-badge>
        </div>
        <div class="bx-columns three" data-testid="layout-columns">
          <bx-card><p class="flush">One column on a phone.</p></bx-card>
          <bx-card><p class="flush">Three from the md breakpoint.</p></bx-card>
          <bx-card><p class="flush">Gaps on the spacing scale.</p></bx-card>
        </div>
        <div class="bx-columns bx-columns-phone" data-testid="layout-columns-phone">
          <bx-card><p class="flush">Two columns</p></bx-card>
          <bx-card><p class="flush">on a phone too.</p></bx-card>
        </div>
        <p class="flush">
          Visually hidden text follows<span class="bx-sr-only" data-testid="sr-only">, read only by a screen reader</span>.
        </p>
        <div class="bx-safe-area safe" data-testid="layout-safe-area">
          <p class="flush">A safe area: clear of a notch, at least 12 px in.</p>
        </div>
      </div>

      <h3>Icons</h3>
      <ul class="icons bx-grid bx-gap-2" data-testid="icons">
        @for (icon of icons; track icon) {
          <li><bx-icon [name]="icon" /><code>{{ icon }}</code></li>
        }
        <li><bx-icon name="warning" label="Warning" /><span>labelled: Warning</span></li>
      </ul>

      <h3>Card</h3>
      <bx-card><p class="flush">A card holds any content on the raised surface.</p></bx-card>
      <bx-card [heading]="'Relay health (' + key + ')'" [headingLevel]="4" data-testid="card-header">
        <span bx-card-meta>updated 2 min ago</span>
        <p class="flush">A card header: a heading and a meta slot.</p>
        <div class="bx-grid bx-gap-2 stats" data-testid="stats">
          <bx-stat label="Queue depth" value="12" detail="peak 40 at noon" />
          <bx-stat label="Uptime" value="99.2 %" detail="last 30 days" />
          <bx-stat label="Open alerts" value="0" />
        </div>
        <div class="bx-grid bx-gap-2 stats" data-testid="stats-tone">
          <bx-stat label="Relays online" value="12" tone="ok" />
          <bx-stat label="Disk" value="81 %" detail="of 2 TB" tone="warn" />
          <bx-stat label="Backups" value="2 failed" tone="bad">
            <bx-button bx-stat-action size="sm" variant="ghost">Retry</bx-button>
          </bx-stat>
          <bx-stat lang="it" label="Sensori" value="7 di 9" tone="warn" toneWord="attenzione" />
          <bx-stat lang="it" label="Pompa" value="ferma" tone="bad" toneWord="guasto">
            <bx-button bx-stat-action size="sm" variant="ghost">Riavvia</bx-button>
          </bx-stat>
        </div>
      </bx-card>

      <div class="card-room" data-testid="card-fill-room">
        <bx-card [heading]="'Steps (' + key + ')'" [headingLevel]="4" fill data-testid="card-fill">
          <p class="flush">Fill: the card takes the room's height and the list below takes the rest.</p>
          <ul bx-card-grow class="card-fill-list" tabindex="0" [attr.aria-label]="'Steps list (' + key + ')'">
            @for (n of fillSteps; track n) {
              <li>Step {{ n }}</li>
            }
          </ul>
        </bx-card>
      </div>

      <!-- F-033-T29: a side panel as NERV's River mock: a quiet head (sentence case, meta on the right, no rule) over
           slot cards that size to their one line of chips. -->
      <bx-card [heading]="'Planned (' + key + ')'" [headingLevel]="4" quiet data-testid="card-quiet">
        <span bx-card-meta>2 slots</span>
        @for (slot of slotCards; track slot.id) {
          <bx-step-card size="full" fit [item]="slot" [bodyTemplate]="slotBody" [bodyContext]="slot" />
        }
      </bx-card>
      <ng-template #slotBody let-slot>
        <span class="bx-cluster bx-gap-2">
          <span>{{ slot.title }}</span>
          <bx-tag>{{ slot.time }}</bx-tag>
        </span>
      </ng-template>

      <h3>Floating panel</h3>
      <p class="hint">
        Drag it by its title bar, or focus the title and use the arrow keys; a click on the title minimises it. Its place
        is kept in this browser.
      </p>
      <div class="panel-stage" data-testid="floating-stage">
        <bx-floating-panel
          [heading]="'Layers (' + key + ')'"
          [storageKey]="'bricks-catalogue-panel-' + key"
          [x]="16"
          [y]="16"
          resizable
          data-testid="floating-panel"
        >
          <button type="button" class="demo-button" bx-floating-panel-actions>Tips</button>
          <p class="flush">Sector north, three layers on.</p>
        </bx-floating-panel>
      </div>

      <h3>Live-view helper</h3>
      <cat-live-demo />

      <h3>Step card (five sizes)</h3>
      <div class="bx-stack bx-gap-2" data-testid="step-cards">
        @for (sz of stepCardSizes; track sz) {
          <div class="step-card-demo" [attr.data-size]="sz">
            <span class="hint">{{ sz }}</span>
            <bx-step-card
              [item]="stepCardItem"
              [size]="sz"
              [selectable]="sz === 'full'"
              [menu]="sz === 'full'"
              [selected]="stepCardSelected()"
              (open)="stepCardEvent.set('open: ' + $event)"
              (selectedChange)="stepCardSelected.set($event)"
              (menuRequest)="stepCardEvent.set('menuRequest: ' + $event)"
            />
          </div>
        }
      </div>
      <h4>Rows with a word or letter mark</h4>
      <div class="bx-stack bx-gap-2" data-testid="step-card-rows">
        @for (it of stepCardRows; track it.id) {
          <bx-step-card size="row" [item]="it" (open)="stepCardEvent.set('open: ' + $event)" />
        }
      </div>
      <p class="hint" data-testid="step-card-events">{{ stepCardEvent() || 'no event yet' }}</p>

      <h3>Draft bar</h3>
      <div class="bx-stack bx-gap-2" data-testid="draft-bars">
        <bx-draft-bar
          [hasDraft]="true"
          draftText="3 steps moved"
          idleNote="Commit opens one reorder PR."
          commitTestId="draft-commit"
          dropTestId="draft-drop"
          (commit)="draftEvent.set('commit')"
          (dropDraft)="draftEvent.set('drop')"
        />
        <bx-draft-bar
          [hasDraft]="true"
          [conflict]="true"
          reapplyTestId="draft-reapply"
          (reapply)="draftEvent.set('reapply')"
        />
        <bx-draft-bar
          state="done"
          [prUrls]="['https://example.test/pull/1']"
          prLabel="Reorder PR #1"
        />
        <bx-draft-bar state="error" errorText="The commit failed: try again." [errorAlert]="true" />
        <div>
          Toolbar:
          <bx-draft-bar [compact]="true" [hasDraft]="true" draftText="2 moves" state="waiting" waitingText="Waiting for CI" />
        </div>
      </div>
      <p class="hint" data-testid="draft-events">{{ draftEvent() || 'no event yet' }}</p>

      <h3>Batch band</h3>
      <div class="bx-stack bx-gap-2" data-testid="batch-bands">
        @for (b of batchBands; track b.id) {
          <bx-batch-band [batch]="b" (open)="batchEvent.set('open: ' + $event.id)" />
        }
        <bx-batch-band [batch]="batchBands[0]" [genes]="true" />
        <bx-batch-band
          [batch]="batchBands[2]"
          [genes]="true"
          colourBy="category"
          [statusLabels]="{ waiting: 'in attesa' }"
          doneLabel="fatti"
          hoursLeftLabel="h rimaste"
        />
      </div>
      <div class="bx-stack bx-gap-2" data-testid="batch-bands-steps">
        <bx-batch-band
          [batch]="steppedBand"
          [stacked]="true"
          [openCards]="2"
          (stepOpen)="batchEvent.set('step: ' + $event)"
        />
        <bx-batch-band
          [batch]="steppedBand"
          [queued]="true"
          [statusLabels]="{ running: 'in corso' }"
          [labels]="{ steps: 'Passi', done: 'fatto', running: 'in corso', todo: 'da fare', owner: 'tuo', waitsOnOwner: 'aspetta te', you: 'tu' }"
        />
        <bx-batch-band
          [batch]="movedBand"
          (stepOpen)="batchEvent.set('step: ' + $event)"
        />
        <bx-batch-band
          [batch]="movedBand"
          [labels]="{ todo: 'da fare', running: 'in corso', done: 'fatto', skipped: 'saltato', skippedCount: 'saltati', of: 'su', from: 'portato da', to: 'portato a' }"
          doneLabel="fatti"
          (stepOpen)="batchEvent.set('passo: ' + $event)"
        />
        <!-- F-033-T34: a stacked band whose steps have no cards (a past band) still draws each step's state. -->
        <bx-batch-band
          [batch]="pastBand"
          [stacked]="true"
          (stepOpen)="batchEvent.set('step: ' + $event)"
        />
      </div>
      <p class="hint" data-testid="batch-events">{{ batchEvent() || 'no event yet' }}</p>

      <h3>Group panel</h3>
      <div class="group-panel-demo" data-testid="group-panel">
        <bx-group-panel
          [heading]="'Night run, Thursday (' + key + ')'"
          kind="Night run"
          [meta]="['Queue A', 'starts 22:00', '5 h']"
          [steps]="groupSteps"
          [actions]="groupActions"
          (stepOpen)="groupEvent.set('step: ' + $event)"
          (action)="groupEvent.set('action: ' + $event)"
          (closed)="groupEvent.set('closed')"
        />
      </div>
      <p class="hint" data-testid="group-events">{{ groupEvent() || 'no event yet' }}</p>
      <div class="group-panel-demo" data-testid="group-panel-items">
        <bx-group-panel
          [heading]="'Batch A·3, item actions (' + key + ')'"
          kind="Batch"
          [steps]="groupSteps"
          [itemActions]="groupItemActions"
          (itemAction)="groupItemEvent.set('item: ' + $event.stepId + ' ' + $event.action)"
          (closed)="groupItemEvent.set('closed')"
        />
      </div>
      <p class="hint" data-testid="group-item-events">{{ groupItemEvent() || 'no event yet' }}</p>

      <h3>Search popover</h3>
      <bx-search-popover
        data-testid="search-popover"
        [kinds]="searchKinds"
        [results]="searchResults()"
        [(query)]="searchQuery"
        [limit]="2"
        [fields]="[
          { id: 'id', label: 'ID' },
          { id: 'title', label: 'Title' },
        ]"
        [(fieldsOn)]="searchFields"
        [projects]="[
          { id: 'a', label: 'Project A', icon: '🅰' },
          { id: 'b', label: 'Project B', icon: '🅱' },
        ]"
        [(projectsOn)]="searchProjects"
        placeholder="Search records, steps, areas"
        (resultOpen)="searchEvent.set('open: ' + $event.kind + ' ' + $event.id)"
      />
      <p class="hint" data-testid="search-events">{{ searchEvent() || 'no event yet' }}</p>
      <p class="hint">Project toggles whose icon is letters (OB) and an emoji (🛰): each named by its project.</p>
      <bx-search-popover
        data-testid="search-popover-marks"
        ariaLabel="Search with marks"
        [kinds]="searchKinds"
        [results]="searchResults()"
        [projects]="[
          { id: 'a', label: 'Orbit', icon: 'OB' },
          { id: 'b', label: 'Relay', icon: '🛰' },
        ]"
        [projectsOn]="['a', 'b']"
        placeholder="Search records, steps, areas"
      />

      <h3>Filter chip</h3>
      <div class="bx-cluster bx-gap-2">
        <bx-filter-chip data-testid="filter-chip" [options]="filterOptions" [(on)]="filterOn" noun="projects" />
        <bx-filter-chip
          data-testid="filter-chip-it"
          lang="it"
          [options]="filterOptions"
          [(on)]="filterOnIt"
          noun="progetti"
          ofWord="di"
          allText="Tutti i progetti"
          resetLabel="Tutti"
        />
      </div>
      <p class="hint" data-testid="filter-chip-on">on: {{ filterOn().join(' ') }}</p>
      <h3>Popover</h3>
      <!-- F-061-T02: the panel under bx-toolbar-overflow and bx-filter-chip. -->
      <span class="popover-demo" data-testid="popover">
        <bx-button size="sm" variant="ghost" [controls]="'popover-' + key" [expanded]="pop.open()" (pressed)="pop.open.set(!pop.open())">
          Sort
        </bx-button>
        <bx-popover [id]="'popover-' + key" label="Sort by" #pop>
          <bx-button size="sm" variant="ghost">Newest first</bx-button>
          <bx-button size="sm" variant="ghost">Oldest first</bx-button>
        </bx-popover>
      </span>
      <h3>River</h3>
      <bx-river
        data-testid="river"
        [queues]="['Queue A', 'Queue B']"
        [batches]="riverBatches"
        nowLabel="now 16:40"
        [lanes]="[
          { id: 'n1', label: 'Night 9 Dec 01:00', planned: true },
          { id: 'n2', label: 'Night 10 Dec 01:00', planned: false },
        ]"
        [blockers]="riverBlockers"
        [pool]="riverPool"
        [milestones]="[
          { id: 'm-1', label: '~12 Dec · Docs complete', group: 'g-2', steps: ['S-51', 'S-53'] },
        ]"
        (openGroupsChange)="riverEvent.set('open: ' + ($event ?? []).join(' '))"
        [parked]="riverParked"
        (stepOpen)="riverEvent.set('step: ' + $event)"
        (stepMenu)="riverEvent.set('menu: ' + $event.id)"
        (groupExpand)="riverEvent.set('expand: ' + $event)"
        [trains]="riverTrains"
        [labels]="{
          status: { waiting: 'in attesa' },
          done: 'fatti',
          hoursLeft: 'h rimaste',
          checksOf: 'controlli {done} di {total}',
        }"
        (open)="riverEvent.set('open: ' + $event.id)"
      />
      <p class="hint" data-testid="river-events">{{ riverEvent() || 'no event yet' }}</p>
      <h4>A queue that starts later, stacked on demand</h4>
      <bx-river
        data-testid="river-queues"
        [queues]="['Queue A', { name: 'Queue C', start: 'starts tomorrow 01:00' }]"
        [batches]="riverQueueBatches"
        [trains]="riverQueueTrains"
        nowLabel="now 16:40"
        [stacked]="riverStacked()"
        (stackToggle)="toggleRiverStack($event)"
      />
      <h3>River owner kinds</h3>
      <!-- F-074-T01: owner steps by kind on a queue's step icons and the pool's chips: 🧑‍🔧 to do, 🤔 to decide. -->
      <div class="bx-stack bx-gap-2" data-testid="river-owner-kinds">
        <bx-river
          [queues]="['Queue A']"
          [batches]="ownerKindBatches"
          nowLabel="now 16:40"
          [pool]="ownerKindPool"
        />
        <bx-river
          lang="it"
          [queues]="['Coda A']"
          [batches]="ownerKindBatchesIt"
          nowLabel="ora 16:40"
          [pool]="ownerKindPoolIt"
          [labels]="{
            owner: 'tuo',
            ownerDo: 'tuo da fare',
            ownerDecide: 'tuo da decidere',
            band: { steps: 'Passi', done: 'fatto', running: 'in corso', todo: 'da fare', owner: 'tuo', ownerDo: 'tuo da fare', ownerDecide: 'tuo da decidere' },
          }"
        />
      </div>
      <h3>River as the approved mock</h3>
      <bx-river
        #riverMock
        data-testid="river-mock"
        [queues]="[
          { name: 'Queue A', meta: 'claude' },
          { name: 'Queue B', meta: 'antigravity' },
          { name: 'Queue C', start: 'starts tomorrow 01:00' },
        ]"
        [queueMenus]="true"
        (queueMenu)="riverMockEvent.set('queue menu: ' + $event.id)"
        [stacked]="mockStacked()"
        (stackToggle)="toggleMockStack($event)"
        [batches]="mockBatches"
        [trains]="mockTrains"
        (trainOpen)="mockOpenTrain.set($event)"
        [trainMeter]="false"
        nowLabel="now 22:30"
        nowTime="22:30"
        [pool]="mockPool"
        [poolRowLimit]="6"
        [(poolView)]="mockPoolView"
        (poolViewChange)="riverMockEvent.set('view: ' + $event)"
        [milestones]="[
          { id: 'ms-1', label: '~18 Dec · area workshop-and-planning complete', group: 'p-week' },
          { id: 'ms-2', label: '~8 Jan · River v2 complete', group: 'p-later' },
        ]"
        [blockers]="[
          { id: 'F-172-T02', text: 'waits for a date' },
          { id: 'F-173-T01', text: 'waits for a decision' },
        ]"
        [parked]="riverParked"
        [labels]="{
          past: 'Past: scroll up for earlier trains',
          pool: 'Not in a batch yet · Workshop order · each queue picks from the top',
          done: '',
        }"
      />
      <p class="hint" data-testid="river-mock-events">{{ riverMockEvent() || 'no event yet' }}</p>
      <h3>River with a Next band</h3>
      <!-- F-033-T41: the running bands alone under the now line; the timed bands after them under Next. -->
      <div class="bx-stack bx-gap-2" data-testid="river-next">
        <bx-river
          [queues]="['Queue A', 'Queue B', 'Queue C']"
          [batches]="mockBatches"
          nowLabel="now 22:30"
          nowTime="22:30"
          next="Next"
          [labels]="{ done: '' }"
        />
        <bx-river
          lang="it"
          [queues]="['Queue A', 'Queue B', 'Queue C']"
          [batches]="mockBatches"
          nowLabel="ora 22:30"
          nowTime="22:30"
          next="Prossimi"
          [labels]="{ done: '', now: 'Ora', river: 'Fiume', queues: 'Code' }"
        />
      </div>
      <h3>Train panel</h3>
      <p class="hint">A train's head in the river above opens its panel; Close and Escape put focus back on the head.</p>
      <div class="train-panel-demo" data-testid="train-panel">
        @if (mockOpenTrain(); as t) {
          <bx-train-panel
            [train]="t"
            project="𖣂 NERV"
            [batches]="mockTrainBatches"
            (closed)="closeMockTrain(riverMock, t.id)"
          />
        }
      </div>
      <div class="train-panel-demo" data-testid="train-panel-it">
        <bx-train-panel
          [train]="mockTrains[1]!"
          project="𖣂 NERV"
          [batches]="mockTrainBatches"
          [labels]="{
            close: 'Chiudi',
            checks: 'Controlli',
            started: 'Partito',
            merge: 'Unione',
            prs: 'Pull request',
            batches: 'Lotti',
            newTab: 'si apre in una nuova scheda',
            checksOf: 'controlli {done} di {total}',
            states: { passed: 'superati', running: 'in corso', waiting: 'in attesa', failed: 'falliti' },
          }"
          (closed)="trainItEvent.set('closed')"
        />
      </div>
      <p class="hint" data-testid="train-panel-it-events">{{ trainItEvent() || 'no event yet' }}</p>
      <h3>Topology map</h3>
      <div data-testid="topology-map">
        <bx-topology-map
          label="Bases (invented)"
          [nodes]="topologyNodes"
          [links]="topologyLinks"
          [packets]="topologyPackets"
          [(selected)]="topologySelected"
        />
      </div>
      <p class="hint" data-testid="topology-events">
        {{ topologySelected() ? 'selected: ' + topologySelected() : 'no event yet' }}
      </p>
      <h3>River what-if</h3>
      <bx-river
        data-testid="river-whatif"
        [queues]="['Queue A', 'Queue B', 'Queue C']"
        [batches]="riverWhatIfBatches"
        nowLabel="now 16:40"
        [pool]="riverPool"
        [milestones]="[{ id: 'm-1', label: '~12 Dec · Docs complete', group: 'g-2' }]"
        [changes]="[
          { id: 'r-4', text: 'starts 2 h earlier' },
          { id: 'S-51', text: 'ready tomorrow 07:00, was 11:00' },
          { id: 'm-1', text: 'was 14 Dec' },
        ]"
        [whatIf]="{
          summary: '+1 agent now: Queue C takes 3 steps, Docs complete 2 days earlier',
          added: ['Queue C', 'r-9'],
          baseline: { queues: ['Queue A', 'Queue B'], batches: riverBatches, pool: riverPool },
        }"
        (apply)="riverWhatIfEvent.set('apply')"
        (discard)="riverWhatIfEvent.set('discard')"
      />
      <p class="hint" data-testid="river-whatif-events">{{ riverWhatIfEvent() || 'no event yet' }}</p>

      <h3>Work graph</h3>
      <p class="hint">
        <button
          type="button"
          class="demo-button"
          [attr.aria-pressed]="workGraphLines() === 'under'"
          data-testid="work-graph-lines"
          (click)="workGraphLines.set(workGraphLines() === 'gaps' ? 'under' : 'gaps')"
        >
          Lines under the cards
        </button>
        <button
          type="button"
          class="demo-button"
          [attr.aria-pressed]="workGraphShape() === 'square'"
          data-testid="work-graph-shape"
          (click)="workGraphShape.set(workGraphShape() === 'rounded' ? 'square' : 'rounded')"
        >
          Right angles
        </button>
      </p>
      <bx-work-graph
        #workGraphRef
        [showControls]="true"
        [lines]="workGraphLines()"
        [lineShape]="workGraphShape()"
        (lineSelect)="workGraphEvent.set('lineSelect: ' + $event.from + ' -> ' + $event.to)"
        (visibleNodes)="workGraphVisible.set($event)"
        [label]="'Work graph (' + key + ')'"
        [nodes]="workGraphNodes"
        [edges]="workGraphEdges"
        [selectedIds]="workGraphSelected()"
        [handleTemplate]="workGraphHandle"
        (nodeOpen)="workGraphEvent.set('nodeOpen: ' + $event)"
        (selectionToggle)="toggleWorkGraph($event.id)"
        (lassoSelect)="lassoWorkGraph($event)"
        (menuRequest)="workGraphEvent.set('menuRequest: ' + $event)"
      />
      <ng-template #workGraphHandle><span class="hint" aria-hidden="true">⠿</span></ng-template>
      <p class="hint" data-testid="work-graph-events">{{ workGraphEvent() }}</p>
      <p class="hint" data-testid="work-graph-visible">
        On screen: {{ workGraphVisible().join(', ') || 'none' }} ·
        <button
          type="button"
          class="demo-button"
          data-testid="work-graph-scroll-to"
          (click)="workGraphRef.scrollTo(workGraphNodes[workGraphNodes.length - 1].id)"
        >
          Jump to last step
        </button>
      </p>
      <p class="hint">
        In Italian, with no checkbox or menu: hover or focus a card to light its lineage.
      </p>
      <bx-work-graph
        data-testid="work-graph-it"
        lang="it"
        [label]="'Grafo dei lavori (' + key + ')'"
        [nodes]="workGraphNodes"
        [edges]="workGraphEdges"
        [labels]="workGraphItalian"
        [selectable]="false"
        [menu]="false"
        [highlight]="workGraphLineage()"
        (nodeFocus)="workGraphFocus.set($event)"
      />
      <p class="hint">
        Matrix rows by lane; each card and row names its queue with a runner icon. In the List layout each row is the
        step's row card, with its project, area and queue in words under it.
      </p>
      <bx-work-graph
        data-testid="work-graph-lanes"
        layoutMode="matrix"
        matrixRowsBy="lane"
        matrixColumnsBy="state"
        [showControls]="true"
        [label]="'Work by lane (' + key + ')'"
        [nodes]="workGraphLaneNodes"
        [edges]="[]"
      />
      <p class="hint">
        A board: each head shows the host's hours after its words; fold a row or column head to its count (the fold is kept by the host), each folded cell a recap that unfolds it; merged cards wait in To verify; as a treemap, boxes take their category's colour and icon; each card is the full step card, with its checkbox, menu and move buttons.
      </p>
      <p>
        <button
          type="button"
          class="demo-button"
          data-testid="work-graph-to-verify"
          [attr.aria-pressed]="!workGraphToVerify()"
          (click)="workGraphToVerify.set(!workGraphToVerify())"
        >
          Hide To verify
        </button>
        <button
          type="button"
          class="demo-button"
          data-testid="work-graph-size-by"
          [attr.aria-pressed]="workGraphSizeBy() === 'steps'"
          (click)="workGraphSizeBy.set(workGraphSizeBy() === 'hours' ? 'steps' : 'hours')"
        >
          Treemap: one box per step
        </button>
      </p>
      <bx-work-graph
        data-testid="work-graph-board"
        layoutMode="matrix"
        matrixRowsBy="area"
        matrixColumnsBy="kanban"
        [showControls]="true"
        [label]="'Board (' + key + ')'"
        [nodes]="workGraphBoardNodes"
        [edges]="[]"
        [matrixFolded]="workGraphFold()"
        [showToVerify]="workGraphToVerify()"
        treemapColorBy="category"
        [treemapSizeBy]="workGraphSizeBy()"
        (foldChange)="workGraphFold.set($event)"
        [movable]="true"
        (move)="workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
        (menuRequest)="workGraphBoardEvent.set('menuRequest: ' + $event)"
        (selectionToggle)="workGraphBoardEvent.set('selectionToggle: ' + $event.id)"
        [matrixHeadTemplate]="workGraphBoardHead"
        [matrixFoldTemplate]="workGraphBoardRecap"
      />
      <ng-template #workGraphBoardHead let-nodes>
        <span class="hint">{{ workGraphHours(nodes) }} h</span>
      </ng-template>
      <ng-template #workGraphBoardRecap let-nodes>
        {{ nodes.length }} steps · {{ workGraphHours(nodes) }} h
      </ng-template>
      <p class="hint" data-testid="work-graph-board-events">{{ workGraphBoardEvent() }}</p>
      <p class="hint">
        A host's Graph: its own card body with titles on up to three lines in a taller card, short names on the move
        buttons and lines, and order lines dotted apart from dependencies.
      </p>
      <bx-work-graph
        data-testid="work-graph-sitting"
        [label]="'Host graph (' + key + ')'"
        [nodes]="workGraphSittingNodes"
        [edges]="workGraphSittingEdges"
        [nodeTemplate]="workGraphSittingBody"
        [cardHeight]="148"
        [dashedKinds]="['flow']"
        [movable]="true"
        (move)="workGraphBoardEvent.set('move: ' + $event.id + ' ' + $event.direction)"
      />
      <ng-template #workGraphSittingBody let-n>
        <span class="wg-host-id">{{ n.shortName }}</span>
        <span class="wg-host-title">{{ n.label }}</span>
      </ng-template>
      <p class="hint">
        Edge tones on a fixed map (F-017-T29): a taken route ok, the decision route in the warn colour, a conditional
        route dimmed and dashed, routes not taken faded and dotted; the last line has no tone. Each tone also has its own
        weight or dash and says its word in the line's name.
      </p>
      <bx-work-graph
        data-testid="work-graph-tones"
        [label]="'Route map (' + key + ')'"
        layoutMode="fixed"
        [nodes]="workGraphToneNodes"
        [edges]="workGraphToneEdges"
        [selectable]="false"
        [menu]="false"
      />

      <h4>Treemap by project and area</h4>
      <p class="hint">
        A project head opens its areas, an area head its steps; the crumbs lead back. Each box names its step on hover.
      </p>
      <bx-work-graph
        data-testid="work-graph-drill"
        layoutMode="treemap"
        [treemapDrill]="true"
        [label]="'Work by project (' + key + ')'"
        [nodes]="workGraphDrillNodes"
        [edges]="[]"
      />

      <h3>Gantt timeline</h3>
      <bx-gantt
        [label]="'Forecast (' + key + ')'"
        [items]="ganttDraft() ?? ganttConfirmed()"
        [areaOrder]="ganttAreas"
        [markers]="ganttMarkers"
        today="2026-12-07"
        [movable]="true"
        [draft]="ganttMoved()"
        (itemSelect)="ganttSelected.set($event)"
        (itemMove)="ganttMove(moveGanttItem, $event, $event.id)"
        (groupMove)="ganttMove(moveGanttGroup, $event, $event.group)"
      >
        <bx-button bx-gantt-actions size="sm" (pressed)="ganttSelected.set('host filter')">
          Filter
        </bx-button>
      </bx-gantt>
      <p class="hint" data-testid="gantt-selected">itemSelect: {{ ganttSelected() || 'none' }}</p>
      <!-- F-029-T05: a move is a draft the host confirms or discards, as on the work graph's reorder. -->
      <bx-draft-bar
        [compact]="true"
        [hasDraft]="!!ganttDraft()"
        draftText="Timeline draft"
        commitLabel="Confirm"
        dropLabel="Discard"
        commitTestId="gantt-confirm"
        dropTestId="gantt-discard"
        (commit)="ganttConfirm()"
        (dropDraft)="ganttDiscard()"
      />
      <p class="hint">
        In Italian: its own words from the host, dates in the locale's words; a queue row draws no area
        colour.
      </p>
      <bx-gantt
        data-testid="gantt-it"
        lang="it"
        [label]="'Previsione (' + key + ')'"
        locale="it-IT"
        [labels]="ganttItalian"
        [navLabels]="ganttItalianNav"
        [items]="ganttItalianItems"
        [areaOrder]="ganttAreas"
        emptyText="Nessuna voce in programma."
        endLabel="finisce"
        today="2026-12-07"
      />

      <h3>Calendar</h3>
      <bx-calendar
        [label]="'Schedule (' + key + ')'"
        anchorDate="2026-12-07"
        [sessions]="calendarSessions()"
        [nightSlots]="calendarNightSlots"
        [marks]="calendarMarks()"
        [lanes]="{ sessions: 'You', nights: 'Night', landings: 'Landings' }"
        [landings]="[
          { id: 'L-1', date: '2026-12-09', kind: 'train', prs: 3, at: '14:30', state: 'queued' },
          { id: 'L-2', date: '2026-12-09', kind: 'pr', prs: 1, at: '18:00', state: 'failed' },
          { id: 'L-3', date: '2026-12-08', kind: 'train', prs: 2, at: '09:10', state: 'merged' },
          { id: 'L-4', date: '2026-12-10', kind: 'train', prs: 4, at: '11:00', state: 'running' },
        ]"
        (landingSelect)="calendarEvent.set('landing: ' + $event.id)"
        (sessionMove)="moveCalendarSession($event)"
        (dayToggle)="toggleCalendarMark($event)"
        (itemSelect)="calendarEvent.set('item: ' + $event)"
        (slotSelect)="calendarEvent.set('free: ' + $event.id)"
        (sessionSelect)="calendarEvent.set('session: ' + $event.id)"
        (nightSelect)="calendarEvent.set('night: ' + $event.id)"
      />
      <p class="hint" data-testid="calendar-events">{{ calendarEvent() || 'no item yet' }}</p>
      <h4>Draft steps in a night, in Italian (F-029-T14)</h4>
      <bx-calendar
        data-testid="calendar-drafts-it"
        lang="it"
        [label]="'Notti (' + key + ')'"
        anchorDate="2026-12-07"
        [weekdayNames]="['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']"
        [dayMarks]="false"
        draftLabel="Bozza"
        moveHint="Usa le frecce o trascina per spostarla a un altro giorno."
        [nightSlots]="calendarDraftsIt"
      />
      <h4>Planner (week and month, the same cells)</h4>
      <bx-calendar
        data-testid="calendar-planner"
        [label]="'Plan (' + key + ')'"
        anchorDate="2026-12-07"
        [planner]="true"
        [sessions]="[
          { id: 'P-S1', date: '2026-12-08', label: 'Review', items: [], state: 'kept', time: { start: '19:00', end: '20:30' } },
          { id: 'P-S2', date: '2026-12-10', label: 'Check', items: [], state: 'planned' },
          { id: 'P-S3', date: '2026-12-11', label: 'Sync', items: [], state: 'kept', time: { start: '18:00', end: '19:00' } },
        ]"
        [nightSlots]="[
          { id: 'P-N1', date: '2026-12-08', items: [], hours: 6, model: 'night', state: 'planned' },
          { id: 'P-N2', date: '2026-12-09', items: [], hours: 4, model: 'night', state: 'unplanned', time: { start: '23:30', end: '03:30' } },
          { id: 'P-N3', date: '2026-12-11', items: [], hours: 5, model: 'night', state: 'planned', time: { start: '22:00', end: '03:00' } },
        ]"
        (stepDrop)="calendarEvent.set('drop: ' + $event.stepId + ' ' + $event.date + ($event.slot ? ' ' + $event.slot : ''))"
        (daySelect)="calendarEvent.set('day: ' + ($event ?? 'none'))"
        (sessionSelect)="calendarEvent.set('session: ' + $event.id)"
        (nightSelect)="calendarEvent.set('night: ' + $event.id)"
      />

      <h4>Planner as NERV's mock (F-033-T23), in a side panel's width (F-033-T25)</h4>
      <div class="planner-panel">
      <bx-calendar
        data-testid="calendar-mock"
        [label]="'Mock plan (' + key + ')'"
        anchorDate="2026-12-11"
        [planner]="true"
        [showLabel]="false"
        weekFrom="anchor"
        [dayMarks]="false"
        [showNights]="mockNights()"
        [showSessions]="mockMe()"
        legend="☾ a night, the face your session; each says kept or planned in words, the border only repeats it."
        [sessions]="[
          { id: 'M-S1', date: '2026-12-11', label: 'Session', items: [], state: 'kept' },
          { id: 'M-S2', date: '2026-12-13', label: 'Session', items: [], state: 'planned' },
          { id: 'M-S3', date: '2026-12-16', label: 'Session', items: [], state: 'planned' },
        ]"
        [nightSlots]="[
          { id: 'M-N1', date: '2026-12-11', items: [], hours: 3, model: 'local', state: 'kept' },
          { id: 'M-N2', date: '2026-12-12', items: [], hours: 3, model: 'local', state: 'planned' },
          { id: 'M-N3', date: '2026-12-13', items: [], hours: 3, model: 'local', state: 'planned' },
          { id: 'M-N4', date: '2026-12-15', items: [], hours: 3, model: 'local', state: 'planned' },
        ]"
        selectedDay="2026-12-11"
      >
        <bx-toggle bx-calendar-tools [(checked)]="mockNights">Nights</bx-toggle>
        <bx-toggle bx-calendar-tools [(checked)]="mockMe">Me</bx-toggle>
      </bx-calendar>
      </div>

      <h3>Loading</h3>
      <div data-testid="loading" aria-busy="true">
        <bx-skeleton label="Loading the queue" />
      </div>
      <bx-skeleton label="Loading the cards" shape="card" [count]="1" />
      <bx-skeleton label="Loading the table" shape="row" [count]="2" />
      <p><bx-spinner label="Refreshing" /></p>

      <h3>Sortable list</h3>
      <bx-sortable-list
        [label]="'Build order (' + key + ')'"
        [items]="sortableItems()"
        (orderChange)="applySortableOrder($event)"
      />
      <p class="hint" data-testid="sortable-order">orderChange: {{ sortableOrder().join(', ') }}</p>
      <bx-sortable-list
        [label]="'Day 1 stops (' + key + ')'"
        [items]="tripStops()"
        (orderChange)="applyTripStopOrder($event)"
        data-testid="sortable-actions"
      >
        <ng-template bxSortableActions let-item>
          <bx-icon-button
            icon="close"
            size="sm"
            [label]="'Remove ' + item.label"
            (click)="removeTripStop(item.id)"
          />
        </ng-template>
      </bx-sortable-list>

      <h3>List row</h3>
      <div class="bx-stack bx-gap-2" data-testid="list-rows">
        <bx-list-row
          label="Relay north"
          detail="online · 12 ms"
          icon="check"
          [interactive]="true"
          [active]="listRow() === 'north'"
          (rowSelect)="listRow.set('north')"
        >
          <bx-button bx-list-row-trailing size="sm" variant="ghost">Details</bx-button>
        </bx-list-row>
        <bx-list-row
          label="Relay south"
          detail="offline since 09:10 · in view"
          icon="warning"
          [interactive]="true"
          [active]="listRow() === 'south'"
          [inView]="true"
          (rowSelect)="listRow.set('south')"
        />
        <bx-list-row label="Relay east" detail="a static row, not selectable" />
      </div>
      <p class="hint" data-testid="list-row-selected">rowSelect: {{ listRow() || 'none' }}</p>

      <h3>Tabs</h3>
      <bx-tabs
        [label]="'Relay views (' + key + ')'"
        [tabs]="demoTabs"
        [(selected)]="demoTab"
        data-testid="tabs"
      >
        <ng-template bxTabPanel="status">
          <p class="flush">Three relays online, one in maintenance.</p>
        </ng-template>
        <ng-template bxTabPanel="queue">
          <p class="flush">Four messages waiting, oldest first.</p>
        </ng-template>
        <ng-template bxTabPanel="log">
          <p class="flush">The log tab is disabled in this sample.</p>
        </ng-template>
      </bx-tabs>

      <h3>Tabs on a title line</h3>
      <p class="hint">
        F-003-T10, for NERV's Workshop: the tablist alone (tablistOnly), title left and tabs right; the host draws the
        views and names them in each tab's aria-controls.
      </p>
      @for (line of titleLineTabs.get(key)!; track line.lang) {
        <div class="title-line-panel" [attr.lang]="line.lang" [attr.data-testid]="'title-line-' + line.lang">
          <div class="title-line">
            <h4 class="title-line-title">{{ line.title }}</h4>
            <bx-tabs
              #lineTabs
              [label]="line.label + ' (' + key + ')'"
              [tabs]="line.tabs"
              [tablistOnly]="true"
              [selected]="titleLineTab()"
              (selectedChange)="titleLineTab.set($event)"
            />
          </div>
          @for (tab of line.tabs; track tab.id) {
            <div
              role="tabpanel"
              class="title-line-view"
              [id]="tab.controls"
              [attr.aria-labelledby]="lineTabs.tabId(tab.id)"
              [hidden]="tab.id !== titleLineTab()"
              tabindex="0"
            >
              {{ line.views[tab.id] }}
            </div>
          }
        </div>
      }

      <h3>Language switch</h3>
      <bx-language-switch
        [label]="demoLanguage() === 'it' ? 'Lingua' : 'Language'"
        [(value)]="demoLanguage"
        data-testid="language-switch"
      />
      <p class="hint" data-testid="language-switch-value">
        {{ demoLanguage() === 'it' ? 'Lingua scelta: italiano' : 'Language chosen: English' }}
      </p>

      <h3>Tool palette</h3>
      <div class="bx-cluster bx-gap-4">
        <bx-tool-palette
          [label]="demoLanguage() === 'it' ? 'Strumenti' : 'Tools'"
          [tools]="demoTools()"
          [(value)]="demoTool"
          data-testid="tool-palette"
        />
        <bx-tool-palette
          [label]="demoLanguage() === 'it' ? 'Strumenti in riga' : 'Tools in a row'"
          [tools]="demoTools()"
          [(value)]="demoTool"
          orientation="horizontal"
          data-testid="tool-palette-row"
        />
      </div>
      <p class="hint" data-testid="tool-palette-value">Active tool: {{ demoTool() }}</p>
      <h3>Nav bar</h3>
      <!-- F-009-T04: a bottom route bar for phone apps; its words follow the language switch above. -->
      <bx-nav-bar
        class="nav-bar-demo"
        data-testid="nav-bar"
        [label]="demoLanguage() === 'it' ? 'Principale' : 'Main'"
        [items]="navItems()"
        [current]="navCurrent()"
        (navigate)="$event.event.preventDefault(); navCurrent.set($event.item.href)"
      />

      <h3>Status row</h3>
      <div class="bx-stack bx-gap-2" data-testid="status-rows">
        <bx-status-row label="Relay north" status="ok" tone="ok" detail="online · 12 ms">
          <bx-button bx-status-row-actions size="sm" variant="ghost">Details</bx-button>
        </bx-status-row>
        <bx-status-row label="Relay south" status="offline" tone="danger" detail="since 09:10" />
        <bx-status-row label="Relay east" status="waiting" tone="accent" />
      </div>

      <h3>Approval card</h3>
      <bx-approval-card
        [heading]="'Clear relay queue (' + key + ')'"
        [headingLevel]="3"
        effect="This clears the relay's queue and pairings."
        data-testid="approval-card"
        (approved)="approval.set(key + ': approved')"
        (rejected)="approval.set(key + ': rejected')"
      >
        <p class="flush">Relay south asks to reset to its defaults.</p>
      </bx-approval-card>
      <p class="hint" data-testid="approval-result">{{ approval() || 'no decision yet' }}</p>

      <h3>Empty state</h3>
      <div class="bx-stack bx-gap-2" data-testid="empty-states">
        <bx-empty-state
          title="No relays yet"
          hint="Pair a relay to see it here."
          actionLabel="Pair a relay"
          (action)="emptyAction.set(key)"
        >
          <bx-icon bx-empty-state-icon name="search" />
        </bx-empty-state>
        <bx-empty-state title="Nothing waits" hint="Approvals appear here when a step needs you." />
      </div>
      <p class="hint" data-testid="empty-action">
        {{ emptyAction() ? 'action: ' + emptyAction() : 'no action yet' }}
      </p>

      <h3>Filter bar and data table</h3>
      <div class="bx-stack bx-gap-2" data-testid="table-demo">
        <bx-filter-bar [filters]="tableFilters" [(values)]="filterValues" />
        <bx-data-table
          [label]="'Relays (' + key + ')'"
          [columns]="tableColumns"
          [rows]="tableRows()"
          [selectable]="true"
          (rowSelect)="tableSelected.set($event)"
          (sortChange)="tableSort.set($event ? $event.column + ' ' + $event.direction : 'none')"
        />
      </div>
      <p class="hint" data-testid="table-selected">rowSelect: {{ tableSelected() || 'none' }}</p>
      <p class="hint" data-testid="table-sort">sortChange: {{ tableSort() }}</p>
      <div data-testid="table-panel-demo">
        <bx-data-table
          [label]="'Projects (' + key + ')'"
          [columns]="projectColumns"
          [rows]="projectRows"
          [rowPanel]="projectPanel"
        />
        <ng-template #projectPanel let-row>
          <p class="hint">{{ row.id }}: the project's steps open here, in place.</p>
        </ng-template>
      </div>
      <div class="bx-stack bx-gap-2" data-testid="table-group-demo">
        <div class="row">
          <bx-button size="sm" variant="ghost" (pressed)="setGroupFolds(key, [])">Expand all</bx-button>
          <bx-button size="sm" variant="ghost" (pressed)="setGroupFolds(key, groupIds)">Collapse all</bx-button>
        </div>
        <bx-data-table
          [label]="'Areas (' + key + ')'"
          [columns]="groupColumns"
          [rows]="groupRows"
          [folded]="groupFolds()[key] ?? []"
          (foldedChange)="setGroupFolds(key, $event)"
        />
      </div>
      <!-- B-071-T01: subtotal rows with an empty first cell name their fold from a column or groupLabel. -->
      <div data-testid="table-group-label-demo">
        <bx-data-table
          [label]="'Subtotals (' + key + ')'"
          [columns]="subtotalColumns"
          [rows]="subtotalRows"
          groupLabelColumn="area"
        />
      </div>
      <!-- F-044-T06: icon heads with a tooltip, centred mark columns; F-044-T07: the selected row. -->
      <div class="bx-stack bx-gap-2" data-testid="table-icon-demo">
        <bx-data-table
          [label]="'Project health (' + key + ')'"
          [columns]="healthColumns"
          [rows]="healthRows"
          [selectable]="true"
          [selectedRow]="healthSelected()[key] ?? null"
          (rowSelect)="selectHealth(key, $event)"
        />
        <bx-data-table
          lang="it"
          [label]="'Salute dei progetti (' + key + ')'"
          [columns]="healthColumnsIt"
          [rows]="healthRowsIt"
          selectedRow="antenna"
        />
      </div>
      <div data-testid="table-records-demo">
        <bx-data-table
          [label]="'Records (' + key + ')'"
          [columns]="recordColumns"
          [rows]="recordRows"
        />
      </div>

      <h3>Dialog</h3>
      <div class="row" data-testid="dialog-demo">
        <bx-button size="sm" (pressed)="openDialog.set(key)">Open dialog ({{ key }})</bx-button>
        <bx-dialog
          [open]="openDialog() === key"
          [heading]="'Reset relay (' + key + ')'"
          (closed)="openDialog.set(null)"
        >
          <p class="flush">Reset the relay to its defaults? This clears its queue and pairings.</p>
          <bx-button bx-dialog-actions variant="primary" (pressed)="openDialog.set(null)">Confirm</bx-button>
          <bx-button bx-dialog-actions variant="ghost" (pressed)="openDialog.set(null)">Cancel</bx-button>
        </bx-dialog>
      </div>

      <h3>Side sheet</h3>
      <div class="side-sheet-box" data-testid="side-sheet-demo">
        <div class="row">
          @for (relay of sideRelays; track relay) {
            <bx-button size="sm" (pressed)="sideSheet.set({ key, relay })">{{ relay }} ({{ key }})</bx-button>
          }
        </div>
        <bx-dialog
          side
          [open]="sideSheet()?.key === key"
          [heading]="sideSheet()?.relay + ' (' + key + ')'"
          resizeLabel="Resize the detail"
          (closed)="closeSideSheet(key)"
          (sideWidth)="sideSheetWidth.set($event)"
        >
          <p class="flush">Queue depth, pairings and the last sync of this relay show here, beside the list.</p>
          <p class="flush" data-testid="side-sheet-width">Width {{ sideSheetWidth() }} px</p>
        </bx-dialog>
      </div>

      <h3>Toast</h3>
      <div class="bx-stack bx-gap-2" data-testid="toasts">
        <bx-toast message="Relay north joined the mesh." tone="ok" />
        <bx-toast message="Queue depth above 40." tone="warn" />
        <bx-toast message="Relay south unreachable." tone="danger" />
        <bx-toast message="Sync scheduled for 09:30." />
      </div>
      <div class="row" data-testid="timed-toast-demo">
        <bx-button size="sm" (pressed)="timedToast.set(key)">Show timed toast</bx-button>
      </div>
      @if (timedToast() === key) {
        <bx-toast
          message="Saved the relay settings."
          tone="ok"
          [duration]="600"
          (dismissed)="timedToast.set(null)"
          data-testid="timed-toast"
        />
      }

      <h3>Charts</h3>
      <div class="bx-stack bx-gap-4" data-testid="charts">
        <bx-line-chart
          [label]="'Probe readings (' + key + ')'"
          unit="°C"
          axisMode="time"
          [series]="lineSeries"
          [bands]="lineBands"
          [markers]="lineMarkers"
          xHeader="Time"
          yHeader="Temperature"
        />
        <bx-line-chart
          data-testid="line-chart-local"
          [label]="'Probe readings, local time (' + key + ')'"
          unit="°C"
          axisMode="time"
          timeZone="local"
          [series]="lineSeries"
          [bands]="lineBands"
          [markers]="lineMarkers"
          xHeader="Time"
          yHeader="Temperature"
        />
        <bx-line-chart
          data-testid="line-chart-gap"
          [label]="'Probe readings with a missing reading (' + key + ')'"
          unit="°C"
          axisMode="time"
          [series]="lineGapSeries"
          xHeader="Time"
          yHeader="Temperature"
        />
        <!-- F-069-T01: a week of readings, each point named with its full date and time; the ticks stay short. -->
        <bx-line-chart
          data-testid="line-chart-week"
          [label]="'Probe readings over a week (' + key + ')'"
          unit="°C"
          axisMode="time"
          fullPointTime
          [series]="weekSeries"
          xHeader="Time"
          yHeader="Temperature"
        />
        <bx-bar-chart
          [label]="'Flights per month (' + key + ')'"
          unit="flights"
          [bars]="barData"
          categoryHeader="Month"
        />
        <bx-bar-chart
          [label]="'Open steps per repository (' + key + ')'"
          orientation="horizontal"
          [bars]="barStepsData"
          categoryHeader="Repository"
          valueHeader="Open steps"
        />
        <bx-stacked-bar-chart
          [label]="'Records per status (' + key + ')'"
          [categories]="stackCategories"
          [series]="stackSeries"
          categoryHeader="Repository"
        />
        <div class="columns-pair" data-testid="column-charts">
          <bx-bar-chart
            data-testid="bar-chart-columns"
            [label]="'Flights as columns (' + key + ')'"
            orientation="vertical"
            unit="flights"
            [bars]="barData"
            categoryHeader="Month"
          />
          <bx-stacked-bar-chart
            data-testid="stacked-bar-columns"
            [label]="'Records as columns (' + key + ')'"
            orientation="vertical"
            [categories]="stackCategories"
            [series]="stackSeries"
            categoryHeader="Repository"
          />
        </div>
        <div class="columns-pair" data-testid="icon-charts">
          <bx-bar-chart
            [label]="'Open steps by project icon (' + key + ')'"
            orientation="vertical"
            [bars]="barIconData"
            categoryHeader="Repository"
            valueHeader="Open steps"
          />
          <bx-stacked-bar-chart
            [label]="'Records by project icon (' + key + ')'"
            orientation="vertical"
            [categories]="stackCategories"
            [categoryIcons]="stackIcons"
            [series]="stackSeries"
            categoryHeader="Repository"
          />
        </div>
        <!-- B-048-T01: eleven series; the seventh on is the first tones with the next patterns, never a repeat. -->
        <bx-stacked-bar-chart
          data-testid="stacked-eleven"
          [label]="'Steps by project, eleven projects (' + key + ')'"
          [categories]="['Open', 'Done']"
          [series]="elevenSeries"
          categoryHeader="State"
        />
        <bx-donut-chart
          [label]="'Battery states (' + key + ')'"
          unit="packs"
          [slices]="donutSlices"
          [maxSlices]="5"
        />
        <bx-sunburst-chart
          [label]="'Hours left by project (' + key + ')'"
          unit="h"
          [data]="sunburstTree"
        />
      </div>

      @if (key === 'eva') {
        <h3>Nested theme</h3>
        <div class="nested" data-bx-theme="base" data-testid="nested-theme">
          <bx-card><p class="flush">A base card inside eva: themes nest without leaking.</p></bx-card>
          <bx-badge tone="ok">ok</bx-badge>
        </div>
      }

      <h3>Theme switch</h3>
      <div data-testid="theme-switch">
        <bx-theme-switch [idPrefix]="'switch-' + key" [target]="switchTarget" />
        <div class="nested" #switchTarget>
          <bx-card><p class="flush">A card in the chosen theme ({{ key }}).</p></bx-card>
        </div>
      </div>

      <h3>Surfaces</h3>
      <div class="grid">
        @for (sample of samplesFor(key); track sample.name) {
          <div>
            <h4>{{ sample.name }}</h4>
            <bx-surface
              [surface]="sample.surface"
              [imageUrlPattern]="imagePattern"
              (chosen)="imageChoice.set(key + ': ' + ($event.candidateId ?? 'none'))"
            />
          </div>
        }
      </div>
      <p class="hint" data-testid="image-choice-result">chosen: {{ imageChoice() || 'none yet' }}</p>

      <h3>Status card in the page's words</h3>
      <div class="grid" data-testid="status-labels">
        <bx-status-card [surface]="statusLabelSamples.ok" [labels]="statusItalian" />
        <bx-status-card [surface]="statusLabelSamples.waiting" [labels]="statusItalian" />
        <bx-status-card [surface]="statusLabelSamples.error" [labels]="{ status: 'Status' }" />
      </div>
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
    }
    /* The catalogue's own plain buttons on the control tokens, so a dark theme never shows the user agent's (B-037). */
    .demo-button {
      padding: var(--bx-control-padding-sm);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font: inherit;
      cursor: pointer;
    }
    .page-head {
      padding: var(--bx-space-6) var(--bx-space-6) 0;
    }
    h1 {
      margin: 0;
      font-size: var(--bx-font-size-2xl);
    }
    .theme,
    .variants,
    .variant {
      padding: var(--bx-space-6);
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-3);
    }
    .variant {
      padding: var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
    }
    h2,
    h3,
    h4,
    .flush {
      margin: 0;
    }
    h4 {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
      margin-bottom: var(--bx-space-2);
    }
    .swatches {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: var(--bx-space-2);
    }
    .swatches li {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .swatch {
      inline-size: 24px;
      block-size: 24px;
      border: var(--bx-line-width) solid var(--bx-border);
    }
    .brand {
      padding: 2px var(--bx-space-2);
      background: var(--bx-brand-bg);
      color: var(--bx-brand-fg);
      font-weight: var(--bx-font-weight-bold);
    }
    .series-green {
      color: var(--bx-series-green);
    }
    .series-orange {
      color: var(--bx-series-orange);
    }
    .series-blue {
      color: var(--bx-series-blue);
    }
    .series-neutral {
      color: var(--bx-series-neutral);
    }
    /* A transform makes this box the side sheet's containing block, so each theme's sheet stays in its own box. */
    .side-sheet-box {
      position: relative;
      transform: translateZ(0);
      min-block-size: 20rem;
      padding: var(--bx-space-3);
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius);
    }
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    /* two column charts side by side (F-019): they pair up when there is room and stack on a phone */
    .columns-pair {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: var(--bx-space-4);
      min-inline-size: 0;
    }
    .controls {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
      gap: var(--bx-space-3);
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      min-inline-size: 0;
    }
    .field label {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
    }
    /* F-033-T25: the planner as wide as NERV's side panel in the approved mock (about 25rem at 1440 px). */
    .planner-panel {
      max-inline-size: 25rem;
    }
    .train-panel-demo {
      max-inline-size: 480px;
      margin-block-end: var(--bx-space-2);
    }
    .group-panel-demo {
      max-block-size: 220px;
      max-inline-size: 480px;
    }
    .group-panel-demo bx-group-panel {
      block-size: 220px;
    }
    .job-demo {
      max-inline-size: 40rem;
    }
    .job-detail {
      margin: 0;
      font-size: var(--bx-font-size-xs);
      white-space: pre-wrap;
      color: var(--bx-text-muted);
    }
    .model-demo {
      display: grid;
      gap: var(--bx-space-3);
    }
    .git-demo {
      block-size: 16rem;
    }
    .window-demo {
      block-size: 22rem;
    }
    .window-demo .hint {
      margin: var(--bx-space-2);
    }
    .markdown-editor-demo {
      max-inline-size: 48rem;
    }
    .edit-table-demo {
      display: grid;
      gap: var(--bx-space-2);
      max-inline-size: 100%;
    }
    .swipe-demo,
    .file-drop-demo,
    .photo-strip-demo {
      display: grid;
      gap: var(--bx-space-2);
      max-inline-size: 28rem;
    }
    .popover-demo {
      position: relative;
      display: inline-block;
    }
    .title-line-panel {
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-md);
    }
    .title-line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-space-2) var(--bx-space-4);
      padding: var(--bx-space-2) var(--bx-space-3);
      border-block-end: var(--bx-line-width) solid var(--bx-border);
    }
    h4.title-line-title {
      margin: 0;
      font-size: var(--bx-font-size-md);
      color: var(--bx-text);
    }
    .title-line-view {
      padding: var(--bx-space-3);
    }
    .nav-bar-demo {
      max-inline-size: 390px;
    }
    .hint {
      font-size: var(--bx-font-size-sm);
      color: var(--bx-text-muted);
    }
    .wg-host-id {
      font-size: var(--bx-font-size-xs);
      font-weight: var(--bx-font-weight-bold);
    }
    .wg-host-title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      overflow: hidden;
      font-size: var(--bx-font-size-sm);
      overflow-wrap: anywhere;
    }
    .panel-stage {
      position: relative;
      block-size: 220px;
      border: var(--bx-line-width) dashed var(--bx-border);
      border-radius: var(--bx-radius);
    }
    .card-room {
      display: flex;
      flex-direction: column;
      block-size: 240px;
      margin-block-start: var(--bx-space-3);
    }
    .card-fill-list {
      margin: 0;
      overflow: auto;
    }
    .stats {
      --bx-grid-min: 9rem;
    }
    .three {
      --bx-columns: 3;
    }
    .safe {
      --bx-safe-min: var(--bx-space-3);
      border: var(--bx-line-width) dashed var(--bx-border);
    }
    .icons {
      --bx-grid-min: 10rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .icons li {
      display: flex;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .nested {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-3);
      padding: var(--bx-space-4);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: var(--bx-space-4);
    }
    .step-card-demo {
      display: flex;
      flex-direction: column;
      gap: var(--bx-space-1);
      max-inline-size: 320px;
    }
    .step-card-demo[data-size='box'] {
      block-size: 84px;
    }
  `,
})
export class App {
  protected readonly allThemes = THEMES;
  private readonly picked = pickSections(globalThis.location?.search ?? '');
  protected readonly themes = this.picked.themes;
  protected readonly variants = this.picked.variant;
  protected readonly swipeConfirmed = signal(0);
  protected readonly fileDropLabels = { hint: 'STL, 3MF or GLB, up to 1 MB' };
  /** The names of the files the file drop took last, comma separated. */
  protected readonly filesTaken = signal('');
  protected readonly photoStripLabels = { hint: 'JPEG, PNG or WebP, up to 5 MB' };
  /** Invented photos; added ones are shown from the browser's memory, nothing is uploaded. */
  protected readonly photos = signal<readonly PhotoStripPhoto[]>(
    ['#3a7d44', '#b5651d', '#2c5d8a'].map((fill, i) => ({
      id: `photo-${i + 1}`,
      src: placeholder(fill),
      alt: `Lantern Hill photo ${i + 1}`,
    })),
  );
  protected readonly bomColumns: EditColumn[] = [
    { key: 'part', label: 'Part', type: 'text' },
    { key: 'qty', label: 'Quantity', type: 'number' },
    { key: 'source', label: 'Source', type: 'link' },
    { key: 'printed', label: 'Printed', type: 'yes-no' },
  ];
  /** Invented parts for a small enclosure. */
  protected readonly bomRows = signal<readonly EditRow[]>([
    { part: 'Lid hinge', qty: 2, source: 'https://parts.example/hinge', printed: true },
    { part: 'Bolt M3 × 8', qty: 8, source: '', printed: false },
  ]);
  /** Invented build notes. */
  protected readonly notes = signal(
    '# Enclosure\nPrint the **lid** in PETG, the base in PLA.\n\n- Sand the hinge pins\n- Fit `M3` inserts\n\nSee the [hinge sheet](https://parts.example/hinge).',
  );
  protected readonly firstPhoto = computed(() => this.photos().slice(0, 1));
  private addedPhotos = 0;
  protected addPhotos(files: File[]): void {
    this.photos.update((photos) => [
      ...photos,
      ...files.map((file) => ({
        id: `added-${++this.addedPhotos}`,
        src: URL.createObjectURL(file),
        alt: file.name,
      })),
    ]);
  }
  protected removePhoto(id: string): void {
    this.photos.update((photos) => photos.filter((p) => p.id !== id));
  }
  protected namesOf(files: File[]): string {
    return files.map((f) => f.name).join(', ');
  }
  /** An invented 8 × 8 pixel-art sprite, inline: the catalogue loads nothing from another origin. */
  protected readonly sprite = SPRITE;
  protected readonly tones = BADGE_TONES;
  protected readonly icons = ICON_NAMES;
  protected readonly fillSteps = Array.from({ length: 20 }, (_, i) => i + 1);
  protected readonly toolbarZoom = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];
  protected readonly elevenSeries = Array.from({ length: 11 }, (_, i) => ({
    name: `Project ${i + 1}`,
    values: [i + 2, 11 - i],
  }));
  protected readonly workshopViews = [
    { icon: 'graph', label: 'Graph' },
    { icon: 'tree', label: 'Tree' },
    { icon: 'kanban', label: 'Kanban' },
    { icon: 'treemap', label: 'Treemap' },
    { icon: 'list', label: 'List' },
    { icon: 'timeline', label: 'Timeline' },
  ];
  protected readonly buttonVariants = BUTTON_VARIANTS;
  protected readonly filterText = signal('relay-01');
  /** F-077-T01: a number input and a select of numbers, both empty as null. */
  protected readonly dose = signal<number | null>(2.5);
  protected readonly interval = signal<number | null>(6);
  protected readonly intervalOptions: readonly SelectOption<number | null>[] = [
    { value: null, label: 'None' },
    { value: 6, label: 'Every 6 h' },
    { value: 12, label: 'Every 12 h' },
  ];
  protected readonly selectedChannel = signal('ch-1');
  protected readonly channelOptions: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Primary channel' },
    { value: 'ch-2', label: 'Backup channel' },
    { value: 'ch-3', label: 'Standby (offline)', disabled: true },
  ];
  protected readonly selectedRoute = signal('rt-alpha');
  protected readonly groupedRouteOptions: readonly SelectOption[] = [
    { value: 'rt-alpha', label: 'Alpha relay', group: 'Local' },
    { value: 'rt-beta', label: 'Beta relay', group: 'Local' },
    { value: 'rt-cloud', label: 'Fallback uplink', group: 'Remote' },
  ];
  protected readonly selectedModel = signal('north-7b');
  protected readonly modelSort = signal<ComboboxSort>('given');
  protected readonly modelOptions: readonly ComboboxOption[] = [
    {
      value: 'north-7b',
      label: 'North 7B',
      group: 'General',
      rank: 82,
      hint: 'Quick replies · 7B · 82%',
    },
    {
      value: 'south-4b',
      label: 'South 4B',
      group: 'General',
      rank: 64,
      hint: 'Short summaries · 4B · 64%',
    },
    {
      value: 'forge-14b',
      label: 'Forge Coder 14B',
      group: 'Coding',
      rank: 94,
      hint: 'Long refactors · 14B · 94%',
    },
    {
      value: 'anvil-7b',
      label: 'Anvil Coder 7B',
      group: 'Coding',
      rank: 79,
      hint: 'Quick fixes · 7B · 79%',
    },
    {
      value: 'optic-8b',
      label: 'Optic Vision 8B',
      group: 'Vision',
      rank: 76,
      hint: 'Reads screenshots · 8B · 76%',
    },
  ];
  /** F-069-T01: invented readings across a week. */
  protected readonly weekSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy-week',
      name: 'Canopy',
      points: [
        { x: Date.UTC(2026, 10, 20, 9, 5), y: 21.4 },
        { x: Date.UTC(2026, 10, 22, 14, 30), y: 23.1 },
        { x: Date.UTC(2026, 10, 25, 7, 45), y: 22.2 },
        { x: Date.UTC(2026, 10, 27, 18, 30), y: 24.6 },
      ],
    },
  ];
  protected readonly lineSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy',
      name: 'Canopy',
      tone: 'accent',
      points: [
        { x: Date.UTC(2026, 10, 27, 6, 0), y: 21.4 },
        { x: Date.UTC(2026, 10, 27, 9, 0), y: 23.1 },
        { x: Date.UTC(2026, 10, 27, 12, 0), y: 24.6 },
        { x: Date.UTC(2026, 10, 27, 15, 0), y: 22.8 },
      ],
    },
    {
      id: 'root',
      name: 'Root zone',
      tone: 'green',
      points: [
        { x: Date.UTC(2026, 10, 27, 6, 0), y: 19.8 },
        { x: Date.UTC(2026, 10, 27, 9, 0), y: 20.4 },
        { x: Date.UTC(2026, 10, 27, 12, 0), y: 21.2 },
        { x: Date.UTC(2026, 10, 27, 15, 0), y: 20.7 },
      ],
    },
  ];
  /** F-081-T01: the 09:00 reading is missing, so the line breaks there. */
  protected readonly lineGapSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy-gap',
      name: 'Canopy',
      tone: 'accent',
      points: [
        { x: Date.UTC(2026, 10, 27, 6, 0), y: 21.4 },
        { x: Date.UTC(2026, 10, 27, 7, 30), y: 22.0 },
        { x: Date.UTC(2026, 10, 27, 9, 0), y: null },
        { x: Date.UTC(2026, 10, 27, 12, 0), y: 24.6 },
        { x: Date.UTC(2026, 10, 27, 15, 0), y: 22.8 },
      ],
    },
  ];
  protected readonly lineBands: readonly LineChartBand[] = [
    { min: 20, max: 25, tone: 'ok', label: 'Target band (20–25 °C)' },
  ];
  protected readonly lineMarkers: readonly LineChartMarker[] = [
    { at: Date.UTC(2026, 10, 27, 9, 0), label: 'Ventilation cycle' },
  ];
  protected readonly barData: readonly BarChartDatum[] = [
    { label: 'Aug', value: 7 },
    { label: 'Sep', value: 12 },
    { label: 'Oct', value: 9 },
    { label: 'Nov', value: 4 },
  ];
  protected readonly barStepsData: readonly BarChartDatum[] = [
    { label: 'relay', value: 14 },
    { label: 'garden', value: 6 },
    { label: 'hangar', value: 9 },
  ];
  /** F-023: a project's icon on the axis, its name on hover and in the table. */
  protected readonly barIconData: readonly BarChartDatum[] = [
    { label: 'relay', value: 14, icon: '📡' },
    { label: 'garden', value: 6, icon: '🪴' },
    { label: 'hangar', value: 9, icon: '🛩' },
  ];
  protected readonly stackIcons: Readonly<Record<string, string>> = {
    relay: '📡',
    garden: '🪴',
    hangar: '🛩',
  };
  protected readonly stackCategories: readonly string[] = ['relay', 'garden', 'hangar'];
  protected readonly stackSeries: readonly StackedBarSeries[] = [
    { name: 'Open', values: [5, 2, 4] },
    { name: 'In progress', values: [3, 1, 2] },
    { name: 'Verified', values: [6, 3, 1] },
  ];
  protected readonly donutSlices: readonly DonutChartSlice[] = [
    { label: 'Ready', value: 8 },
    { label: 'Storage charge', value: 4 },
    { label: 'Check due', value: 2 },
    { label: 'Charging', value: 3 },
    { label: 'Retired', value: 1 },
    { label: 'Lent out', value: 1 },
  ];
  protected readonly sunburstTree: SunburstNode = {
    label: 'Solution',
    children: [
      {
        label: 'Relay',
        children: [
          {
            label: 'Radio',
            children: [
              { label: 'Pairing', value: 6 },
              { label: 'Range test', value: 3 },
            ],
          },
          { label: 'Power', value: 4 },
        ],
      },
      {
        label: 'Garden',
        children: [
          { label: 'Sensors', value: 5 },
          { label: 'Watering', value: 2 },
        ],
      },
      { label: 'Docs', value: 1 },
    ],
  };
  protected readonly stepCardSizes = STEP_CARD_SIZES;
  protected readonly stepCardSelected = signal(false);
  protected readonly stepCardEvent = signal('');
  protected readonly draftEvent = signal('');
  protected readonly batchEvent = signal('');
  protected readonly groupEvent = signal('');
  protected readonly groupItemEvent = signal('');
  protected readonly groupActions: readonly GroupPanelAction[] = [
    { id: 'pause', label: 'Pause' },
    { id: 'move', label: 'Move' },
    { id: 'stop', label: 'Stop', tone: 'danger' },
  ];
  /** F-072-T01: two steps with their own actions menu; S-14's Move is off (invented). */
  protected readonly groupItemActions: Readonly<Record<string, readonly MenuItem[]>> = {
    'S-13': [
      { value: 'park', label: 'Park' },
      { value: 'move-2', label: 'Move to queue 2' },
    ],
    'S-14': [
      { value: 'park', label: 'Park' },
      { value: 'move-2', label: 'Move to queue 2', disabled: true },
    ],
  };
  protected readonly groupSteps: readonly StepCardItem[] = [
    {
      id: 'S-11',
      title: 'Draw the river legend',
      projectMark: '◆',
      projectLabel: 'Demo',
      meta: '2 h · agent',
    },
    {
      id: 'S-12',
      title: 'Sort the table by date',
      projectMark: '◆',
      projectLabel: 'Demo',
      meta: '1.5 h · agent',
    },
    {
      id: 'S-13',
      title: 'Write the release notes',
      projectMark: '▲',
      projectLabel: 'Sample',
      meta: '1 h · agent',
    },
    {
      id: 'S-14',
      title: 'Check the phone layout',
      projectMark: '▲',
      projectLabel: 'Sample',
      meta: '0.5 h · owner',
    },
  ];
  protected readonly searchEvent = signal('');
  protected readonly searchQuery = signal('');
  protected readonly searchFields = signal<readonly string[]>(['id', 'title']);
  protected readonly searchProjects = signal<readonly string[]>(['a', 'b']);
  protected readonly filterOptions = [
    { id: 'a', label: 'Project A', icon: '🅰' },
    { id: 'b', label: 'Project B', icon: '🅱' },
    { id: 'c', label: 'Project C', icon: '𖣂' },
  ];
  protected readonly filterOn = signal<readonly string[]>(['a', 'b']);
  protected readonly filterOnIt = signal<readonly string[]>(['a']);
  protected readonly searchKinds = [
    { id: 'record', label: 'Records' },
    { id: 'step', label: 'Steps' },
    { id: 'area', label: 'Areas' },
  ];
  private readonly searchAll: readonly (SearchResult & { readonly project: string })[] = [
    { kind: 'record', id: 'R-1', title: 'River page', icon: '🅰', project: 'a' },
    { kind: 'record', id: 'R-2', title: 'River colours', icon: '🅱', project: 'b' },
    { kind: 'step', id: 'R-1-T01', title: 'River zones', icon: '🅰', project: 'a' },
    { kind: 'step', id: 'R-1-T02', title: 'River lanes', icon: '🅰', project: 'a' },
    { kind: 'step', id: 'R-2-T01', title: 'River blockers', icon: '🅱', project: 'b' },
    { kind: 'area', id: 'river', title: 'The river', project: 'a' },
  ];
  /** The app filters: by the typed words in the fields switched on, and by the projects switched on. */
  protected readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const fields = this.searchFields();
    return this.searchAll.filter(
      (r) =>
        this.searchProjects().includes(r.project) &&
        ((fields.includes('id') && r.id.toLowerCase().includes(q)) ||
          (fields.includes('title') && r.title.toLowerCase().includes(q))),
    );
  });
  protected readonly riverEvent = signal('');
  protected readonly riverWhatIfEvent = signal('');
  protected readonly riverMockEvent = signal('');
  /** F-033-T37: the train opened from the mock river's head, shown in bx-train-panel. */
  protected readonly mockOpenTrain = signal<RiverTrain | null>(null);
  protected readonly trainItEvent = signal('');
  /** F-075-T01: an invented network for bx-topology-map. */
  protected readonly topologyNodes: readonly TopologyNode[] = [
    { id: 'hub', label: 'Hub', x: 50, y: 50, state: 'online', tone: 'ok' },
    { id: 'north', label: 'North', x: 45, y: 12, state: 'standby', tone: 'warn' },
    { id: 'east', label: 'East', x: 85, y: 60, state: 'offline', tone: 'neutral' },
    { id: 'west', label: 'West', x: 15, y: 40, state: 'online', tone: 'ok' },
  ];
  protected readonly topologyLinks: readonly TopologyLink[] = [
    { from: 'north', to: 'hub', state: 'up', tone: 'ok' },
    { from: 'east', to: 'hub', state: 'down', tone: 'danger' },
    { from: 'west', to: 'hub', state: 'up', tone: 'ok' },
    { from: 'west', to: 'north', state: 'slow', tone: 'warn' },
  ];
  protected readonly topologyPackets: readonly TopologyPacket[] = [
    { id: 'p-1', from: 'west', to: 'hub' },
  ];
  protected readonly topologySelected = signal<string | null>(null);
  protected closeMockTrain(river: BxRiver, id: string): void {
    this.mockOpenTrain.set(null);
    river.focusTrain(id);
  }
  /** F-052: invented mock pictures and a built screenshot, drawn as small SVG pages. */
  protected readonly mockPictures: readonly MockPicture[] = [
    {
      src: page('#dfe7f2', '#1d5fd1'),
      alt: 'Mock of the relay page at 1440 px: a header and three cards',
      caption: 'relay-1440.png',
      date: '13 Dec',
      datetime: '2026-12-13',
    },
    {
      src: page('#f2ece0', '#9a4708'),
      alt: 'Mock of the relay page at 390 px: the cards stacked',
      caption: 'relay-390.png',
      date: '13 Dec',
      datetime: '2026-12-13',
    },
  ];
  protected readonly mockBuilt: MockPicture = {
    src: page('#e4efe4', '#166534'),
    alt: 'Screenshot of the built relay page at 1440 px',
    caption: 'Built · F-9-T3',
    date: '14 Dec',
    datetime: '2026-12-14',
  };
  protected readonly mockCompareMode = signal<'beside' | 'overlay'>('beside');
  protected readonly mockPoolView = signal<'flow' | 'list'>('flow');
  protected readonly riverBlockers: readonly RiverBlocker[] = [
    { id: 'S-24', title: 'Sync the night run', text: 'waits for 15 Dec' },
    {
      id: 'S-31',
      title: 'Read the old ledger',
      text: 'waits on X-7, not in any backlog',
      kind: 'problem',
    },
  ];
  protected readonly batchBands: readonly BatchBandItem[] = (
    [
      ['b-1', 'A·1', 'Queue A', 10, 10, 0, 'done'],
      ['b-2', 'A·2', 'Queue A', 6, 10, 9.5, 'running'],
      ['b-3', 'B·1', 'Queue B', 2, 10, 14, 'waiting'],
      ['b-4', 'B·2', 'Queue B', 0, 8, 16, 'blocked'],
    ] as const
  ).map(([id, label, queue, done, total, hoursLeft, status]) => ({
    id,
    label,
    queue,
    done,
    total,
    hoursLeft,
    status,
    steps: Array.from({ length: total }, (_, i) => ({
      id: `${id}-${i}`,
      area: workGraphAreaStyle(['core', 'web', 'docs'][i % 3]!, ['core', 'web', 'docs']),
      category: workGraphAreaStyle(['code', 'docs'][i % 2]!, ['code', 'docs']),
      waiting: status !== 'done' && i >= done + 2,
    })),
  }));
  /**
   * F-033-T14: a skipped step with its reason and where it went, and steps carried from an earlier batch; B-075-T01:
   * six carried steps, whose ticks name the carry and stay on one row.
   */
  protected readonly movedBand: BatchBandItem = {
    id: 'q2-4',
    label: 'Q2·4',
    queue: 'Queue 2',
    done: 2,
    total: 8,
    hoursLeft: 6,
    status: 'running',
    steps: [
      { id: 'S-51', state: 'done' },
      {
        id: 'S-52',
        state: 'skipped',
        reason: 'waits on a design review',
        carriedTo: { id: 'q2-5', label: 'Q2·5' },
      },
      { id: 'S-38', state: 'todo', carriedFrom: { id: 'q2-3', label: 'Q2·3' } },
      { id: 'S-33', state: 'done', carriedFrom: { id: 'q2-3', label: 'Q2·3' } },
      { id: 'S-34', state: 'running', carriedFrom: { id: 'q2-3', label: 'Q2·3' } },
      { id: 'S-35', state: 'todo', carriedFrom: { id: 'q2-2', label: 'Q2·2' } },
      { id: 'S-36', state: 'todo', owner: 'decide', carriedFrom: { id: 'q2-2', label: 'Q2·2' } },
      { id: 'S-37', state: 'todo' },
    ],
  };
  // F-033-T34, F-033-T35: a past band, stacked with no step cards; its carried step says why it was skipped before.
  protected readonly pastBand: BatchBandItem = {
    ...this.movedBand,
    steps: this.movedBand.steps.map((s) =>
      s.id === 'S-38' ? { ...s, reason: 'context ran out' } : s,
    ),
  };
  protected readonly steppedBand: BatchBandItem = {
    id: 'b-5',
    label: 'A·5',
    queue: 'Queue A',
    done: 2,
    total: 5,
    hoursLeft: 6,
    status: 'running',
    steps: (
      [
        ['S-41', 'done', 'Draw the band'],
        ['S-42', 'done', 'Test the band'],
        ['S-43', 'running', 'Wire the river to the queue so every batch lands with its train'],
        ['S-44', 'todo', 'Check the colours', true],
        ['S-45', 'todo', 'Write the guide', false, true],
      ] as const
    ).map(([id, state, title, owner, waitsOnOwner]) => ({
      id,
      state,
      owner,
      waitsOnOwner,
      category: workGraphAreaStyle(owner ? 'docs' : 'code', ['code', 'docs']),
      card: {
        id,
        title,
        projectMark: '📡',
        projectLabel: 'Relay',
        categoryIcon: owner ? 'owner-check' : 'code',
        categoryLabel: owner ? 'Owner check' : 'Code',
        state: state === 'done' ? ('done' as const) : ('available' as const),
        stateWord: state === 'todo' ? 'to do' : state,
        // F-033-T33: the running step's long meta is cut with an ellipsis, its whole text in its tooltip.
        meta:
          state === 'running'
            ? 'code · from A·0 · skipped: waits on a design review by the owner · 2 h · 18:00'
            : '2 h · 18:00',
      },
    })),
  };
  /** F-074-T01: owner steps by kind, in a queue's step icons and in the pool. */
  protected readonly ownerKindBatches: readonly RiverBatch[] = [
    {
      id: 'ok-1',
      label: 'A·9',
      queue: 'Queue A',
      zone: 'queued',
      done: 1,
      total: 4,
      hoursLeft: 3,
      status: 'waiting',
      steps: [
        { id: 'S-71', state: 'done' },
        { id: 'S-72', state: 'todo', owner: 'do' },
        { id: 'S-73', state: 'todo', owner: 'decide' },
        { id: 'S-74', state: 'todo', owner: true },
      ],
    },
  ];
  protected readonly ownerKindBatchesIt: readonly RiverBatch[] = this.ownerKindBatches.map((b) => ({
    ...b,
    id: 'ok-it-1',
    queue: 'Coda A',
  }));
  protected readonly ownerKindPool: readonly RiverPoolGroup[] = [
    {
      id: 'ok-g',
      label: '~22:00 today',
      steps: [
        { id: 'S-75', title: 'Flash the relay', meta: '1 h', owner: 'do' },
        { id: 'S-76', title: 'Pick the relay name', meta: '0.5 h', owner: 'decide' },
        { id: 'S-77', title: 'Check the colours', meta: '1 h', owner: true },
      ],
    },
  ];
  protected readonly ownerKindPoolIt: readonly RiverPoolGroup[] = [
    {
      id: 'ok-g',
      label: '~22:00 oggi',
      steps: [
        { id: 'S-75', title: 'Aggiorna il relè', meta: '1 h', owner: 'do' },
        { id: 'S-76', title: 'Scegli il nome del relè', meta: '0.5 h', owner: 'decide' },
        { id: 'S-77', title: 'Controlla i colori', meta: '1 h', owner: true },
      ],
    },
  ];
  protected readonly riverQueueBatches: readonly RiverBatch[] = [
    {
      ...this.batchBands[1]!,
      id: 'q-1',
      queue: 'Queue A',
      zone: 'running',
      lands: 'lands with the next train',
    },
    { ...this.batchBands[3]!, id: 'q-2', queue: 'Queue C', zone: 'queued' },
  ];
  /** F-033-T17: a landing train with PR project/ID/title cells, CI jobs in every state, reruns and expected merge time. */
  protected readonly riverQueueTrains: readonly RiverTrain[] = [
    {
      id: 'qt-1',
      label: 'Train 5',
      state: 'running',
      reruns: 1,
      expectedMerge: 'expected ~16:55',
      prs: [
        {
          projectMark: '📡',
          projectLabel: 'Relay',
          label: '#51',
          title: 'Wire the packet parser',
          state: 'passed',
          href: '#river-pr-51',
          merged: false,
        },
        {
          projectMark: '🛰',
          projectLabel: 'Beacon',
          label: '#18',
          title: 'Calibrate the sweep',
          state: 'running',
        },
      ],
      jobs: [
        { name: 'Linux', state: 'passed' },
        { name: 'Browser', state: 'running' },
        { name: 'Windows', state: 'rerun' },
        { name: 'macOS', state: 'cancelled' },
        { name: 'Audit', state: 'queued' },
        { name: 'Smoke', state: 'failed', detail: 'packet.spec', href: '#river-job-smoke' },
      ],
    },
  ];
  protected readonly riverStacked = signal<readonly string[]>([]);
  protected toggleRiverStack(batch: string): void {
    this.riverStacked.update((list) =>
      list.includes(batch) ? list.filter((q) => q !== batch) : [...list, batch],
    );
  }
  /** F-033-T31: the mock's Queue B bands start stacked; each band's own toggle changes it. */
  protected readonly mockStacked = signal<readonly string[]>(['m-b7', 'm-b8']);
  protected toggleMockStack(batch: string): void {
    this.mockStacked.update((list) =>
      list.includes(batch) ? list.filter((q) => q !== batch) : [...list, batch],
    );
  }
  protected readonly riverBatches: readonly RiverBatch[] = [
    { ...this.batchBands[0]!, id: 'r-1', zone: 'past', train: 't-1' },
    // F-033-T28: a past batch in no train, under its day line after that day's train.
    {
      ...this.batchBands[0]!,
      id: 'r-8',
      label: 'A·0',
      queue: 'Queue A',
      zone: 'past',
      day: 'Tue 9 Dec',
    },
    { ...this.batchBands[1]!, id: 'r-2', zone: 'running' },
    { ...this.batchBands[2]!, id: 'r-3', zone: 'running', dependsOn: ['r-2'] },
    { ...this.batchBands[3]!, id: 'r-4', zone: 'queued', dependsOn: ['r-3'] },
    {
      ...this.batchBands[1]!,
      id: 'r-5',
      label: 'A·3',
      status: 'waiting',
      zone: 'future',
      dependsOn: ['r-2'],
    },
    {
      ...this.batchBands[2]!,
      id: 'r-6',
      label: 'B·3',
      status: 'waiting',
      zone: 'future',
    },
    {
      ...this.batchBands[1]!,
      id: 'r-7',
      label: 'A·4',
      status: 'waiting',
      zone: 'future',
    },
  ];
  protected readonly riverTrains: readonly RiverTrain[] = [
    {
      id: 't-1',
      label: 'Train 3',
      state: 'passed',
      landed: true,
      day: 'Tue 9 Dec',
      prs: [{ label: '#31', state: 'passed', merged: true }],
    },
    {
      id: 't-2',
      label: 'Train 4',
      state: 'running',
      prs: [
        { label: '#41', state: 'passed', href: '#river-pr-41', merged: true },
        { label: '#42', state: 'running', checksDone: 2, checksTotal: 5 },
        { label: '#43', state: 'failed' },
        { label: '#44', state: 'waiting' },
      ],
    },
  ];
  /** F-033-T12: the river with a what-if: one batch more, in a new Queue C. */
  protected readonly riverWhatIfBatches: readonly RiverBatch[] = [
    ...this.riverBatches,
    { ...this.batchBands[1]!, id: 'r-9', queue: 'Queue C', label: 'C·1', zone: 'running' },
  ];
  protected readonly riverPool: readonly RiverPoolGroup[] = [
    {
      id: 'g-1',
      label: '~22:00 today',
      steps: [
        {
          id: 'S-51',
          title: 'Write the river guide',
          projectMark: '📡',
          projectLabel: 'Relay',
          area: 'Docs',
          areaStyle: workGraphAreaStyle('docs', ['core', 'web', 'docs']),
          meta: '2 h',
          dependsOn: ['r-4'],
        },
        {
          id: 'S-52',
          title: 'Check the colours on a phone',
          projectMark: '📡',
          projectLabel: 'Relay',
          meta: '1 h',
          owner: true,
        },
      ],
    },
    {
      id: 'g-2',
      label: 'tomorrow ~01:00',
      day: 'Fri 12 Dec',
      // F-033-T16: a cross-queue line from Queue B into the pool
      steps: [
        { id: 'S-53', title: 'Ship the river', projectMark: '🛰', meta: '3 h', dependsOn: ['r-6'] },
      ],
    },
    { id: 'g-3', label: 'next week', day: 'Mon 15 Dec', count: 6 },
  ];
  /** F-033-T19 to F-033-T22: the river as NERV's approved mock draws it (NERV docs/design/river-v2/mock2-1440.png). */
  protected readonly mockTrains: readonly RiverTrain[] = [
    {
      id: 'mt-1471',
      label: 'Train #1471 · landed 19:40',
      state: 'passed',
      landed: true,
      day: 'Thu 11 Dec',
      prs: [
        { label: '#1469', state: 'passed', merged: true, title: 'Queue A batch 12' },
        { label: '#1470', state: 'passed', merged: true, title: 'Records' },
      ],
    },
    {
      id: 'mt-1478',
      label: 'Train #1478',
      state: 'running',
      started: '22:10',
      expectedMerge: 'about 22:40',
      prs: [
        {
          projectMark: '𖣂',
          label: '#1473',
          title: 'Queue B batch 6',
          state: 'passed',
          merged: true,
          href: '#river-pr-1473',
        },
        {
          projectMark: '𖣂',
          label: '#1476',
          title: 'Records',
          state: 'running',
          checksDone: 4,
          checksTotal: 6,
        },
        { projectMark: '𖣂', label: '#1477', title: 'Queue A batch 13', state: 'waiting' },
      ],
    },
  ];
  protected readonly mockBatches: readonly RiverBatch[] = [
    {
      id: 'm-a14',
      label: 'A·14',
      time: '21:30',
      day: 'Thu 11',
      queue: 'Queue A',
      zone: 'running',
      done: 3,
      total: 10,
      hoursLeft: 9,
      status: 'running',
      lands: 'lands with the next train',
      note: 'F-181-T13 now · F-170-T16 ~00:40',
      steps: (
        ['done', 'done', 'done', 'running', 'todo', 'todo', 'todo', 'todo', 'todo', 'todo'] as const
      ).map((state, i) => ({
        id: `F-181-T${10 + i}`,
        state,
        owner: i === 5,
        waitsOnOwner: i === 6,
        // F-033-T31: cards too, so the band's own Stack toggle can show them.
        card: {
          id: `F-181-T${10 + i}`,
          title: `River step ${i + 1}`,
          projectMark: '𖣂',
          projectLabel: 'NERV',
          owner: i === 5,
          stateWord:
            state === 'done'
              ? 'code · done'
              : state === 'running'
                ? 'code · runs now'
                : 'code · to do',
          meta: '1 h',
        },
      })),
    },
    {
      id: 'm-b7',
      label: 'B·7',
      time: '20:40',
      day: 'Thu 11',
      queue: 'Queue B',
      zone: 'running',
      done: 6,
      total: 10,
      hoursLeft: 5,
      status: 'running',
      lands: 'lands with the next train',
      steps: (
        [
          ['F-185-T01', 'done', 'Queue order'],
          ['F-185-T02', 'done', 'Queue names'],
          ['F-185-T03', 'done', 'Queue tabs'],
          ['F-185-T04', 'done', 'Queue runner'],
          ['F-185-T05', 'done', 'Queue limits'],
          ['F-185-T07', 'done', 'Queue colours'],
          [
            'F-185-T06',
            'running',
            'Queue heads read their runner',
            'code · runs now',
            '1.5 h · ~00:00',
          ],
          ['F-033-T07', 'todo', 'Landing zone with trains', 'docs · to do', '1 h · ~01:00'],
          ['F-171-T05', 'todo', 'Check the phone layout', 'owner check · to do', '0.5 h · ~01:30'],
          [
            'B-297-T02',
            'todo',
            'Index keeps the trains',
            'code · to do · waits on you',
            '1 h · ~03:00',
          ],
        ] as const
      ).map(([id, state, title, stateWord, meta]) => ({
        id,
        state,
        owner: id === 'F-171-T05',
        // F-033-T30: as the mock, each card's edge in its kind's colour: code blue, docs green, an owner check violet.
        category: {
          area: 'kind',
          colorSlot:
            id === 'F-171-T05'
              ? ('series-violet' as const)
              : id === 'F-033-T07'
                ? ('series-green' as const)
                : ('series-blue' as const),
          pattern: 'solid' as const,
        },
        card: {
          id,
          title,
          projectMark: '𖣂',
          projectLabel: 'NERV',
          owner: id === 'F-171-T05',
          stateWord: stateWord ?? 'done',
          meta: meta ?? '',
        },
      })),
    },
    {
      id: 'm-c1',
      label: 'C·1',
      start: Date.UTC(2026, 11, 12, 1),
      time: '01:00',
      day: 'Fri 12',
      queue: 'Queue C',
      zone: 'queued',
      done: 0,
      total: 8,
      hoursLeft: 12,
      status: 'waiting',
      steps: Array.from({ length: 8 }, (_, i) => ({
        id: `F-190-T0${i + 1}`,
        state: 'todo' as const,
      })),
    },
    {
      id: 'm-a15',
      label: 'A·15',
      start: Date.UTC(2026, 11, 12, 7, 30),
      time: '07:30',
      day: 'Fri 12',
      queue: 'Queue A',
      zone: 'queued',
      done: 0,
      total: 10,
      hoursLeft: 18,
      status: 'waiting',
      dependsOn: ['m-a14'],
      steps: Array.from({ length: 10 }, (_, i) => ({
        id: `F-191-T${10 + i}`,
        state: 'todo' as const,
      })),
    },
    {
      id: 'm-b8',
      label: 'B·8',
      start: Date.UTC(2026, 11, 12, 7, 30),
      time: '07:30',
      day: 'Fri 12',
      queue: 'Queue B',
      zone: 'queued',
      done: 0,
      total: 8,
      hoursLeft: 16,
      status: 'waiting',
      dependsOn: ['m-a14'],
      // F-033-T26: a queued band of a stacked queue folds its cards into "8 steps · 16 h".
      steps: Array.from({ length: 8 }, (_, i) => ({
        id: `F-192-T0${i + 1}`,
        state: 'todo' as const,
        card: {
          id: `F-192-T0${i + 1}`,
          title: `Queued step ${i + 1}`,
          projectMark: '𖣂',
          projectLabel: 'NERV',
          stateWord: 'code · to do',
          meta: '2 h',
        },
      })),
    },
  ];
  /** F-033-T37: the batches the train panel's train carries in the demo. */
  protected readonly mockTrainBatches = this.mockBatches.slice(0, 2);
  /** F-033-T22: the mock's pool: groups under estimate labels, a busy row, folded groups, owner steps. */
  protected readonly mockPool: readonly RiverPoolGroup[] = (() => {
    const areas = ['core', 'web', 'docs'];
    const chip = (id: string, meta: string, i: number, owner = false): RiverPoolStep => ({
      id,
      title: `Step ${id}`,
      projectMark: ['𖣂', '🧱', '🚦'][i % 3],
      projectLabel: ['NERV', 'Bricks', 'Coordinator'][i % 3],
      areaStyle: workGraphAreaStyle(areas[i % 3]!, areas),
      meta,
      owner,
    });
    return [
      {
        id: 'p-0330',
        label: '~03:30',
        steps: [
          chip('F-170-T10', '2 h', 0),
          chip('F-033-T08', '2.5 h', 1),
          chip('B-297-T01', '0.75 h', 2),
        ],
      },
      {
        id: 'p-0730',
        label: '~07:30',
        steps: [
          chip('F-170-T15', '2.75 h', 0),
          chip('F-185-T02', '1 h', 1),
          chip('F-171-T03', 'your check', 2, true),
        ],
      },
      {
        id: 'p-1400',
        label: '~14:00',
        steps: Array.from({ length: 12 }, (_, i) => chip(`F-164-T${50 + i}`, '1 h', i)),
      },
      {
        id: 'p-1000',
        label: '~10:00',
        day: 'Sat 13 Dec',
        steps: [
          chip('F-181-T14', '1 h', 0),
          chip('F-181-T16', '1 h', 1),
          chip('F-033-T11', '1 h', 2),
          chip('F-032-T06', '1 h', 0),
          chip('F-186-T05', 'your decision', 1, true),
          chip('B-160-T01', '1 h', 2),
        ],
      },
      { id: 'p-week', label: 'next week', count: 21, hours: 40 },
      { id: 'p-later', label: 'later', count: 64 },
    ];
  })();
  protected readonly riverParked: readonly RiverBlocker[] = [
    { id: 'S-61', title: 'Old idea', text: 'parked until January' },
  ];
  /** B-033: a project with no icon shows its name, or a letter, as the mark. */
  protected readonly stepCardRows: readonly StepCardItem[] = [
    {
      id: 'Alpha:F-001-T21',
      title: 'Wire the relay',
      projectMark: 'Alpha',
      projectLabel: 'Alpha',
      meta: '1 h',
    },
    {
      id: 'Beta:B-002-T01',
      title: 'Fix the sensor',
      projectMark: 'β',
      projectLabel: 'Beta',
      meta: '2 h',
    },
    // B-034: a long meta in a narrow row
    {
      id: 'Alpha:F-155-T05',
      title: 'Owner confirms the release notes',
      projectMark: 'Alpha',
      projectLabel: 'Alpha',
      meta: '1 h · ▶ running now · claimed · 15:18',
    },
  ];
  /** F-033-T29: one-line slot cards for the quiet card demo. */
  protected readonly slotCards: readonly (StepCardItem & { readonly time: string })[] = [
    { id: 'SL-1', title: 'Evening session', time: '19:00 · 2 h' },
    { id: 'SL-2', title: 'Night run', time: '23:00 · 6 h' },
  ];
  protected readonly stepCardItem: StepCardItem = {
    id: 'S-02',
    title: 'Build core',
    projectMark: '📡',
    projectLabel: 'Relay',
    area: 'Core',
    areaStyle: { area: 'Core', colorSlot: 'series-blue', pattern: 'stripe' },
    state: 'available',
    stateWord: 'available',
    rank: 2,
    meta: '3 h',
    start: '2026-12-07',
    end: '2026-12-10',
    critical: true,
    tone: 'accent',
    categoryIcon: 'code',
    categoryLabel: 'Code',
  };
  /** F-006-T12: an invented history, newest first: a feature branch forked and merged back every few commits. */
  protected readonly gitHistory: readonly GitCommit[] = (() => {
    const out: GitCommit[] = [];
    const authors = ['Robin Vale', 'Sam Okafor', 'Kit'];
    let head: string;
    const add = (subject: string, parents: string[]) => {
      const n = out.length;
      const hash = (0x1000000 + n * 7919).toString(16).padStart(7, '0') + 'abc';
      out.push({
        hash,
        parents,
        subject,
        author: authors[n % 3]!,
        date: `2026-${String(1 + (Math.floor(n / 180) % 12)).padStart(2, '0')}-${String(1 + (n % 28)).padStart(2, '0')}`,
      });
      return hash;
    };
    head = add('Start the relay project', []);
    for (let block = 1; block <= 250; block++) {
      const f1 = add(`Feature ${block}: first part`, [head]);
      const main = add(`Fix relay queue ${block}`, [head]);
      const f2 = add(`Feature ${block}: tests`, [f1]);
      head = add(`Merge feature ${block}`, [main, f2]);
      head = add(`Bump the relay to 0.${block}`, [head]);
      if (block % 25 === 0)
        out[out.length - 1] = {
          ...out[out.length - 1]!,
          refs: [{ name: `v0.${block}`, kind: 'tag' }],
        };
    }
    const newest = out[out.length - 1]!;
    out[out.length - 1] = {
      ...newest,
      refs: [
        { name: 'HEAD', kind: 'head' },
        { name: 'main', kind: 'branch' },
      ],
    };
    return out.reverse();
  })();
  protected readonly gitSelected = signal<string | null>(null);
  /** F-058-T01: an invented coding job: reads fold into one row, the failed test starts open. */
  protected readonly jobActions: readonly TimelineAction[] = [
    {
      id: 'j1',
      kind: 'thinking',
      title: 'Plan: add a queue column to the relay panel',
      time: '09:00',
    },
    { id: 'j2', kind: 'read', title: 'src/relay-panel.ts', time: '09:01' },
    { id: 'j3', kind: 'read', title: 'src/relay-queue.ts', time: '09:01' },
    { id: 'j4', kind: 'read', title: 'test/relay-panel.spec.ts', time: '09:01' },
    { id: 'j5', kind: 'search', title: 'queueDepth', result: '4 files', time: '09:02' },
    { id: 'j6', kind: 'edit', title: 'src/relay-panel.ts', result: '+18 −2', time: '09:04' },
    { id: 'j7', kind: 'run', title: 'npm test', result: 'exit 1', time: '09:05' },
    {
      id: 'j8',
      kind: 'test-fail',
      title: 'relay-panel.spec.ts',
      result: '12 passed, 1 failed',
      time: '09:05',
    },
    { id: 'j9', kind: 'edit', title: 'src/relay-panel.ts', result: '+1 −1', time: '09:06' },
    { id: 'j10', kind: 'test-pass', title: 'npm test', result: '13 passed', time: '09:07' },
    {
      id: 'j11',
      kind: 'commit',
      title: 'Relay panel: queue column',
      result: 'a1b2c3d',
      time: '09:08',
    },
    {
      id: 'j12',
      kind: 'pull-request',
      title: 'Relay panel: queue column',
      result: 'opened #42',
      time: '09:09',
    },
    {
      id: 'j13',
      kind: 'waiting',
      title: 'Owner check: the column reads well at 390 px',
      time: '09:10',
    },
  ];
  protected jobDetail(id: string): string {
    return id === 'j8'
      ? 'relay-panel.spec.ts › shows the queue depth\n  expected "4" to be "5"'
      : id === 'j7'
        ? '$ npm test\n  12 passed, 1 failed (exit 1)'
        : 'No details recorded.';
  }
  /** F-037-T02: three windows; each theme section keeps its own layout. */
  protected readonly windowLayouts = signal<Readonly<Record<string, readonly WindowRect[]>>>({});
  protected setWindowLayout(key: string, layout: readonly WindowRect[]): void {
    this.windowLayouts.update((all) => ({ ...all, [key]: layout }));
  }
  protected readonly windowStart: readonly WindowRect[] = [
    { id: 'build', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'tests', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'notes', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ];
  /** F-043-T02: invented part files in public/models, and bytes that are no model. */
  protected readonly partOptions: readonly SelectOption[] = [
    { value: 'bracket.stl', label: 'Bracket (STL)' },
    { value: 'pyramid.3mf', label: 'Pyramid (3MF)' },
    { value: 'tetra.glb', label: 'Tetrahedron (GLB)' },
  ];
  protected readonly modelFile = signal('bracket.stl');
  protected readonly modelData = signal<ArrayBuffer | null>(null);
  protected readonly brokenModel = new Uint8Array([98, 114, 111, 107, 101, 110]).buffer;
  private readonly modelLoad = effect(() => {
    const file = this.modelFile();
    void fetch(`models/${file}`)
      .then((r) => r.arrayBuffer())
      .then((bytes) => {
        if (this.modelFile() === file) this.modelData.set(bytes);
      })
      // No server behind the page (the unit tests): the viewer stays empty.
      .catch(() => undefined);
  });
  /** F-037-T01: each theme's terminal starts with invented output in the ANSI colours. */
  private readonly terminals = viewChildren(BxTerminal);
  protected readonly terminalSize = signal('');
  private readonly terminalDemo = effect(() => {
    for (const t of this.terminals())
      void t.write(
        'relay@base:~$ npm test\r\n\x1b[32m✓\x1b[0m 42 passed  \x1b[31m✗\x1b[0m 1 failed  \x1b[33m! 2 skipped\x1b[0m\r\n' +
          '\x1b[34mblue\x1b[0m \x1b[35mmagenta\x1b[0m \x1b[36mcyan\x1b[0m \x1b[1mbold\x1b[0m\r\nrelay@base:~$ ',
      );
  });
  /** F-057-T01: invented usage samples, oldest first; a null is a missed sample. */
  protected readonly sparkCpu: readonly (number | null)[] = [
    12,
    18,
    15,
    40,
    62,
    55,
    null,
    38,
    30,
    44,
    71,
    66,
    48,
    35,
    22,
    28,
  ];
  protected readonly sparkMemory: readonly number[] = [
    52, 53, 53, 55, 58, 58, 60, 61, 61, 63, 66, 68, 69, 70, 72, 74,
  ];
  protected readonly workGraphNodes: readonly WorkGraphNode[] = [
    {
      id: 'S-01',
      label: 'Design contract',
      rank: 1,
      remainingHours: 0,
      actualHours: 1,
      slack: null,
      state: 'done',
      critical: false,
      waiting: 'to verify',
    },
    {
      id: 'S-02',
      label: 'Build core',
      rank: 2,
      remainingHours: 3,
      actualHours: null,
      slack: 0,
      state: 'available',
      critical: true,
    },
    {
      id: 'S-03',
      label: 'Write guide',
      rank: 3,
      remainingHours: 1,
      actualHours: null,
      slack: 2,
      state: 'available',
      critical: false,
    },
    {
      id: 'S-04',
      label: 'Owner check',
      rank: 4,
      remainingHours: 0.5,
      actualHours: null,
      slack: 0,
      state: 'locked',
      critical: true,
    },
  ];
  /**
   * F-017-T16: who runs each step (lane) and which queue, for the Matrix by lane and the queue marks.
   * B-021-T01: with project, area and category, so the List layout's step-card rows show them.
   */
  protected readonly workGraphLaneNodes: readonly WorkGraphNode[] = [
    {
      id: 'L-01',
      project: 'Relay',
      projectIcon: '🛰',
      area: 'Parser',
      categoryIcon: 'code',
      categoryLabel: 'Code',
      label: 'Port the parser',
      rank: 1,
      remainingHours: 2,
      actualHours: null,
      slack: null,
      state: 'available',
      critical: false,
      lane: 'agent',
      queue: 'Q1',
    },
    {
      id: 'L-02',
      project: 'Relay',
      projectIcon: '🛰',
      area: 'Parser',
      categoryIcon: 'code',
      categoryLabel: 'Code',
      label: 'Long test run',
      rank: 2,
      remainingHours: 6,
      actualHours: null,
      slack: null,
      state: 'locked',
      critical: false,
      lane: 'night',
      queue: 'Q2',
    },
    {
      id: 'L-03',
      project: 'Relay',
      projectIcon: '🛰',
      area: 'Look',
      categoryIcon: 'docs',
      categoryLabel: 'Docs',
      label: 'Pick a colour',
      rank: 3,
      remainingHours: 0.5,
      actualHours: null,
      slack: null,
      state: 'available',
      critical: false,
      lane: 'owner',
    },
    {
      id: 'L-04',
      project: 'Relay',
      projectIcon: '🛰',
      area: 'Docs',
      categoryIcon: 'docs',
      categoryLabel: 'Docs',
      label: 'Write the guide',
      rank: 4,
      remainingHours: 1,
      actualHours: null,
      slack: null,
      state: 'done',
      critical: false,
      lane: 'agent',
      queue: 'Q1',
    },
  ];
  protected readonly workGraphEdges: readonly WorkGraphEdge[] = [
    { from: 'S-01', to: 'S-02', critical: false },
    { from: 'S-01', to: 'S-03', critical: false },
    { from: 'S-02', to: 'S-04', critical: true },
    { from: 'S-03', to: 'S-04', critical: false },
  ];
  protected readonly sortableItems = signal<readonly SortableItem[]>([
    { id: 'survey', label: 'Site survey', detail: 'roof access and power' },
    { id: 'mount', label: 'Mount antenna', detail: 'mast and bracket' },
    { id: 'cable', label: 'Run cable', detail: 'shielded, grounded' },
    { id: 'test', label: 'Test link' },
  ]);
  protected readonly sortableOrder = signal<readonly string[]>([]);
  /** F-064-T02: the app header sample's brand and links; the selected one becomes current. */
  protected readonly appHeaderBrand: AppHeaderLink = { id: 'home', label: 'Atlas', href: '#home' };
  protected readonly appHeaderLinks: readonly AppHeaderLink[] = [
    { id: 'places', label: 'Places', href: '#places' },
    { id: 'trips', label: 'Trips', href: '#trips' },
  ];
  protected readonly appHeaderCurrent = signal('places');
  /** F-007-T04: a day's stops with a Remove action on each row (Hobo's trip days). */
  protected readonly tripStops = signal<readonly SortableItem[]>([
    { id: 'harbour', label: 'Old harbour', detail: '09:00' },
    { id: 'market', label: 'Covered market', detail: '11:30' },
    { id: 'tower', label: 'Clock tower' },
  ]);
  protected readonly workGraphSelected = signal<readonly string[]>([]);
  protected readonly workGraphEvent = signal('');
  protected readonly ganttSelected = signal('');
  protected readonly ganttItems: GanttItem[] = [
    {
      id: 'G-01',
      label: 'Core tokens',
      group: 'Library',
      // F-029-T03: an instant with its time; the Day view places it at 09:00, the others on its day.
      start: '2026-12-07T09:00',
      end: '2026-12-10',
      tone: 'accent',
      // F-029-T02: a compact row: an icon and a short label on the left, the full text in the bar's details.
      icon: 'check',
      short: 'G-01',
      detail: 'Core tokens for every theme, with their contrast checks',
    },
    {
      id: 'G-02',
      // F-029-T02: a title longer than its bar: the bar shows a placeholder, the details the whole title.
      label: 'Weekend build: the catalogue, the package and the release notes for every theme',
      group: 'Library',
      start: '2026-12-12',
      end: '2026-12-14',
      tone: 'ok',
      icon: '🧱',
      short: 'G-02',
    },
    { id: 'G-03', label: 'Guide review', group: 'Docs', start: '2026-12-15', end: '2026-12-18' },
  ];
  // F-029-T05: the confirmed order, the draft a move makes, and what the draft moved.
  protected readonly ganttConfirmed = signal<readonly GanttItem[]>(this.ganttItems);
  protected readonly ganttDraft = signal<readonly GanttItem[] | null>(null);
  protected readonly ganttMoved = signal<readonly string[]>([]);
  protected readonly moveGanttItem = moveGanttItem;
  protected readonly moveGanttGroup = moveGanttGroup;
  protected ganttMove<M>(
    apply: (items: readonly GanttItem[], move: M) => GanttItem[],
    move: M,
    key: string,
  ): void {
    this.ganttDraft.set(apply(this.ganttDraft() ?? this.ganttConfirmed(), move));
    this.ganttMoved.update((keys) => (keys.includes(key) ? keys : [...keys, key]));
  }
  protected ganttConfirm(): void {
    this.ganttConfirmed.set(this.ganttDraft() ?? this.ganttConfirmed());
    this.ganttDiscard();
  }
  protected ganttDiscard(): void {
    this.ganttDraft.set(null);
    this.ganttMoved.set([]);
  }
  // F-029-T04: the work graph's area order: Library takes the second colour, Docs the first colour striped.
  protected readonly ganttAreas = [
    'Tokens',
    'Library',
    'Themes',
    'Icons',
    'Forms',
    'Charts',
    'Docs',
  ];
  // F-029-T12: the Gantt in Italian, and a queue row (a key in no areaOrder) beside an area row.
  protected readonly ganttItalian: Partial<GanttLabels> = {
    zoomLevels: {
      day: 'Giorno',
      week: 'Settimana',
      month: 'Mese',
      '3m': '3 mesi',
      '6m': '6 mesi',
      all: 'Tutto',
    },
    zoom: 'ingrandimento',
    navigation: 'navigazione',
    view: 'vista',
    timeline: 'Cronologia',
    table: 'Tabella',
    axis: 'Gruppo / Voce',
    group: 'Gruppo',
    item: 'Voce',
    start: 'Inizio',
    end: 'Fine',
  };
  protected readonly ganttItalianNav: Partial<GanttNavLabels> = {
    previous: 'Precedente',
    today: 'Oggi',
    next: 'Successivo',
  };
  protected readonly ganttItalianItems: GanttItem[] = [
    {
      id: 'G-11',
      label: 'Gettoni di base',
      group: 'Library',
      groupLabel: 'Libreria',
      start: '2026-12-07T09:00',
      end: '2026-12-10',
    },
    {
      id: 'G-12',
      label: 'Revisione della guida',
      group: 'Q1',
      groupLabel: 'Coda 1',
      colorKey: 'Docs',
      start: '2026-12-11',
      end: '2026-12-14',
    },
  ];
  protected readonly ganttMarkers: GanttMarker[] = [
    { id: 'M-1', label: 'Beta', date: '2026-12-14', kind: 'milestone' },
    { id: 'M-2', label: 'Launch', date: '2026-12-18', kind: 'goal' },
  ];
  protected readonly calendarSessions = signal<CalendarSession[]>([
    {
      id: 'SES-1',
      date: '2026-12-07',
      label: 'Owner check',
      items: ['F-01', 'F-02'],
      time: { start: '19:00', end: '20:30' },
    },
    {
      id: 'SES-2',
      date: '2026-12-13',
      label: 'Session · 90 min · F-05 · Check the relay antenna, F-06 · Label the spare cables',
      items: [
        {
          id: 'I-1',
          icon: '📡',
          title: 'Review the contract',
          duration: '45 min',
          description: 'Read the draft and mark the open points before the call',
        },
      ],
    },
  ]);
  protected readonly calendarEvent = signal('');
  /** F-033-T23: the mock planner's two layers, shown or hidden by its toggles. */
  protected readonly mockNights = signal(true);
  protected readonly mockMe = signal(true);
  protected readonly calendarNightSlots: CalendarNightSlot[] = [
    {
      id: 'N-1',
      date: '2026-12-08',
      items: ['F-03'],
      hours: 4,
      model: 'gemma4:12b',
      time: { start: '23:00', end: '05:00' },
    },
    {
      id: 'N-2',
      date: '2026-12-13',
      items: [
        'F-07 · Rebuild the search index',
        { id: 'I-2', title: 'Sort the parts list' },
        // F-029-T14: a draft waiting for Confirm, dashed and said in words.
        { id: 'I-3', title: 'Tidy the logs', duration: '1 h', draft: true },
      ],
      hours: 6,
      model: 'gemma4:12b',
      free: 2,
    },
  ];
  /** F-029-T14: a night with a draft step and a confirmed one, in Italian. */
  protected readonly calendarDraftsIt: CalendarNightSlot[] = [
    {
      id: 'IT-N1',
      date: '2026-12-09',
      items: [
        { id: 'IT-1', title: 'Riordina i log', duration: '1 h', draft: true },
        { id: 'IT-2', title: "Ricostruisci l'indice" },
      ],
      hours: 4,
      model: 'locale',
    },
  ];
  protected readonly calendarMarks = signal<readonly CalendarDayMark[]>([
    { date: '2026-12-08', kind: 'holiday', label: 'Immaculate Conception' },
    { date: '2026-12-12', kind: 'off' },
  ]);
  /** The host saves a day toggle: the mark is added, or removed when the day has it. */
  protected toggleCalendarMark(ev: { date: string; kind: CalendarMarkKind }): void {
    this.calendarMarks.update((marks) =>
      marks.some((m) => m.date === ev.date && m.kind === ev.kind)
        ? marks.filter((m) => !(m.date === ev.date && m.kind === ev.kind))
        : [...marks, { date: ev.date, kind: ev.kind }],
    );
  }
  protected moveCalendarSession(ev: { id: string; date: string }): void {
    this.calendarSessions.update((list) =>
      list.map((s) => (s.id === ev.id ? { ...s, date: ev.date } : s)),
    );
  }
  protected readonly workGraphVisible = signal<readonly string[]>([]);
  protected readonly workGraphLines = signal<'gaps' | 'under'>('gaps');
  protected readonly workGraphShape = signal<'rounded' | 'square'>('rounded');
  protected readonly workGraphToVerify = signal(true);
  protected readonly workGraphBoardEvent = signal('');
  /** F-017-T23: the hours left of a board head's or folded cell's steps. */
  protected workGraphHours(nodes: readonly WorkGraphNode[]): number {
    return nodes.reduce((sum, n) => sum + (n.remainingHours ?? 0), 0);
  }
  /** F-017-T27: a host's Graph: ids with their project, short names, long titles, an order line. */
  protected readonly workGraphSittingNodes: readonly WorkGraphNode[] = [
    [
      'F-001-T01',
      'Invented step number one with a title long enough to wrap on three lines of the card',
    ],
    ['F-001-T02', 'Invented step number two with a title long enough to wrap'],
    ['F-001-T03', 'Invented step three'],
  ].map(([id, label], i) => ({
    id: `alpha:${id}`,
    shortName: id,
    label,
    rank: i + 1,
    remainingHours: i + 1,
    actualHours: null,
    slack: null,
    state: i === 2 ? 'locked' : 'available',
    critical: false,
  }));
  protected readonly workGraphSittingEdges: readonly WorkGraphEdge[] = [
    { from: 'alpha:F-001-T01', to: 'alpha:F-001-T02', kind: 'flow' },
    { from: 'alpha:F-001-T02', to: 'alpha:F-001-T03' },
  ];
  protected readonly workGraphToneNodes: readonly WorkGraphNode[] = [
    ['start', 'Start', 'Leave the hangar', 12, 12, 'done'],
    ['apartment', 'Apartment', 'Stop at the apartment', 276, 12, 'done'],
    ['debrief', 'Debrief', 'Write the debrief', 540, 12, 'available'],
    ['plug', 'Entry plug', 'Board the entry plug', 12, 156, 'locked'],
    ['cages', 'Cages', 'Open the cages', 276, 156, 'locked'],
    ['archive', 'Archive', 'File the report', 540, 156, 'locked'],
  ].map(([id, shortName, label, x, y, state], i) => ({
    id: id as string,
    shortName: shortName as string,
    label: label as string,
    rank: i + 1,
    remainingHours: null,
    actualHours: null,
    slack: null,
    state: state as WorkGraphNode['state'],
    critical: false,
    x: x as number,
    y: y as number,
  }));
  protected readonly workGraphToneEdges: readonly WorkGraphEdge[] = [
    { from: 'start', to: 'apartment', tone: 'ok' },
    { from: 'apartment', to: 'debrief', tone: 'decision' },
    { from: 'start', to: 'plug', tone: 'dim' },
    { from: 'plug', to: 'cages', tone: 'faded' },
    { from: 'cages', to: 'debrief', tone: 'faded' },
    { from: 'debrief', to: 'archive' },
  ];
  protected readonly workGraphSizeBy = signal<WorkGraphTreemapSizeBy>('hours');
  protected readonly workGraphFold = signal<WorkGraphMatrixFold>({ rows: [], columns: [] });
  /** F-017-T24: steps across two projects and their areas, for the drilled treemap. */
  protected readonly workGraphDrillNodes: readonly WorkGraphNode[] = [
    ['D-01', 'Draft the form', 'Relay', 'ui', 3],
    ['D-02', 'Check the import', 'Relay', 'core', 2],
    ['D-03', 'Name the colours', 'Relay', 'ui', 1],
    ['D-04', 'Write the help page', 'Beacon', 'docs', 2],
    ['D-05', 'Sort the list', 'Beacon', 'core', 1],
  ].map(([id, label, project, area, hours], i) => ({
    id: id as string,
    label: label as string,
    rank: i + 1,
    remainingHours: hours as number,
    actualHours: null,
    slack: null,
    state: 'available',
    critical: false,
    project: project as string,
    area: area as string,
  }));
  protected readonly workGraphBoardNodes: readonly WorkGraphNode[] = [
    ['K-01', 'Draft the form', 'ui', 'in-progress', 3, 'Code'],
    ['K-02', 'Check the import', 'core', 'in-pr', 1, 'Code'],
    ['K-03', 'Name the colours', 'ui', 'planned', 2, 'Design'],
    ['K-04', 'Write the help page', 'docs', 'planned', 1, 'Docs'],
    ['K-06', 'Merge the parser', 'core', 'to-verify', 0.5, 'Code'],
    ['K-05', 'Sort the list', 'core', 'done', 1, 'Code'],
  ].map(([id, label, area, kanban, hours, category], i) => ({
    id: id as string,
    label: label as string,
    rank: i + 1,
    remainingHours: hours as number,
    actualHours: null,
    slack: null,
    state: kanban === 'done' ? 'done' : 'available',
    critical: false,
    area: area as string,
    kanban: kanban as WorkGraphKanbanColumn,
    categoryLabel: category as string,
    categoryIcon: { Code: 'code', Design: 'area', Docs: 'docs' }[category as string],
  }));
  protected readonly workGraphItalian: Partial<WorkGraphLabels> = {
    graph: 'Grafo',
    textList: 'Elenco',
    view: '(vista)',
    lineFrom: 'Linea da',
    lineTo: 'a',
    dependsOn: 'Dipende da',
    unlocks: 'Sblocca',
    critical: 'critico',
    slack: 'di margine',
    cycle: 'Ciclo di dipendenze',
    done: 'fatto',
    available: 'pronto',
    locked: 'in attesa',
    blocked: 'bloccato',
    needs: 'serve',
    waits: 'attende',
  };
  protected readonly workGraphFocus = signal<string | null>(null);
  /** The focused card's upstream and downstream are its lineage; every other card is dimmed. */
  protected readonly workGraphLineage = computed(() => {
    const focus = this.workGraphFocus();
    if (!focus) return {};
    const lineage = new Set([focus]);
    for (const dir of ['from', 'to'] as const) {
      const other = dir === 'from' ? 'to' : 'from';
      const queue = [focus];
      for (let id = queue.pop(); id; id = queue.pop()) {
        for (const e of this.workGraphEdges) {
          if (e[other] === id && !lineage.has(e[dir])) {
            lineage.add(e[dir]);
            queue.push(e[dir]);
          }
        }
      }
    }
    return Object.fromEntries(
      this.workGraphNodes.map((n) => [n.id, lineage.has(n.id) ? 'lineage' : 'dim']),
    ) as Record<string, WorkGraphHighlight>;
  });
  /** Opening another theme's sheet closes this one; its late `closed` must not clear the new one. */
  protected closeSideSheet(key: string): void {
    if (this.sideSheet()?.key === key) this.sideSheet.set(null);
  }

  protected toggleWorkGraph(id: string): void {
    this.workGraphSelected.update((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
  }
  /** The lasso replaces the selection, or adds to it with Shift. */
  protected lassoWorkGraph(ev: { ids: readonly string[]; add: boolean }): void {
    this.workGraphSelected.update((ids) => (ev.add ? [...new Set([...ids, ...ev.ids])] : ev.ids));
    this.workGraphEvent.set(`lassoSelect: ${ev.ids.join(', ')}${ev.add ? ' (add)' : ''}`);
  }
  protected readonly listRow = signal('');
  protected readonly demoTab = signal('status');
  protected readonly demoLanguage = signal('en');
  /** F-056-T02: 🗿 Clay's drawing tools, named in the language the switch above picks. */
  protected readonly demoTools = computed<readonly PaletteTool[]>(() => {
    const it = this.demoLanguage() === 'it';
    return [
      { id: 'select', icon: 'pointer', label: it ? 'Seleziona' : 'Select', shortcut: 'V' },
      { id: 'line', icon: 'line', label: it ? 'Linea' : 'Line', shortcut: 'L' },
      { id: 'arrow', icon: 'arrow', label: it ? 'Freccia' : 'Arrow', shortcut: 'A' },
      { id: 'rectangle', icon: 'rectangle', label: it ? 'Rettangolo' : 'Rectangle', shortcut: 'R' },
      { id: 'ellipse', icon: 'ellipse', label: it ? 'Ellisse' : 'Ellipse', shortcut: 'O' },
      { id: 'text', icon: 'text', label: it ? 'Testo' : 'Text', shortcut: 'T' },
      { id: 'lasso', icon: 'lasso', label: 'Lasso', shortcut: 'Q' },
      { id: 'pan', icon: 'pan', label: it ? 'Sposta la vista' : 'Pan', shortcut: 'H' },
      { id: 'zoom', icon: 'zoom', label: 'Zoom', shortcut: 'Z' },
    ];
  });
  protected readonly demoTool = signal('select');
  /** F-009-T04: the nav bar sample's routes, in English or Italian. */
  protected readonly navItems = computed<readonly NavBarItem[]>(() =>
    this.demoLanguage() === 'it'
      ? [
          { href: '#flights', icon: 'list', label: 'Voli' },
          { href: '#calendar', icon: 'calendar', label: 'Calendario' },
          { href: '#chat', icon: 'chat', label: 'Messaggi' },
        ]
      : [
          { href: '#flights', icon: 'list', label: 'Flights' },
          { href: '#calendar', icon: 'calendar', label: 'Calendar' },
          { href: '#chat', icon: 'chat', label: 'Messages' },
        ],
  );
  protected readonly navCurrent = signal('#flights');
  protected readonly openDialog = signal<string | null>(null);
  protected readonly sideRelays = ['Relay north', 'Relay south'];
  protected readonly sideSheet = signal<{ key: string; relay: string } | null>(null);
  /** F-006-T26: the open sheet's width, as the sheet tells it. */
  protected readonly sideSheetWidth = signal<number | null>(null);
  protected readonly timedToast = signal<string | null>(null);
  protected readonly approval = signal('');
  protected readonly emptyAction = signal('');
  protected readonly tableColumns: readonly TableColumn[] = [
    { id: 'name', label: 'Relay', sortable: true },
    { id: 'channel', label: 'Channel', hint: 'The radio channel it listens on' },
    {
      id: 'queue',
      label: 'Queue',
      sortable: true,
      align: 'end',
      hint: 'Messages waiting to be sent',
    },
  ];
  protected readonly tableFilters: readonly FilterDefinition[] = [
    { id: 'q', kind: 'text', label: 'Search relays', placeholder: 'Type a relay name' },
    {
      id: 'channel',
      kind: 'select',
      label: 'Channel',
      options: [
        { value: '', label: 'All channels' },
        { value: 'ch-1', label: 'Primary channel' },
        { value: 'ch-2', label: 'Backup channel' },
      ],
    },
  ];
  protected readonly filterValues = signal<Readonly<Record<string, string>>>({});
  protected readonly tableRows = computed(() => {
    const q = (this.filterValues()['q'] ?? '').trim().toLowerCase();
    const channel = this.filterValues()['channel'] ?? '';
    return TABLE_ROWS.filter(
      (row) =>
        (!q ||
          String(row.cells['name'] ?? '')
            .toLowerCase()
            .includes(q)) &&
        (!channel || row.cells['channel'] === channel),
    );
  });
  /** F-006-T10: the file tree demo; src loads its children when first opened, as a host would. */
  protected readonly fileTree = signal<readonly FileTreeEntry[]>([
    { path: 'src', name: 'src', kind: 'folder' },
    {
      path: 'docs',
      name: 'docs',
      kind: 'folder',
      children: [{ path: 'docs/guide.md', name: 'guide.md', kind: 'file' }],
    },
    { path: 'README.md', name: 'README.md', kind: 'file' },
  ]);
  protected readonly fileTreeOpen = signal<Record<string, readonly string[]>>({});
  protected readonly fileTreeSelected = signal('');
  protected setFileTreeOpen(key: string, open: readonly string[]): void {
    this.fileTreeOpen.update((all) => ({ ...all, [key]: open }));
  }
  protected loadFolder(path: string): void {
    this.fileTree.update((list) =>
      list.map((e) =>
        e.path === path && !e.children
          ? {
              ...e,
              children: [
                { path: 'src/app', name: 'app', kind: 'folder', children: [] },
                { path: 'src/main.ts', name: 'main.ts', kind: 'file' },
                {
                  path: 'src/station-weather-forecast-adapter.service.ts',
                  name: 'station-weather-forecast-adapter.service.ts',
                  kind: 'file',
                },
              ],
            }
          : e,
      ),
    );
  }
  /**
   * F-006-T16: a first-column icon opens the row panel of an expandable row. F-044-T01: an area cell's colour square,
   * from a slot (Radio) or, F-044-T02, any colour token (Mast). F-042-T02: Relay's icon cell takes a chart tone.
   * F-003-T08: "Checked" is a day in words, sorted by each row's sort value, so 1 Jan comes after 11 Dec.
   * F-044-T05: "Due" is a coarse range with the full dates in its tooltip and hidden line; Relay's end waits on a
   * check, a mark named in the cell.
   */
  /** F-044-T06: icon heads, their names and hints in a tooltip, mark columns centred. */
  protected readonly healthColumns: readonly TableColumn[] = [
    { id: 'project', label: 'Project', sortable: true },
    {
      id: 'rules',
      label: 'Keep the rules working',
      hint: "Whether the project's rules and checks still catch what they should",
      icon: 'check',
      align: 'center',
      sortable: true,
    },
    { id: 'ci', label: 'CI', hint: 'The last run on main', icon: '⚙', align: 'center' },
  ];
  protected readonly healthColumnsIt: readonly TableColumn[] = [
    { id: 'project', label: 'Progetto', sortable: true },
    {
      id: 'rules',
      label: 'Regole funzionanti',
      hint: 'Se le regole e i controlli del progetto colgono ancora ciò che devono',
      icon: 'check',
      align: 'center',
      sortable: true,
    },
    { id: 'ci', label: 'CI', hint: "L'ultima esecuzione su main", icon: '⚙', align: 'center' },
  ];
  protected readonly healthRows: readonly TableRow[] = [
    {
      id: 'relay',
      cells: {
        project: 'Relay',
        rules: { kind: 'mark', state: 'overdue', label: 'No' },
        ci: { kind: 'mark', state: 'fine', label: 'Green' },
      },
    },
    {
      id: 'antenna',
      cells: {
        project: 'Antenna',
        rules: { kind: 'mark', state: 'fine', label: 'Yes' },
        ci: { kind: 'mark', state: 'due', label: 'Running' },
      },
    },
  ];
  protected readonly healthRowsIt: readonly TableRow[] = [
    {
      id: 'relay',
      cells: {
        project: 'Relay',
        rules: { kind: 'mark', state: 'overdue', label: 'No' },
        ci: { kind: 'mark', state: 'fine', label: 'Verde' },
      },
    },
    {
      id: 'antenna',
      cells: {
        project: 'Antenna',
        rules: { kind: 'mark', state: 'fine', label: 'Sì' },
        ci: { kind: 'mark', state: 'due', label: 'In corso' },
      },
    },
  ];
  /** F-044-T07: the selected health row per theme section, chosen by a click on its first cell. */
  protected readonly healthSelected = signal<Readonly<Record<string, string>>>({});
  protected selectHealth(key: string, id: string): void {
    this.healthSelected.update((all) => ({ ...all, [key]: id }));
  }
  protected readonly projectColumns: readonly TableColumn[] = [
    { id: 'project', label: 'Project' },
    { id: 'area', label: 'Area' },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'checked', label: 'Checked', sortable: true },
    { id: 'due', label: 'Due', sortable: true },
  ];
  protected readonly projectRows: readonly TableRow[] = [
    {
      id: 'relay',
      expandable: true,
      cells: {
        project: { kind: 'icon', icon: '🛰', name: 'Relay', tone: 'violet' },
        area: { kind: 'area', label: 'Radio', colorSlot: 'series-blue' },
        steps: '3',
        checked: '1 Jan',
        due: {
          kind: 'text',
          label: 'late Dec – early Jan',
          hint: '28 Dec 2026 – 3 Jan 2027, 7 days',
          marks: [{ glyph: '⧗', name: 'end waits on a check' }],
        },
      },
      sort: { checked: '2027-01-01', due: '2026-12-28' },
    },
    {
      id: 'antenna',
      cells: {
        project: { kind: 'icon', icon: '📡', name: 'Antenna' },
        area: { kind: 'area', label: 'Mast', colorToken: '--bx-warn' },
        steps: '1',
        checked: '11 Dec',
        due: { kind: 'text', label: 'mid Dec', hint: '15 Dec – 17 Dec 2026, 3 days' },
      },
      sort: { checked: '2026-12-11', due: '2026-12-15' },
    },
  ];
  /**
   * B-046-T01: short cells (ID with its icon, count, day, state, actions) stay on one line; only Title wraps.
   * B-047-T01: the rows come in the host's order, shown and sortable in the # column, the default sort.
   * F-044-T04: each action shows a short word and names its record for screen readers ("Open F-141").
   */
  protected readonly recordColumns: readonly TableColumn[] = [
    { id: 'rank', label: '#', order: true, align: 'end' },
    { id: 'id', label: 'ID', sortable: true },
    { id: 'title', label: 'Title', wrap: true, sortable: true },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'updated', label: 'Updated', sortable: true },
    { id: 'state', label: 'State' },
    { id: 'act', label: 'Actions' },
  ];
  protected readonly recordRows: readonly TableRow[] = [
    [
      'F-141',
      'Relay health panel with the last reply of every relay and its queue',
      '4 of 5 steps',
      '13 Dec',
      '2026-12-13',
      'Open',
    ],
    [
      'B-012',
      'Antenna list breaks under a long name',
      '1 of 1 steps',
      '2 Dec',
      '2026-12-02',
      'Done',
    ],
    [
      'F-090',
      'Night schedule for the mast lights, with a quiet hour per weekday and a manual override',
      '0 of 3 steps',
      '1 Jan',
      '2027-01-01',
      'Waiting',
    ],
  ].map(([id, title, steps, updated, day, state], i) => ({
    id: id!,
    cells: {
      rank: String(i + 1),
      id: '🛰 ' + id,
      title: title!,
      steps: steps!,
      updated: updated!,
      state: state!,
      act: {
        kind: 'actions',
        actions: [
          { id: 'open', label: 'Open', name: `Open ${id}` },
          { id: 'check', label: 'Check', name: `Check ${id}` },
        ],
      },
    },
    sort: { updated: day! },
  }));
  /**
   * F-003-T09: group rows that fold the rows under them; folds kept per theme, with Expand all and Collapse all.
   * F-044-T03: a meter cell shows the steps done as a bar beside its number, on group rows too.
   */
  protected readonly groupColumns: readonly TableColumn[] = [
    { id: 'area', label: 'Area', sortable: true },
    { id: 'steps', label: 'Steps', sortable: true, align: 'end' },
    { id: 'done', label: 'Done', sortable: true },
  ];
  protected readonly groupRows: readonly TableRow[] = [
    {
      id: 'group:build',
      cells: {
        area: 'Build',
        steps: '7',
        done: { kind: 'meter', value: 43, max: 100, label: '43 %', words: 'Build: 3 of 7 done' },
      },
    },
    {
      id: 'web',
      group: 'group:build',
      cells: {
        area: { kind: 'area', label: 'Web', colorSlot: 'series-blue' },
        steps: '4',
        done: { kind: 'meter', value: 50, max: 100, label: '50 %', words: 'Web: 2 of 4 done' },
      },
    },
    {
      id: 'core',
      group: 'group:build',
      cells: {
        area: { kind: 'area', label: 'Core', colorSlot: 'series-orange' },
        steps: '3',
        done: { kind: 'meter', value: 33, max: 100, label: '33 %', words: 'Core: 1 of 3 done' },
      },
    },
    {
      id: 'group:run',
      cells: {
        area: 'Run',
        steps: '2',
        done: { kind: 'meter', value: 100, max: 100, label: '100 %', words: 'Run: 2 of 2 done' },
      },
    },
    {
      id: 'ops',
      group: 'group:run',
      cells: {
        area: { kind: 'area', label: 'Ops', colorSlot: 'series-green' },
        steps: '2',
        done: { kind: 'meter', value: 100, max: 100, label: '100 %', words: 'Ops: 2 of 2 done' },
      },
    },
  ];
  protected readonly groupIds: readonly string[] = ['group:build', 'group:run'];
  /** B-071-T01: subtotal rows leave their first cell empty; the fold is named from the area column or `groupLabel`. */
  protected readonly subtotalColumns: readonly TableColumn[] = [
    { id: 'step', label: 'Step' },
    { id: 'area', label: 'Area' },
    { id: 'hours', label: 'Hours', align: 'end' },
  ];
  protected readonly subtotalRows: readonly TableRow[] = [
    { id: 'sub:build', cells: { step: '', area: 'Build', hours: '5' } },
    { id: 's-1', group: 'sub:build', cells: { step: 'S-1', area: 'Build', hours: '3' } },
    { id: 's-2', group: 'sub:build', cells: { step: 'S-2', area: 'Build', hours: '2' } },
    { id: 'sub:run', groupLabel: 'Run subtotal', cells: { step: '', area: '', hours: '1' } },
    { id: 's-3', group: 'sub:run', cells: { step: 'S-3', area: 'Run', hours: '1' } },
  ];

  protected readonly groupFolds = signal<Readonly<Record<string, readonly string[]>>>({});
  protected setGroupFolds(key: string, folded: readonly string[]): void {
    this.groupFolds.update((all) => ({ ...all, [key]: folded }));
  }
  /** F-030-T01: the menu demo, one open theme at a time. */
  protected readonly menuItems: readonly MenuItem[] = [
    { label: 'Open', value: 'open' },
    { label: 'Archive', value: 'archive', disabled: true },
    { label: 'Rename', value: 'rename' },
    { label: 'Delete', value: 'delete' },
    // B-027-T01: a label wider than the menu's 160 px minimum, as NERV's "Dai priorità a questo".
    { label: 'Prioritise this one and what it needs', value: 'prioritise' },
  ];
  protected readonly openMenu = signal('');
  protected readonly menuAt = signal<MenuPoint | null>(null);
  protected readonly menuChosen = signal('');
  /** F-006-T13: which theme's Details panel is shown. */
  protected readonly shownDetails = signal<Readonly<Record<string, boolean>>>({});
  protected toggleDetails(key: string): void {
    this.shownDetails.update((shown) => ({ ...shown, [key]: !shown[key] }));
  }
  protected readonly tableSelected = signal('');
  protected readonly tableSort = signal('none');
  /** The image-choice sample uses inline SVG placeholders, so the catalogue passes a pattern that allows them. */
  protected readonly imagePattern = /^data:image\/svg\+xml,/;
  /** F-084-T01: bx-status-card in Italian, as 𖣂 NERV's chat says it ("Stato: ok"); the third card in English. */
  protected readonly statusItalian = {
    status: 'Stato',
    ok: 'ok',
    waiting: 'in attesa',
    error: 'errore',
    fallbackTitle: 'Stato',
    invalid: 'Superficie non valida',
  };
  protected readonly statusLabelSamples = {
    ok: statusSample('Nodo', 'Ultimo battito 12 s fa.', 'ok'),
    waiting: statusSample('Backup', 'In coda dopo la sincronizzazione notturna.', 'waiting'),
    error: statusSample('Printer', 'No answer on the local network.', 'error'),
  };
  protected readonly imageChoice = signal('');
  protected readonly titleLineTab = signal('river');
  /** F-003-T10: the tablist-only sample in English and Italian, with host panel ids unique per theme section. */
  protected readonly titleLineTabs = new Map(
    [...THEMES, 'variant'].map((key) => [
      key,
      [
        {
          lang: 'en',
          title: 'Workshop',
          label: 'Workshop views',
          names: ['River', 'Board', 'List'],
          views: {
            river: 'The river: batches by queue, the present as a line.',
            board: 'The board: steps by state.',
            list: 'The list: every step, one row each.',
          } as Record<string, string>,
        },
        {
          lang: 'it',
          title: 'Officina',
          label: "Viste dell'officina",
          names: ['Fiume', 'Bacheca', 'Elenco'],
          views: {
            river: 'Il fiume: i lotti per coda, il presente come una linea.',
            board: 'La bacheca: i passi per stato.',
            list: "L'elenco: ogni passo, una riga ciascuno.",
          } as Record<string, string>,
        },
      ].map(({ names, ...line }) => ({
        ...line,
        tabs: ['river', 'board', 'list'].map((id, i): TabItem => ({
          id,
          label: names[i]!,
          controls: `title-line-${key}-${line.lang}-${id}`,
          testId: `title-line-${line.lang}-tab-${id}`,
        })),
      })),
    ]),
  );
  protected readonly demoTabs: readonly TabItem[] = [
    { id: 'status', label: 'Status' },
    { id: 'queue', label: 'Queue' },
    { id: 'log', label: 'Log', disabled: true },
  ];
  protected applySortableOrder(ids: readonly string[]): void {
    const byId = new Map(this.sortableItems().map((item) => [item.id, item]));
    this.sortableItems.set(ids.map((id) => byId.get(id)!));
    this.sortableOrder.set(ids);
  }
  protected applyTripStopOrder(ids: readonly string[]): void {
    const byId = new Map(this.tripStops().map((item) => [item.id, item]));
    this.tripStops.set(ids.map((id) => byId.get(id)!));
  }
  protected removeTripStop(id: string): void {
    this.tripStops.update((stops) => stops.filter((stop) => stop.id !== id));
  }
  protected readonly colourTokens = SEMANTIC_TOKENS.filter((t) => !/font|radius/.test(t));
  /** The switcher's choice, set on the preview's data-bx-theme, -mode and -accent by bx-theme-switch (F-056-T03). */
  protected readonly variant = signal(
    themeChoice({ theme: 'simple', mode: 'dark', accent: 'orange' }),
  );
  private readonly byKey = new Map([...THEMES, 'variant'].map((k) => [k, samples(k)]));
  protected samplesFor(key: string) {
    return this.byKey.get(key) ?? [];
  }
  /** F-043-T03: one wiring sample per section, so each board's title names its section. */
  private readonly wiringByKey = new Map([...THEMES, 'variant'].map((k) => [k, wiringSample(k)]));
  protected wiringFor(key: string) {
    return this.wiringByKey.get(key);
  }
  protected readonly wiringEvent = signal('');
}
