/**
 * B-060-T02: the look of `bx-river`'s lines, their words and the marks in the queues' colours; its last sheet, after
 * the ones in river.ts. The build limits the size of one sheet, and the river's own had none left.
 */
export const RIVER_LINE_STYLES = `
    /* B-106-T06: 100cqi in the river is the width it has before it scrolls. */
    .bx-rv-scroll {
      container-type: inline-size;
    }
    /* What the least columns and gaps miss of that width: when anything, the river scrolls anyway, and the gaps take the room for three lines at once. */
    .bx-rv[data-needs='all'] {
      --bx-rv-short: calc(
        var(--bx-rv-rail, 0px) + var(--bx-rv-columns, 1) * var(--bx-rv-column-min) +
          (var(--bx-rv-columns, 1) - 1) * var(--bx-rv-gap-fit) - 100cqi
      );
      --bx-rv-gap-least: calc(
        var(--bx-rv-gap-fit) +
          clamp(
            0px,
            1000 * var(--bx-rv-short),
            max(0px, var(--bx-river-gap-lines) - var(--bx-rv-gap-fit))
          )
      );
    }
    /* F-033-T55: over the cards' edges, where the lines start and end, and the now line. */
    .bx-rv-returns {
      z-index: 2;
    }
    .bx-rv-returns [data-kind='fix'] {
      --bx-rv-return: var(--bx-danger);
      --bx-rv-return-dash: 9 5;
    }
    .bx-rv-returns [data-kind='carry'] {
      --bx-rv-return: var(--bx-warn);
      --bx-rv-return-dash: 0 5;
    }
    .bx-rv-return path {
      fill: none;
    }
    .bx-rv-return-edge {
      stroke: var(--bx-surface);
      stroke-width: calc(var(--bx-line-width) * 6);
    }
    .bx-rv-return-line {
      stroke: var(--bx-rv-return);
      stroke-width: calc(var(--bx-line-width) * 2);
      stroke-dasharray: var(--bx-rv-return-dash);
    }
    /* B-106-T03: as wide as a dependency line's; the cards keep their own presses, as a line only touches their edge. */
    .bx-rv-return-hit {
      stroke: transparent;
      stroke-width: 12;
      pointer-events: stroke;
    }
    .bx-rv-return[data-lit] .bx-rv-return-line {
      stroke-width: calc(var(--bx-line-width) * 3);
    }
    /* In the browser's top layer: no scroll area cuts it. It never stands between the pointer and the river. */
    .bx-rv-tip {
      position: fixed;
      inset: auto;
      box-sizing: border-box;
      inline-size: max-content;
      max-inline-size: min(22rem, calc(100vw - 2 * var(--bx-space-2)));
      margin: 0;
      padding: var(--bx-space-1) var(--bx-space-2);
      border: 0;
      border-radius: var(--bx-control-radius);
      background: var(--bx-text);
      color: var(--bx-surface);
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-tight);
      pointer-events: none;
    }
    .bx-rv-tip > span {
      display: -webkit-box;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow-wrap: anywhere;
    }
    .bx-rv-tip > span + span {
      margin-block-start: var(--bx-space-1);
    }
    .bx-rv-return[data-kind='carry'] .bx-rv-return-line {
      stroke-linecap: round;
    }
    /* B-106 (owner 2026-12-22, "colour per queue"): in the colour of the queue waited for, as the mark at its name. */
    [data-colour='1'] {
      --bx-rv-return: var(--bx-river-queue-1);
    }
    [data-colour='2'] {
      --bx-rv-return: var(--bx-river-queue-2);
    }
    [data-colour='3'] {
      --bx-rv-return: var(--bx-river-queue-3);
    }
    [data-colour='4'] {
      --bx-rv-return: var(--bx-river-queue-4);
    }
    .bx-rv-need {
      --bx-dependency-line-color: var(--bx-rv-return);
      --bx-dependency-line-lit-color: var(--bx-rv-return);
    }
    .bx-rv-need[data-long] {
      --bx-dependency-line-dash: 11 4;
    }
    /* Its room is kept while its colour is on no line, so the head stays as it is. */
    .bx-rv-head-mark {
      display: inline-block;
      inline-size: 0.7em;
      block-size: 0.7em;
      margin-inline-end: 0.45em;
      border-radius: 2px;
      background: var(--bx-rv-return);
      forced-color-adjust: none;
      visibility: hidden;
    }
    /* As long as the longer dash. */
    .bx-rv-head-mark[data-long] {
      inline-size: 1.4em;
      block-size: 0.35em;
      margin-block-end: 0.175em;
    }
    .bx-rv-head-mark[data-shown] {
      visibility: visible;
    }
    /* A card or a line is looked at: the lines that are not its own step back. */
    :is(.bx-rv-return, .bx-rv-return-ends)[data-quiet],
    .bx-rv-need[data-quiet] {
      opacity: 0.25;
      /* Together, so that lines on one way are no brighter than one. */
      --bx-dependency-line-quiet: 1;
    }
    .bx-rv-return-node,
    .bx-rv-return-ends polygon {
      fill: var(--bx-rv-return);
    }
    .bx-rv-return-start {
      fill: var(--bx-surface);
      stroke: var(--bx-rv-return);
      stroke-width: calc(var(--bx-line-width) * 2);
    }
    .bx-rv-lines {
      /* F-033-T55 (owner 2026-12-22): every line of the river is as thick; the lit ones stay thicker. */
      --bx-dependency-line-width: calc(var(--bx-line-width) * 2);
      /* B-105: plain to see without a pointer; the border's colour is too faint. */
      --bx-dependency-line-color: var(--bx-text-muted);
      --bx-dependency-line-lit-color: var(--bx-text-muted);
      --bx-dependency-line-dash: 4 3;
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      overflow: visible;
      pointer-events: none;
    }
    /* F-033-T69: 100cqi in the river is the width in view. */
    .bx-rv-scroll {
      container-type: inline-size;
    }
    /* Where the river scrolls sideways, the side with more fades and the scrollbar stays drawn. */
    .bx-rv-scroll:is([data-more-left], [data-more-right]) {
      --bx-rv-fade: calc(2 * var(--bx-space-3));
      scrollbar-color: var(--bx-scrollbar-thumb) var(--bx-scrollbar-track);
      mask-image: linear-gradient(
        to right,
        transparent,
        #000 var(--bx-rv-fade-left, 0px) calc(100% - var(--bx-rv-fade-right, 0px)),
        transparent
      );
    }
    .bx-rv-scroll[data-more-left] {
      --bx-rv-fade-left: var(--bx-rv-fade);
      --bx-rv-pool-head-bg: var(--bx-surface);
    }
    .bx-rv-scroll[data-more-right] {
      --bx-rv-fade-right: var(--bx-rv-fade);
    }
`;
