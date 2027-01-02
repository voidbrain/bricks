import { Component, input, output } from '@angular/core';

/** A link of `bx-app-header`: its id, the words it shows and where it goes. */
export interface AppHeaderLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

/**
 * F-064-T02 (for 🗺️ Hobo:F-027-T02): the app's header, the brand link on the left and the links on the right in a nav
 * named by `label`. The link with the `current` id carries `aria-current="page"`. A plain left click on the brand or a
 * link emits `linkSelect` with the link and keeps the browser from following it, so the host routes; a modified or
 * middle click keeps the browser's own behaviour (a new tab). Bricks does no routing.
 * F-105: what the host marks `bxAppHeaderStatus` stands after the brand, its other content after the links.
 * F-110-T01: what the host marks `bxAppHeaderTitle` (the page's title) stands right after the brand, before the links;
 * the host chooses the element, a heading or not.
 */
@Component({
  selector: 'bx-app-header',
  template: `
    <header class="bx-app-header-bar" part="bar">
      <a
        class="bx-app-header-brand"
        part="brand"
        [href]="brand().href"
        [attr.aria-current]="current() === brand().id ? 'page' : null"
        (click)="select($event, brand())"
        >{{ brand().label }}</a
      >
      <ng-content select="[bxAppHeaderTitle]" />
      <ng-content select="[bxAppHeaderStatus]" />
      @if (links().length > 0) {
        <nav class="bx-app-header-nav" [attr.aria-label]="label()">
          <ul class="bx-app-header-links">
            @for (link of links(); track link.id) {
              <li>
                <a
                  class="bx-app-header-link"
                  part="link"
                  [href]="link.href"
                  [attr.aria-current]="current() === link.id ? 'page' : null"
                  (click)="select($event, link)"
                  >{{ link.label }}</a
                >
              </li>
            }
          </ul>
        </nav>
      }
      <ng-content />
    </header>
  `,
  styles: `
    :host {
      display: block;
    }
    .bx-app-header-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--bx-app-header-gap);
      padding: var(--bx-app-header-padding);
      border-block-end: var(--bx-line-width) solid var(--bx-app-header-border);
      background: var(--bx-app-header-bg);
      color: var(--bx-app-header-fg);
    }
    .bx-app-header-brand {
      color: var(--bx-app-header-link);
      font-size: var(--bx-app-header-brand-size);
      font-weight: var(--bx-font-weight-bold);
      text-decoration: none;
    }
    .bx-app-header-links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-app-header-gap);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bx-app-header-link {
      color: var(--bx-app-header-link);
      text-underline-offset: 0.2em;
    }
    .bx-app-header-link[aria-current='page'] {
      font-weight: var(--bx-font-weight-bold);
      text-decoration-thickness: 2px;
    }
    .bx-app-header-brand,
    .bx-app-header-link {
      display: inline-block;
      min-block-size: 24px;
      line-height: 24px;
      border-radius: var(--bx-radius-sm);
    }
  `,
})
export class BxAppHeader {
  readonly brand = input.required<AppHeaderLink>();
  readonly links = input.required<readonly AppHeaderLink[]>();
  /** The id of the page the app shows, marked `aria-current="page"`. */
  readonly current = input<string | null>(null);
  /** The nav's name, in the page's language. */
  readonly label = input('Main navigation');
  /** A plain click on the brand or a link: the host routes to it. */
  readonly linkSelect = output<AppHeaderLink>();

  protected select(event: MouseEvent, link: AppHeaderLink): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    this.linkSelect.emit(link);
  }
}
