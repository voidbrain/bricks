import { NgTemplateOutlet } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { BxButton } from './button';

export const DRAFT_BAR_STATES = ['idle', 'saving', 'waiting', 'done', 'error'] as const;
export type DraftBarState = (typeof DRAFT_BAR_STATES)[number];

/**
 * F-032-T01: one bar for a pending change (a draft) and its commit: Commit and Drop, Re-apply on a conflict, and the
 * commit's state in a polite status note (saving, waiting, done with a link per PR, error). `compact` puts it inline
 * in a toolbar and shows nothing while idle with no draft. Labels, texts and test ids are inputs, so each app keeps its
 * own words; the app keeps the draft and the commit, this bar only shows them and emits `commit`, `dropDraft`, `reapply`.
 */
@Component({
  selector: 'bx-draft-bar',
  imports: [BxButton, NgTemplateOutlet],
  template: `
    @if (compact()) {
      @if (hasDraft() || state() !== 'idle') {
        <span class="bx-draft-bar-bar bx-draft-bar-compact" role="status" [attr.data-testid]="barTestId()">
          @switch (state()) {
            @case ('saving') {
              <span>{{ savingText() }}</span>
            }
            @case ('waiting') {
              <span>{{ waitingText() }}</span>
            }
            @case ('done') {
              @for (url of prUrls(); track url) {
                <a [href]="url" target="_blank" rel="noopener">{{ prLabel() }}</a>
              }
            }
            @case ('error') {
              <span class="bx-draft-bar-error">{{ errorText() }}</span>
            }
          }
          @if (hasDraft() && !busy()) {
            @if (draftText()) {
              <span>{{ draftText() }}</span>
            }
            <ng-container [ngTemplateOutlet]="actions" />
          }
        </span>
      }
    } @else {
      @if (hasDraft() && draftText() && !conflict()) {
        <p class="bx-draft-bar-meta" [attr.data-testid]="draftTestId()">{{ draftText() }}</p>
      }
      @if (showActions()) {
        <div class="bx-draft-bar-actions"><ng-container [ngTemplateOutlet]="actions" /></div>
      }
      <div class="bx-draft-bar-note" role="status" aria-live="polite" [attr.data-testid]="noteTestId()">
        @switch (state()) {
          @case ('saving') {
            <p class="bx-draft-bar-meta">{{ savingText() }}</p>
          }
          @case ('waiting') {
            <p class="bx-draft-bar-meta">{{ waitingText() }}</p>
          }
          @case ('done') {
            @for (url of prUrls(); track url) {
              <p><a [attr.data-testid]="prTestId()" [href]="url" target="_blank" rel="noopener">{{ prLabel() }}</a></p>
            }
          }
          @case ('error') {
            <p class="bx-draft-bar-error" [attr.role]="errorAlert() ? 'alert' : null" [attr.data-testid]="errorTestId()">
              {{ errorText() }}
            </p>
          }
          @case ('idle') {
            @if (idleNote() && !conflict()) {
              <p class="bx-draft-bar-meta">{{ idleNote() }}</p>
            }
          }
        }
      </div>
    }
    <ng-template #actions>
      @if (conflict()) {
        <bx-button size="sm" [attr.data-testid]="reapplyTestId()" (pressed)="reapply.emit()">{{ reapplyLabel() }}</bx-button>
      } @else {
        <bx-button
          size="sm"
          [variant]="compact() ? 'secondary' : 'primary'"
          [disabled]="commitDisabled()"
          [attr.data-testid]="commitTestId()"
          (pressed)="commit.emit()"
          >{{ commitLabel() }}</bx-button
        >
      }
      @if (hasDraft()) {
        <bx-button size="sm" [attr.data-testid]="dropTestId()" (pressed)="dropDraft.emit()">{{ dropLabel() }}</bx-button>
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      color: var(--bx-text);
      font-size: var(--bx-font-size-sm);
    }
    :host([data-compact]) {
      display: inline-block;
    }
    .bx-draft-bar-compact {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--bx-space-1);
    }
    .bx-draft-bar-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--bx-space-2);
      margin-top: var(--bx-space-2);
    }
    .bx-draft-bar-meta,
    .bx-draft-bar-error,
    .bx-draft-bar-note p {
      margin: var(--bx-space-1) 0 0;
    }
    .bx-draft-bar-meta {
      color: var(--bx-text-muted);
    }
    .bx-draft-bar-error {
      color: var(--bx-text);
      padding-inline-start: var(--bx-space-2);
      border-inline-start: var(--bx-line-width) solid var(--bx-danger);
    }
    a {
      display: inline-flex;
      align-items: center;
      min-block-size: 24px;
      color: var(--bx-text);
      text-decoration: underline;
    }
  `,
  host: { '[attr.data-compact]': 'compact() ? "" : null' },
})
export class BxDraftBar {
  readonly compact = input(false);
  readonly hasDraft = input(false);
  readonly showActions = input(true);
  readonly busy = input(false);
  readonly conflict = input(false);
  readonly commitDisabled = input(false);
  readonly state = input<DraftBarState>('idle');
  readonly draftText = input('');
  readonly commitLabel = input('Commit');
  readonly dropLabel = input('Drop draft');
  readonly reapplyLabel = input('Re-apply draft');
  readonly savingText = input('');
  readonly waitingText = input('');
  readonly prUrls = input<readonly string[]>([]);
  readonly prLabel = input('');
  readonly errorText = input('');
  readonly errorAlert = input(false);
  readonly idleNote = input('');
  readonly barTestId = input<string | null>(null);
  readonly draftTestId = input<string | null>(null);
  readonly commitTestId = input<string | null>(null);
  readonly dropTestId = input<string | null>(null);
  readonly reapplyTestId = input<string | null>(null);
  readonly noteTestId = input<string | null>(null);
  readonly prTestId = input<string | null>(null);
  readonly errorTestId = input<string | null>(null);

  readonly commit = output<void>();
  readonly dropDraft = output<void>();
  readonly reapply = output<void>();
}
