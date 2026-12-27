import { Component, effect, inject, input, signal, viewChildren } from '@angular/core';
import {
  BxBadge,
  BxButton,
  BxFormField,
  BxIconButton,
  BxInput,
  BxToggle,
  BxWindow,
  BxWindowLayout,
  BxWindowMessage,
  type WindowRect,
} from '@voidbrain/bricks/components';
import { BxTerminal } from '@voidbrain/bricks/terminal';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Window layout" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-window-layout-section',
  imports: [
    BxWindowLayout,
    BxWindow,
    BxWindowMessage,
    BxBadge,
    BxButton,
    BxFormField,
    BxIconButton,
    BxInput,
    BxToggle,
    BxTerminal,
  ],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    `
      .window-over-wrap {
        display: flex;
        flex-direction: column;
        gap: var(--bx-space-2);
      }
      .window-over-demo {
        display: flex;
        flex-direction: column;
        gap: var(--bx-space-2);
        border: var(--bx-line-width) solid var(--bx-border);
        border-radius: var(--bx-radius);
        background: var(--bx-surface);
      }
      .window-over-page {
        display: flex;
        flex-direction: column;
        gap: var(--bx-space-2);
        padding: var(--bx-space-3);
        overflow: auto;
        box-sizing: border-box;
      }
      .window-over-page .hint {
        margin: 0;
      }
      .window-over-layer .hint {
        margin: var(--bx-space-2);
      }
      @media (min-width: 720px) {
        .window-over-demo {
          position: relative;
          display: block;
          block-size: 22rem;
        }
        .window-over-page,
        .window-over-layer {
          position: absolute;
          inset: 0;
        }
      }
    `,
  ],
  template: `
    <h3>Window layout</h3>
    <p class="hint">
      Drag a title bar or an edge: edges snap within 12 px, a shared edge resizes both windows. Focus a window:
      Alt+arrows move it, Alt+Shift+arrows resize it, Alt+1, 2, 3 tile one column, side by side, two by two. Below 720
      px, tabs.
    </p>
    <div class="window-demo" data-testid="window-layout">
      <bx-window-layout [label]="'Windows (' + key() + ')'" [layout]="s.windowLayouts()[key()] ?? s.windowStart"
        (layoutChange)="s.setWindowLayout(key(), $event)"
      >
        <ng-template bxWindow="build" bxWindowTitle="Build log"><p class="hint">npm run build · done in 4 s</p></ng-template>
        <ng-template bxWindow="tests" bxWindowTitle="Tests"><p class="hint">42 passed, 1 failed</p></ng-template>
        <ng-template bxWindow="notes" bxWindowTitle="Notes"><p class="hint">Relay north answers again.</p></ng-template>
      </bx-window-layout>
    </div>
    <p class="hint">
      The window you work in has a frame and a tinted title bar. The page fills the end of a title bar: state, last
      message, buttons.
    </p>
    <div class="window-demo" data-testid="window-layout-bar">
      <bx-window-layout #work [label]="'Work windows (' + key() + ')'" [(layout)]="places">
        @for (w of open(); track w.id) {
          <ng-template
            [bxWindow]="w.id"
            [bxWindowTitle]="w.title"
            [bxWindowState]="w.state ? state : null"
            [bxWindowActions]="actions"
          >
            @if (w.id === 'agent') {
              <bx-terminal
                #term
                style="block-size: 100%"
                [label]="'Agent shell (' + key() + ')'"
                (key)="term.write($event === '\r' ? '\r\n' : $event)"
              />
            } @else {
              <p class="hint">{{ w.text }}</p>
            }
          </ng-template>
          <ng-template #state>
            <bx-badge [tone]="w.tone" [appearance]="w.appearance">{{ w.state }}</bx-badge>
            <span bxWindowMessage>{{ w.text }}</span>
          </ng-template>
          <ng-template #actions>
            <bx-icon-button size="sm" icon="close" label="Close" (pressed)="close(w.id)" />
          </ng-template>
        }
      </bx-window-layout>
    </div>
    @if (open().length < all.length) {
      <bx-button size="sm" (click)="open.set(all); work.show('agent')">Open them all again</bx-button>
    }
    <p class="hint">
      Maximize a window to fill the area (Escape on its frame puts it back), or minimize it to the bar at the bottom:
      what is in it stays.
    </p>
    <div class="window-demo" data-testid="window-layout-room">
      <bx-window-layout [label]="'Windows with room (' + key() + ')'" [windowButtons]="true" [layout]="roomPlaces">
        <ng-template bxWindow="draft" bxWindowTitle="Draft" [bxWindowBadge]="draftBadge">
          <bx-form-field label="Note" style="padding: var(--bx-space-2)"><bx-input value="Relay north answers again." /></bx-form-field>
        </ng-template>
        <ng-template bxWindow="checks" bxWindowTitle="Checks"><p class="hint">42 passed, 1 failed</p></ng-template>
        <ng-template bxWindow="visits" bxWindowTitle="Visits"><p class="hint">Two relays left to visit.</p></ng-template>
      </bx-window-layout>
      <ng-template #draftBadge><bx-badge tone="warn">not saved</bx-badge></ng-template>
    </div>
    <p class="hint">
      With <code>overPage</code>, empty parts of the area let presses, scrolling and hover reach the page behind;
      windows and the minimized bar keep them.
    </p>
    <div class="window-over-wrap" data-testid="window-layout-over-page">
      <div class="row">
        <bx-toggle [(checked)]="overPage">Pass through empty area</bx-toggle>
      </div>
      <div class="window-over-demo">
        <div class="window-over-page" tabindex="0" data-testid="over-page-under">
          <div class="row">
            <bx-button size="sm" (pressed)="overClicks.set(overClicks() + 1)">Ping relay</bx-button>
            <span class="hint" data-testid="over-page-clicks">Pings: {{ overClicks() }}</span>
          </div>
          <bx-form-field label="Station note" style="max-inline-size: min(16rem, 100%)">
            <bx-input value="Channel 4 clear." />
          </bx-form-field>
          @for (row of overRows; track row) {
            <p class="hint">{{ row }}</p>
          }
        </div>
        <bx-window-layout
          class="window-over-layer"
          [label]="'Windows over a page (' + key() + ')'"
          [overPage]="overPage()"
          [windowButtons]="true"
          [minHeight]="120"
          [(layout)]="overPlaces"
        >
          <ng-template bxWindow="signal" bxWindowTitle="Signal">
            <p class="hint">42 ms · steady</p>
          </ng-template>
          <ng-template bxWindow="beacon" bxWindowTitle="Beacon">
            <p class="hint">Channel 4 open.</p>
          </ng-template>
        </bx-window-layout>
      </div>
    </div>
  `,
})
export class CatWindowLayoutSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  /** F-095: invented windows with a state, a last message and a Close button. */
  protected readonly all = [
    {
      id: 'agent',
      title: 'Agent · relay-7',
      state: 'waiting for you',
      tone: 'ok',
      appearance: 'solid',
      text: 'The due day now follows your time zone.',
    },
    {
      id: 'editor',
      title: 'due.ts',
      state: 'not saved',
      tone: 'warn',
      appearance: 'solid',
      text: 'src/reminders/due.ts',
    },
    {
      id: 'notes',
      title: 'Relay notes',
      state: 'idle',
      tone: 'neutral',
      appearance: 'outline',
      text: 'Relay north answers again.',
    },
  ] as const;
  protected readonly open = signal<readonly (typeof this.all)[number][]>(this.all);
  protected readonly places = signal<readonly WindowRect[]>([
    { id: 'agent', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'editor', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'notes', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ]);
  protected readonly roomPlaces: readonly WindowRect[] = [
    { id: 'draft', x: 0, y: 0, width: 0.5, height: 1 },
    { id: 'checks', x: 0.5, y: 0, width: 0.5, height: 0.5 },
    { id: 'visits', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ];
  protected readonly overPage = signal(true);
  protected readonly overClicks = signal(0);
  protected readonly overPlaces = signal<readonly WindowRect[]>([
    { id: 'signal', x: 0.55, y: 0, width: 0.45, height: 0.5 },
    { id: 'beacon', x: 0.55, y: 0.5, width: 0.45, height: 0.5 },
  ]);
  protected readonly overRows = [
    'Relay north · channel 4 · steady',
    'Relay east · channel 7 · waiting',
    'Relay south · channel 9 · steady',
    'Relay west · channel 11 · quiet',
    'Beacon north · log archived',
    'Beacon east · antenna clear',
    'Beacon south · link steady',
    'Beacon west · battery ok',
    'Station ridge · standby',
    'Station valley · standby',
    'Station harbor · standby',
    'Station pier · standby',
    'Station bluff · standby',
    'Station cove · standby',
    'Station mesa · standby',
    'Station shoal · standby',
  ] as const;
  protected close(id: string): void {
    this.open.update((all) => all.filter((w) => w.id !== id));
  }
  private readonly terminals = viewChildren(BxTerminal);
  private readonly terminalDemo = effect(() => {
    for (const t of this.terminals())
      void t.write(
        'relay@base:~$ npm test\r\n\x1b[32m✓\x1b[0m 9 passed\r\nThe due day now follows your time zone.\r\nrelay@base:~$ ',
      );
  });
}
