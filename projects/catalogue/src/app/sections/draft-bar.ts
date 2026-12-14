import { Component, signal } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { BxDraftBar } from '@voidbrain/bricks/components';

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
      (commit)="draftEvent.set('commit')"
      (dropDraft)="draftEvent.set('drop')"
    />
    <bx-draft-bar
      [hasDraft]="true"
      [conflict]="true"
      reapplyTestId="draft-reapply"
      (reapply)="draftEvent.set('reapply')"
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
  <p class="hint" data-testid="draft-events">{{ draftEvent() || 'no event yet' }}</p>
  `,
})
export class CatDraftBarSection {
  protected readonly draftEvent = signal('');
}
