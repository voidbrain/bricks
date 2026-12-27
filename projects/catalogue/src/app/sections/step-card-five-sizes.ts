import { Component, inject } from '@angular/core';
import {
  BxStepCard,
  WORK_GRAPH_AREA_PATTERNS,
  type StepCardItem,
} from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Step card (five sizes)" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-step-card-five-sizes-section',
  imports: [BxStepCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Step card (five sizes)</h3>
    <div class="bx-stack bx-gap-2" data-testid="step-cards">
      @for (sz of s.stepCardSizes; track sz) {
        <div class="step-card-demo" [attr.data-size]="sz">
          <span class="hint">{{ sz }}</span>
          <bx-step-card
            [item]="s.stepCardItem"
            [size]="sz"
            [selectable]="sz === 'full'"
            [menu]="sz === 'full'"
            [selected]="s.stepCardSelected()"
            (open)="s.stepCardEvent.set('open: ' + $event)"
            (selectedChange)="s.stepCardSelected.set($event)"
            (menuRequest)="s.stepCardEvent.set('menuRequest: ' + $event)"
          />
        </div>
      }
    </div>
    <h4>A search's words marked</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-marked" style="max-inline-size: 300px">
      <bx-step-card size="row" mark="core" [item]="s.stepCardItem" />
      <bx-step-card size="row" [twoLines]="true" mark="core" [item]="s.stepCardItem" />
      <bx-step-card mark="core" [item]="s.stepCardItem" />
    </div>
    <h4>Boxes: the hours and what runs, each whole or not at all</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-boxes">
      @for (b of boxes; track $index) {
        <div [style.inline-size.px]="b.width" [style.block-size.px]="b.height" [style.max-inline-size.%]="100">
          <bx-step-card
            size="box"
            [item]="boxItem"
            [style.--bx-sc-fill]="b.fill"
            [style.block-size.%]="b.height ? 100 : null"
            (open)="s.stepCardEvent.set('open: ' + $event)"
          />
        </div>
      }
    </div>
    <h4>Rows with a word or letter mark</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-rows">
      @for (it of s.stepCardRows; track it.id) {
        <bx-step-card size="row" [item]="it" (open)="s.stepCardEvent.set('open: ' + $event)" />
      }
    </div>
    <h4>The edge: an area's colour and pattern</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-edges" style="max-inline-size: 300px">
      @for (p of patterns; track p) {
        <bx-step-card
          size="row"
          [twoLines]="true"
          [item]="{ id: 'S-70', title: 'Pattern ' + p, stateWord: 'code · to do', areaLabel: 'Area: Garden · ' + p }"
          [attr.data-edge-pattern]="p"
          style="--bx-sc-edge: var(--bx-series-blue)"
        />
      }
    </div>
    <h4>Long words in a 300 px column</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-long" style="max-inline-size: 300px">
      @for (it of long; track it.id) {
        <bx-step-card size="row" [twoLines]="true" [item]="it" />
        <bx-step-card size="row" [twoLines]="true" wrapMeta [item]="it" />
        <bx-step-card size="row" [item]="it" />
      }
    </div>
    <h4>Words that fit in the same column</h4>
    <div class="bx-stack bx-gap-2" data-testid="step-card-fits" style="max-inline-size: 300px">
      @for (it of fits; track it.id) {
        <bx-step-card size="row" [twoLines]="true" [item]="it" />
      }
    </div>
    <p class="hint" data-testid="step-card-events">{{ s.stepCardEvent() || 'no event yet' }}</p>
  `,
})
export class CatStepCardFiveSizesSection {
  protected readonly s = inject(CatalogueState);
  protected readonly patterns = WORK_GRAPH_AREA_PATTERNS;
  /** F-099-T01: a treemap tile large, with the host's fill, narrow, low, a sliver, and a box alone. */
  protected readonly boxes: readonly { width: number; height?: number; fill?: string }[] = [
    { width: 280, height: 90 },
    { width: 280, height: 90, fill: 'var(--bx-surface)' },
    { width: 90, height: 90 },
    { width: 280, height: 34 },
    { width: 24, height: 90 },
    { width: 280 },
  ];
  protected readonly boxItem: StepCardItem = {
    id: 'S-68',
    title: 'Mend the garden gate before the first frost',
    projectMark: '📡',
    projectLabel: 'Relay',
    areaStyle: { area: 'Garden', colorSlot: 'series-green', pattern: 'solid' },
    meta: '2 h',
    queue: 'Q·1',
    runner: 'robin',
    working: '12 min',
    note: 'has a note',
  };
  /** B-077-T01: the words longer than the card, English and Italian. */
  protected readonly long: readonly StepCardItem[] = [
    {
      id: 'S-61',
      title: 'Label the seed trays',
      state: 'available',
      stateWord: 'code · skipped in A·1: waits on a design · to do',
      meta: '1 h · ~12:00',
    },
    {
      id: 'S-62',
      title: 'Etichette per i semenzai',
      state: 'available',
      stateWord: 'codice · saltato in A·1: aspetta la revisione del progetto · da fare',
      meta: '1 h · ~12:00',
    },
    {
      id: 'S-63',
      title: 'Water the beds',
      state: 'available',
      stateWord: 'to do',
      meta: 'code · from A·0 · skipped: waits on a design review · 2 h · 18:00',
    },
  ];
  /** B-077-T01: a state word and hours that fit side by side, and a word alone: both stay whole. */
  protected readonly fits: readonly StepCardItem[] = [
    {
      id: 'S-64',
      title: 'Prune the hedge',
      state: 'available',
      stateWord: 'code · to do · waits on you',
      meta: '1 h · ~03:00',
    },
    {
      id: 'S-65',
      title: 'Potare la siepe',
      state: 'available',
      stateWord: 'codice · da fare · tocca a te',
      meta: '1 h · ~3:00',
    },
    {
      id: 'S-66',
      title: 'Sort the seed packets',
      state: 'available',
      stateWord: 'code · to do · waits on you today',
    },
    {
      id: 'S-67',
      title: 'Ordinare le bustine',
      state: 'available',
      stateWord: 'codice · da fare · aspetta te oggi',
    },
  ];
}
