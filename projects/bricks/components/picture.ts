import { NgTemplateOutlet } from '@angular/common';
import { Component, input, type TemplateRef } from '@angular/core';

/** A picture of the page's own: a template holding an inline SVG, never an HTML string. */
export type BxPictureTemplate = TemplateRef<unknown>;

/**
 * F-094-T02: draws a page's own picture (a template with an inline SVG) where an icon stands: in `currentColor`, at
 * Bricks' icon size (`--bx-icon-size`), hidden from screen readers, so the control's words name it. The SVG is
 * sized to the box; draw it with `fill="currentColor"` or `stroke="currentColor"`.
 */
@Component({
  selector: 'bx-picture',
  imports: [NgTemplateOutlet],
  host: { class: 'bx-picture', 'aria-hidden': 'true' },
  template: `<ng-container *ngTemplateOutlet="picture()" />`,
  styles: `
    :host {
      display: inline-flex;
      vertical-align: middle;
      inline-size: var(--bx-icon-size);
      block-size: var(--bx-icon-size);
      flex: none;
      pointer-events: none;
    }
    /* The page's SVG is made in the page's view, so this component's styles cannot reach it without ::ng-deep. */
    :host ::ng-deep > svg {
      inline-size: 100%;
      block-size: 100%;
    }
  `,
})
export class BxPicture {
  readonly picture = input.required<BxPictureTemplate>();
}
