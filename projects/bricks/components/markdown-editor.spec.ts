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

describe('parseMarkdown tables (F-067-T06)', () => {
  it('reads a GitHub-style table with alignments, inline runs, escaped pipes and pipes in code', () => {
    const text = [
      '| Part | Material | Qty | Notes |',
      '| :--- | :---: | ---: | --- |',
      '| **Lid** | *PETG* _matte_ | `1` | [shop](https://parts.example/lid) |',
      '| a \\| b | `x | y` | 2 | `p \\| q` |',
    ].join('\n');
    expect(parseMarkdown(text)).toEqual([
      {
        kind: 'table',
        header: [
          [{ kind: 'text', text: 'Part' }],
          [{ kind: 'text', text: 'Material' }],
          [{ kind: 'text', text: 'Qty' }],
          [{ kind: 'text', text: 'Notes' }],
        ],
        align: ['start', 'center', 'end', 'none'],
        rows: [
          [
            [{ kind: 'strong', text: 'Lid' }],
            [
              { kind: 'em', text: 'PETG' },
              { kind: 'text', text: ' ' },
              { kind: 'em', text: 'matte' },
            ],
            [{ kind: 'code', text: '1' }],
            [{ kind: 'link', text: 'shop', href: 'https://parts.example/lid' }],
          ],
          [
            [{ kind: 'text', text: 'a | b' }],
            [{ kind: 'code', text: 'x | y' }],
            [{ kind: 'text', text: '2' }],
            [{ kind: 'code', text: 'p | q' }],
          ],
        ],
      },
    ]);
  });

  it('makes leading and trailing pipes optional and keeps a trailing escaped pipe', () => {
    expect(parseMarkdown('Part | Qty\n--- | ---:\nLid | 2\nBase | a \\|')).toEqual([
      {
        kind: 'table',
        header: [[{ kind: 'text', text: 'Part' }], [{ kind: 'text', text: 'Qty' }]],
        align: ['none', 'end'],
        rows: [
          [[{ kind: 'text', text: 'Lid' }], [{ kind: 'text', text: '2' }]],
          [[{ kind: 'text', text: 'Base' }], [{ kind: 'text', text: 'a |' }]],
        ],
      },
    ]);
    expect(parseMarkdown('| One |\n| --- |\n| Lid |')).toEqual([
      {
        kind: 'table',
        header: [[{ kind: 'text', text: 'One' }]],
        align: ['none'],
        rows: [[[{ kind: 'text', text: 'Lid' }]]],
      },
    ]);
  });

  it('fills short rows, drops extra cells, and allows a header-only table', () => {
    expect(parseMarkdown('| A | B |\n| - | - |\n| 1 |\n| 1 | 2 | 3 |')).toEqual([
      {
        kind: 'table',
        header: [[{ kind: 'text', text: 'A' }], [{ kind: 'text', text: 'B' }]],
        align: ['none', 'none'],
        rows: [
          [[{ kind: 'text', text: '1' }], []],
          [[{ kind: 'text', text: '1' }], [{ kind: 'text', text: '2' }]],
        ],
      },
    ]);
    expect(parseMarkdown('| A | B |\n| --- | --- |')).toEqual([
      {
        kind: 'table',
        header: [[{ kind: 'text', text: 'A' }], [{ kind: 'text', text: 'B' }]],
        align: ['none', 'none'],
        rows: [],
      },
    ]);
  });

  it('ends a table at a blank line or another block, and starts one after a paragraph line', () => {
    const text = [
      'Intro',
      '| A | B |',
      '| --- | --- |',
      '| 1 | 2 |',
      '# Next',
      '| C | D |',
      '| --- | --- |',
      '| 3 | 4 |',
      '- Bullet',
      '| E | F |',
      '| --- | --- |',
      '| 5 | 6 |',
      '',
      'After',
    ].join('\n');
    expect(parseMarkdown(text).map((b) => b.kind)).toEqual([
      'paragraph',
      'table',
      'heading',
      'table',
      'list',
      'table',
      'paragraph',
    ]);
  });

  it('keeps lines that only look like a table as a paragraph', () => {
    for (const sample of [
      '| A | B |\n| --- |',
      '| A | B |\n| --- | --- | --- |',
      '| A | B |\n| --- | nope |',
      '| A | B |\n| : | --- |',
      '| A | B |\n| 1 | 2 |',
      'Heading\n---',
      '|\n|',
    ]) {
      expect(
        parseMarkdown(sample).every((b) => b.kind === 'paragraph'),
        sample,
      ).toBe(true);
    }
  });

  it('stays linear on long or malformed table lines (50k well under 250 ms)', () => {
    for (const text of [
      `${'| a '.repeat(12_500)}\n${'| - '.repeat(12_500)}`,
      `|${'`'.repeat(50_000)}|`,
      `|${'\\|'.repeat(25_000)}|`,
      `| ${'-'.repeat(50_000)}x |`,
      'a | b | c\n--- | ---\n'.repeat(5_000),
    ]) {
      const start = performance.now();
      parseMarkdown(text);
      expect(performance.now() - start, text.slice(0, 10)).toBeLessThan(250);
    }
  });
});

describe('bx-markdown-editor tables (F-067-T06)', () => {
  it('draws a real table with scope=col, column alignment, inline runs, and a focusable scroll region', async () => {
    const { fixture, host, preview } = await render();
    host.text.set(
      [
        '| Part | Material | Qty | Note |',
        '| :--- | :---: | ---: | --- |',
        '| **Lid** | `PETG` | 1 | [sheet](https://parts.example/lid) |',
        '| Base | a \\| b | `x | y` | |',
      ].join('\n'),
    );
    await fixture.whenStable();

    const wrap = preview.querySelector<HTMLElement>('.bx-markdown-editor-table')!;
    expect(wrap).not.toBeNull();
    expect(wrap.getAttribute('tabindex')).toBe('0');
    expect(wrap.getAttribute('role')).toBe('region');
    expect(wrap.getAttribute('aria-label')).toBe('Part, Material, Qty, Note');

    const headers = [...wrap.querySelectorAll('thead th')];
    expect(headers.map((th) => [th.textContent?.trim(), th.getAttribute('scope')])).toEqual([
      ['Part', 'col'],
      ['Material', 'col'],
      ['Qty', 'col'],
      ['Note', 'col'],
    ]);
    expect(headers.map((th) => (th as HTMLElement).style.textAlign)).toEqual([
      'start',
      'center',
      'end',
      '',
    ]);

    const rows = [...wrap.querySelectorAll('tbody tr')];
    expect(rows.length).toBe(2);
    expect(rows[0]!.querySelector('strong')?.textContent).toBe('Lid');
    expect(rows[0]!.querySelector('code')?.textContent).toBe('PETG');
    expect(rows[0]!.querySelector('a')?.getAttribute('href')).toBe('https://parts.example/lid');
    expect(
      [...rows[0]!.querySelectorAll('td')].map((td) => (td as HTMLElement).style.textAlign),
    ).toEqual(['start', 'center', 'end', '']);
    expect([...rows[1]!.querySelectorAll('td')].map((td) => td.textContent?.trim())).toEqual([
      'Base',
      'a | b',
      'x | y',
      '',
    ]);
  });

  it('keeps raw HTML and unsafe links in table cells as text and gives repeated tables unique region names', async () => {
    const { fixture, host, preview } = await render();
    host.text.set(
      [
        '| Preview | Link |',
        '| --- | --- |',
        '| <img src=x onerror="alert(1)"> | [bad](javascript:alert(2)) |',
        '',
        '| Preview |',
        '| --- |',
        '| Second |',
        '',
        '| Preview |',
        '| --- |',
        '| Third |',
      ].join('\n'),
    );
    await fixture.whenStable();

    expect(preview.querySelector('img, a')).toBeNull();
    expect(preview.textContent).toContain('<img src=x onerror="alert(1)">');
    const names = [...preview.querySelectorAll('.bx-markdown-editor-table')].map((el) =>
      el.getAttribute('aria-label'),
    );
    expect(new Set(['Preview', ...names]).size).toBe(4);
  });
});
