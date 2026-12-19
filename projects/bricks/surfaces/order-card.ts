import { Component, computed, input, linkedSignal, output } from '@angular/core';
import {
  BxButton,
  BxCard,
  BxSortableList,
  type SortableLabels,
} from '@voidbrain/bricks/components';
import {
  validateSurfaceResult,
  type OrderSurface,
  type OrderAnswer,
} from '@voidbrain/bricks/contract';

/** The order card's words; English defaults, the consumer passes its own (Italian in 𖣂 NERV). */
export interface OrderLabels {
  send: string;
  invalid: string;
  /** The list's own words: handle, move buttons, instructions and announcements. */
  list: Partial<SortableLabels>;
}

const ENGLISH: OrderLabels = { send: 'Send', invalid: 'Invalid surface', list: {} };

/** The answer for `ids` when they hold every item id of the surface exactly once, else null. */
export function orderAnswer(
  props: OrderSurface['props'],
  ids: readonly string[],
): OrderAnswer | null {
  const all = new Set(props.items.map((item) => item.id));
  if (ids.length !== all.size || new Set(ids).size !== ids.length || ids.some((id) => !all.has(id)))
    return null;
  return { order: [...ids] };
}

/**
 * `nerv-order-card` (F-021-T03): a list the owner reorders by drag and drop, move buttons or the keyboard grab
 * (`bx-sortable-list`), named by the prompt. Send emits the validated new order of ids as data; the consumer
 * decides what it leads to, through its approval cards.
 */
@Component({
  selector: 'bx-order-card',
  imports: [BxCard, BxButton, BxSortableList],
  template: `
    @let v = view();
    @let l = words();
    <bx-card [label]="v.title">
      <h3 class="bx-order-card-title">{{ v.title }}</h3>
      @if (v.props; as p) {
        <p class="bx-order-card-prompt">{{ p.prompt }}</p>
        <bx-sortable-list
          [label]="p.prompt"
          [items]="p.items"
          [labels]="l.list"
          (orderChange)="current.set($event)"
        />
        <bx-button class="bx-order-card-send" variant="primary" [disabled]="!answer()" (pressed)="send()">
          {{ l.send }}
        </bx-button>
      } @else {
        <p class="bx-order-card-muted">{{ l.invalid }}</p>
      }
    </bx-card>
  `,
  styles: `
    .bx-order-card-title {
      margin: 0;
      font-size: var(--bx-font-size-lg);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-order-card-prompt {
      margin: 0;
      font-size: var(--bx-font-size-md);
    }
    .bx-order-card-muted {
      margin: 0;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxOrderCard {
  readonly surface = input<unknown>();
  readonly labels = input<Partial<OrderLabels>>({});
  /** The validated new order, on Send. */
  readonly answered = output<OrderAnswer>();

  protected readonly words = computed<OrderLabels>(() => ({ ...ENGLISH, ...this.labels() }));

  protected readonly view = computed(() => {
    const r = validateSurfaceResult(this.surface());
    return r.ok && r.surface.component === 'nerv-order-card'
      ? { title: r.surface.props.title, props: r.surface.props }
      : { title: 'Order', props: null };
  });

  /** The ids in the order shown; a new payload starts from its own order. */
  protected readonly current = linkedSignal<unknown, readonly string[]>({
    source: this.view,
    computation: () => this.view().props?.items.map((item) => item.id) ?? [],
  });

  protected readonly answer = computed(() => {
    const p = this.view().props;
    return p ? orderAnswer(p, this.current()) : null;
  });

  protected send(): void {
    const a = this.answer();
    if (a) this.answered.emit(a);
  }
}
