import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxStepCard, STEP_CARD_SIZES, type StepCardItem } from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-step-card-section',
  imports: [BxStepCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Step card (five sizes)</h3>
  <div class="bx-stack bx-gap-2" data-testid="step-cards">
    @for (sz of stepCardSizes; track sz) {
      <div class="step-card-demo" [attr.data-size]="sz">
        <span class="hint">{{ sz }}</span>
        <bx-step-card
          [item]="stepCardItem"
          [size]="sz"
          [selectable]="sz === 'full'"
          [menu]="sz === 'full'"
          [selected]="stepCardSelected()"
          (open)="stepCardEvent.set('open: ' + $event)"
          (selectedChange)="stepCardSelected.set($event)"
          (menuRequest)="stepCardEvent.set('menuRequest: ' + $event)"
        />
      </div>
    }
  </div>
  <h4>Rows with a word or letter mark</h4>
  <div class="bx-stack bx-gap-2" data-testid="step-card-rows">
    @for (it of stepCardRows; track it.id) {
      <bx-step-card size="row" [item]="it" (open)="stepCardEvent.set('open: ' + $event)" />
    }
  </div>
  <p class="hint" data-testid="step-card-events">{{ stepCardEvent() || 'no event yet' }}</p>
  `,
})
export class CatStepCardSection {
  protected readonly stepCardSizes = STEP_CARD_SIZES;
  protected readonly stepCardSelected = signal(false);
  protected readonly stepCardEvent = signal('');
  /** B-033: a project with no icon shows its name, or a letter, as the mark. */
  protected readonly stepCardRows: readonly StepCardItem[] = [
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
  protected readonly stepCardItem: StepCardItem = {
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
}
