import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { BxIcon } from './icon';

const CONTROLS = 'button, select, input, textarea, a[href]';
/** Controls that keep the arrow, Home and End keys for themselves. */
const OWN_KEYS = 'input, textarea, select';

/**
 * F-051-T01: a toolbar (`role="toolbar"`, named by `label`) of `bx-toolbar-group`s on one row, apart by a themed
 * separator; a group that no longer fits moves whole to the next line. One tab stop (roving tabindex): ArrowLeft and
 * ArrowRight move between the enabled controls of every group, wrapping, Home and End go to the first and last; in a
 * text field or a select those keys keep their own meaning.
 * The styles are unencapsulated, scoped by the element names, because they lay out projected groups and controls.
 */
@Component({
  selector: 'bx-toolbar',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'toolbar',
    'aria-orientation': 'horizontal',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'onKey($event)',
    '(focusin)': 'onFocus($event)',
  },
  template: `<ng-content />`,
  styles: `
    bx-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1) var(--bx-toolbar-gap);
      min-inline-size: 0;
    }
  `,
})
export class BxToolbar {
  /** Names the toolbar. */
  readonly label = input.required<string>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private current: HTMLElement | null = null;

  constructor() {
    afterNextRender(() => {
      this.rove();
      const observer = new MutationObserver(() => this.rove());
      observer.observe(this.host, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled', 'hidden'],
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private controls(): HTMLElement[] {
    // F-006-T22: a closed overflow's controls are out of reach.
    return [...this.host.querySelectorAll<HTMLElement>(CONTROLS)].filter(
      (c) => !(c as HTMLButtonElement).disabled && !c.closest('[hidden]'),
    );
  }

  /** Keeps one tab stop: the current control, else the first enabled one. */
  private rove(): void {
    const controls = this.controls();
    const stop =
      this.current && controls.includes(this.current) ? this.current : (controls[0] ?? null);
    this.current = stop;
    for (const c of controls) {
      const index = c === stop ? 0 : -1;
      if (c.tabIndex !== index) c.tabIndex = index;
    }
  }

  protected onFocus(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    if (!this.controls().includes(target)) return;
    this.current = target;
    this.rove();
  }

  protected onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    if (target.matches(OWN_KEYS)) return;
    const controls = this.controls();
    const at = controls.indexOf(target);
    if (at < 0) return;
    const last = controls.length - 1;
    const steps: Readonly<Record<string, number>> = {
      ArrowRight: at === last ? 0 : at + 1,
      ArrowLeft: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    };
    const next = steps[event.key];
    if (next === undefined) return;
    event.preventDefault();
    controls[next]!.focus();
  }
}

/**
 * F-051-T01: a group of controls in a `bx-toolbar` (`role="group"`, named by `label`): its controls stay together on
 * one line, a label beside its control (`<label>Zoom <bx-select …/></label>`); it splits only when it alone is wider
 * than the toolbar. Every group after the first starts with the separator.
 */
@Component({
  selector: 'bx-toolbar-group',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'group',
    '[attr.aria-label]': 'label() || null',
  },
  template: `<ng-content />`,
  styles: `
    bx-toolbar-group {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
      white-space: nowrap;
    }
    bx-toolbar-group:not(:first-child) {
      padding-inline-start: var(--bx-toolbar-gap);
      border-inline-start: var(--bx-line-width) solid var(--bx-toolbar-separator);
    }
    bx-toolbar-group > label {
      display: inline-flex;
      align-items: center;
      gap: var(--bx-space-2);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
    }
  `,
})
export class BxToolbarGroup {
  /** Names the group for screen readers. */
  readonly label = input('');
}

let nextOverflow = 0;

/**
 * F-006-T22 (for 𖣂 NERV F-181-T35): the controls a narrow toolbar row cannot fit, behind a ⋯ button named by `label`
 * (`aria-expanded`). It opens a popover under the button at the inline end holding the projected controls; Escape
 * or a click outside closes it, and focus inside it goes back to the button. In a `bx-toolbar` its button is one
 * more control on the arrow keys; its controls join them while it is open.
 */
@Component({
  selector: 'bx-toolbar-overflow',
  imports: [BxIcon],
  host: {
    '(keydown.escape)': 'close()',
    '(document:click)': 'outside($event)',
  },
  template: `
    <button
      type="button"
      class="bx-tb-more"
      [attr.aria-label]="label()"
      [attr.title]="label()"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="id"
      (click)="open.set(!open())"
    >
      <bx-icon name="more" />
    </button>
    <div class="bx-tb-pop" role="group" [id]="id" [attr.aria-label]="label()" [hidden]="!open()">
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-flex;
    }
    .bx-tb-more {
      display: inline-grid;
      place-items: center;
      min-inline-size: 24px;
      min-block-size: 24px;
      padding: var(--bx-space-1);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      cursor: pointer;
    }
    .bx-tb-more[aria-expanded='true'] {
      border-color: var(--bx-accent);
    }
    .bx-tb-more:focus-visible {
      outline: var(--bx-focus-width, 2px) solid var(--bx-focus-ring, var(--bx-accent));
      outline-offset: 2px;
    }
    .bx-tb-pop {
      position: absolute;
      z-index: 10;
      inset-block-start: calc(100% + var(--bx-space-1));
      inset-inline-end: 0;
      display: grid;
      justify-items: start;
      gap: var(--bx-space-2);
      min-inline-size: max-content;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
    }
    .bx-tb-pop[hidden] {
      display: none;
    }
  `,
})
export class BxToolbarOverflow {
  /** Names the ⋯ button and its popover. */
  readonly label = input.required<string>();
  protected readonly open = signal(false);
  protected readonly id = `bx-tb-pop-${nextOverflow++}`;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  protected close(): void {
    if (!this.open()) return;
    const inside = this.host.contains(document.activeElement);
    this.open.set(false);
    if (inside) this.host.querySelector<HTMLElement>('.bx-tb-more')?.focus();
  }

  protected outside(event: MouseEvent): void {
    if (this.open() && !this.host.contains(event.target as Node)) this.open.set(false);
  }
}
