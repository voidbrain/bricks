import { Component, effect, inject, input, signal, viewChildren } from '@angular/core';
import {
  BxBadge,
  BxButton,
  BxFormField,
  BxIconButton,
  BxInput,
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
    BxTerminal,
  ],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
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
            <bx-badge [tone]="w.tone">{{ w.state }}</bx-badge>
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
        <ng-template bxWindow="notes" bxWindowTitle="Relay notes"><p class="hint">Two relays left to visit.</p></ng-template>
      </bx-window-layout>
      <ng-template #draftBadge><bx-badge tone="warn">not saved</bx-badge></ng-template>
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
      text: 'The due day now follows your time zone.',
    },
    {
      id: 'editor',
      title: 'due.ts',
      state: 'not saved',
      tone: 'warn',
      text: 'src/reminders/due.ts',
    },
    {
      id: 'notes',
      title: 'Relay notes',
      state: '',
      tone: 'neutral',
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
    { id: 'notes', x: 0.5, y: 0.5, width: 0.5, height: 0.5 },
  ];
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
