import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { BxIcon } from './icon';

/**
 * Swipe to confirm a consequential action, with a tap fallback (F-046-T01, for 𖣂 NERV's Land card): dragging the
 * thumb to the end of the track (pointer or touch) emits `confirm` once; a partial drag springs back. The track is
 * for pointers only and hidden from readers; the button beside it, named with `label`, confirms by a tap, a key, a
 * switch or a screen reader. After a confirm both stay done (the thumb at the end, the button disabled); the host
 * draws a new one to ask again.
 */
@Component({
  selector: 'bx-swipe-confirm',
  imports: [BxIcon],
  template: `
    <div class="bx-swipe-confirm">
      <div
        #track
        class="bx-swipe-track"
        aria-hidden="true"
        [class.bx-swipe-dragging]="dragging()"
        [class.bx-swipe-off]="off()"
        (pointerdown)="start($event)"
        (pointermove)="move($event)"
        (pointerup)="end(true)"
        (pointercancel)="end(false)"
      >
        <span class="bx-swipe-hint">{{ hint() }}</span>
        <span #thumb class="bx-swipe-thumb" [style.transform]="'translateX(' + offset() + 'px)'">
          <bx-icon name="chevron-right" />
        </span>
      </div>
      <button type="button" class="bx-swipe-tap" [disabled]="off()" (click)="confirmOnce()">
        {{ label() }}
      </button>
    </div>
  `,
  styles: `
    :host {
      display: block;
      max-inline-size: 100%;
    }
    .bx-swipe-confirm {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-2);
    }
    .bx-swipe-track {
      position: relative;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1 1 12rem;
      min-inline-size: 0;
      block-size: 44px;
      padding-inline: 48px;
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      user-select: none;
      touch-action: pan-y;
      cursor: grab;
    }
    .bx-swipe-hint {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bx-swipe-thumb {
      position: absolute;
      inset-block: 2px;
      inset-inline-start: 2px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      inline-size: 38px;
      border-radius: var(--bx-control-radius);
      background: var(--bx-accent);
      color: var(--bx-on-accent);
      transition: transform var(--bx-duration-base) var(--bx-easing-standard);
    }
    .bx-swipe-dragging {
      cursor: grabbing;
    }
    .bx-swipe-dragging .bx-swipe-thumb {
      transition: none;
    }
    .bx-swipe-off {
      cursor: not-allowed;
    }
    .bx-swipe-tap {
      min-block-size: 44px;
      padding: var(--bx-space-1) var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font: inherit;
      font-size: var(--bx-font-size-md);
      cursor: pointer;
    }
    .bx-swipe-tap:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class BxSwipeConfirm {
  /** The action in the host's words: the button's name and text, such as "Land #12". */
  readonly label = input.required<string>();
  /** The track's words, such as "Swipe to land"; readers hear the button instead. */
  readonly hint = input.required<string>();
  readonly disabled = input(false);
  /** Emitted once, by a drag to the end of the track or a tap on the button. */
  readonly confirm = output<void>();

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');
  protected readonly offset = signal(0);
  protected readonly dragging = signal(false);
  private readonly done = signal(false);
  protected readonly off = computed(() => this.disabled() || this.done());
  private from = 0;

  /** How far the thumb travels: the track's inner width less the thumb and its inset at both ends. */
  private travel(): number {
    const thumb = this.thumb().nativeElement;
    return this.track().nativeElement.clientWidth - thumb.offsetWidth - 2 * thumb.offsetLeft;
  }

  protected start(event: PointerEvent): void {
    if (this.off()) return;
    this.track().nativeElement.setPointerCapture(event.pointerId);
    this.from = event.clientX;
    this.dragging.set(true);
  }

  protected move(event: PointerEvent): void {
    if (!this.dragging()) return;
    this.offset.set(Math.min(Math.max(event.clientX - this.from, 0), this.travel()));
  }

  protected end(release: boolean): void {
    if (!this.dragging()) return;
    this.dragging.set(false);
    if (release && this.offset() >= this.travel()) this.confirmOnce();
    else this.offset.set(0);
  }

  protected confirmOnce(): void {
    if (this.off()) return;
    this.done.set(true);
    this.offset.set(this.travel());
    this.confirm.emit();
  }
}
