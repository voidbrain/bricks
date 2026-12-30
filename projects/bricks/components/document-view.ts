import { Component, ElementRef, input, output, viewChild, ViewEncapsulation } from '@angular/core';
import type { SafeResourceUrl } from '@angular/platform-browser';

/** What a heading is called in a link to it: "The second: part" is `#the-second-part`. */
const slug = (text: string): string =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

const decoded = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

/**
 * F-109-T01 (for 𖣂 NERV:B-647-T06): a document of the host's as a page, one of three. `html`: text the host formatted,
 * which Angular cleans (no script, no handler); it scrolls inside the view. `picture`: the source of an image. `page`: a
 * page of its own in a frame that may do nothing: it runs no script, sends no form and has no origin. What it may load
 * is for the policy it is served with; a script could not be kept from the network by one (WebRTC). No link of the text is followed: `linkPressed` hands it to the host as
 * it is written, but for one to a heading of the same text (`#the-second-part`), which is scrolled to.
 */
@Component({
  selector: 'bx-document-view',
  template: `
    @if (page(); as src) {
      <iframe
        sandbox=""
        referrerpolicy="no-referrer"
        [title]="label()"
        [src]="src"
        (load)="pageLoaded.emit()"
      ></iframe>
    } @else if (picture()) {
      <div class="bx-dv-picture"><img [src]="picture()" [alt]="label()" /></div>
    } @else {
      <div
        #text
        class="bx-dv-text"
        role="document"
        tabindex="0"
        [attr.aria-label]="label()"
        [innerHTML]="html()"
        (click)="press($event)"
        (auxclick)="press($event)"
      ></div>
    }
  `,
  // The host's formatted text carries no mark of this component, so its styles reach it by the names below.
  encapsulation: ViewEncapsulation.None,
  styles: `
    bx-document-view {
      display: flex;
      flex-direction: column;
      min-block-size: 0;
      min-inline-size: 0;
      color: var(--bx-text);
    }
    bx-document-view > iframe {
      flex: 1;
      min-block-size: 0;
      inline-size: 100%;
      border: 0;
      /* A page that sets no ground of its own is written for a light one. */
      background: Canvas;
      color-scheme: light;
    }
    .bx-dv-picture,
    .bx-dv-text {
      flex: 1;
      min-block-size: 0;
      overflow: auto;
      overscroll-behavior: contain;
      padding: var(--bx-space-3) var(--bx-space-4);
    }
    .bx-dv-picture > img {
      display: block;
      max-inline-size: 100%;
      margin: auto;
    }
    .bx-dv-text {
      line-height: 1.5;
      overflow-wrap: anywhere;
    }
    .bx-dv-text:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    /* The page around it may style plain elements for its own headings and notes. */
    .bx-dv-text :is(p, li, td, th) {
      color: inherit;
    }
    .bx-dv-text :is(h1, h2, h3, h4, h5, h6) {
      margin: 1.2em 0 0.4em;
      color: inherit;
      font-size: 1em;
      line-height: 1.25;
      letter-spacing: normal;
    }
    .bx-dv-text h1 {
      font-size: 1.6em;
    }
    .bx-dv-text h2 {
      font-size: 1.3em;
    }
    .bx-dv-text h3 {
      font-size: 1.1em;
    }
    .bx-dv-text > :first-child {
      margin-block-start: 0;
    }
    .bx-dv-text a {
      color: var(--bx-accent);
      text-decoration: underline;
    }
    .bx-dv-text a:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    .bx-dv-text :is(pre, code) {
      font-family: var(--bx-font-mono);
      font-size: 0.92em;
    }
    .bx-dv-text pre {
      overflow-x: auto;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      overflow-wrap: normal;
    }
    .bx-dv-text table {
      display: block;
      overflow-x: auto;
      border-collapse: collapse;
    }
    .bx-dv-text :is(th, td) {
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      text-align: start;
      vertical-align: top;
    }
  `,
})
export class BxDocumentView {
  /** Names the text, the picture or the frame. */
  readonly label = input.required<string>();
  readonly html = input('');
  readonly picture = input('');
  /** The host vouches for the address (`bypassSecurityTrustResourceUrl`): never one that a document names. */
  readonly page = input<SafeResourceUrl | null>(null);
  /** The address of a pressed link, as the text has it. */
  readonly linkPressed = output<string>();
  readonly pageLoaded = output();

  private readonly text = viewChild<ElementRef<HTMLElement>>('text');

  protected press(event: MouseEvent): void {
    // Of the other buttons only the middle one opens a link; the right one has its menu.
    if (event.button > 1) return;
    const link = (event.target as Element).closest('a');
    if (!link) return;
    event.preventDefault();
    const href = link.getAttribute('href') ?? '';
    if (!href.startsWith('#')) return this.linkPressed.emit(href);
    const name = decoded(href.slice(1));
    const headings = [...this.text()!.nativeElement.querySelectorAll('h1, h2, h3, h4, h5, h6')];
    headings.find((h) => slug(h.textContent ?? '') === name)?.scrollIntoView();
  }
}
