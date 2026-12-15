import { Component, input, output } from '@angular/core';

/** One section link in the app header (F-079-T01). */
export interface NavLink {
  /** The words on the link. */
  readonly label: string;
  /** Where it goes: a path or URL the host's router or the browser follows. */
  readonly href: string;
}

/** A link the user chose, with its click so a host's router can take it over (`event.preventDefault()`). */
export interface NavLinkSelect {
  readonly link: NavLink;
  readonly event: MouseEvent;
}

/**
 * F-079-T01: the app header's section links, a `nav` named by `label` with one native link per section. The link
 * whose `href` is `current` carries `aria-current="page"`, bold words and an underline bar, never colour alone; the
 * links wrap onto more lines on a phone. Tab reaches each link and Enter follows it. Bricks never routes: a click
 * emits `linkSelect`, and a host with a router calls `event.preventDefault()` and navigates itself.
 */
@Component({
  selector: 'bx-nav-links',
  template: `
    <nav [attr.aria-label]="label()">
      <ul class="links">
        @for (link of links(); track link.href) {
          <li>
            <a
              class="link"
              part="link"
              [href]="link.href"
              [attr.aria-current]="link.href === current() ? 'page' : null"
              (click)="linkSelect.emit({ link, event: $event })"
              >{{ link.label }}</a
            >
          </li>
        }
      </ul>
    </nav>
  `,
  styles: `
    :host {
      display: block;
      min-inline-size: 0;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-1) var(--bx-space-3);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .link {
      display: inline-flex;
      align-items: center;
      min-block-size: 32px;
      padding: 0 var(--bx-space-1);
      border-block-end: 3px solid transparent;
      border-radius: var(--bx-radius-sm);
      color: var(--bx-text-muted);
      text-decoration: none;
      font-weight: var(--bx-font-weight-medium);
    }
    .link:hover {
      color: var(--bx-text);
      text-decoration: underline;
    }
    .link[aria-current='page'] {
      border-block-end-color: var(--bx-accent);
      color: var(--bx-text);
      font-weight: var(--bx-font-weight-bold);
    }
  `,
})
export class BxNavLinks {
  /** Names the navigation for screen readers, in the host's language ("Sections"). */
  readonly label = input.required<string>();
  readonly links = input.required<readonly NavLink[]>();
  /** The `href` of the page shown now; that link is marked current. */
  readonly current = input('');
  readonly linkSelect = output<NavLinkSelect>();
}
