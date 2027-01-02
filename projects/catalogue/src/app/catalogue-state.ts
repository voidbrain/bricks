import { Injectable, computed, signal } from '@angular/core';
import {
  BADGE_TONES,
  BUTTON_VARIANTS,
  type PhotoStripPhoto,
  type EditColumn,
  type EditRow,
  type PaletteTool,
  type NavBarItem,
  type GitCommit,
  type SchemaTable,
  type TimelineAction,
  type WindowRect,
  type MockPicture,
  type FileTreeEntry,
  type MenuItem,
  type MenuPoint,
  type GroupPanelAction,
  BxRiver,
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
import { type FilterDefinition, type TableColumn, type TableRow } from '@voidbrain/bricks/patterns';
import { ICON_NAMES } from '@voidbrain/bricks/foundations';
import { THEMES } from '@voidbrain/bricks/themes';
import { SEMANTIC_TOKENS } from '@voidbrain/bricks/tokens';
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
 * The catalogue's sample data and demo state (B-020). One instance serves every theme's sections, as the fields of the
 * single catalogue component did, so a demo that keeps one count or choice for the whole page still does.
 */
/** A batch from `time` on: `done` finished steps, then the given ones. With one done it runs, and so does its first. */
function landingBatch(
  id: string,
  label: string,
  queue: string,
  time: string,
  done: number,
  open: readonly (readonly [id: string, title: string, time: string, projectMark?: string])[],
): RiverBatch {
  const zone = done ? 'running' : 'queued';
  return {
    id,
    label,
    queue,
    zone,
    time,
    start: Date.parse(`2026-12-11T${time}:00Z`),
    done,
    total: done + open.length,
    hoursLeft: open.length,
    status: zone === 'running' ? 'running' : 'waiting',
    steps: open.map(([step, title, time, projectMark], i) => {
      const running = zone === 'running' && i === 0;
      return {
        id: step,
        state: running ? 'running' : 'todo',
        card: {
          id: step,
          title,
          projectMark,
          stateWord: running ? 'code · runs now' : 'code · to do',
          meta: time,
        },
      };
    }),
  };
}

@Injectable({ providedIn: 'root' })
export class CatalogueState {
  readonly swipeConfirmed = signal(0);
  readonly fileDropLabels = { hint: 'STL, 3MF or GLB, up to 1 MB' };
  /** The names of the files the file drop took last, comma separated. */
  readonly filesTaken = signal('');
  readonly photoStripLabels = { hint: 'JPEG, PNG or WebP, up to 5 MB' };
  /** Invented photos; added ones are shown from the browser's memory, nothing is uploaded. */
  readonly photos = signal<readonly PhotoStripPhoto[]>(
    ['#3a7d44', '#b5651d', '#2c5d8a'].map((fill, i) => ({
      id: `photo-${i + 1}`,
      src: placeholder(fill),
      alt: `Lantern Hill photo ${i + 1}`,
    })),
  );
  readonly bomColumns: EditColumn[] = [
    { key: 'part', label: 'Part', type: 'text' },
    { key: 'qty', label: 'Quantity', type: 'number' },
    { key: 'source', label: 'Source', type: 'link' },
    { key: 'printed', label: 'Printed', type: 'yes-no' },
  ];
  /** Invented parts for a small enclosure. */
  readonly bomRows = signal<readonly EditRow[]>([
    { part: 'Lid hinge', qty: 2, source: 'https://parts.example/hinge', printed: true },
    { part: 'Bolt M3 × 8', qty: 8, source: '', printed: false },
  ]);
  readonly kitColumns: EditColumn[] = [
    { key: 'item', label: 'Item', type: 'text' },
    { key: 'qty', label: 'Quantity', type: 'number' },
    { key: 'made', label: 'Made in house', type: 'yes-no' },
    {
      key: 'shelf',
      label: 'Shelf',
      type: 'choice',
      options: [
        { value: 'north', label: 'North bay' },
        { value: 'south', label: 'South bay' },
        { value: 'spare', label: 'Spare bin' },
      ],
      editable: (row) => row['made'] !== true,
      notEditableText: '—',
    },
  ];
  /** Invented kit rows showing a choice column with a per-row non-editable cell (F-067-T05). */
  readonly kitRows = signal<readonly EditRow[]>([
    { item: 'Bracket M3', qty: 4, made: false, shelf: 'north' },
    { item: 'Custom housing', qty: 1, made: true, shelf: '' },
    { item: 'Rubber foot', qty: 8, made: false, shelf: '' },
  ]);
  readonly shelves = computed(() =>
    this.kitRows()
      .map((r) => r['shelf'] || 'empty')
      .join(', '),
  );
  /** Invented build notes. */
  readonly notes = signal(
    '# Enclosure\nPrint the **lid** in PETG, the base in PLA.\n\n- Sand the hinge pins\n- Fit `M3` inserts\n\n| Part | Material | Qty |\n| :--- | :---: | ---: |\n| **Lid** | PETG | `1` |\n| Base | PLA | `1` |\n\nSee the [hinge sheet](https://parts.example/hinge).',
  );
  readonly firstPhoto = computed(() => this.photos().slice(0, 1));
  private addedPhotos = 0;
  addPhotos(files: File[]): void {
    this.photos.update((photos) => [
      ...photos,
      ...files.map((file) => ({
        id: `added-${++this.addedPhotos}`,
        src: URL.createObjectURL(file),
        alt: file.name,
      })),
    ]);
  }
  removePhoto(id: string): void {
    this.photos.update((photos) => photos.filter((p) => p.id !== id));
  }
  namesOf(files: File[]): string {
    return files.map((f) => f.name).join(', ');
  }
  /** An invented 8 × 8 pixel-art sprite, inline: the catalogue loads nothing from another origin. */
  readonly sprite = SPRITE;
  readonly tones = BADGE_TONES;
  readonly icons = ICON_NAMES;
  readonly fillSteps = Array.from({ length: 20 }, (_, i) => i + 1);
  readonly toolbarZoom = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];
  readonly elevenSeries = Array.from({ length: 11 }, (_, i) => ({
    name: `Project ${i + 1}`,
    values: [i + 2, 11 - i],
  }));
  readonly workshopViews = [
    { icon: 'graph', label: 'Graph' },
    { icon: 'tree', label: 'Tree' },
    { icon: 'kanban', label: 'Kanban' },
    { icon: 'treemap', label: 'Treemap' },
    { icon: 'list', label: 'List' },
    { icon: 'timeline', label: 'Timeline' },
  ];
  readonly buttonVariants = BUTTON_VARIANTS;
  readonly filterText = signal('relay-01');
  /** F-094-T05: invented slider values for bx-range. */
  readonly throttleLimit = signal(75);
  readonly throttleCommitted = signal(75);
  readonly cameraTilt = signal(15);
  readonly windLevel = signal(4);
  /** F-077-T01: a number input and a select of numbers, both empty as null. */
  readonly dose = signal<number | null>(2.5);
  readonly interval = signal<number | null>(6);
  readonly intervalOptions: readonly SelectOption<number | null>[] = [
    { value: null, label: 'None' },
    { value: 6, label: 'Every 6 h' },
    { value: 12, label: 'Every 12 h' },
  ];
  readonly selectedChannel = signal('ch-1');
  readonly channelOptions: readonly SelectOption[] = [
    { value: 'ch-1', label: 'Primary channel' },
    { value: 'ch-2', label: 'Backup channel' },
    { value: 'ch-3', label: 'Standby (offline)', disabled: true },
  ];
  readonly selectedRoute = signal('rt-alpha');
  readonly groupedRouteOptions: readonly SelectOption[] = [
    { value: 'rt-alpha', label: 'Alpha relay', group: 'Local' },
    { value: 'rt-beta', label: 'Beta relay', group: 'Local' },
    { value: 'rt-cloud', label: 'Fallback uplink', group: 'Remote' },
  ];
  readonly selectedModel = signal('north-7b');
  readonly modelSort = signal<ComboboxSort>('given');
  readonly modelOptions: readonly ComboboxOption[] = [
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
  readonly weekSeries: readonly LineChartSeries[] = [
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
  /** F-108-T01: five months of readings, so the axis ticks stand at months. */
  readonly monthSeries: readonly LineChartSeries[] = [
    {
      id: 'canopy-months',
      name: 'Canopy',
      points: [
        { x: Date.UTC(2026, 6, 3), y: 26.4 },
        { x: Date.UTC(2026, 7, 14), y: 27.9 },
        { x: Date.UTC(2026, 8, 9), y: 24.2 },
        { x: Date.UTC(2026, 9, 21), y: 20.5 },
        { x: Date.UTC(2026, 10, 27), y: 17.8 },
      ],
    },
  ];
  readonly lineSeries: readonly LineChartSeries[] = [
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
  readonly lineGapSeries: readonly LineChartSeries[] = [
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
  readonly lineBands: readonly LineChartBand[] = [
    { min: 20, max: 25, tone: 'ok', label: 'Target band (20–25 °C)' },
  ];
  readonly lineMarkers: readonly LineChartMarker[] = [
    { at: Date.UTC(2026, 10, 27, 9, 0), label: 'Ventilation cycle' },
  ];
  readonly barData: readonly BarChartDatum[] = [
    { label: 'Aug', value: 7 },
    { label: 'Sep', value: 12 },
    { label: 'Oct', value: 9 },
    { label: 'Nov', value: 4 },
  ];
  readonly barStepsData: readonly BarChartDatum[] = [
    { label: 'relay', value: 14 },
    { label: 'garden', value: 6 },
    { label: 'hangar', value: 9 },
  ];
  /** F-023: a project's icon on the axis, its name on hover and in the table. */
  readonly barIconData: readonly BarChartDatum[] = [
    { label: 'relay', value: 14, icon: '📡' },
    { label: 'garden', value: 6, icon: '🪴' },
    { label: 'hangar', value: 9, icon: '🛩' },
  ];
  readonly stackIcons: Readonly<Record<string, string>> = {
    relay: '📡',
    garden: '🪴',
    hangar: '🛩',
  };
  readonly stackCategories: readonly string[] = ['relay', 'garden', 'hangar'];
  readonly stackSeries: readonly StackedBarSeries[] = [
    { name: 'Open', values: [5, 2, 4] },
    { name: 'In progress', values: [3, 1, 2] },
    { name: 'Verified', values: [6, 3, 1] },
  ];
  readonly donutSlices: readonly DonutChartSlice[] = [
    { label: 'Ready', value: 8 },
    { label: 'Storage charge', value: 4 },
    { label: 'Check due', value: 2 },
    { label: 'Charging', value: 3 },
    { label: 'Retired', value: 1 },
    { label: 'Lent out', value: 1 },
  ];
  readonly sunburstTree: SunburstNode = {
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
  readonly stepCardSizes = STEP_CARD_SIZES;
  readonly stepCardSelected = signal(false);
  readonly stepCardEvent = signal('');
  readonly draftEvent = signal('');
  readonly batchEvent = signal('');
  readonly groupEvent = signal('');
  readonly groupItemEvent = signal('');
  readonly groupActions: readonly GroupPanelAction[] = [
    { id: 'pause', label: 'Pause' },
    { id: 'move', label: 'Move' },
    { id: 'stop', label: 'Stop', tone: 'danger' },
  ];
  /** F-072-T01: two steps with their own actions menu; S-14's Move is off (invented). */
  readonly groupItemActions: Readonly<Record<string, readonly MenuItem[]>> = {
    'S-13': [
      { value: 'park', label: 'Park' },
      { value: 'move-2', label: 'Move to queue 2' },
    ],
    'S-14': [
      { value: 'park', label: 'Park' },
      { value: 'move-2', label: 'Move to queue 2', disabled: true },
    ],
  };
  readonly groupSteps: readonly StepCardItem[] = [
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
  readonly searchEvent = signal('');
  readonly searchQuery = signal('');
  readonly searchFields = signal<readonly string[]>(['id', 'title']);
  readonly searchProjects = signal<readonly string[]>(['a', 'b']);
  readonly filterOptions = [
    { id: 'a', label: 'Project A', icon: '🅰' },
    { id: 'b', label: 'Project B', icon: '🅱' },
    { id: 'c', label: 'Project C', icon: '𖣂' },
  ];
  readonly filterOn = signal<readonly string[]>(['a', 'b']);
  readonly filterOnIt = signal<readonly string[]>(['a']);
  readonly searchKinds = [
    { id: 'record', label: 'Records' },
    { id: 'step', label: 'Steps' },
    { id: 'area', label: 'Areas' },
  ];
  private readonly searchAll: readonly (SearchResult & { readonly project: string })[] = [
    { kind: 'record', id: 'R-1', title: 'River page', icon: '🅰', project: 'a' },
    { kind: 'record', id: 'R-2', title: 'River colours', icon: '🅱', project: 'b' },
    {
      kind: 'step',
      id: 'R-1-T01',
      title: 'River zones',
      icon: '🅰',
      project: 'a',
      item: {
        id: 'R-1-T01',
        title: 'River zones',
        projectMark: '🅰',
        projectLabel: 'Project A',
        categoryIcon: 'code',
        categoryLabel: 'Code',
        state: 'available',
        stateWord: 'to do',
        meta: '2 h',
      },
    },
    {
      kind: 'step',
      id: 'R-1-T02',
      title: 'River lanes',
      icon: '🅰',
      project: 'a',
      item: {
        id: 'R-1-T02',
        title: 'River lanes',
        projectMark: '🅰',
        projectLabel: 'Project A',
        categoryIcon: 'docs',
        categoryLabel: 'Docs',
        state: 'locked',
        stateWord: 'waits',
        meta: '1 h',
      },
    },
    {
      kind: 'step',
      id: 'R-2-T01',
      title: 'River blockers',
      icon: '🅱',
      project: 'b',
      item: {
        id: 'R-2-T01',
        title: 'River blockers',
        projectMark: '🅱',
        projectLabel: 'Project B',
        categoryIcon: 'code',
        categoryLabel: 'Code',
        state: 'available',
        stateWord: 'to do',
        meta: '3 h',
      },
    },
    { kind: 'area', id: 'river', title: 'The river', project: 'a' },
  ];
  /** The app filters: by the typed words in the fields switched on, and by the projects switched on. */
  readonly searchResults = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const fields = this.searchFields();
    return this.searchAll.filter(
      (r) =>
        this.searchProjects().includes(r.project) &&
        ((fields.includes('id') && r.id.toLowerCase().includes(q)) ||
          (fields.includes('title') && r.title.toLowerCase().includes(q))),
    );
  });
  readonly riverEvent = signal('');
  readonly riverWhatIfEvent = signal('');
  readonly riverMockEvent = signal('');
  /** F-033-T37: the train opened from the mock river's head, shown in bx-train-panel. */
  readonly mockOpenTrain = signal<RiverTrain | null>(null);
  readonly trainItEvent = signal('');
  /** F-075-T01: an invented network for bx-topology-map. */
  readonly topologyNodes: readonly TopologyNode[] = [
    { id: 'hub', label: 'Hub', x: 50, y: 50, state: 'online', tone: 'ok' },
    { id: 'north', label: 'North', x: 45, y: 12, state: 'standby', tone: 'warn' },
    { id: 'east', label: 'East', x: 85, y: 60, state: 'offline', tone: 'neutral' },
    { id: 'west', label: 'West', x: 15, y: 40, state: 'online', tone: 'ok' },
  ];
  readonly topologyLinks: readonly TopologyLink[] = [
    { from: 'north', to: 'hub', state: 'up', tone: 'ok' },
    { from: 'east', to: 'hub', state: 'down', tone: 'danger' },
    { from: 'west', to: 'hub', state: 'up', tone: 'ok' },
    { from: 'west', to: 'north', state: 'slow', tone: 'warn' },
  ];
  readonly topologyPackets: readonly TopologyPacket[] = [{ id: 'p-1', from: 'west', to: 'hub' }];
  readonly topologySelected = signal<string | null>(null);
  closeMockTrain(river: BxRiver, id: string): void {
    this.mockOpenTrain.set(null);
    river.focusTrain(id);
  }
  /** F-052: invented mock pictures and a built screenshot, drawn as small SVG pages. */
  readonly mockPictures: readonly MockPicture[] = [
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
  readonly mockBuilt: MockPicture = {
    src: page('#e4efe4', '#166534'),
    alt: 'Screenshot of the built relay page at 1440 px',
    caption: 'Built · F-9-T3',
    date: '14 Dec',
    datetime: '2026-12-14',
  };
  readonly mockCompareMode = signal<'beside' | 'overlay'>('beside');
  readonly mockPoolView = signal<'flow' | 'list'>('flow');
  readonly riverBlockers: readonly RiverBlocker[] = [
    { id: 'S-24', title: 'Sync the night run', text: 'waits for 15 Dec' },
    {
      id: 'S-31',
      title: 'Read the old ledger',
      text: 'waits on X-7, not in any backlog',
      kind: 'problem',
    },
  ];
  readonly batchBands: readonly BatchBandItem[] = (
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
  readonly movedBand: BatchBandItem = {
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
  readonly pastBand: BatchBandItem = {
    ...this.movedBand,
    steps: this.movedBand.steps.map((s) =>
      s.id === 'S-38' ? { ...s, reason: 'context ran out' } : s,
    ),
  };
  // F-033-T47: a tick's detail in the host's words ends its name and title; a step without one is unchanged.
  readonly detailBand: BatchBandItem = {
    id: 'q2-6',
    label: 'Q2·6',
    queue: 'Queue 2',
    done: 1,
    total: 4,
    hoursLeft: 3,
    status: 'running',
    steps: [
      { id: 'S-61', state: 'done', detail: 'PR #71: merged' },
      { id: 'S-62', state: 'running', detail: 'PR #72: checks 9/14' },
      {
        id: 'S-63',
        state: 'todo',
        reason: 'context ran out',
        carriedFrom: { id: 'q2-5', label: 'Q2·5' },
        detail: 'PR #73: draft',
      },
      { id: 'S-64', state: 'todo' },
    ],
  };
  // F-086-T01: a second line in the host's words that wraps, with a link to an address or one the host opens.
  readonly moreBands: readonly BatchBandItem[] = [
    {
      ...this.detailBand,
      note: 'Steps finished',
      noteMore:
        '1 waiting for review · 1 with checks 9/14 · 2 in the train that lands next, at about 18:40',
      noteLink: { label: 'Train #78', href: 'https://example.com/trains/78' },
    },
    {
      ...this.detailBand,
      id: 'q2-7',
      label: 'Q2·7',
      note: 'Passi finiti',
      noteMore:
        '1 in attesa di revisione · 1 con controlli 9/14 · 2 nel prossimo treno, verso le 18:40',
      noteLink: { label: 'Apri il treno' },
    },
  ];
  readonly steppedBand: BatchBandItem = {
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
  readonly ownerKindBatches: readonly RiverBatch[] = [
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
  /** F-033-T45: stacked bands that keep their note line (bx-river's stackedNote). */
  readonly stackedNoteBatches: readonly RiverBatch[] = [
    {
      id: 'sn-1',
      label: 'A·4',
      queue: 'Queue A',
      zone: 'running',
      done: 1,
      total: 3,
      hoursLeft: 2,
      status: 'running',
      note: 'waiting for review · S-82 ~18:10',
      noteFull: 'waiting for review by two people · S-82 ~18:10, S-83 ~19:00',
      noteLead: 'Day shift',
      steps: [
        {
          id: 'S-81',
          state: 'done',
          card: { id: 'S-81', title: 'Sketch the bracket', stateWord: 'code · done', meta: '1 h' },
        },
        {
          id: 'S-82',
          state: 'running',
          card: {
            id: 'S-82',
            title: 'Print the bracket',
            stateWord: 'code · running',
            meta: '1 h',
          },
        },
        {
          id: 'S-83',
          state: 'todo',
          card: { id: 'S-83', title: 'Fit the bracket', stateWord: 'code · to do', meta: '1 h' },
        },
      ],
    },
    {
      id: 'sn-2',
      label: 'B·2',
      queue: 'Queue B',
      zone: 'running',
      done: 2,
      total: 2,
      hoursLeft: 0,
      status: 'done',
      note: 'Steps finished · closing sweep next',
      steps: [
        {
          id: 'S-84',
          state: 'done',
          card: { id: 'S-84', title: 'Write the guide', stateWord: 'docs · done', meta: '1 h' },
        },
        {
          id: 'S-85',
          state: 'done',
          card: { id: 'S-85', title: 'Check the links', stateWord: 'docs · done', meta: '0.5 h' },
        },
      ],
    },
  ];
  readonly ownerKindBatchesIt: readonly RiverBatch[] = this.ownerKindBatches.map((b) => ({
    ...b,
    id: 'ok-it-1',
    queue: 'Coda A',
  }));
  readonly ownerKindPool: readonly RiverPoolGroup[] = [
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
  readonly ownerKindPoolIt: readonly RiverPoolGroup[] = [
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
  readonly riverQueueBatches: readonly RiverBatch[] = [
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
  readonly riverQueueTrains: readonly RiverTrain[] = [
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
  readonly riverStacked = signal<readonly string[]>([]);
  toggleRiverStack(batch: string): void {
    this.riverStacked.update((list) =>
      list.includes(batch) ? list.filter((q) => q !== batch) : [...list, batch],
    );
  }
  /** F-033-T31: the mock's Queue B bands start stacked; each band's own toggle changes it. */
  readonly mockStacked = signal<readonly string[]>(['m-b7', 'm-b8']);
  toggleMockStack(batch: string): void {
    this.mockStacked.update((list) =>
      list.includes(batch) ? list.filter((q) => q !== batch) : [...list, batch],
    );
  }
  readonly riverBatches: readonly RiverBatch[] = [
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
  readonly riverTrains: readonly RiverTrain[] = [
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
  readonly riverWhatIfBatches: readonly RiverBatch[] = [
    ...this.riverBatches,
    { ...this.batchBands[1]!, id: 'r-9', queue: 'Queue C', label: 'C·1', zone: 'running' },
  ];
  readonly riverPool: readonly RiverPoolGroup[] = [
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
  readonly mockTrains: readonly RiverTrain[] = [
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
  /** B-126: the same train with its CI jobs and reruns, for the panel alone. */
  readonly mockTrainWithJobs: RiverTrain = {
    ...this.mockTrains[1]!,
    reruns: 2,
    jobs: [
      { name: 'lint', state: 'passed' },
      { name: 'browser', state: 'failed', detail: 'anello del focus', href: '#river-job-browser' },
      { name: 'build', state: 'running' },
    ],
  };
  /** F-033-T49: four invented queues under the landing board: a running batch each, two more waiting. */
  readonly landingBatches: readonly RiverBatch[] = [
    landingBatch('lb-a', 'A·14', 'Queue A', '11:00', 3, [
      ['S-106', 'Queue heads name their runner', '~12:00'],
      ['S-116', 'Calendar shows the nights', '~13:30'],
      ['S-105', 'Check the phone layout', '~14:00'],
    ]),
    landingBatch('lb-b', 'B·7', 'Queue B', '11:00', 4, [
      ['Blue:S-107', 'Landing cards by repository', '~11:40', '🫐'],
    ]),
    landingBatch('lb-c', 'C·31', 'Queue C', '11:00', 1, [
      ['S-131', 'Lander waits for the lock', '~12:30'],
      ['S-132', 'Index keeps the train order', '~14:00'],
      ['S-133', 'Accept a step in one command', '~15:30'],
    ]),
    landingBatch('lb-d', 'D·8', 'Queue D', '11:00', 2, [
      ['S-141', 'Workshop menu by keyboard', '~12:15'],
    ]),
    landingBatch('lb-b2', 'B·8', 'Queue B', '11:40', 0, [
      ['S-108', 'River columns on a phone', '~13:00'],
      ['S-142', 'Style guide for the board', '~14:00'],
    ]),
    landingBatch('lb-a2', 'A·15', 'Queue A', '14:00', 0, [
      ['S-151', 'Sort the parts shelf', '~15:00'],
    ]),
  ];
  readonly mockBatches: readonly RiverBatch[] = [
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
  readonly mockTrainBatches = this.mockBatches.slice(0, 2);
  /** F-033-T22: the mock's pool: groups under estimate labels, a busy row, folded groups, owner steps. */
  readonly mockPool: readonly RiverPoolGroup[] = (() => {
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
  readonly riverParked: readonly RiverBlocker[] = [
    { id: 'S-61', title: 'Old idea', text: 'parked until January' },
  ];
  /** B-033: a project with no icon shows its name, or a letter, as the mark. */
  readonly stepCardRows: readonly StepCardItem[] = [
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
  readonly slotCards: readonly (StepCardItem & { readonly time: string })[] = [
    { id: 'SL-1', title: 'Evening session', time: '19:00 · 2 h' },
    { id: 'SL-2', title: 'Night run', time: '23:00 · 6 h' },
  ];
  readonly stepCardItem: StepCardItem = {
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
  readonly gitHistory: readonly GitCommit[] = (() => {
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
  readonly gitSelected = signal<string | null>(null);
  /** An invented database schema for bx-schema-diagram: layers, self-reference, missing target and unlinked table. */
  readonly schemaTables: readonly SchemaTable[] = [
    {
      name: 'stations',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'name', type: 'TEXT', pk: false },
        { name: 'parent_id', type: 'INTEGER', pk: false, fk: { table: 'stations', column: 'id' } },
      ],
    },
    {
      name: 'relays',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'station_id', type: 'INTEGER', pk: false, fk: { table: 'stations', column: 'id' } },
        { name: 'channel', type: 'TEXT', pk: false },
      ],
    },
    {
      name: 'readings',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'relay_id', type: 'INTEGER', pk: false, fk: { table: 'relays' } },
        { name: 'value', type: 'REAL', pk: false },
        { name: 'operator_id', type: 'TEXT', pk: false, fk: { table: 'directory', column: 'uid' } },
      ],
    },
    {
      name: 'relay_notes',
      columns: [
        { name: 'relay_id', type: 'INTEGER', pk: true, fk: { table: 'relays', column: 'id' } },
        { name: 'body', type: 'TEXT', pk: false },
      ],
    },
    {
      name: 'settings',
      columns: [
        { name: 'key', type: 'TEXT', pk: true },
        { name: 'value', type: 'TEXT', pk: false },
      ],
    },
  ];
  readonly schemaPicked = signal<string | null>(null);
  /** F-058-T01: an invented coding job: reads fold into one row, the failed test starts open. */
  readonly jobActions: readonly TimelineAction[] = [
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
  /**
   * F-058-T02: an invented live job after `step` presses of "Next action": each press starts an action, the next one
   * ends it.
   */
  liveJob(step: number): readonly TimelineAction[] {
    const start: readonly TimelineAction[] = [
      { id: 'l1', kind: 'read', title: 'src/relay-queue.ts', time: '10:00' },
      { id: 'l2', kind: 'read', title: 'test/relay-queue.spec.ts', time: '10:00' },
      {
        id: 'l3',
        kind: 'test-fail',
        title: 'npm test',
        result: '3 passed, 1 failed',
        time: '10:01',
      },
      { id: 'l4', kind: 'search', title: 'queueLimit', result: '2 files', time: '10:02' },
      { id: 'l5', kind: 'edit', title: 'src/relay-queue.ts', result: '+4 −1', time: '10:03' },
      { id: 'l6', kind: 'test-pass', title: 'npm test', result: '4 passed', time: '10:04' },
      { id: 'l7', kind: 'commit', title: 'Relay queue: a limit', result: 'b2c3d4e', time: '10:05' },
      { id: 'l8', kind: 'message', title: 'The queue now stops at its limit.', time: '10:05' },
      { id: 'l9', kind: 'waiting', title: 'Is a limit of 20 right?', time: '10:06' },
      { id: 'l10', kind: 'edit', title: 'docs/relay.md', result: '+2 −0', time: '10:08' },
    ];
    const kinds = ['run', 'edit', 'search'] as const;
    const added = Array.from({ length: Math.ceil(step / 2) }, (_, i): TimelineAction => {
      const kind = kinds[i % kinds.length]!;
      const time = `10:${String(10 + i).padStart(2, '0')}`;
      const title = { run: 'npm run build', edit: 'src/relay-panel.ts', search: 'relayLimit' }[
        kind
      ];
      return { id: `n${i}`, kind, title, time, running: i * 2 + 1 === step };
    });
    return [...start, ...added];
  }
  jobDetail(id: string): string {
    return id === 'j8'
      ? 'relay-panel.spec.ts › shows the queue depth\n  expected "4" to be "5"'
      : id === 'l3'
        ? 'relay-queue.spec.ts › stops at the limit\n  expected "20" to be "21"'
        : id === 'j7'
          ? '$ npm test\n  12 passed, 1 failed (exit 1)'
          : 'No details recorded.';
  }
  /** F-037-T02: three windows; each theme section keeps its own layout. */
  readonly windowLayouts = signal<Readonly<Record<string, readonly WindowRect[]>>>({});
  setWindowLayout(key: string, layout: readonly WindowRect[]): void {
    this.windowLayouts.update((all) => ({ ...all, [key]: layout }));
  }
  readonly windowStart: readonly WindowRect[] = [
    { id: 'build', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'tests', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'notes', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ];
  readonly terminalSize = signal('');
  /** F-057-T01: invented usage samples, oldest first; a null is a missed sample. */
  readonly sparkCpu: readonly (number | null)[] = [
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
  readonly sparkMemory: readonly number[] = [
    52, 53, 53, 55, 58, 58, 60, 61, 61, 63, 66, 68, 69, 70, 72, 74,
  ];
  /** F-017-T28: five invented steps in three areas, lines across them. */
  readonly workGraphAreaNodes: readonly WorkGraphNode[] = (
    [
      ['A-01', 'Library', 'Draft the parts list'],
      ['B-01', 'Docs', 'Write the guide'],
      ['A-02', 'Library', 'Order the parts'],
      ['C-01', 'Tools', 'Check the build'],
      ['B-02', 'Docs', 'Review the guide'],
    ] as const
  ).map(([id, area, label], i) => ({
    id,
    label,
    area,
    rank: i + 1,
    remainingHours: 1,
    actualHours: null,
    slack: 0,
    state: 'available',
    critical: false,
  }));
  readonly workGraphAreaEdges: readonly WorkGraphEdge[] = [
    { from: 'A-01', to: 'A-02' },
    { from: 'A-01', to: 'B-01' },
    { from: 'B-01', to: 'B-02' },
    { from: 'A-02', to: 'C-01' },
  ];
  readonly workGraphNodes: readonly WorkGraphNode[] = [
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
      tooltip: 'Waits on S-01 · forecast start 2026-12-22',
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
      selectable: false,
      menu: false,
      critical: true,
    },
  ];
  /**
   * F-017-T16: who runs each step (lane) and which queue, for the Matrix by lane and the queue marks.
   * B-021-T01: with project, area and category, so the List layout's step-card rows show them.
   */
  readonly workGraphLaneNodes: readonly WorkGraphNode[] = [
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
  readonly workGraphEdges: readonly WorkGraphEdge[] = [
    { from: 'S-01', to: 'S-02', critical: false },
    { from: 'S-01', to: 'S-03', critical: false },
    { from: 'S-02', to: 'S-04', critical: true },
    { from: 'S-03', to: 'S-04', critical: false },
  ];
  readonly sortableItems = signal<readonly SortableItem[]>([
    { id: 'survey', label: 'Site survey', detail: 'roof access and power' },
    { id: 'mount', label: 'Mount antenna', detail: 'mast and bracket' },
    { id: 'cable', label: 'Run cable', detail: 'shielded, grounded' },
    { id: 'test', label: 'Test link' },
  ]);
  readonly sortableOrder = signal<readonly string[]>([]);
  /** F-064-T02: the app header sample's brand and links; the selected one becomes current. */
  readonly appHeaderBrand: AppHeaderLink = { id: 'home', label: 'Atlas', href: '#home' };
  readonly appHeaderLinks: readonly AppHeaderLink[] = [
    { id: 'places', label: 'Places', href: '#places' },
    { id: 'trips', label: 'Trips', href: '#trips' },
  ];
  readonly appHeaderCurrent = signal('places');
  /** F-007-T04: a day's stops with a Remove action on each row (Hobo's trip days). */
  readonly tripStops = signal<readonly SortableItem[]>([
    { id: 'harbour', label: 'Old harbour', detail: '09:00' },
    { id: 'market', label: 'Covered market', detail: '11:30' },
    { id: 'tower', label: 'Clock tower' },
  ]);
  readonly workGraphSelected = signal<readonly string[]>([]);
  readonly workGraphEvent = signal('');
  readonly ganttSelected = signal('');
  readonly ganttItems: GanttItem[] = [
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
  readonly ganttConfirmed = signal<readonly GanttItem[]>(this.ganttItems);
  readonly ganttDraft = signal<readonly GanttItem[] | null>(null);
  readonly ganttMoved = signal<readonly string[]>([]);
  readonly moveGanttItem = moveGanttItem;
  readonly moveGanttGroup = moveGanttGroup;
  ganttMove<M>(
    apply: (items: readonly GanttItem[], move: M) => GanttItem[],
    move: M,
    key: string,
  ): void {
    this.ganttDraft.set(apply(this.ganttDraft() ?? this.ganttConfirmed(), move));
    this.ganttMoved.update((keys) => (keys.includes(key) ? keys : [...keys, key]));
  }
  ganttConfirm(): void {
    this.ganttConfirmed.set(this.ganttDraft() ?? this.ganttConfirmed());
    this.ganttDiscard();
  }
  ganttDiscard(): void {
    this.ganttDraft.set(null);
    this.ganttMoved.set([]);
  }
  // F-029-T04: the work graph's area order: Library takes the second colour, Docs the first colour striped.
  readonly ganttAreas = ['Tokens', 'Library', 'Themes', 'Icons', 'Forms', 'Charts', 'Docs'];
  // F-029-T12: the Gantt in Italian, and a queue row (a key in no areaOrder) beside an area row.
  readonly ganttItalian: Partial<GanttLabels> = {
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
  readonly ganttItalianNav: Partial<GanttNavLabels> = {
    previous: 'Precedente',
    today: 'Oggi',
    next: 'Successivo',
  };
  readonly ganttItalianItems: GanttItem[] = [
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
  readonly ganttMarkers: GanttMarker[] = [
    { id: 'M-1', label: 'Beta', date: '2026-12-14', kind: 'milestone' },
    { id: 'M-2', label: 'Launch', date: '2026-12-18', kind: 'goal' },
  ];
  readonly calendarSessions = signal<CalendarSession[]>([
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
  readonly calendarEvent = signal('');
  /** F-033-T23: the mock planner's two layers, shown or hidden by its toggles. */
  readonly mockNights = signal(true);
  readonly mockMe = signal(true);
  readonly calendarNightSlots: CalendarNightSlot[] = [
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
      // F-033-T38: named icon-button actions on a night, English.
      actions: [
        { id: 'pause', icon: 'pause', label: 'Pause' },
        { id: 'stop', icon: 'stop', label: 'Stop' },
        { id: 'resume', icon: 'play', label: 'Resume' },
      ],
    },
  ];
  /** F-029-T14: a night with a draft step and a confirmed one, in Italian. */
  readonly calendarDraftsIt: CalendarNightSlot[] = [
    {
      id: 'IT-N1',
      date: '2026-12-09',
      items: [
        { id: 'IT-1', title: 'Riordina i log', duration: '1 h', draft: true },
        { id: 'IT-2', title: "Ricostruisci l'indice" },
      ],
      hours: 4,
      model: 'locale',
      // F-033-T38: the same actions in Italian.
      actions: [
        { id: 'pause', icon: 'pause', label: 'Pausa' },
        { id: 'stop', icon: 'stop', label: 'Ferma' },
        { id: 'resume', icon: 'play', label: 'Riprendi' },
      ],
    },
  ];
  readonly calendarMarks = signal<readonly CalendarDayMark[]>([
    { date: '2026-12-08', kind: 'holiday', label: 'Immaculate Conception' },
    { date: '2026-12-12', kind: 'off' },
  ]);
  /** The host saves a day toggle: the mark is added, or removed when the day has it. */
  toggleCalendarMark(ev: { date: string; kind: CalendarMarkKind }): void {
    this.calendarMarks.update((marks) =>
      marks.some((m) => m.date === ev.date && m.kind === ev.kind)
        ? marks.filter((m) => !(m.date === ev.date && m.kind === ev.kind))
        : [...marks, { date: ev.date, kind: ev.kind }],
    );
  }
  moveCalendarSession(ev: { id: string; date: string }): void {
    this.calendarSessions.update((list) =>
      list.map((s) => (s.id === ev.id ? { ...s, date: ev.date } : s)),
    );
  }
  readonly workGraphVisible = signal<readonly string[]>([]);
  readonly workGraphLines = signal<'gaps' | 'under'>('gaps');
  readonly workGraphShape = signal<'rounded' | 'square'>('rounded');
  readonly workGraphToVerify = signal(true);
  readonly workGraphBoardEvent = signal('');
  /** F-017-T23: the hours left of a board head's or folded cell's steps. */
  workGraphHours(nodes: readonly WorkGraphNode[]): number {
    return nodes.reduce((sum, n) => sum + (n.remainingHours ?? 0), 0);
  }
  /** F-017-T27: a host's Graph: ids with their project, short names, long titles, an order line. */
  readonly workGraphSittingNodes: readonly WorkGraphNode[] = [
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
    // F-017-T34: the host's own spoken line, starting with the words the card shows (its id and title).
    ariaLabel: `${id} ${label}, ${i === 2 ? 'locked' : 'available'}, step ${i + 1} in the queue`,
    rank: i + 1,
    remainingHours: i + 1,
    actualHours: null,
    slack: null,
    state: i === 2 ? 'locked' : 'available',
    critical: false,
  }));
  readonly workGraphSittingEdges: readonly WorkGraphEdge[] = [
    { from: 'alpha:F-001-T01', to: 'alpha:F-001-T02', kind: 'flow' },
    { from: 'alpha:F-001-T02', to: 'alpha:F-001-T03' },
  ];
  readonly workGraphToneNodes: readonly WorkGraphNode[] = [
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
  readonly workGraphToneEdges: readonly WorkGraphEdge[] = [
    { from: 'start', to: 'apartment', tone: 'ok' },
    { from: 'apartment', to: 'debrief', tone: 'decision' },
    { from: 'start', to: 'plug', tone: 'dim' },
    { from: 'plug', to: 'cages', tone: 'faded' },
    { from: 'cages', to: 'debrief', tone: 'faded' },
    { from: 'debrief', to: 'archive' },
  ];
  readonly workGraphSizeBy = signal<WorkGraphTreemapSizeBy>('hours');
  readonly workGraphFold = signal<WorkGraphMatrixFold>({ rows: [], columns: [] });
  /** F-017-T24: steps across two projects and their areas, for the drilled treemap. */
  readonly workGraphDrillNodes: readonly WorkGraphNode[] = [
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
  readonly workGraphBoardNodes: readonly WorkGraphNode[] = [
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
  readonly workGraphItalian: Partial<WorkGraphLabels> = {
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
  readonly workGraphFocus = signal<string | null>(null);
  /** The focused card's upstream and downstream are its lineage; every other card is dimmed. */
  readonly workGraphLineage = computed(() => {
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
  closeSideSheet(key: string): void {
    if (this.sideSheet()?.key === key) this.sideSheet.set(null);
  }

  toggleWorkGraph(id: string): void {
    this.workGraphSelected.update((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
  }
  /** The lasso replaces the selection, or adds to it with Shift. */
  lassoWorkGraph(ev: { ids: readonly string[]; add: boolean }): void {
    this.workGraphSelected.update((ids) => (ev.add ? [...new Set([...ids, ...ev.ids])] : ev.ids));
    this.workGraphEvent.set(`lassoSelect: ${ev.ids.join(', ')}${ev.add ? ' (add)' : ''}`);
  }
  readonly listRow = signal('');
  readonly demoTab = signal('status');
  readonly demoLanguage = signal('en');
  /** F-056-T02: 🗿 Clay's drawing tools, named in the language the switch above picks. */
  readonly demoTools = computed<readonly PaletteTool[]>(() => {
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
  readonly demoTool = signal('select');
  /** F-009-T04: the nav bar sample's routes, in English or Italian. */
  readonly navItems = computed<readonly NavBarItem[]>(() =>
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
  readonly navCurrent = signal('#flights');
  readonly openDialog = signal<string | null>(null);
  readonly sideRelays = ['Relay north', 'Relay south'];
  readonly sideSheet = signal<{ key: string; relay: string } | null>(null);
  /** F-006-T26: the open sheet's width, as the sheet tells it. */
  readonly sideSheetWidth = signal<number | null>(null);
  readonly timedToast = signal<string | null>(null);
  readonly approval = signal('');
  readonly emptyAction = signal('');
  readonly tableColumns: readonly TableColumn[] = [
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
  readonly tableFilters: readonly FilterDefinition[] = [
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
  readonly filterValues = signal<Readonly<Record<string, string>>>({});
  readonly tableRows = computed(() => {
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
  readonly fileTree = signal<readonly FileTreeEntry[]>([
    { path: 'src', name: 'src', kind: 'folder' },
    {
      path: 'docs',
      name: 'docs',
      kind: 'folder',
      children: [{ path: 'docs/guide.md', name: 'guide.md', kind: 'file' }],
    },
    { path: 'README.md', name: 'README.md', kind: 'file' },
  ]);
  readonly fileTreeOpen = signal<Record<string, readonly string[]>>({});
  readonly fileTreeSelected = signal('');
  setFileTreeOpen(key: string, open: readonly string[]): void {
    this.fileTreeOpen.update((all) => ({ ...all, [key]: open }));
  }
  loadFolder(path: string): void {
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
  readonly healthColumns: readonly TableColumn[] = [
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
  readonly healthColumnsIt: readonly TableColumn[] = [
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
  readonly healthRows: readonly TableRow[] = [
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
  readonly healthRowsIt: readonly TableRow[] = [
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
  readonly healthSelected = signal<Readonly<Record<string, string>>>({});
  selectHealth(key: string, id: string): void {
    this.healthSelected.update((all) => ({ ...all, [key]: id }));
  }
  readonly runColumns: readonly TableColumn[] = [
    { id: 'run', label: 'Run' },
    { id: 'result', label: 'Result', sortable: true },
  ];
  readonly runRows: readonly TableRow[] = [
    {
      id: 'run-5',
      cells: {
        run: 'Run 5',
        result: { kind: 'text', label: 'Running', icon: 'play', tone: 'accent' },
      },
    },
    {
      id: 'run-4',
      cells: {
        run: 'Run 4',
        result: { kind: 'text', label: 'Finished', icon: 'check', tone: 'ok' },
      },
    },
    {
      id: 'run-3',
      cells: { run: 'Run 3', result: { kind: 'text', label: 'No changes', icon: 'minus' } },
    },
    {
      id: 'run-2',
      cells: {
        run: 'Run 2',
        result: {
          kind: 'text',
          label: 'Failed',
          icon: 'error',
          tone: 'danger',
          hint: 'Two of the twelve relay tests fail.',
          tip: true,
        },
      },
    },
    {
      id: 'run-1',
      cells: {
        run: 'Run 1',
        result: {
          kind: 'text',
          label: 'Stopped',
          icon: 'stop',
          tone: 'warn',
          hint: 'Stopped by the owner before its tests ran.',
          tip: true,
        },
      },
    },
  ];
  readonly projectColumns: readonly TableColumn[] = [
    { id: 'project', label: 'Project' },
    { id: 'area', label: 'Area' },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'checked', label: 'Checked', sortable: true },
    { id: 'due', label: 'Due', sortable: true },
  ];
  readonly projectRows: readonly TableRow[] = [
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
   * F-003-T12: Title is the row's title (emphasis), Updated is muted, ID and Actions never wrap (nowrap).
   */
  readonly recordColumns: readonly TableColumn[] = [
    { id: 'rank', label: '#', order: true, align: 'end' },
    { id: 'id', label: 'ID', sortable: true, nowrap: true },
    { id: 'title', label: 'Title', wrap: true, sortable: true, emphasis: true },
    { id: 'steps', label: 'Steps', align: 'end' },
    { id: 'updated', label: 'Updated', sortable: true, muted: true },
    { id: 'state', label: 'State' },
    { id: 'act', label: 'Actions', nowrap: true },
  ];
  readonly recordRows: readonly TableRow[] = [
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
  readonly groupColumns: readonly TableColumn[] = [
    { id: 'area', label: 'Area', sortable: true },
    { id: 'steps', label: 'Steps', sortable: true, align: 'end' },
    { id: 'done', label: 'Done', sortable: true },
  ];
  readonly groupRows: readonly TableRow[] = [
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
  readonly groupIds: readonly string[] = ['group:build', 'group:run'];
  /** B-071-T01: subtotal rows leave their first cell empty; the fold is named from the area column or `groupLabel`. */
  readonly subtotalColumns: readonly TableColumn[] = [
    { id: 'step', label: 'Step' },
    { id: 'area', label: 'Area' },
    { id: 'hours', label: 'Hours', align: 'end' },
  ];
  readonly subtotalRows: readonly TableRow[] = [
    { id: 'sub:build', cells: { step: '', area: 'Build', hours: '5' } },
    { id: 's-1', group: 'sub:build', cells: { step: 'S-1', area: 'Build', hours: '3' } },
    { id: 's-2', group: 'sub:build', cells: { step: 'S-2', area: 'Build', hours: '2' } },
    { id: 'sub:run', groupLabel: 'Run subtotal', cells: { step: '', area: '', hours: '1' } },
    { id: 's-3', group: 'sub:run', cells: { step: 'S-3', area: 'Run', hours: '1' } },
  ];

  readonly groupFolds = signal<Readonly<Record<string, readonly string[]>>>({});
  setGroupFolds(key: string, folded: readonly string[]): void {
    this.groupFolds.update((all) => ({ ...all, [key]: folded }));
  }
  /** F-030-T01: the menu demo, one open theme at a time. */
  readonly menuItems: readonly MenuItem[] = [
    { label: 'Open', value: 'open' },
    { label: 'Archive', value: 'archive', disabled: true },
    { label: 'Rename', value: 'rename' },
    { label: 'Delete', value: 'delete' },
    // B-027-T01: a label wider than the menu's 160 px minimum, as NERV's "Dai priorità a questo".
    { label: 'Prioritise this one and what it needs', value: 'prioritise' },
  ];
  readonly openMenu = signal('');
  readonly menuAt = signal<MenuPoint | null>(null);
  readonly menuChosen = signal('');
  /** F-006-T13: which theme's Details panel is shown. */
  readonly shownDetails = signal<Readonly<Record<string, boolean>>>({});
  toggleDetails(key: string): void {
    this.shownDetails.update((shown) => ({ ...shown, [key]: !shown[key] }));
  }
  readonly tableSelected = signal('');
  readonly tableSort = signal('none');
  /** The image-choice sample uses inline SVG placeholders, so the catalogue passes a pattern that allows them. */
  readonly imagePattern = /^data:image\/svg\+xml,/;
  /** F-084-T01: bx-status-card in Italian, as 𖣂 NERV's chat says it ("Stato: ok"); the third card in English. */
  readonly statusItalian = {
    status: 'Stato',
    ok: 'ok',
    waiting: 'in attesa',
    error: 'errore',
    fallbackTitle: 'Stato',
    invalid: 'Superficie non valida',
  };
  readonly statusLabelSamples = {
    ok: statusSample('Nodo', 'Ultimo battito 12 s fa.', 'ok'),
    waiting: statusSample('Backup', 'In coda dopo la sincronizzazione notturna.', 'waiting'),
    error: statusSample('Printer', 'No answer on the local network.', 'error'),
  };
  readonly imageChoice = signal('');
  readonly titleLineTab = signal('river');
  /** F-003-T10: the tablist-only sample in English and Italian, with host panel ids unique per theme section. */
  readonly titleLineTabs = new Map(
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
  readonly demoTabs: readonly TabItem[] = [
    { id: 'status', label: 'Status' },
    { id: 'queue', label: 'Queue' },
    { id: 'log', label: 'Log', disabled: true },
  ];
  applySortableOrder(ids: readonly string[]): void {
    const byId = new Map(this.sortableItems().map((item) => [item.id, item]));
    this.sortableItems.set(ids.map((id) => byId.get(id)!));
    this.sortableOrder.set(ids);
  }
  applyTripStopOrder(ids: readonly string[]): void {
    const byId = new Map(this.tripStops().map((item) => [item.id, item]));
    this.tripStops.set(ids.map((id) => byId.get(id)!));
  }
  removeTripStop(id: string): void {
    this.tripStops.update((stops) => stops.filter((stop) => stop.id !== id));
  }
  readonly colourTokens = SEMANTIC_TOKENS.filter((t) => !/font|radius/.test(t));
  private readonly byKey = new Map([...THEMES, 'variant'].map((k) => [k, samples(k)]));
  samplesFor(key: string) {
    return this.byKey.get(key) ?? [];
  }
  /** F-043-T03: one wiring sample per section, so each board's title names its section. */
  private readonly wiringByKey = new Map([...THEMES, 'variant'].map((k) => [k, wiringSample(k)]));
  wiringFor(key: string) {
    return this.wiringByKey.get(key);
  }
  readonly wiringEvent = signal('');
}
