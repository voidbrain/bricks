import { Component, inject, input, signal } from '@angular/core';
import { BxButton, BxIcon, BxIconButton, BxToggle } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import { CatalogueState } from '../catalogue-state';

/** The catalogue's "Button" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-button-section',
  imports: [BxButton, BxIcon, BxIconButton, BxToggle],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
    <h3>Button</h3>
    <div class="row">
      @for (variant of s.buttonVariants; track variant) {
        <bx-button [variant]="variant">{{ variant }}</bx-button>
      }
      <bx-button variant="primary" [disabled]="true">disabled</bx-button>
    </div>
    <div class="row" data-testid="compact-buttons">
      <bx-button size="sm">compact</bx-button>
      <bx-button size="sm" variant="primary">compact primary</bx-button>
      <bx-button size="sm" variant="ghost">compact ghost</bx-button>
    </div>
    <div class="row" data-testid="touch-buttons">
      <bx-button size="lg" variant="primary">Open</bx-button>
      <bx-button size="lg">Stop</bx-button>
      <bx-button size="lg">+</bx-button>
    </div>
    <!-- F-094-T01: a page's own button colours, set on an ancestor. -->
    <div
      class="row"
      data-testid="button-colours"
      style="
        --bx-button-bg: var(--bx-surface-sunken);
        --bx-button-bg-hover: var(--bx-surface);
        --bx-button-danger-bg: var(--bx-surface-sunken);
        --bx-button-danger-border: var(--bx-danger);
        --bx-button-danger-fg: var(--bx-text);
      "
    >
      <bx-button>Own fill</bx-button>
      <bx-button size="sm">Own fill, compact</bx-button>
      <bx-button variant="danger">Own danger</bx-button>
      <bx-button variant="primary">Primary</bx-button>
    </div>
    <div data-testid="block-buttons">
      <bx-button block variant="primary">Start camera (block)</bx-button>
      <bx-button block>Describe (block)</bx-button>
    </div>
    <!-- F-006-T35: the key that does the same, and why a button is off, for a screen reader. -->
    <div class="row" data-testid="described-buttons">
      <bx-button size="sm" keyshortcuts="a">Approve</bx-button>
      <bx-button size="sm" [disabled]="true" [ariaDescribedBy]="'button-why-' + key()">Turn on</bx-button>
      <span [id]="'button-why-' + key()">Only on the phone</span>
    </div>
    <div class="row" data-testid="pressed-buttons">
      <bx-button size="sm" variant="ghost" [on]="true"
        ><span aria-hidden="true">🛰</span> Telemetry</bx-button
      >
      <bx-button size="sm" variant="ghost" [on]="false"
        ><span aria-hidden="true">📍</span> Waypoints</bx-button
      >
    </div>
    <!-- F-006-T28: while an action runs, a ring takes the place of the words or the icon; nothing moves. -->
    <div data-testid="busy-buttons">
      <div class="row">
        <bx-toggle ariaLabel="Run the actions" [(checked)]="running" />
        <span class="hint" aria-hidden="true">Run the actions</span>
      </div>
      <div class="row" data-testid="busy-samples">
        <bx-button variant="primary" busyLabel="Sending" [busy]="running()">Send note</bx-button>
        <bx-button busyLabel="Syncing" [busy]="running()"
          ><bx-icon name="clock" /> Sync notes</bx-button
        >
        <bx-button variant="danger" busyLabel="Erasing" [busy]="running()">Erase note</bx-button>
        <bx-button variant="ghost" size="sm" busyLabel="Pinning" [on]="true" [busy]="running()"
          >Pin note</bx-button
        >
        <bx-button variant="ghost" size="lg" busyLabel="Sharing" [busy]="running()"
          >Share note</bx-button
        >
        <bx-icon-button icon="copy" label="Copy note" busyLabel="Copying" [busy]="running()" />
        <bx-icon-button
          icon="chain"
          label="Link note"
          size="sm"
          kind="toggle"
          busyLabel="Linking"
          [on]="true"
          [busy]="running()"
        />
      </div>
    </div>
    <div class="row" data-testid="expand-button">
      <bx-button
        size="sm"
        [expanded]="!!s.shownDetails()[key()]"
        [controls]="'button-details-' + key()"
        (pressed)="s.toggleDetails(key())"
        >Details</bx-button
      >
      @if (s.shownDetails()[key()]) {
        <p class="hint" [id]="'button-details-' + key()">Shown by the Details button (aria-expanded).</p>
      }
    </div>
  `,
})
export class CatButtonSection {
  readonly key = input.required<string>();
  protected readonly s = inject(CatalogueState);
  protected readonly running = signal(false);
}
