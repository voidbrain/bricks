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
  /** Another line is looked at: this one steps back (B-106). */
  readonly quiet?: boolean;
  /** F-098: selected by the reader: drawn as `lit`, and said to a screen reader. */
  readonly selected?: boolean;
  /** F-033-T63: it leads on to work that is held: thin, muted and with no arrowhead; the host adds a sign. */
  readonly held?: boolean;
  /** On the critical path: the accent, thickest. */
  readonly critical?: boolean;
  /** The host's kind of line, as `data-edge-kind`. */
  readonly kind?: string | null;
  /** F-017-T27: the host's names for the two ends in the line's name (a short name); `from` and `to` by default. */
  readonly fromName?: string;
  readonly toName?: string;
  /** F-017-T27: a kind the host draws apart (order lines): dotted, so it does not read as a dependency. */
  readonly dashed?: boolean;
  /** F-017-T29: the line's tone: its token, weight or dash and arrowhead, and its word after the name. */
  readonly tone?: DependencyLineTone | null;
  /** F-017-T28: a line that selects nothing (it stands for several): a named picture, not a button or a focus stop. */
  readonly plain?: boolean;
  /** B-106-T03: why the line is there, in the host's words; said after the line's name. */
  readonly reason?: string;
}

/** F-017-T29: `ok` in --bx-ok, `decision` in --bx-warn, `dim` in --bx-text-muted, `faded` in --bx-border. */
export type DependencyLineTone = 'ok' | 'decision' | 'dim' | 'faded';

const TONES: readonly DependencyLineTone[] = ['ok', 'decision', 'dim', 'faded'];

let nextId = 0;

/**
 * B-040: the one dependency-line style, shared by `bx-work-graph` and `bx-river` (STYLE-GUIDE, "Dependency lines").
 * Put it on an SVG group inside the host's SVG (`<svg:g bxDependencyLines [lines]="…" />`): each line is an edge
 * path with an arrowhead, a 12 px transparent hit path, and a focusable button named "from … to …" that emits
 * `lineSelect` on a click, Enter or Space; a `plain` line is a named picture instead.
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
      @for (t of tones; track t) {
        <svg:marker
          [attr.id]="arrowId + '-' + t"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <svg:path d="M 0 1 L 10 5 L 0 9 z" [attr.class]="'bx-wg-arrow-' + t" />
        </svg:marker>
      }
    </svg:defs>
    @for (l of lines(); track l.from + '>' + l.to + '>' + l.kind) {
      <svg:g
        class="bx-wg-line"
        part="line"
        [attr.role]="l.plain ? 'img' : 'button'"
        [attr.cursor]="l.plain ? null : 'pointer'"
        [attr.tabindex]="l.plain ? null : stops() ? 0 : -1"
        [class.bx-dependency-lines-plain]="l.plain"
        [class.bx-dependency-lines-lit]="l.lit || l.selected"
        [class.bx-dependency-lines-quiet]="l.quiet"
        [attr.aria-pressed]="l.plain ? null : !!l.selected"
        [attr.data-role]="l.role ?? null"
        [attr.data-line]="l.from + '->' + l.to"
        [attr.data-edge-kind]="l.kind ?? null"
        [attr.data-dashed]="l.dashed ? '' : null"
        [attr.data-tone]="l.tone ?? null"
        [attr.data-held]="l.held ? '' : null"
        [attr.aria-label]="name(l)"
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
          [class.bx-dependency-lines-critical]="l.critical"
          [attr.d]="l.d"
          [attr.marker-end]="l.held ? null : 'url(#' + arrow(l) + ')'"
        />
      </svg:g>
    }
  `,
  styles: `
    .bx-wg-line:is(.bx-dependency-lines-lit, :hover, :focus-visible) .bx-wg-edge {
      stroke: var(--bx-dependency-line-lit-color, var(--bx-accent));
      stroke-width: 2.5;
    }
    /* F-098: Chromium draws its own box around a clicked line too; the mark is for the keyboard. */
    [data-line]:focus:not(:focus-visible) {
      outline: none;
    }
    .bx-wg-line.bx-dependency-lines-quiet:not(:hover, :focus-visible) {
      opacity: var(--bx-dependency-line-quiet, 0.25);
    }
    .bx-dependency-lines-plain path {
      pointer-events: none;
    }
    .bx-wg-edge {
      fill: none;
      stroke: var(--bx-dependency-line-color, var(--bx-border));
      stroke-width: var(--bx-dependency-line-width, 1.5);
    }
    .bx-wg-edge.bx-dependency-lines-critical {
      stroke: var(--bx-accent);
      stroke-width: 3;
    }
    .bx-wg-arrow {
      fill: var(--bx-dependency-line-color, var(--bx-border));
    }
    .bx-wg-arrow-crit {
      fill: var(--bx-dependency-line-lit-color, var(--bx-accent));
    }
    .bx-wg-line[data-role='waits'] .bx-wg-edge {
      stroke-dasharray: var(--bx-dependency-line-dash, 6 3);
    }
    .bx-wg-line[data-dashed] .bx-wg-edge {
      stroke-dasharray: 2 4;
    }
    .bx-wg-line[data-held] .bx-wg-edge {
      stroke: var(--bx-text-muted);
    }
    .bx-wg-line[data-held]:not(.bx-dependency-lines-lit, :hover, :focus-visible) .bx-wg-edge {
      stroke-width: var(--bx-line-width);
    }
    /* F-017-T29: a tone keeps its token when lit or critical; its weight or dash tells it apart without colour. */
    .bx-wg-line[data-tone='ok'] .bx-wg-edge {
      stroke: var(--bx-ok);
      stroke-width: 2.5;
    }
    .bx-wg-line[data-tone='decision'] .bx-wg-edge {
      stroke: var(--bx-warn);
      stroke-width: 3.5;
      stroke-dasharray: 10 3 2 3;
    }
    .bx-wg-line[data-tone='dim'] .bx-wg-edge {
      stroke: var(--bx-text-muted);
      stroke-width: 1.5;
      stroke-dasharray: 6 3;
    }
    .bx-wg-line[data-tone='faded'] .bx-wg-edge {
      stroke: var(--bx-border);
      stroke-width: 1;
      stroke-dasharray: 1 3;
    }
    .bx-wg-line[data-tone]:is(.bx-dependency-lines-lit, :hover, :focus-visible) .bx-wg-edge {
      stroke-width: 4;
    }
    .bx-wg-arrow-ok {
      fill: var(--bx-ok);
    }
    .bx-wg-arrow-decision {
      fill: var(--bx-warn);
    }
    .bx-wg-arrow-dim {
      fill: var(--bx-text-muted);
    }
    .bx-wg-arrow-faded {
      fill: var(--bx-border);
    }
  `,
})
export class BxDependencyLines {
  readonly lines = input<readonly DependencyLine[]>([]);
  /** B-105-T02: off, no line is a keyboard stop: for a host whose cards say where their lines go and why. */
  readonly stops = input(true);
  /** The words of each line's name: "{lineFrom} {from} {lineTo} {to}". */
  readonly lineFrom = input('Line from');
  readonly lineTo = input('to');
  /** F-017-T29: the word after a toned line's name ("Line from A to B, decision"). */
  readonly toneWords = input<Readonly<Record<DependencyLineTone, string>>>({
    ok: 'taken',
    decision: 'decision',
    dim: 'conditional',
    faded: 'not taken',
  });
  readonly lineSelect = output<{ from: string; to: string }>();

  protected readonly arrowId = `bx-dl-arrow-${++nextId}`;
  protected readonly arrowLitId = `bx-dl-arrow-lit-${nextId}`;
  protected readonly tones = TONES;

  protected name(l: DependencyLine): string {
    const name = `${this.lineFrom()} ${l.fromName ?? l.from} ${this.lineTo()} ${l.toName ?? l.to}`;
    const toned = l.tone ? `${name}, ${this.toneWords()[l.tone]}` : name;
    return l.reason ? `${toned}: ${l.reason}` : toned;
  }

  protected arrow(l: DependencyLine): string {
    if (l.tone) return `${this.arrowId}-${l.tone}`;
    return l.critical || l.lit || l.selected ? this.arrowLitId : this.arrowId;
  }

  protected pick(l: DependencyLine): void {
    if (!l.plain) this.lineSelect.emit({ from: l.from, to: l.to });
  }
}
