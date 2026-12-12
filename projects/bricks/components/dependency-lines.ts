import { Component, input, output } from '@angular/core';

/** One drawn dependency line: `to` needs `from`; `d` is its SVG path in the host's coordinates. */
export interface DependencyLine {
  readonly from: string;
  readonly to: string;
  readonly d: string;
  /** The line's place in a chain: `waits` draws it dashed. */
  readonly role?: 'needs' | 'waits' | null;
  /** In the hovered, focused or selected chain: the accent, thicker. */
  readonly lit?: boolean;
  /** On the critical path: the accent, thickest. */
  readonly critical?: boolean;
  /** The host's kind of line, as `data-edge-kind`. */
  readonly kind?: string | null;
  /** F-017-T27: the host's names for the two ends in the line's name (a short name); `from` and `to` by default. */
  readonly fromName?: string;
  readonly toName?: string;
  /** F-017-T27: a kind the host draws apart (order lines): dotted, so it does not read as a dependency. */
  readonly dashed?: boolean;
}

let nextId = 0;

/**
 * B-040: the one dependency-line style, shared by `bx-work-graph` and `bx-river` (STYLE-GUIDE, "Dependency lines").
 * Put it on an SVG group inside the host's SVG (`<svg:g bxDependencyLines [lines]="…" />`): each line is an edge
 * path with an arrowhead, a 12 px transparent hit path, and a focusable button named "from … to …" that emits
 * `lineSelect` on a click, Enter or Space.
 */
@Component({
  selector: 'g[bxDependencyLines]',
  template: `
    <svg:defs>
      <svg:marker
        [attr.id]="arrowId"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <svg:path d="M 0 1 L 10 5 L 0 9 z" class="bx-wg-arrow" />
      </svg:marker>
      <svg:marker
        [attr.id]="arrowLitId"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <svg:path d="M 0 1 L 10 5 L 0 9 z" class="bx-wg-arrow-crit" />
      </svg:marker>
    </svg:defs>
    @for (l of lines(); track $index) {
      <svg:g
        class="bx-wg-line"
        part="line"
        role="button"
        cursor="pointer"
        tabindex="0"
        [class.lit]="l.lit"
        [attr.data-role]="l.role ?? null"
        [attr.data-line]="l.from + '->' + l.to"
        [attr.data-edge-kind]="l.kind ?? null"
        [attr.data-dashed]="l.dashed ? '' : null"
        [attr.aria-label]="lineFrom() + ' ' + (l.fromName ?? l.from) + ' ' + lineTo() + ' ' + (l.toName ?? l.to)"
        (click)="pick(l)"
        (keydown.enter)="pick(l)"
        (keydown.space)="$event.preventDefault(); pick(l)"
      >
        <svg:path
          class="bx-wg-hit"
          fill="none"
          stroke="transparent"
          stroke-width="12"
          pointer-events="stroke"
          [attr.d]="l.d"
        />
        <svg:path
          class="bx-wg-edge"
          part="edge"
          [class.critical]="l.critical"
          [attr.d]="l.d"
          [attr.marker-end]="'url(#' + (l.critical || l.lit ? arrowLitId : arrowId) + ')'"
        />
      </svg:g>
    }
  `,
  styles: `
    .bx-wg-line:is(.lit, :hover, :focus-visible) .bx-wg-edge {
      stroke: var(--bx-accent);
      stroke-width: 2.5;
    }
    .bx-wg-edge {
      fill: none;
      stroke: var(--bx-border);
      stroke-width: 1.5;
    }
    .bx-wg-edge.critical {
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .bx-wg-arrow {
      fill: var(--bx-border);
    }
    .bx-wg-arrow-crit {
      fill: var(--bx-accent);
    }
    .bx-wg-line[data-role='waits'] .bx-wg-edge {
      stroke-dasharray: 6 3;
    }
    .bx-wg-line[data-dashed] .bx-wg-edge {
      stroke-dasharray: 2 4;
    }
  `,
})
export class BxDependencyLines {
  readonly lines = input<readonly DependencyLine[]>([]);
  /** The words of each line's name: "{lineFrom} {from} {lineTo} {to}". */
  readonly lineFrom = input('Line from');
  readonly lineTo = input('to');
  readonly lineSelect = output<{ from: string; to: string }>();

  protected readonly arrowId = `bx-dl-arrow-${++nextId}`;
  protected readonly arrowLitId = `bx-dl-arrow-lit-${nextId}`;

  protected pick(l: DependencyLine): void {
    this.lineSelect.emit({ from: l.from, to: l.to });
  }
}
