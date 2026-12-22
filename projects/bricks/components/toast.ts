import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import type { IconName } from '@voidbrain/bricks/foundations';
import { BxIcon } from './icon';

export const TOAST_TONES = ['info', 'ok', 'warn', 'danger'] as const;
export type ToastTone = (typeof TOAST_TONES)[number];

const ICON: Record<ToastTone, IconName> = {
  info: 'info',
  ok: 'check',
  warn: 'warning',
  danger: 'error',
};

/**
 * A transient message as a polite live region (`role="status"`, `aria-live="polite"`): it is announced without
 * stealing focus. `message` is the text, `tone` a hint (the text says what happened), an optional `duration` (ms)
 * auto-dismisses it, and the dismiss button closes it; both emit `dismissed` and hide it. A new message shows it
 * again. Motion stops under `prefers-reduced-motion`.
 */
@Component({
  selector: 'bx-toast',
  host: {
    role: 'status',
    'aria-live': 'polite',
    '[attr.data-tone]': 'tone()',
    '[attr.hidden]': 'visible() ? null : ""',
  },
  imports: [BxIcon],
  template: `
    <bx-icon class="bx-toast-icon" [name]="icon()" />
    <span class="bx-toast-message">{{ message() }}</span>
    <button type="button" class="bx-toast-dismiss" [attr.aria-label]="dismissLabel()" (click)="dismiss()">
      <bx-icon name="close" />
    </button>
  `,
  styles: `
    :host {
      --tone: var(--bx-info);
      display: flex;
      align-items: center;
      gap: var(--bx-toast-gap);
      max-inline-size: var(--bx-toast-max-width);
      min-inline-size: 0;
      padding: var(--bx-toast-padding);
      border: var(--bx-line-width) solid var(--tone);
      border-radius: var(--bx-toast-radius);
      background: color-mix(in srgb, var(--tone) var(--bx-toast-tint), var(--bx-toast-bg));
      color: var(--bx-toast-fg);
      font-size: var(--bx-font-size-sm);
      animation: bx-toast-in var(--bx-duration-base) var(--bx-easing-standard);
    }
    :host([hidden]) {
      display: none;
    }
    :host([data-tone='ok']) {
      --tone: var(--bx-ok);
    }
    :host([data-tone='warn']) {
      --tone: var(--bx-warn);
    }
    :host([data-tone='danger']) {
      --tone: var(--bx-danger);
    }
    .bx-toast-icon {
      color: var(--tone);
    }
    .bx-toast-message {
      flex: 1 1 auto;
      min-inline-size: 0;
      overflow-wrap: anywhere;
    }
    .bx-toast-dismiss {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: var(--bx-space-1);
      border: 0;
      border-radius: var(--bx-radius-sm);
      background: transparent;
      color: var(--bx-text-muted);
      cursor: pointer;
    }
    .bx-toast-dismiss:hover {
      color: var(--bx-text);
    }
    @keyframes bx-toast-in {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host {
        animation: none;
      }
    }
  `,
})
export class BxToast {
  readonly message = input.required<string>();
  readonly tone = input<ToastTone>('info');
  readonly duration = input<number>();
  readonly dismissLabel = input('Dismiss');
  readonly dismissed = output<void>();

  protected readonly icon = computed(() => ICON[this.tone()] ?? 'info');
  protected readonly visible = linkedSignal({ source: this.message, computation: () => true });

  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const ms = this.duration();
      const shown = this.visible();
      this.clearTimer();
      if (!shown || ms === undefined || ms <= 0) return;
      this.timer = setTimeout(() => this.dismiss(), ms);
    });
    inject(DestroyRef).onDestroy(() => this.clearTimer());
  }

  protected dismiss(): void {
    if (!this.visible()) return;
    this.clearTimer();
    this.visible.set(false);
    this.dismissed.emit();
  }

  private clearTimer(): void {
    if (this.timer === null) return;
    clearTimeout(this.timer);
    this.timer = null;
  }
}
