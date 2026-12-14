import { Component } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxAvatar, BxAvatarStack } from '@voidbrain/bricks/components';

const SPRITE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
      '<rect width="8" height="8" fill="#1d3b5a"/><rect x="2" y="1" width="4" height="4" fill="#f2c79b"/>' +
      '<rect x="2" y="1" width="4" height="1" fill="#5a3a1d"/><rect x="3" y="3" width="1" height="1" fill="#000"/>' +
      '<rect x="5" y="3" width="1" height="1" fill="#000"/><rect x="1" y="5" width="6" height="3" fill="#3a7d44"/></svg>',
  );

@Component({
  selector: 'cat-avatar-section',
  imports: [BxAvatar, BxAvatarStack],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Avatar</h3>
  <div class="row" data-testid="avatars">
    <bx-avatar-stack label="Crew on the relay node">
      <bx-avatar name="Robin Vale" [src]="sprite" [pixelated]="true" />
      <bx-avatar name="Sam Okafor" />
      <bx-avatar name="Kit" />
    </bx-avatar-stack>
    <bx-avatar name="Robin Vale" size="md" [src]="sprite" [pixelated]="true" />
    <bx-avatar name="Sam Okafor" size="md" />
    <span class="row"><bx-avatar name="Kit" [decorative]="true" /> Kit (decorative avatar)</span>
  </div>
  `,
})
export class CatAvatarSection {
  /** An invented 8 × 8 pixel-art sprite, inline: the catalogue loads nothing from another origin. */
  protected readonly sprite = SPRITE;
}
