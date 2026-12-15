import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { parseMarkdown } from './markdown';
import { BxMarkdownEditor, type MarkdownEditorLabels } from './markdown-editor';

describe('parseMarkdown (F-067-T02)', () => {
  it('reads headings, paragraphs, lists and fenced code', () => {
    const text =
      '# Notes\nPrint the lid\nfirst.\n\n- PLA\n- PETG\n1. Sand\n2) Paint\n```\n<b>raw</b>\n```\n### Deep ##';
    expect(parseMarkdown(text)).toEqual([
      { kind: 'heading', level: 1, inlines: [{ kind: 'text', text: 'Notes' }] },
      { kind: 'paragraph', inlines: [{ kind: 'text', text: 'Print the lid first.' }] },
      {
        kind: 'list',
        ordered: false,
        items: [[{ kind: 'text', text: 'PLA' }], [{ kind: 'text', text: 'PETG' }]],
      },
      {
        kind: 'list',
        ordered: true,
        items: [[{ kind: 'text', text: 'Sand' }], [{ kind: 'text', text: 'Paint' }]],
      },
      { kind: 'code', text: '<b>raw</b>' },
      { kind: 'heading', level: 3, inlines: [{ kind: 'text', text: 'Deep' }] },
    ]);
  });

  it('reads bold, italic, code and safe links; an unsafe link stays text', () => {
    expect(
      parseMarkdown(
        '**Bold** and *it* _too_ `M3` [shop](https://parts.example) [x](javascript:alert(1))',
      )[0],
    ).toEqual({
      kind: 'paragraph',
      inlines: [
        { kind: 'strong', text: 'Bold' },
        { kind: 'text', text: ' and ' },
        { kind: 'em', text: 'it' },
        { kind: 'text', text: ' ' },
        { kind: 'em', text: 'too' },
        { kind: 'text', text: ' ' },
        { kind: 'code', text: 'M3' },
        { kind: 'text', text: ' ' },
        { kind: 'link', text: 'shop', href: 'https://parts.example' },
        { kind: 'text', text: ' [x](javascript:alert(1))' },
      ],
    });
    expect(parseMarkdown('')).toEqual([]);
  });
});

@Component({
  imports: [BxMarkdownEditor],
  template: `<bx-markdown-editor label="Notes" hint="Markdown" [(value)]="text" [labels]="labels()" />`,
})
class Host {
  readonly text = signal('');
  readonly labels = signal<Partial<MarkdownEditorLabels>>({});
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const area = el.querySelector('textarea')!;
  const preview = el.querySelector<HTMLElement>('[role="region"]')!;
  return { fixture, el, host: fixture.componentInstance, area, preview };
}

describe('bx-markdown-editor (F-067-T02)', () => {
  it('labels the text area, names the preview, and says when there is nothing to show', async () => {
    const { el, area, preview } = await render();
    expect(area.closest('label')?.textContent).toContain('Notes');
    expect(area.getAttribute('aria-describedby')).toBeTruthy();
    const name = el.querySelector(`#${preview.getAttribute('aria-labelledby')}`);
    expect(name?.textContent).toBe('Preview');
    expect(preview.textContent).toContain('Nothing to preview yet');
  });

  it('renders typed Markdown into the bound value and the preview, headings from headingLevel', async () => {
    const { fixture, host, area, preview } = await render();
    area.value = '# Lid\n## Hinge\nUse **two** [bolts](https://parts.example/bolt).\n- M3';
    area.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(host.text()).toBe(area.value);
    const headings = [...preview.querySelectorAll('[role="heading"]')];
    expect(headings.map((h) => [h.textContent?.trim(), h.getAttribute('aria-level')])).toEqual([
      ['Lid', '3'],
      ['Hinge', '4'],
    ]);
    expect(preview.querySelector('strong')?.textContent).toBe('two');
    expect(preview.querySelector('a')?.getAttribute('href')).toBe('https://parts.example/bolt');
    expect(preview.querySelector('ul li')?.textContent?.trim()).toBe('M3');
  });

  it('shows raw HTML as text, never as elements', async () => {
    const { fixture, host, preview } = await render();
    host.text.set(
      '<img src=x onerror="alert(1)"> <script>alert(2)</script> [a](javascript:alert(3))',
    );
    await fixture.whenStable();
    expect(preview.querySelector('img, script, a')).toBeNull();
    expect(preview.textContent).toContain('<img src=x onerror="alert(1)">');
  });

  it('speaks the host language', async () => {
    const { fixture, host, preview } = await render();
    host.labels.set({ preview: 'Anteprima', empty: 'Ancora niente' });
    await fixture.whenStable();
    expect(preview.textContent).toContain('Anteprima');
    expect(preview.textContent).toContain('Ancora niente');
  });
});

describe('parseMarkdown review fixes (F-067-T02, #432 security review)', () => {
  it('stays linear on unmatched brackets, stars, backticks and fences (50k well under 250 ms; quadratic took 0.7 to 1.1 s)', () => {
    for (const text of [
      '['.repeat(50_000),
      '[a]('.repeat(12_500),
      '**a'.repeat(16_000),
      '`'.repeat(50_000),
      '_a'.repeat(25_000),
      '```\n'.repeat(50_000),
      '```\na\n'.repeat(25_000),
    ]) {
      const start = performance.now();
      parseMarkdown(text);
      // A generous bound, so a loaded CI runner passes while a quadratic parse still fails.
      expect(performance.now() - start, text.slice(0, 6)).toBeLessThan(250);
    }
  });

  it('keeps snake_case_words as text and still reads _italic_', () => {
    expect(parseMarkdown('a snake_case_word and _this_')[0]).toEqual({
      kind: 'paragraph',
      inlines: [
        { kind: 'text', text: 'a snake_case_word and ' },
        { kind: 'em', text: 'this' },
      ],
    });
  });

  it('reads an unclosed fence as text, not the rest of the notes as code', () => {
    expect(parseMarkdown('```\nstill text\n# Heading')).toEqual([
      { kind: 'paragraph', inlines: [{ kind: 'text', text: '```' }] },
      { kind: 'paragraph', inlines: [{ kind: 'text', text: 'still text' }] },
      { kind: 'heading', level: 1, inlines: [{ kind: 'text', text: 'Heading' }] },
    ]);
  });
});
