import { Component, computed, effect, input, output, untracked } from '@angular/core';
import { BxBadge } from '@voidbrain/bricks/components';
import { BxChecklistCard, type ChecklistToggle } from './checklist-card';
import { BxImageChoiceCard, type ImageChoice } from './image-choice-card';
import { BxNoticeCard } from './notice-card';
import { BxRecipeCard } from './recipe-card';
import { BxRunwayCard, type RunwayLabels } from './runway-card';
import { BxOwnerCheckCard, type OwnerCheckLabels } from './owner-check-card';
import { BxProposalCard, type ProposalLabels } from './proposal-card';
import { BxOrderCard, type OrderLabels } from './order-card';
import { BxChoiceCard, type ChoiceLabels } from './choice-card';
import { BxFormCard, type FormLabels } from './form-card';
import { BxBoardCard, type BoardLabels } from './board-card';
import { BxListCard, type ListLabels } from './list-card';
import { BxStatusCard, type StatusLabels } from './status-card';
import { validateSurfaceResult, type SurfaceAnswer } from '@voidbrain/bricks/contract';

/** The words of the cards that take them, per card; English defaults, the consumer passes its own. */
export interface SurfaceLabels {
  status?: Partial<StatusLabels>;
  runway?: Partial<RunwayLabels>;
  ownerCheck?: Partial<OwnerCheckLabels>;
  proposal?: Partial<ProposalLabels>;
  order?: Partial<OrderLabels>;
  choice?: Partial<ChoiceLabels>;
  form?: Partial<FormLabels>;
  board?: Partial<BoardLabels>;
  list?: Partial<ListLabels>;
}

/**
 * Renders one genUI surface from the registered catalogue, or a rejection notice. The payload is validated here;
 * an invalid one is never rendered and is reported through (rejected) for the project to log.
 */
@Component({
  selector: 'bx-surface',
  imports: [
    BxStatusCard,
    BxNoticeCard,
    BxChecklistCard,
    BxRecipeCard,
    BxImageChoiceCard,
    BxRunwayCard,
    BxOwnerCheckCard,
    BxProposalCard,
    BxOrderCard,
    BxChoiceCard,
    BxFormCard,
    BxBoardCard,
    BxListCard,
    BxBadge,
  ],
  template: `
    @let r = result();
    @if (r.ok) {
      @switch (r.surface.component) {
        @case ('nerv-status-card') {
          <bx-status-card [surface]="r.surface" [labels]="labels().status ?? {}" />
        }
        @case ('nerv-notice-card') {
          <bx-notice-card [surface]="r.surface" />
        }
        @case ('nerv-list-card') {
          <bx-list-card [surface]="r.surface" [labels]="labels().list ?? {}" />
        }
        @case ('nerv-checklist-card') {
          <bx-checklist-card [surface]="r.surface" (itemToggle)="checklistToggle.emit($event)" />
        }
        @case ('nerv-recipe-card') {
          <bx-recipe-card [surface]="r.surface" [photoSources]="photoSources()" />
        }
        @case ('nerv-image-choice-card') {
          <bx-image-choice-card
            [surface]="r.surface"
            [imageUrlPattern]="imageUrlPattern()"
            [noneLabel]="noneLabel()"
            (chosen)="chosen.emit($event)"
          />
        }
        @case ('nerv-runway-card') {
          <bx-runway-card [surface]="r.surface" [labels]="labels().runway ?? {}" />
        }
        @case ('nerv-owner-check-card') {
          <bx-owner-check-card
            [surface]="r.surface"
            [labels]="labels().ownerCheck ?? {}"
            (answered)="answered.emit({ component: 'nerv-owner-check-card', answer: $event })"
          />
        }
        @case ('nerv-proposal-card') {
          <bx-proposal-card
            [surface]="r.surface"
            [labels]="labels().proposal ?? {}"
            (answered)="answered.emit({ component: 'nerv-proposal-card', answer: $event })"
          />
        }
        @case ('nerv-order-card') {
          <bx-order-card
            [surface]="r.surface"
            [labels]="labels().order ?? {}"
            (answered)="answered.emit({ component: 'nerv-order-card', answer: $event })"
          />
        }
        @case ('nerv-form-card') {
          <bx-form-card
            [surface]="r.surface"
            [labels]="labels().form ?? {}"
            (answered)="answered.emit({ component: 'nerv-form-card', answer: $event })"
          />
        }
        @case ('nerv-board-card') {
          <bx-board-card
            [surface]="r.surface"
            [labels]="labels().board ?? {}"
            [imageUrlPattern]="imageUrlPattern()"
            (changed)="answered.emit({ component: 'nerv-board-card', answer: $event })"
          />
        }
        @case ('nerv-choice-card') {
          <bx-choice-card
            [surface]="r.surface"
            [labels]="labels().choice ?? {}"
            (answered)="answered.emit({ component: 'nerv-choice-card', answer: $event })"
          />
        }
      }
    } @else {
      <div class="bx-surface-rejection" role="alert">
        <bx-badge tone="danger">{{ rejectedLabel() }}</bx-badge>
        <p>{{ rejectedText() }}</p>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-surface-rejection {
      display: flex;
      align-items: center;
      gap: var(--bx-space-3);
      padding: var(--bx-space-4) var(--bx-space-5);
      border: var(--bx-line-width) solid var(--bx-danger);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
    }
    p {
      margin: 0;
      font-size: var(--bx-font-size-md);
    }
  `,
})
export class BxSurface {
  readonly surface = input<unknown>();
  readonly rejectedLabel = input('REJECTED');
  readonly rejectedText = input('Invalid or unauthorized surface payload rejected.');
  /** The consumer's imageUrl pattern for the image-choice surface; default relative paths only. */
  readonly imageUrlPattern = input<RegExp | undefined>(undefined);
  /** The recipe card's images the page fetched itself, by photo address; never read from the payload. */
  readonly photoSources = input<Readonly<Record<string, string>>>({});
  /** The image-choice "none of these" label; English default, the consumer passes its own. */
  readonly noneLabel = input('None of these');
  /** The words of the cards that take them (status, runway and on), per card. */
  readonly labels = input<SurfaceLabels>({});
  readonly rejected = output<string>();
  readonly checklistToggle = output<ChecklistToggle>();
  readonly chosen = output<ImageChoice>();
  /** An input surface's validated answer (F-021); the consumer acts on it through its approval cards. */
  readonly answered = output<SurfaceAnswer>();

  protected readonly result = computed(() =>
    validateSurfaceResult(this.surface(), { imageUrlPattern: this.imageUrlPattern() }),
  );

  constructor() {
    effect(() => {
      const r = this.result();
      if (!r.ok) untracked(() => this.rejected.emit(r.reason));
    });
  }
}
