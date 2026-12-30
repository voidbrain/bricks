import { Component, computed, inject, input, signal } from '@angular/core';
import {
  BxBoardCard,
  BxProposalCard,
  BxRunwayCard,
  BxSurface,
  type BoardLabels,
  type RunwayLabels,
} from '@voidbrain/bricks/surfaces';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';
import { placeholder, RECIPE_PHOTO_SOURCES } from '../samples';

/** The catalogue's "Surfaces" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-surfaces-section',
  imports: [BxSurface, BxProposalCard, BxBoardCard, BxRunwayCard],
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
            [photoSources]="photoSources"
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
      <div>
        <h4>Board with a picture, Italian</h4>
        <bx-board-card
          [surface]="orto()"
          [labels]="boardItalian"
          [imageUrlPattern]="s.imagePattern"
        />
      </div>
      <div>
        <h4>Runway card, openable blocks and problems</h4>
        <bx-runway-card
          [surface]="runway()"
          [openable]="runwayOpenable"
          (blockSelect)="runwaySelected.set($event)"
        />
        <p class="hint">selected block: {{ runwaySelected() || 'none yet' }}</p>
      </div>
      <div>
        <h4>Runway card, Italian</h4>
        <bx-runway-card
          [surface]="autonomia()"
          [labels]="runwayItalian"
          [openable]="runwayOpenable"
          (blockSelect)="runwaySelected.set($event)"
        />
      </div>
    </div>
    <p class="hint" data-testid="image-choice-result">chosen: {{ s.imageChoice() || 'none yet' }}</p>
  `,
})
export class CatSurfacesSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  protected readonly photoSources = RECIPE_PHOTO_SOURCES;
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
  /** F-080-T02: an invented board whose picture the owner can take off, in Italian. */
  protected readonly orto = computed(() => ({
    version: 2,
    component: 'nerv-board-card',
    props: {
      title: `Orto in primavera (${this.key()})`,
      readOnly: false,
      items: [
        { id: 'aiuola', kind: 'box', x: 0, y: 0, w: 140, h: 60, label: 'Aiuola nord' },
        {
          id: 'foto',
          kind: 'image',
          x: 220,
          y: 0,
          w: 120,
          h: 90,
          label: '',
          imageUrl: placeholder('#3a7d44'),
          alt: "Foto dell'aiuola",
        },
      ],
      links: [{ id: 'mostra', from: 'aiuola', to: 'foto' }],
    },
  }));
  protected readonly boardItalian: BoardLabels = {
    box: 'Riquadro',
    note: 'Nota',
    group: 'Gruppo',
    text: 'Testo',
    project: 'Progetto',
    ellipse: 'Ellisse',
    line: 'Linea',
    image: 'Immagine',
    removeImage: 'Togli immagine',
    addBox: 'Aggiungi riquadro',
    addNote: 'Aggiungi nota',
    addText: 'Aggiungi testo',
    addProject: 'Aggiungi progetto',
    addEllipse: 'Aggiungi ellisse',
    addLine: 'Aggiungi linea',
    lasso: 'Lazo',
    stroke: 'Tratto',
    pen: 'Penna (P)',
    eraser: 'Gomma (E)',
    undo: 'Annulla tratto',
    descriptionField: 'Descrizione',
    zoomIn: 'Ingrandisci',
    zoomOut: 'Riduci',
    resetView: 'Ripristina vista',
    labelField: 'Etichetta',
    connections: 'Collegamenti',
    solid: 'continua',
    dashed: 'tratteggiata',
    dotted: 'punteggiata',
    styleField: 'Stile',
    green: 'verde',
    orange: 'arancione',
    blue: 'blu',
    violet: 'viola',
    neutral: 'neutro',
    red: 'rosso',
    teal: 'verde acqua',
    pink: 'rosa',
    yellow: 'giallo',
    lime: 'lime',
    strong: 'forte',
    colorField: 'Colore',
    noColor: 'Nessuno',
    legend: 'Legenda',
    means: 'significa',
    fromSideField: 'Lato iniziale',
    toSideField: 'Lato finale',
    centre: 'Centro',
    n: 'Nord',
    s: 'Sud',
    e: 'Est',
    w: 'Ovest',
    instructions:
      "Le frecce spostano un elemento (Maiusc: di più), Spazio lo seleziona, C collega a questo l'elemento selezionato, Invio ne modifica l'etichetta, Esc annulla la selezione. Sulla lavagna, le frecce spostano la vista.",
    instructionsV2:
      "Le frecce spostano un elemento (Maiusc: di più), Alt con le frecce lo ridimensiona o sposta la fine di una linea, Spazio lo seleziona, C collega a questo l'elemento selezionato, Invio ne modifica l'etichetta, D la descrizione di un progetto, S lo stile di una linea, Canc o Backspace toglie un tratto, o un'immagine con le sue frecce, Esc annulla la selezione. Sulla lavagna, le frecce spostano la vista; con il Lazo attivo, un tratto attorno agli elementi li seleziona (Maiusc aggiunge). P prende la penna, che disegna a mano libera, E la gomma, che toglie i tratti che tocca; Control o Command con Z toglie il tuo ultimo tratto, Esc posa lo strumento. L'elenco Collegamenti sotto la lavagna imposta stile, colore e lati di ogni freccia, e toglie le immagini.",
    readOnlyInstructions: 'Sulla lavagna, le frecce spostano la vista.',
    invalid: 'Contenuto non valido',
  };
  /** F-006-T36: invented runway with unestimated steps, openable blocks and source problems. */
  protected readonly runwayOpenable: readonly string[] = ['relay:F-002-T03'];
  protected readonly runwaySelected = signal('');
  protected readonly runway = computed(() => ({
    version: 1,
    component: 'nerv-runway-card',
    props: {
      title: `Agent runway with facts (${this.key()})`,
      projects: [
        {
          name: 'Relay',
          agentHours: 6.5,
          atLeast: true,
          unestimated: 2,
          blocks: [
            { kind: 'owner', id: 'relay:F-002-T03' },
            { kind: 'cycle', id: 'relay:F-004' },
          ],
          unblockOwnerHours: 0.5,
        },
        { name: 'Garden', agentHours: 3, atLeast: false, blocks: [], unblockOwnerHours: null },
      ],
      idle: [{ name: 'Docs', reason: 'Every open step waits for the owner.' }],
      problems: [{ name: 'Atlas', text: 'Repository unavailable on the local disk.' }],
    },
  }));
  protected readonly autonomia = computed(() => ({
    version: 1,
    component: 'nerv-runway-card',
    props: {
      title: `Autonomia agenti (${this.key()})`,
      projects: [
        {
          name: 'Relay',
          agentHours: 6.5,
          atLeast: true,
          unestimated: 2,
          blocks: [
            { kind: 'owner', id: 'relay:F-002-T03' },
            { kind: 'cycle', id: 'relay:F-004' },
          ],
          unblockOwnerHours: 0.5,
        },
      ],
      idle: [{ name: 'Docs', reason: 'Ogni passo aperto attende il proprietario.' }],
      problems: [{ name: 'Atlas', text: 'Archivio non raggiungibile su disco locale.' }],
    },
  }));
  protected readonly runwayItalian: RunwayLabels = {
    atLeast: 'almeno',
    agentHours: 'h agente',
    unestimated: '{n} senza stima',
    blocksLead: 'Bloccato da',
    ownerHoursUnblock: 'h del proprietario lo sbloccano',
    idle: 'Niente da fare',
    problems: 'Problemi sorgente',
    empty: 'Nessun progetto',
    invalid: 'Contenuto non valido',
    kinds: {
      owner: 'Passo del proprietario',
      unknown: 'Prerequisito sconosciuto',
      unavailable: 'Repository non disponibile',
      cycle: 'Ciclo di dipendenze',
      'record-blocked': 'Record bloccato',
    },
  };
}
