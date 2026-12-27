/** The catalogue page's styles, shared by the shell and every lazy section, so each is styled as when the page was one component (B-020). */
export const CATALOGUE_STYLES = `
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
    .git-demo {
      block-size: 16rem;
    }
    .schema-demo {
      block-size: 22rem;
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
`;
