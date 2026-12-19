import { Component, inject } from '@angular/core';
import { BxDraftBar } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Draft bar" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-draft-bar-section',
  imports: [BxDraftBar],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Draft bar</h3>
    <div class="bx-stack bx-gap-2" data-testid="draft-bars">
      <bx-draft-bar
        [hasDraft]="true"
        draftText="3 steps moved"
        idleNote="Commit opens one reorder PR."
        commitTestId="draft-commit"
        dropTestId="draft-drop"
        (commit)="s.draftEvent.set('commit')"
        (dropDraft)="s.draftEvent.set('drop')"
      />
      <bx-draft-bar
        [hasDraft]="true"
        [conflict]="true"
        reapplyTestId="draft-reapply"
        (reapply)="s.draftEvent.set('reapply')"
      />
      <bx-draft-bar
        state="done"
        [prUrls]="['https://example.test/pull/1']"
        prLabel="Reorder PR #1"
      />
      <bx-draft-bar state="error" errorText="The commit failed: try again." [errorAlert]="true" />
      <div>
        Toolbar:
        <bx-draft-bar [compact]="true" [hasDraft]="true" draftText="2 moves" state="waiting" waitingText="Waiting for CI" />
      </div>
    </div>
    <p class="hint" data-testid="draft-events">{{ s.draftEvent() || 'no event yet' }}</p>
  `,
})
export class CatDraftBarSection {
  protected readonly s = inject(CatalogueState);
}
