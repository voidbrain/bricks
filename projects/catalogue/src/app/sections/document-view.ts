import { Component, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { BxDocumentView } from '@voidbrain/bricks/components';
import { CATALOGUE_STYLES } from '../catalogue-styles';

const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="80"><rect width="240" height="80" fill="navy"/><circle cx="120" cy="40" r="24" fill="white"/></svg>',
)}`;
const PAGE = `<!doctype html><h1>Rules map</h1><p id="says">It does not run</p><script>
let says = 'It runs';
try { parent.document.title; } catch { says += ', and the page around it is closed to it'; }
document.getElementById('says').textContent = says;
</script>`;

/** The catalogue's "Document view" section, loaded lazily with the page (B-020). */
@Component({
  selector: 'cat-document-view-section',
  imports: [BxDocumentView],
  styles: [
    ':host { display: contents; } bx-document-view { block-size: 220px; border: var(--bx-line-width) solid var(--bx-border); }',
    CATALOGUE_STYLES,
  ],
  template: `
    <h3>Document view</h3>
    <div data-testid="document-text">
      <bx-document-view label="plan.md" [html]="html" (linkPressed)="pressed.set($event)" />
      <p>Link: <span data-testid="document-link">{{ pressed() }}</span></p>
    </div>
    <div data-testid="document-picture">
      <bx-document-view label="A white circle on a blue ground" [picture]="picture" />
    </div>
    <div data-testid="document-page">
      <bx-document-view label="Rules map" [page]="page" />
    </div>
  `,
})
export class CatDocumentViewSection {
  protected readonly html = `<h1>The plan</h1><p><strong>Two steps</strong>, see <a href="notes.md">The notes</a> and <a href="#the-last-part">The last part</a>.</p><pre><code>npm test</code></pre><table><tr><th>Day</th><th>What</th></tr><tr><td>Mon</td><td>Relay</td></tr></table>${'<p>More of it.</p>'.repeat(12)}<h2>The last part</h2><p>The end.</p>`;
  protected readonly picture = PICTURE;
  protected readonly page = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    `data:text/html,${encodeURIComponent(PAGE)}`,
  );
  protected readonly pressed = signal('none');
}
