import { Component, computed, inject, input } from '@angular/core';
import { BxProposalCard, BxSurface } from '@voidbrain/bricks/surfaces';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Surfaces" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-surfaces-section',
  imports: [BxSurface, BxProposalCard],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Surfaces</h3>
    <div class="grid">
      @for (sample of s.samplesFor(key()); track sample.name) {
        <div>
          <h4>{{ sample.name }}</h4>
          <bx-surface
            [surface]="sample.surface"
            [imageUrlPattern]="s.imagePattern"
            (chosen)="s.imageChoice.set(key() + ': ' + ($event.candidateId ?? 'none'))"
          />
        </div>
      }
      <div>
        <h4>Proposal card, two texts, Approve not possible</h4>
        <bx-proposal-card
          [surface]="proposal()"
          [before]="before"
          [after]="after"
          [unavailable]="{ accept: 'The review is not done yet.' }"
        />
      </div>
      <div>
        <h4>Proposal card, Italian</h4>
        <bx-proposal-card
          [surface]="proposta()"
          [labels]="italian"
          [before]="before"
          [after]="after"
          [unavailable]="{ accept: 'La revisione non è ancora finita.' }"
        />
      </div>
    </div>
    <p class="hint" data-testid="image-choice-result">chosen: {{ s.imageChoice() || 'none yet' }}</p>
  `,
})
export class CatSurfacesSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  // Invented texts for the proposal card's diff.
  protected readonly proposal = computed(() => ({
    version: 1,
    component: 'nerv-proposal-card',
    props: {
      title: `Move Garden sensors first, two texts (${this.key()})`,
      summary: 'The sensors step can run tonight.',
    },
  }));
  protected readonly proposta = computed(() => ({
    version: 1,
    component: 'nerv-proposal-card',
    props: {
      title: `Prima i sensori del giardino (${this.key()})`,
      summary: 'Il passo dei sensori può partire stanotte.',
    },
  }));
  protected readonly before = [
    ...Array.from({ length: 8 }, (_, i) => `step ${i + 1}`),
    'Relay pairing',
    'Docs pass',
    'x'.repeat(520),
  ].join('\n');
  protected readonly after = [
    ...Array.from({ length: 8 }, (_, i) => `step ${i + 1}`),
    'Garden sensors',
    'Docs pass',
    'y'.repeat(520),
    '',
  ].join('\n');
  protected readonly italian = {
    decision: 'Decisione',
    accept: 'Approva',
    decline: 'Rifiuta',
    postpone: 'Rimanda fino a una data',
    reevaluate: 'Rivaluta',
    until: 'Fino al',
    reason: 'Motivo (facoltativo)',
    added: 'Aggiunta',
    removed: 'Rimossa',
    continues: 'continua',
    empty: 'riga vuota',
    unchanged: 'Nessuna modifica',
    omitted: '{n} righe omesse',
    omittedOne: '1 riga omessa',
    send: 'Invia',
  };
}
