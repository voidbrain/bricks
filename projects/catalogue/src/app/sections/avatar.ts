import { Component, inject } from '@angular/core';
import { BxAvatar, BxAvatarStack } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Avatar" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-avatar-section',
  imports: [BxAvatar, BxAvatarStack],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Avatar</h3>
    <div class="row" data-testid="avatars">
      <bx-avatar-stack label="Crew on the relay node">
        <bx-avatar name="Robin Vale" [src]="s.sprite" [pixelated]="true" />
        <bx-avatar name="Sam Okafor" />
        <bx-avatar name="Kit" />
      </bx-avatar-stack>
      <bx-avatar name="Robin Vale" size="md" [src]="s.sprite" [pixelated]="true" />
      <bx-avatar name="Sam Okafor" size="md" />
      <span class="row"><bx-avatar name="Kit" [decorative]="true" /> Kit (decorative avatar)</span>
    </div>
  `,
})
export class CatAvatarSection {
  protected readonly s = inject(CatalogueState);
}
