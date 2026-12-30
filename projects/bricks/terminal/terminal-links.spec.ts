import { describe, expect, it } from 'vitest';
import { findLinks, linkOf, type LinkRow } from './terminal-links';

/** Rows of a screen; one that begins with `>` goes on from the row above, as the emulator wraps it. */
const screen = (...rows: string[]): LinkRow[] =>
  rows.map((row) => {
    const chars = [...row.replace(/^>/, '')];
    return { chars, cols: chars.map((_, i) => i), wrapped: row.startsWith('>') };
  });
/** Each link as `kind reading | reading`, with the line after an @. */
const read = (rows: LinkRow[], width = 80) =>
  findLinks(rows, width).map(
    ({ kind, targets }) =>
      `${kind} ${targets.map((t) => t.target + (t.line === undefined ? '' : `@${t.line}`)).join(' | ')}`,
  );
const one = (row: string) => read(screen(row));

describe('findLinks (F-037-T04)', () => {
  it('finds a path in a sentence, without the marks around it', () => {
    const path = '/Users/alex/relay/README.md';
    for (const row of [
      `The notes are in ${path}.`,
      `Read ${path}, then answer.`,
      `The notes (${path}) are new.`,
      `See [${path}]: it is short!`,
      `**${path}**`,
      `⏺ Read(${path})`,
      `file=${path}; done`,
      `"${path}"`,
      `Is it in ${path}?`,
    ])
      expect(one(row), row).toEqual([`file ${path}`]);
  });

  it('reads a line number apart', () => {
    expect(one('at /srv/relay/src/due.ts:12.')).toEqual(['file /srv/relay/src/due.ts@12']);
    expect(one('at /srv/relay/src/due.ts:12:5, once')).toEqual(['file /srv/relay/src/due.ts@12']);
    expect(one('/srv/relay/src/due.ts#L7')).toEqual(['file /srv/relay/src/due.ts@7']);
    expect(one('/srv/relay/src/due.ts(9,2): error')).toEqual(['file /srv/relay/src/due.ts@9']);
  });

  it('finds a home path, a file address, a web address and a path with spaces that is marked as one', () => {
    expect(one('in ~/relay/plan.md, and')).toEqual(['file ~/relay/plan.md']);
    expect(one('open file:///srv/a%20b/index.html ?')).toEqual([
      'file file:///srv/a%20b/index.html',
    ]);
    expect(one('PR (https://example.org/pull/3?a=1&b=2#c).')).toEqual([
      'web https://example.org/pull/3?a=1&b=2#c',
    ]);
    expect(one('https://example.org/wiki/Relay_(ship)')).toEqual([
      'web https://example.org/wiki/Relay_(ship)',
    ]);
    expect(one("saved '/srv/my notes/due day.md' now")).toEqual(['file /srv/my notes/due day.md']);
    expect(one('/srv/my\\ notes/due.md')).toEqual(['file /srv/my notes/due.md']);
  });

  it('leaves commands, fractions, tags, relative paths and cut paths alone', () => {
    for (const row of [
      '/help and /clear',
      'and/or 1/2/3',
      '</div></p>',
      './src/a.ts ../b/c.ts src/x/y.ts',
      '/Users/al…/README.md',
      'https:// ftp://example.org/a/b javascript:alert(1)',
    ])
      expect(one(row), row).toEqual([]);
  });

  it('joins the rows that the emulator wrapped, whatever they hold', () => {
    const [link] = findLinks(screen('see /srv/relay/do', '>cs/reminders/', '>due.md now'), 17);
    expect(link).toMatchObject({
      targets: [{ target: '/srv/relay/docs/reminders/due.md' }],
      start: { row: 0, col: 4 },
      end: { row: 2, col: 5 },
    });
  });

  // As Claude Code 2.1.358 draws an answer on its own full screen, 80 columns wide.
  const ANSWER = screen(
    '⏺ The drawing is ready at /Users/alex/Projects/relay/previews/relay/rules-map-of',
    '  -the-whole-solution/index.html, open it. The notes are in /Users/alex/Projects',
    '  /relay/relay.worktrees/due-days/docs/decisions/reminders-by-due-day.md:12. See',
    '  https://example.org/voidbrain/relay/pull/3057/files?diff=split&w=1#discussion',
    '  _r1234567890 too.',
  );
  const NOTES =
    '/Users/alex/Projects/relay/relay.worktrees/due-days/docs/decisions/reminders-by-due-day.md@12';

  it('joins the rows that a program broke itself, the longest reading first', () => {
    expect(read(ANSWER)).toEqual([
      'file /Users/alex/Projects/relay/previews/relay/rules-map-of-the-whole-solution/index.html' +
        ' | /Users/alex/Projects/relay/previews/relay/rules-map-of',
      `file ${NOTES} | /Users/alex/Projects`,
      `file ${NOTES} | /relay/relay.worktrees/due-days/docs/decisions/reminders-by-due-day.md@12`,
      'web https://example.org/voidbrain/relay/pull/3057/files?diff=split&w=1#discussion_r1234567890',
    ]);
    expect(findLinks(ANSWER, 80)[0]).toMatchObject({
      start: { row: 0, col: 26 },
      end: { row: 1, col: 31 },
    });
  });

  it('joins them over three rows, in a box and behind the blanks of a filled one', () => {
    const drawn = ['│ see /srv/relay/do │', '│ cs/decisions/remi │', '│ nders/due.md now  │'];
    const filled = ['  see /srv/relay/do ', '  cs/decisions/remi ', '  nders/due.md now  '];
    for (const rows of [drawn, filled])
      expect(read(screen(...rows), rows[0]!.length)[0]).toMatch(
        /^file \/srv\/relay\/docs\/decisions\/reminders\/due\.md \|/,
      );
  });

  it('keeps a list of paths apart: each row still has its own', () => {
    const list = read(screen('/srv/relay/docs/a-long-name.md', '/srv/relay/docs/b.md'), 30);
    expect(list[0]!.endsWith('| /srv/relay/docs/a-long-name.md')).toBe(true);
    expect(list[1]!.endsWith('| /srv/relay/docs/b.md')).toBe(true);
    expect(list).toHaveLength(2);
  });

  it('takes no word of the next row for a part of a web address, nor of a short row', () => {
    expect(read(screen('see https://example.org/due', 'and then go on'), 27)).toEqual([
      'web https://example.org/due',
    ]);
    expect(read(screen('in /srv/relay/docs', 'a.md is new', 'x'.repeat(70)), 80)).toEqual([
      'file /srv/relay/docs',
    ]);
  });
});

describe('linkOf (F-037-T04)', () => {
  it('says what kind of address a link of the program leads to', () => {
    expect(linkOf('https://example.org/a')).toMatchObject({ kind: 'web' });
    expect(linkOf('file://relay.local/srv/a.md#L3')).toEqual({
      kind: 'file',
      text: 'file://relay.local/srv/a.md#L3',
      targets: [{ target: 'file://relay.local/srv/a.md', line: 3 }],
    });
    for (const uri of ['javascript:alert(1)', 'mailto:a@example.org', 'vscode://file/a'])
      expect(linkOf(uri)).toEqual({ kind: 'other', text: uri, targets: [{ target: uri }] });
  });

  it('reads a whole screen made to be slow in no time', () => {
    const slow = [
      ')/…'.repeat(1000) + ')'.repeat(3000),
      ')/…'.repeat(1000) + '.'.repeat(3000) + 'x',
      '"/…'.repeat(2000),
      '/a:1'.repeat(1500),
      ' '.repeat(6000) + 'x',
    ];
    const from = performance.now();
    for (const text of slow)
      findLinks(
        [{ chars: [...text], cols: [...text].map((_, i) => i % 250), wrapped: false }],
        250,
      );
    linkOf(`file:///a${':1'.repeat(50_000)}x`);
    expect(performance.now() - from).toBeLessThan(1500);
  });

  it('takes no address longer than a path can be', () => {
    expect(linkOf(`file:///${'a'.repeat(5000)}`).kind).toBe('other');
    expect(linkOf(`https://example.org/${'a'.repeat(5000)}`).text.length).toBe(4096);
  });

  it('names a web address as the browser reads it, so nothing in it hides where it leads', () => {
    expect(linkOf('https://EXAMPLE.org/a\u202eb').targets).toEqual([
      { target: 'https://example.org/a%E2%80%AEb' },
    ]);
    expect(linkOf('https://ex\u0430mple.org/').text).toBe('https://xn--exmple-4nf.org/');
    expect(linkOf('https://').kind).toBe('other');
  });
});
