import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, model } from '@angular/core';
import { BxFormField } from './form-field';
import { parseMarkdown, type MarkdownInline } from './markdown';

/** Every word `bx-markdown-editor` shows besides its label, in the host's words; English by default. */
export interface MarkdownEditorLabels {
  /** The preview's name and visible heading ("Preview"). */
  preview: string;
  /** Shown in the preview while the text is empty. */
  empty: string;
}

const LABELS: MarkdownEditorLabels = { preview: 'Preview', empty: 'Nothing to preview yet' };

let nextEditorId = 0;

function inlineText(runs: readonly MarkdownInline[]): string {
  return runs.map((r) => r.text).join('');
}

/**
 * F-067-T02 (for 🏗️ Blueprints:F-004-T01, the BOM page's notes): a labelled text area bound with `[(value)]` and,
 * beside it (below on a narrow screen), the text rendered from Markdown as it is typed (`parseMarkdown`: headings,
 * paragraphs, lists, fenced code, tables, bold, italic, code and http, https or mailto links). It is drawn as text by
 * the template, never as HTML, so raw HTML in the input shows as typed. A `#` heading is a heading at `headingLevel`
 * (default 3, so the notes sit under the page's own headings); deeper ones follow, up to 6.
 */
@Component({
  selector: 'bx-markdown-editor',
  imports: [BxFormField, NgTemplateOutlet],
  template: `
    <div class="bx-markdown-editor-field">
      <bx-form-field [label]="label()" [hint]="hint()">
        <textarea
          class="bx-markdown-editor-input"
          [rows]="rows()"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
        ></textarea>
      </bx-form-field>
    </div>
    <div class="bx-markdown-editor-preview" role="region" [attr.aria-labelledby]="previewId">
      <p class="bx-markdown-editor-preview-label" [id]="previewId">{{ words().preview }}</p>
      @for (block of blocks(); track $index; let blockIndex = $index) {
        @switch (block.kind) {
          @case ('heading') {
            <div
              class="bx-markdown-editor-heading"
              role="heading"
              [attr.aria-level]="levelOf(block.level)"
              [attr.data-level]="levelOf(block.level)"
            >
              <ng-container *ngTemplateOutlet="runs; context: { $implicit: block.inlines }" />
            </div>
          }
          @case ('list') {
            @if (block.ordered) {
              <ol>
                @for (item of block.items; track $index) {
                  <li><ng-container *ngTemplateOutlet="runs; context: { $implicit: item }" /></li>
                }
              </ol>
            } @else {
              <ul>
                @for (item of block.items; track $index) {
                  <li><ng-container *ngTemplateOutlet="runs; context: { $implicit: item }" /></li>
                }
              </ul>
            }
          }
          @case ('code') {
            <pre><code>{{ block.text }}</code></pre>
          }
          @case ('table') {
            <div
              class="bx-markdown-editor-table"
              tabindex="0"
              role="region"
              [attr.aria-label]="tableNames().get(blockIndex)"
            >
              <table>
                <thead>
                  <tr>
                    @for (cell of block.header; track $index) {
                      <th
                        scope="col"
                        [style.text-align]="
                          block.align[$index] === 'none' ? null : block.align[$index]
                        "
                      >
                        <ng-container *ngTemplateOutlet="runs; context: { $implicit: cell }" />
                      </th>
                    }
                  </tr>
                </thead>
                @if (block.rows.length) {
                  <tbody>
                    @for (row of block.rows; track $index) {
                      <tr>
                        @for (cell of row; track $index) {
                          <td
                            [style.text-align]="
                              block.align[$index] === 'none' ? null : block.align[$index]
                            "
                          >
                            <ng-container *ngTemplateOutlet="runs; context: { $implicit: cell }" />
                          </td>
                        }
                      </tr>
                    }
                  </tbody>
                }
              </table>
            </div>
          }
          @default {
            <p><ng-container *ngTemplateOutlet="runs; context: { $implicit: block.inlines }" /></p>
          }
        }
      } @empty {
        <p class="bx-markdown-editor-empty">{{ words().empty }}</p>
      }
    </div>

    <ng-template #runs let-inlines>
      @for (run of inlines; track $index) {
        @switch (run.kind) {
          @case ('strong') {
            <strong>{{ run.text }}</strong>
          }
          @case ('em') {
            <em>{{ run.text }}</em>
          }
          @case ('code') {
            <code>{{ run.text }}</code>
          }
          @case ('link') {
            <a [href]="run.href" rel="noopener noreferrer">{{ run.text }}</a>
          }
          @default {
            {{ run.text }}
          }
        }
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
      gap: var(--bx-space-3);
      min-inline-size: 0;
    }
    .bx-markdown-editor-field {
      min-inline-size: 0;
    }
    /*
     * B-131: as tall as itself, and in reach while a preview beside it is scrolled: it sticks inside the element
     * around it, which is as tall as that preview, and in one column only as tall as the field.
     */
    bx-form-field {
      position: sticky;
      inset-block-start: var(--bx-space-3);
    }
    .bx-markdown-editor-input {
      box-sizing: border-box;
      inline-size: 100%;
      padding: var(--bx-control-padding);
      border: var(--bx-line-width) solid var(--bx-control-border);
      border-radius: var(--bx-control-radius);
      background: var(--bx-control-bg);
      color: var(--bx-control-fg);
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-sm);
      line-height: var(--bx-line-height-body);
      resize: vertical;
    }
    .bx-markdown-editor-preview {
      min-inline-size: 0;
      padding: var(--bx-space-2) var(--bx-space-3);
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
      font-size: var(--bx-font-size-md);
      overflow-wrap: anywhere;
    }
    .bx-markdown-editor-preview-label {
      margin: 0 0 var(--bx-space-1);
      color: var(--bx-text-muted);
      font-size: var(--bx-font-size-sm);
      font-weight: var(--bx-font-weight-medium);
    }
    .bx-markdown-editor-heading {
      margin: var(--bx-space-2) 0 var(--bx-space-1);
      font-weight: var(--bx-font-weight-bold);
      font-size: var(--bx-font-size-md);
    }
    .bx-markdown-editor-heading[data-level='1'],
    .bx-markdown-editor-heading[data-level='2'] {
      font-size: var(--bx-font-size-xl);
    }
    .bx-markdown-editor-heading[data-level='3'] {
      font-size: var(--bx-font-size-lg);
    }
    p,
    ul,
    ol,
    pre,
    .bx-markdown-editor-table {
      margin: 0 0 var(--bx-space-2);
    }
    ul,
    ol {
      padding-inline-start: var(--bx-space-5);
    }
    code {
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-sm);
    }
    pre {
      padding: var(--bx-space-2);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      overflow-x: auto;
    }
    .bx-markdown-editor-table {
      max-inline-size: 100%;
      overflow-x: auto;
      overflow-wrap: normal;
    }
    .bx-markdown-editor-table:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    table {
      inline-size: 100%;
      border-collapse: collapse;
      font-size: var(--bx-font-size-sm);
    }
    th,
    td {
      padding: var(--bx-space-1) var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-border);
      text-align: start;
      vertical-align: top;
    }
    th {
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      font-weight: var(--bx-font-weight-medium);
    }
    a {
      color: var(--bx-accent);
    }
    .bx-markdown-editor-empty {
      color: var(--bx-text-muted);
    }
  `,
})
export class BxMarkdownEditor {
  readonly value = model('');
  /** The text area's visible label. */
  readonly label = input.required<string>();
  readonly hint = input('');
  /** The text area's height in lines. */
  readonly rows = input(8);
  /** The heading level a `#` heading takes in the preview. */
  readonly headingLevel = input(3);
  readonly labels = input<Partial<MarkdownEditorLabels>>({});

  protected readonly words = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly blocks = computed(() => parseMarkdown(this.value()));
  /** Unique accessible name per table scroll region, from its own words, distinct from the preview region. */
  protected readonly tableNames = computed(() => {
    const names = new Map<number, string>();
    const preview = this.words().preview;
    const seen = new Map<string, number>([[preview, 1]]);
    this.blocks().forEach((block, index) => {
      if (block.kind !== 'table') return;
      const from = (cells: readonly MarkdownInline[][]) =>
        cells.map(inlineText).filter(Boolean).join(', ');
      const base = from(block.header) || block.rows.map(from).find(Boolean) || preview;
      const count = (seen.get(base) ?? 0) + 1;
      seen.set(base, count);
      names.set(index, count === 1 ? base : `${base} (${count})`);
    });
    return names;
  });
  protected readonly previewId = `bx-markdown-editor-${nextEditorId++}-preview`;

  protected levelOf(level: number): number {
    return Math.min(6, this.headingLevel() + level - 1);
  }
}
