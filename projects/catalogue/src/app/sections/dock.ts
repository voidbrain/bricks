import { Component, DestroyRef, inject, input, signal, viewChild } from '@angular/core';
import {
  BxButton,
  BxIcon,
  BxMenu,
  BxDock,
  BxDockPanel,
  BxGroupPanel,
  BxStepCard,
  BxTrainPanel,
  type RiverTrain,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

const WIDE = '(min-width: 900px)';

/** The catalogue's "Dock" section, loaded lazily with the page (B-020): F-056-T05, the approved River panels. */
@Component({
  selector: 'cat-dock-section',
  imports: [BxButton, BxIcon, BxMenu, BxDock, BxDockPanel, BxGroupPanel, BxStepCard, BxTrainPanel],
  styles: [
    ':host { display: contents; }',
    CATALOGUE_STYLES,
    `
      .dock-stage {
        --bx-dock-height: 768px;
        display: flex;
        padding: var(--bx-space-3);
        border: var(--bx-line-width) solid var(--bx-border);
        border-radius: var(--bx-radius);
        background: var(--bx-surface-raised);
      }
      .dock-page {
        flex: 1;
        min-inline-size: 0;
        padding: var(--bx-space-3);
        border: var(--bx-line-width) solid var(--bx-border);
        border-radius: var(--bx-radius);
        background: var(--bx-surface);
      }
      .dock-queues {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: var(--bx-space-3);
        margin-block-start: var(--bx-space-3);
      }
      .dock-queue {
        display: grid;
        align-content: start;
        gap: var(--bx-space-2);
        min-inline-size: 0;
      }
      .dock-view {
        display: inline-flex;
        align-items: center;
        gap: var(--bx-space-1);
        min-block-size: 24px;
        padding: 0;
        border: 0;
        background: none;
        color: var(--bx-text-muted);
        font: inherit;
        font-size: var(--bx-font-size-xs);
        cursor: pointer;
      }
      .dock-week {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 3px;
        text-align: center;
        font-size: var(--bx-font-size-xs);
      }
      .dock-week span {
        color: var(--bx-text-muted);
      }
      .dock-week b {
        padding-block: var(--bx-space-1);
        border: var(--bx-line-width) solid var(--bx-border);
        border-radius: var(--bx-radius-sm);
      }
      .dock-week b.today {
        border-color: var(--bx-accent);
      }
      .dock-slot {
        margin-block-start: var(--bx-space-1);
        padding: var(--bx-space-1) var(--bx-space-2);
        border: var(--bx-line-width) dashed var(--bx-border);
        border-radius: var(--bx-radius-sm);
      }
      .dock-slot small {
        display: block;
        font-size: inherit;
      }
      .dock-muted {
        color: var(--bx-text-muted);
      }
      .dock-facts {
        display: grid;
        grid-template-columns: 78px 1fr;
        gap: 2px var(--bx-space-2);
        margin: var(--bx-space-1) 0;
      }
      .dock-facts dt {
        color: var(--bx-text-muted);
      }
      .dock-facts dd {
        margin: 0;
      }
    `,
  ],
  template: `
    <h3>Dock</h3>
    <p class="hint">
      A column of panels beside the page. Click a title to fold it, drag it by its bar to reorder it or out over the
      page, or use the menu on its grip. The arrangement is kept in this browser.
    </p>
    @if (wide()) {
      <div class="dock-stage" data-testid="dock-stage">
        <div class="dock-page" data-testid="dock-page">
          <bx-button size="sm" (pressed)="openBatch()">Open the batch</bx-button>&ngsp;
          <bx-button size="sm" (pressed)="openLanding()">Open the landing</bx-button>
          <div class="dock-queues">
            @for (queue of queues; track queue.name) {
              <div class="dock-queue">
                <strong>{{ queue.name }}</strong>
                @for (item of queue.steps; track item.id) {
                  <bx-step-card [item]="item" size="row" (open)="openStep(item.id)" />
                }
              </div>
            }
          </div>
        </div>
        <bx-dock [label]="'Side panels (' + key() + ')'" [storageKey]="'bricks-catalogue-dock-' + key()">
          @if (step(); as id) {
            <ng-template bxDockPanel="step" heading="Step" [summary]="id" closable (closed)="step.set(null)">
              <strong>Survey the north shore</strong>
              <dl class="dock-facts">
                <dt>State</dt>
                <dd>runs now in Q-01·14</dd>
                <dt>Finish</dt>
                <dd>~12:00 · 1.5 h</dd>
                <dt>Waits on</dt>
                <dd>nothing</dd>
                <dt>Unlocks</dt>
                <dd>S-109</dd>
              </dl>
              <div class="dock-muted">Goal: each marker on the shore has a number and a photo.</div>
            </ng-template>
          }
          @if (batch(); as id) {
            <ng-template bxDockPanel="batch" heading="Batch" [summary]="id" closable (closed)="batch.set(null)">
              <bx-group-panel
                docked
                [heading]="id"
                [meta]="['started 08:10', '4 h left']"
                [steps]="queues[0]!.steps"
                [actions]="[{ id: 'pause', label: 'Pause' }]"
                (stepOpen)="openStep($event)"
              />
            </ng-template>
          }
          @if (landing(); as train) {
            <ng-template
              bxDockPanel="landing"
              heading="Landing"
              [summary]="train.label"
              closable
              (closed)="landing.set(null)"
            >
              <bx-train-panel docked project="◆ Shore" [train]="train" />
            </ng-template>
          }
          <ng-template bxDockPanel="run" heading="Run" summary="4 agents until 07:00" folded>
            Four agents work until 07:00.
          </ng-template>
          <ng-template bxDockPanel="calendar" heading="Calendar" summary="Thu 11 Dec" [control]="viewMenu">
            <div class="dock-week">
              @for (day of days; track day.date) {
                <span>{{ day.name }}</span>
              }
              @for (day of days; track day.date) {
                <b [class.today]="$first">{{ day.date }}</b>
              }
            </div>
          </ng-template>
          <ng-template bxDockPanel="planned" heading="Planned" summary="6 slots" fill>
            @for (slot of planned; track slot.when) {
              <div class="dock-slot">
                <strong>{{ slot.when }}</strong>&ngsp;<span class="dock-muted">· {{ slot.room }}</span>
                @if (slot.step) {
                  <small>{{ slot.step }}</small>
                }
              </div>
            }
          </ng-template>
          <ng-template bxDockPanel="unplanned" heading="Unplanned" summary="4 steps to place">
            @for (item of unplanned; track item) {
              <div class="dock-slot">{{ item }}</div>
            }
          </ng-template>
          <ng-template bxDockPanel="notes" heading="Notes" summary="how the shore is marked" folded>
            @for (note of notes; track $index) {
              <p>{{ note }}</p>
            }
          </ng-template>
        </bx-dock>
        <ng-template #viewMenu>
          <button
            #viewButton
            type="button"
            class="dock-view"
            aria-haspopup="menu"
            [attr.aria-expanded]="viewOpen()"
            (click)="viewOpen.set(true)"
          >
            {{ view() }} <bx-icon name="chevron-down" />
          </button>
          <bx-menu
            label="Calendar view"
            [items]="views"
            [anchor]="viewButton"
            [(open)]="viewOpen"
            (chosen)="view.set($event)"
          />
        </ng-template>
      </div>
    } @else {
      <p class="flush" data-testid="dock-narrow">Under 900 px an app shows each panel full screen, without the dock.</p>
    }
  `,
})
export class CatDockSection {
  readonly key = input.required<string>();
  protected readonly step = signal<string | null>(null);
  protected readonly batch = signal<string | null>(null);
  protected readonly landing = signal<RiverTrain | null>(null);
  protected readonly wide = signal(typeof matchMedia === 'undefined' || matchMedia(WIDE).matches);

  protected readonly view = signal('Week');
  protected readonly viewOpen = signal(false);
  protected readonly views = ['Week', 'Month'].map((label) => ({ label, value: label }));
  private readonly dock = viewChild(BxDock);
  protected readonly notes = Array.from(
    { length: 8 },
    (_, i) =>
      `Marker ${i + 1} stands above the high-water line. Its number faces the path, and its photo is taken from the side of the lake in the morning.`,
  );

  protected readonly queues = ['Q-01', 'Q-02', 'Q-03', 'Q-04'].map((name, i) => ({
    name,
    steps: ['Survey the north shore', 'Mark the path', 'Check the photos'].map((title, k) => ({
      id: `S-${106 + i * 20 + k * 10}`,
      title,
    })),
  }));
  protected readonly days = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((name, i) => ({
    name,
    date: 11 + i,
  }));
  protected readonly planned = [
    { when: 'Tonight 23:00', room: '2 of 3 h', step: 'S-110 · 2 h' },
    { when: 'Fri 12, 23:00', room: '1 of 3 h', step: 'S-123 · 1 h' },
    { when: 'Sat 13, 10:00', room: 'your session · 1 h', step: 'S-103 · your check' },
    { when: 'Sat 13, 23:00', room: '3 h free' },
    { when: 'Mon 15, 23:00', room: '2 of 3 h', step: 'S-111 · 2 h' },
    { when: 'Tue 16, 18:00', room: 'your session · 1 h', step: 'S-105 · your decision' },
  ];
  protected readonly unplanned = [
    'S-109 · your check',
    'S-104 · your check',
    'S-124 · night run',
    'S-133 · night run',
  ];

  protected openStep(id: string): void {
    this.step.set(id);
    this.dock()?.show('step');
  }

  protected openBatch(): void {
    this.batch.set('Q-01·14');
    this.dock()?.show('batch');
  }

  protected openLanding(): void {
    this.landing.set({
      id: 'shore#78',
      label: 'Train #78',
      state: 'running',
      started: '11:40',
      prs: [
        {
          label: '#74',
          title: 'Number the markers',
          state: 'passed',
          href: 'https://example.test/74',
        },
        {
          label: '#76',
          title: 'Photos of the path',
          state: 'running',
          href: 'https://example.test/76',
        },
      ],
    });
    this.dock()?.show('landing');
  }

  constructor() {
    if (typeof matchMedia === 'undefined') return;
    const query = matchMedia(WIDE);
    const follow = () => this.wide.set(query.matches);
    query.addEventListener('change', follow);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', follow));
  }
}
