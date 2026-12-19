import { Component, input, output } from '@angular/core';
import { isIconName } from '@voidbrain/bricks/foundations';
import { BxIcon } from './icon';

/** One route link of a `bx-nav-bar`. */
export interface NavBarItem {
  /** The route the link opens; also the value `current` names. */
  readonly href: string;
  /** A bricks icon name, else a short symbol drawn as text; decorative either way. */
  readonly icon: string;
  /** The link's words in the host's language. */
  readonly label: string;
}

/** A click on a link: a host router calls `event.preventDefault()` and navigates itself. */
export interface NavBarNavigate {
  readonly item: NavBarItem;
  readonly event: MouseEvent;
}

/**
 * F-009-T04 (for FPVBuddy:F-008-T06): a bottom route bar for phone apps. A `<nav>` named by `label` in the host's
 * language, one link per item (icon over label), the link whose `href` equals `current` marked `aria-current="page"`.
 * Router-agnostic: plain links that work without script; `navigate` hands each click to a host router. The host
 * places the bar (fixed or sticky at the bottom); the bar pads its bottom by the device's safe-area inset.
 */
@Component({
  selector: 'bx-nav-bar',
  imports: [BxIcon],
  template: `
    <nav [attr.aria-label]="label()">
      <ul>
        @for (item of items(); track item.href) {
          <li>
            <a
              [attr.href]="item.href"
              [attr.aria-current]="item.href === current() ? 'page' : null"
              (click)="navigate.emit({ item, event: $event })"
            >
              @if (isIcon(item.icon)) {
                <bx-icon [name]="item.icon" aria-hidden="true" />
              } @else {
                <span class="bx-nav-bar-symbol" aria-hidden="true">{{ item.icon }}</span>
              }
              <span class="bx-nav-bar-label">{{ item.label }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
  styles: `
    :host {
      display: block;
      background: var(--bx-surface-raised);
      border-block-start: var(--bx-line-width) solid var(--bx-border);
      padding-block-end: var(--bx-safe-bottom);
    }
    ul {
      display: flex;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      flex: 1 1 0;
      min-inline-size: 0;
    }
    a {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--bx-space-1);
      min-block-size: 48px;
      padding: var(--bx-space-2) var(--bx-space-1);
      border-block-start: 3px solid transparent;
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      text-decoration: none;
      overflow-wrap: anywhere;
      text-align: center;
    }
    a:hover {
      color: var(--bx-text);
    }
    a[aria-current='page'] {
      border-block-start-color: var(--bx-accent);
      color: var(--bx-accent);
      font-weight: 600;
    }
    a:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    .bx-nav-bar-symbol {
      line-height: var(--bx-icon-size);
      font-size: var(--bx-icon-size);
    }
  `,
})
export class BxNavBar {
  /** Names the landmark in the host's language ("Main", "Principale"). */
  readonly label = input.required<string>();
  readonly items = input.required<readonly NavBarItem[]>();
  /** The `href` of the current route; none marks no link. */
  readonly current = input<string | null>(null);
  readonly navigate = output<NavBarNavigate>();

  protected readonly isIcon = isIconName;
}
