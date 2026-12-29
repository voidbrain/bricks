/**
 * The bricks icon set: a few line icons drawn on one 24 px box with a 2 px stroke in `currentColor`, so an icon
 * takes its colour from the text around it and every theme. Path data only, rendered inline by `bx-icon`
 * (`@voidbrain/bricks/components`): no icon font, no sprite file, no CDN. Icons are added on real demand.
 */
export const ICON_VIEWBOX = '0 0 24 24';

export const ICONS = {
  check: ['M4 12l5 5L20 6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  plus: ['M12 5v14', 'M5 12h14'],
  grip: ['M9 5h.01', 'M15 5h.01', 'M9 12h.01', 'M15 12h.01', 'M9 19h.01', 'M15 19h.01'],
  minus: ['M5 12h14'],
  'chevron-up': ['M6 15l6-6 6 6'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  // F-095-T03: a window of bx-window-layout fills the area, and comes back; `minus` minimizes it.
  maximize: ['M5 5h14v14H5z'],
  restore: ['M5 9h10v10H5z', 'M9 9V5h10v10h-4'],
  // F-105: NERV's page header reads its data again.
  refresh: ['M20 11a8 8 0 1 0-2.3 6.7', 'M20 5v6h-6'],
  search: ['M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z', 'M20 20l-4-4'],
  info: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 11v5', 'M12 8h.01'],
  warning: ['M12 3L2 20h20z', 'M12 10v4', 'M12 17h.01'],
  error: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M15 9l-6 6', 'M9 9l6 6'],
  // F-006-T14: NERV's Workshop toolbar (NERV F-164-T70) and its views.
  'collapse-all': ['M7 3l5 5 5-5', 'M7 21l5-5 5 5', 'M4 12h16'],
  'expand-all': ['M7 8l5-5 5 5', 'M7 16l5 5 5-5', 'M4 12h16'],
  'show-done': ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M8 12l3 3 5-6'],
  'hide-to-verify': [
    'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z',
    'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    'M4 4l16 16',
  ],
  'dependency-lines': [
    'M5 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M19 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M7 6h4a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2h2',
  ],
  'flow-lines': ['M3 18c5 0 5-12 11-12h7', 'M18 3l3 3-3 3'],
  chain: [
    'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1',
    'M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  ],
  area: ['M3 7l9-4 9 4-9 4z', 'M3 12l9 4 9-4', 'M3 17l9 4 9-4'],
  record: ['M6 3h9l4 4v14H6z', 'M15 3v4h4', 'M9 12h7', 'M9 16h7'],
  graph: [
    'M6 4a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M18 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M6 16a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M8 7l8 4',
    'M8 17l8-4',
  ],
  tree: ['M4 5h8', 'M7 5v13', 'M7 11h4', 'M7 18h4', 'M14 11h6', 'M14 18h6'],
  kanban: ['M4 4h4v16H4z', 'M10 4h4v10h-4z', 'M16 4h4v13h-4z'],
  treemap: ['M3 4h18v16H3z', 'M13 4v16', 'M3 13h10', 'M13 10h8'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  timeline: ['M4 6h8', 'M8 12h12', 'M6 18h8'],
  // F-006-T17: one icon per step category (𖣂 NERV docs/decisions/workshop-v2.md), for 𖣂 NERV F-164-T22.
  code: ['M8 7l-5 5 5 5', 'M16 7l5 5-5 5', 'M14 4l-4 16'],
  docs: ['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9 12h6', 'M9 16h6'],
  folder: ['M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z'],
  research: ['M9 3h6', 'M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3', 'M7.5 15h9'],
  evaluation: ['M4 20h16', 'M7 20v-6', 'M12 20V6', 'M17 20v-10'],
  'owner-check': [
    'M9 4a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
    'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6',
    'M15 11l2 2 4-4',
  ],
  'night-run': ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
  // F-033-T38: a night slot's actions in bx-calendar (𖣂 NERV F-221-T03): Pause, Stop, Resume.
  pause: ['M8 5v14', 'M16 5v14'],
  stop: ['M6 6h12v12H6z'],
  play: ['M7 4l13 8-13 8z'],
  // F-033-T25: the owner's session in bx-calendar's planner, a face as NERV's approved mock.
  face: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M9 10h.01', 'M15 10h.01', 'M9 15h6'],
  'day-off': ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M5.6 5.6l12.8 12.8'],
  holiday: ['M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.7l-5.3 2.8 1.1-6-4.4-4.2 6-.8z'],
  purchase: ['M3 4h2l2.5 11h11L21 7H6.5', 'M9 19h.01', 'M17 19h.01'],
  hardware: [
    'M7 7h10v10H7z',
    'M10 3v4',
    'M14 3v4',
    'M10 17v4',
    'M14 17v4',
    'M3 10h4',
    'M3 14h4',
    'M17 10h4',
    'M17 14h4',
  ],
  // F-017-T16: a queue's mark on step cards and rows (𖣂 NERV F-185-T06): a runner, the queue that runs the step.
  runner: [
    'M14 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M7 11l3-3h4l2 4h3',
    'M12 8l-2 6 4 3v4',
    'M10 14l-2 3H4',
  ],
  // F-006-T09: the chat's floating button (𖣂 NERV F-164-T57): a speech bubble.
  chat: ['M4 5h16v11H10l-6 4z'],
  // F-033-T07: before each day line's date on the river (𖣂 NERV F-181-T20): a calendar page.
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5'],
  // F-047-T01: bx-copy-block's copy button (𖣂 NERV F-207-T01): two sheets, one over the other.
  copy: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  // F-033-T24: a band's step ticks (𖣂 NERV F-181-T33's mock): the step now a filled dot, a step to do an empty circle.
  dot: ['M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z', 'M12 12h.01'],
  circle: ['M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10z'],
  // F-058-T01: action rows on bx-timeline, one icon per agent action kind (𖣂 NERV:F-216's job panel).
  read: ['M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3z', 'M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'],
  write: ['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M12 11v6', 'M9 14h6'],
  terminal: ['M3 5h18v14H3z', 'M7 10l3 2-3 2', 'M12 15h5'],
  'test-pass': [
    'M9 3h6',
    'M10 3v5l-5 10a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-10V3',
    'M9 15l2 2 4-4',
  ],
  'test-fail': [
    'M9 3h6',
    'M10 3v5l-5 10a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-10V3',
    'M10 13l4 4',
    'M14 13l-4 4',
  ],
  commit: ['M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z', 'M3 12h5', 'M16 12h5'],
  'pull-request': [
    'M6 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M6 7v10',
    'M6 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M18 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
    'M18 17V9a2 2 0 0 0-2-2h-4',
    'M14 5l-2 2 2 2',
  ],
  thinking: ['M7 15a4 4 0 0 1 0-8a5 5 0 0 1 9.6-1.2A4 4 0 0 1 17 15z', 'M8 19h.01', 'M5 21h.01'],
  waiting: [
    'M6 3h12',
    'M6 21h12',
    'M7 3c0 5 10 5 10 9s-10 4-10 9',
    'M17 3c0 5-10 5-10 9s10 4 10 9',
  ],
  // F-056-T02: the drawing tools of bx-tool-palette (🗿 Clay's board, owner 2026-12-13); lasso is F-054-T05's, below.
  pointer: ['M5 3l5 17 2.5-7.5L20 10z'],
  line: ['M5 19L19 5'],
  arrow: ['M5 19L19 5', 'M10 5h9v9'],
  rectangle: ['M4 6h16v12H4z'],
  ellipse: ['M12 6c4.4 0 8 2.7 8 6s-3.6 6-8 6-8-2.7-8-6 3.6-6 8-6z'],
  text: ['M5 5h14', 'M12 5v14', 'M9 19h6'],
  pan: ['M12 3v18', 'M3 12h18', 'M9 6l3-3 3 3', 'M9 18l3 3 3-3', 'M6 9l-3 3 3 3', 'M18 9l3 3-3 3'],
  zoom: ['M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z', 'M20 20l-4-4', 'M11 8v6', 'M8 11h6'],
  // F-033-T36: a waiting PR cell on the river (𖣂 NERV F-181-T46's mock): a clock face.
  clock: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', 'M12 7v5l3 2'],
  // F-033-T49: a PR sent back by its lander (bx-landing-board), apart from a failed one: a raised hand (B-121).
  'sent-back': [
    'M8 12V6a1.5 1.5 0 0 1 3 0v5',
    'M11 11V4.5a1.5 1.5 0 0 1 3 0V11',
    'M14 11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-2.5 0-4-1-5.2-3L3 14.5a1.5 1.5 0 0 1 2.6-1.5L8 15.5V12',
  ],
  // F-054-T05: the board's freehand lasso tool (🗿 Clay's tool palette): a loop of rope with its tail.
  lasso: [
    'M12 4c4.4 0 8 2.2 8 5s-3.6 5-8 5s-8-2.2-8-5s3.6-5 8-5z',
    'M8 13.5c-1.5 1.5-1 3 .5 4s1 2.5-.5 3.5',
  ],
  // F-082-T01: the board's eraser (🗿 Clay's freehand drawing); its pen is `edit`.
  eraser: ['M4 15L14 5l6 6-9 9H8z', 'M9 10l6 6', 'M11 20h9'],
} as const satisfies Record<string, readonly string[]>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as readonly IconName[];

/** Whether `value` names an icon in the set (own names only, case-sensitive). */
export function isIconName(value: unknown): value is IconName {
  return typeof value === 'string' && Object.hasOwn(ICONS, value);
}

/** The path data of an icon, one `d` per path. */
export function iconPaths(name: IconName): readonly string[] {
  return ICONS[name];
}
