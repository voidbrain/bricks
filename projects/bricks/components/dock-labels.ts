/**
 * The dock's words; English defaults, the app passes its own. `{panel}` is the panel's heading, `{position}` and
 * `{count}` its place in the column, `{size}` a width or height in px.
 */
export interface DockLabels {
  /** The grip: a button that opens the panel's menu. */
  arrange: string;
  up: string;
  down: string;
  float: string;
  dock: string;
  taller: string;
  shorter: string;
  wider: string;
  narrower: string;
  reset: string;
  close: string;
  /** The panel's own buttons: fold / unfold, and float it over the page / put it back in the column. */
  fold: string;
  unfold: string;
  detach: string;
  attach: string;
  /** The names of the resize handles. */
  width: string;
  panelWidth: string;
  panelHeight: string;
  /** After a floating panel's summary. */
  floating: string;
  /** The marked place a dragged panel drops into. */
  drop: string;
  /** What a screen reader says of a title after its name. */
  dockedHint: string;
  floatingHint: string;
  /** Results, announced. */
  moved: string;
  floated: string;
  docked: string;
  resized: string;
  /** `{panel}` lists the headings. */
  madeRoom: string;
  wasReset: string;
}

/** The words when the app gives none. */
export const ENGLISH: DockLabels = {
  arrange: 'Arrange {panel}',
  up: 'Move up',
  down: 'Move down',
  float: 'Float over the page',
  dock: 'Put back in the column',
  taller: 'Taller',
  shorter: 'Shorter',
  wider: 'Wider',
  narrower: 'Narrower',
  reset: 'Reset all panels',
  close: 'Close {panel}',
  fold: 'Fold {panel}',
  unfold: 'Unfold {panel}',
  detach: 'Float {panel} over the page',
  attach: 'Put {panel} back in the column',
  width: 'Column width',
  panelWidth: '{panel} width',
  panelHeight: '{panel} height',
  floating: 'floating',
  drop: 'Drop here: {panel} snaps back',
  dockedHint: 'Up and down arrow keys move the panel in the column.',
  floatingHint: 'Arrow keys move the panel, with Shift in larger steps.',
  moved: '{panel} moved to position {position} of {count}.',
  floated: '{panel} floats over the page.',
  docked: '{panel} is back in the column, position {position} of {count}.',
  resized: '{panel}: {size} pixels.',
  madeRoom: '{panel} folded to make room.',
  wasReset: 'Panels are back as they were at first.',
};
