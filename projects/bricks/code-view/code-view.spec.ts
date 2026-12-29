import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { editor } from 'monaco-editor/editor/editor.api';
import {
  BxCodeView,
  languageFor,
  tokenClassRules,
  type CodeSelection,
  type CodeViewLabels,
  type DiffLayout,
} from './code-view';
import { loadOnce } from './load-once';

// jsdom has no matchMedia, canvas or ResizeObserver; Monaco asks both while it draws (the overview ruler paints on a canvas).
window.matchMedia ??= ((query: string) =>
  ({
    matches: false,
    media: query,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList) as typeof window.matchMedia;
const noop: unknown = new Proxy(() => noop, {
  get: (_, key) =>
    key === Symbol.toPrimitive ? () => 0 : String(key).endsWith('PixelRatio') ? undefined : noop,
  apply: () => noop,
});
HTMLCanvasElement.prototype.getContext = (() =>
  noop) as typeof HTMLCanvasElement.prototype.getContext;
// The app serves Monaco's stylesheet; jsdom loads no stylesheet, so the page starts with it linked.
document.head.append(
  Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'monaco-editor.css' }),
);
// B-099-T01: jsdom's user agent reads as Safari's, where Monaco listens to every click on the page for its clipboard: also
// in the test files that run after this one, which then failed on `ClipboardItem`.
Object.defineProperty(navigator, 'userAgent', { value: 'Chrome/140.0.0.0', configurable: true });
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

@Component({
  imports: [BxCodeView],
  template: `
    <ng-template #bar let-lines>
      <button type="button">Take {{ lines.firstLine }} to {{ lines.lastLine }}</button>
    </ng-template>
    @if (diff()) {
      <bx-code-view
        label="Relay diff"
        fileName="relay.ts"
        [original]="before()"
        [code]="code()"
        [diffLayout]="layout()"
        [line]="line()"
        [column]="column()"
        [labels]="labels()"
        [selectionBar]="withBar() ? bar : null"
        (selectionChange)="selections.push($event)"
      />
    } @else {
      <bx-code-view
        label="Relay source"
        [fileName]="fileName()"
        [code]="code()"
        [editable]="editable()"
        [line]="line()"
        [column]="column()"
        [labels]="labels()"
        [selectionBar]="withBar() ? bar : null"
        (codeChange)="changes.push($event)"
        (selectionChange)="selections.push($event)"
      />
    }
  `,
})
class Host {
  readonly view = viewChild.required(BxCodeView);
  readonly diff = signal(false);
  readonly fileName = signal('relay.ts');
  readonly code = signal('const answer = 42;\n');
  readonly before = signal('const answer = 41;\n');
  readonly editable = signal(false);
  readonly layout = signal<DiffLayout>('side-by-side');
  readonly line = signal<number | null>(null);
  readonly column = signal<number | null>(null);
  readonly labels = signal<Partial<CodeViewLabels>>({});
  readonly withBar = signal(false);
  readonly changes: string[] = [];
  readonly selections: (CodeSelection | null)[] = [];
}

interface Loaded {
  model: editor.ITextModel;
  original: editor.ITextModel | null;
  view: editor.IStandaloneCodeEditor | editor.IStandaloneDiffEditor;
  diff?: editor.IDiffEditorViewModel;
}

async function setup(init: (host: Host) => void = () => undefined) {
  const f = TestBed.createComponent(Host);
  init(f.componentInstance);
  document.body.append(f.nativeElement);
  f.detectChanges();
  await f.whenStable();
  const el: HTMLElement = f.nativeElement;
  const loaded = () =>
    (f.componentInstance.view() as unknown as { loaded: () => Loaded | null }).loaded();
  await vi.waitFor(() => expect(loaded()).toBeTruthy(), { timeout: 25_000 });
  return { f, el, host: f.componentInstance, loaded: () => loaded()! };
}

// Monaco's first import is a large module graph: under CI's coverage run it takes longer than the default 5 s.
describe('BxCodeView (F-006-T11)', { timeout: 30_000 }, () => {
  // B-099-T01: loaded once here, with a limit of its own: a busy Mac took more than the first test's 25 s.
  beforeAll(async () => {
    await Promise.all([
      import('monaco-editor/editor/editor.api'),
      import('monaco-editor/features/register.all'),
      import('monaco-editor/languages/definitions/register.all'),
    ]);
  }, 120_000);

  it('shows the code read-only by default, named by its label, in the language of the file name', async () => {
    const { f, el, loaded } = await setup();
    expect(el.querySelector('bx-code-view')!.getAttribute('aria-label')).toBe('Relay source');
    const view = loaded().view as editor.IStandaloneCodeEditor;
    expect(view.getValue()).toBe('const answer = 42;\n');
    expect(view.getRawOptions().readOnly).toBe(true);
    expect(view.getRawOptions().ariaLabel).toBe('Relay source');
    expect(loaded().model.getLanguageId()).toBe('typescript');
    f.componentInstance.fileName.set('notes.md');
    f.detectChanges();
    await f.whenStable();
    expect(loaded().model.getLanguageId()).toBe('markdown');
    f.destroy();
  });

  it('editable: an edit emits the new text; a new code input replaces the text without emitting', async () => {
    const { f, host, loaded } = await setup((h) => h.editable.set(true));
    const view = loaded().view as editor.IStandaloneCodeEditor;
    expect(view.getRawOptions().readOnly).toBe(false);
    view.setPosition({ lineNumber: 1, column: 1 });
    view.trigger('keyboard', 'type', { text: '// x\n' });
    expect(host.changes.at(-1)).toBe('// x\nconst answer = 42;\n');
    const before = host.changes.length;
    host.code.set('let other = 1;\n');
    f.detectChanges();
    await f.whenStable();
    expect(view.getValue()).toBe('let other = 1;\n');
    expect(host.changes.length).toBe(before);
    f.destroy();
  });

  it('with an original, a diff of the two texts, side by side or inline, both sides named', async () => {
    const { f, host, loaded } = await setup((h) => h.diff.set(true));
    const diff = loaded().view as editor.IStandaloneDiffEditor;
    expect(loaded().original!.getValue()).toBe('const answer = 41;\n');
    expect(diff.getModifiedEditor().getValue()).toBe('const answer = 42;\n');
    expect(diff.getModifiedEditor().getRawOptions().readOnly).toBe(true);
    expect(diff.getOriginalEditor().getRawOptions().ariaLabel).toBe('Relay diff, before');
    expect(diff.getModifiedEditor().getRawOptions().ariaLabel).toBe('Relay diff, after');
    expect(loaded().original!.getLanguageId()).toBe('typescript');
    // The layout asked for (Monaco still shows a narrow diff inline).
    const sideBySide = () =>
      (
        diff as unknown as { _options: { editorOptions: { get(): { renderSideBySide: boolean } } } }
      )._options.editorOptions.get().renderSideBySide;
    expect(sideBySide()).toBe(true);
    host.layout.set('inline');
    f.detectChanges();
    await f.whenStable();
    expect(sideBySide()).toBe(false);
    host.before.set('const answer = 40;\n');
    f.detectChanges();
    await f.whenStable();
    expect(loaded().original!.getValue()).toBe('const answer = 40;\n');
    f.destroy();
  });

  it('a file that becomes new or deleted is named so and keeps the focus; one empty line is a text (B-112-T03)', async () => {
    const { f, el, host, loaded } = await setup((h) => h.diff.set(true));
    const set = async (before: string, code: string) => {
      host.before.set(before);
      host.code.set(code);
      f.detectChanges();
      await f.whenStable();
    };
    const diff = loaded().view as editor.IStandaloneDiffEditor;
    diff.getModifiedEditor().focus();
    const inside = () => el.querySelector('bx-code-view')!.contains(document.activeElement);
    expect(inside()).toBe(true);
    const name = () => (loaded().view as editor.IStandaloneCodeEditor).getRawOptions().ariaLabel;
    await set('', 'const answer = 42;\n');
    expect(name()).toBe('Relay diff, new file');
    expect(inside()).toBe(true);
    await set('const answer = 41;\n', '');
    expect(name()).toBe('Relay diff, deleted file');
    expect(inside()).toBe(true);
    await set('\n', 'const answer = 42;\n');
    expect('getModifiedEditor' in loaded().view).toBe(true);
    expect(inside()).toBe(true);
    f.destroy();
  });

  it("names a diff's sides and a new or deleted file in the host's words, and again when they change (F-043-T06)", async () => {
    const { f, host, loaded } = await setup((h) => {
      h.diff.set(true);
      h.labels.set({ before: 'prima', after: 'dopo' });
    });
    const update = async () => {
      f.detectChanges();
      await f.whenStable();
    };
    const sides = () => {
      const diff = loaded().view as editor.IStandaloneDiffEditor;
      return [diff.getOriginalEditor(), diff.getModifiedEditor()].map(
        (e) => e.getRawOptions().ariaLabel,
      );
    };
    expect(sides()).toEqual(['Relay diff, prima', 'Relay diff, dopo']);
    host.layout.set('inline');
    await update();
    expect(sides()).toEqual(['Relay diff, prima', 'Relay diff, dopo']);
    host.labels.set({});
    await update();
    expect(sides()).toEqual(['Relay diff, before', 'Relay diff, after']);
    host.labels.set({ newFile: 'file nuovo', deletedFile: 'file eliminato' });
    host.before.set('');
    await update();
    const name = () => (loaded().view as editor.IStandaloneCodeEditor).getRawOptions().ariaLabel;
    expect(name()).toBe('Relay diff, file nuovo');
    host.before.set('const answer = 41;\n');
    host.code.set('');
    await update();
    expect(name()).toBe('Relay diff, file eliminato');
    f.destroy();
  });

  it('draws no box around the line of the cursor (B-112-T04)', async () => {
    const { f } = await setup((h) => h.diff.set(true));
    const css = [...document.querySelectorAll('style.monaco-colors')]
      .map((s) => s.textContent)
      .join('\n');
    const boxes = [...css.matchAll(/\.current-line-exact[^{]*\{ border: 2px solid ([^;]+);/g)];
    expect(css).toContain('.monaco-editor');
    expect(boxes.map(([, c]) => c).filter((c) => !/^(rgba\(.*, 0\)|#\w{6}00)$/.test(c!))).toEqual(
      [],
    );
    f.destroy();
  });

  // B-091: an error Monaco throws after dispose() is nobody's to catch, so Vitest fails the run with it.
  it('a diff destroyed as soon as it has drawn leaves nothing of Monaco running (B-091)', async () => {
    const { f, el, loaded } = await setup((h) => h.diff.set(true));
    const { view, model, original } = loaded();
    f.destroy();
    expect(el.querySelector('.monaco-diff-editor')).toBeNull();
    expect([model.isDisposed(), original!.isDisposed()]).toEqual([true, true]);
    // The gutter's menu, which reads its actions on a timer, goes with the editor.
    const gutter = (view as unknown as { _gutter: { _observers: Set<unknown> } })._gutter;
    expect(gutter._observers.size).toBe(0);
    await new Promise((r) => setTimeout(r, 300));
  });

  it('destroyed before Monaco loads, it creates nothing and throws nothing', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const view = f.componentInstance.view() as unknown as { loaded: () => Loaded | null };
    f.destroy();
    await new Promise((r) => setTimeout(r, 50));
    expect(view.loaded()).toBeNull();
  });

  it('sets renderFinalNewline to on in a file and in a diff so the last line number is not dimmed (B-118-T01)', async () => {
    const plain = await setup();
    const view = plain.loaded().view as editor.IStandaloneCodeEditor;
    expect(view.getRawOptions().renderFinalNewline).toBe('on');
    plain.f.destroy();

    const diffSetup = await setup((h) => h.diff.set(true));
    const diff = diffSetup.loaded().view as editor.IStandaloneDiffEditor;
    expect(diff.getOriginalEditor().getRawOptions().renderFinalNewline).toBe('on');
    expect(diff.getModifiedEditor().getRawOptions().renderFinalNewline).toBe('on');
    diffSetup.f.destroy();
  });

  it('opens at a line and column, clamps past the end, ignores invalid values, keeps scroll on the same value, announces and never takes focus (F-006-T30)', async () => {
    const longFile = Array.from(
      { length: 40 },
      (_, i) => `const channel${i + 1} = ${i + 1}; // sample payload entry ${i + 1}`,
    ).join('\n');
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    document.body.append(outside);
    outside.focus();

    const { f, el, host, loaded } = await setup((h) => {
      h.code.set(longFile);
      h.line.set(25);
    });
    const view = loaded().view as editor.IStandaloneCodeEditor;
    const markedLines = () =>
      loaded()
        .model.getAllDecorations()
        .filter((d) => d.options.className === 'bx-code-view-marked-line')
        .map((d) => d.range.startLineNumber);
    const markedColumns = () =>
      loaded()
        .model.getAllDecorations()
        .filter((d) => d.options.className === 'bx-code-view-marked-column')
        .map((d) => [d.range.startLineNumber, d.range.startColumn]);
    const status = () => el.querySelector('[role="status"]')?.textContent?.trim() ?? '';

    await f.whenStable();
    expect(markedLines()).toEqual([25]);
    expect(
      view
        .getLineDecorations(25)
        ?.some((d) => d.options.lineNumberClassName === 'bx-code-view-marked-number'),
    ).toBe(true);
    expect(view.getScrollTop()).toBeGreaterThan(0);
    expect(status()).toBe('Marked line 25');
    expect(document.activeElement).toBe(outside);

    // Scrolling away and passing the same value again leaves the reader's scroll untouched.
    view.setScrollTop(0);
    const revealLine = vi.spyOn(view, 'revealLineInCenter');
    const revealPos = vi.spyOn(view, 'revealPositionInCenter');
    host.line.set(25);
    f.detectChanges();
    await f.whenStable();
    expect(view.getScrollTop()).toBe(0);
    expect(revealLine).not.toHaveBeenCalled();
    expect(revealPos).not.toHaveBeenCalled();

    // A new line moves there and updates the mark and announcement without taking focus.
    host.line.set(35);
    f.detectChanges();
    await f.whenStable();
    expect(revealLine).toHaveBeenCalledWith(35, 1);
    expect(markedLines()).toEqual([35]);
    expect(status()).toBe('Marked line 35');
    expect(document.activeElement).toBe(outside);

    // Line and column reveal the position, mark the column and announce both.
    revealLine.mockClear();
    revealPos.mockClear();
    host.line.set(25);
    host.column.set(32);
    f.detectChanges();
    await f.whenStable();
    expect(revealPos).toHaveBeenCalledWith({ lineNumber: 25, column: 32 }, 1);
    expect(markedLines()).toEqual([25]);
    expect(markedColumns()).toEqual([[25, 32]]);
    expect(status()).toBe('Marked line 25, column 32');

    // Custom labels translate the announcement without moving scroll.
    revealLine.mockClear();
    revealPos.mockClear();
    view.setScrollTop(0);
    host.labels.set({ markedLine: 'Riga segnata', column: 'colonna' });
    f.detectChanges();
    await f.whenStable();
    expect(status()).toBe('Riga segnata 25, colonna 32');
    expect(view.getScrollTop()).toBe(0);
    expect(revealLine).not.toHaveBeenCalled();
    expect(revealPos).not.toHaveBeenCalled();

    // A line past the end shows the last one.
    host.column.set(null);
    host.line.set(999);
    f.detectChanges();
    await f.whenStable();
    expect(markedLines()).toEqual([40]);
    expect(markedColumns().length).toBe(0);
    expect(status()).toBe('Riga segnata 40');

    // Zero, negative and fractional lines are ignored and clear the mark without scrolling.
    for (const bad of [0, -4, 3.5, Number.NaN]) {
      revealLine.mockClear();
      revealPos.mockClear();
      host.line.set(bad);
      f.detectChanges();
      await f.whenStable();
      expect(markedLines().length).toBe(0);
      expect(status()).toBe('');
      expect(revealLine).not.toHaveBeenCalled();
      expect(revealPos).not.toHaveBeenCalled();
    }

    // Invalid column values are ignored while a valid line still marks and reveals the line.
    revealLine.mockClear();
    revealPos.mockClear();
    host.line.set(12);
    host.column.set(-2);
    f.detectChanges();
    await f.whenStable();
    expect(markedLines()).toEqual([12]);
    expect(markedColumns().length).toBe(0);
    expect(revealLine).toHaveBeenCalledWith(12, 1);
    expect(revealPos).not.toHaveBeenCalled();
    expect(status()).toBe('Riga segnata 12');

    outside.remove();
    f.destroy();
  });

  it('goes to the line when the text comes after it, and again in another file (F-006-T30 review)', async () => {
    const text = Array.from({ length: 40 }, (_, i) => `const channel${i + 1} = ${i + 1};`).join(
      '\n',
    );
    const { f, host, loaded } = await setup((h) => {
      h.code.set('');
      h.line.set(25);
    });
    await f.whenStable();
    const view = loaded().view as editor.IStandaloneCodeEditor;
    const reveal = vi.spyOn(view, 'revealLineInCenter');
    host.code.set(text);
    f.detectChanges();
    await f.whenStable();
    expect(reveal).toHaveBeenLastCalledWith(25, 1);

    // An edit or a new text of the same file leaves the reader where they are.
    reveal.mockClear();
    host.code.set(text + '\n// more');
    f.detectChanges();
    await f.whenStable();
    expect(reveal).not.toHaveBeenCalled();

    // Another file at the same line is another place.
    host.fileName.set('other.ts');
    host.code.set(text.replaceAll('channel', 'relay'));
    f.detectChanges();
    await f.whenStable();
    expect(reveal).toHaveBeenCalledWith(25, 1);
    f.destroy();
  });

  it('marks and reveals the new side of a diff, side by side and inline, without taking focus (F-006-T30)', async () => {
    const beforeLines = Array.from({ length: 42 }, (_, i) => `const before${i + 1} = ${i + 1};`);
    const afterLines = Array.from({ length: 40 }, (_, i) => `const after${i + 1} = ${i + 1};`);
    const before = beforeLines.join('\n') + '\n';
    const after = afterLines.join('\n') + '\n';

    for (const layout of ['side-by-side', 'inline'] as const) {
      const outside = document.createElement('button');
      outside.textContent = 'Outside diff';
      document.body.append(outside);
      outside.focus();

      const { f, el, host, loaded } = await setup((h) => {
        h.diff.set(true);
        h.layout.set(layout);
        h.before.set(before);
        h.code.set(after);
        h.line.set(25);
      });
      await f.whenStable();
      await loaded().diff?.waitForDiff();
      const diff = loaded().view as editor.IStandaloneDiffEditor;
      const modified = diff.getModifiedEditor();
      const modifiedMarks = () =>
        loaded()
          .model.getAllDecorations()
          .filter((d) => d.options.className === 'bx-code-view-marked-line')
          .map((d) => d.range.startLineNumber);
      const originalMarks = () =>
        loaded()
          .original!.getAllDecorations()
          .filter((d) => d.options.className === 'bx-code-view-marked-line');

      expect(modifiedMarks(), layout).toEqual([25]);
      expect(originalMarks().length, layout).toBe(0);
      expect(modified.getScrollTop(), layout).toBeGreaterThan(0);
      expect(el.querySelector('[role="status"]')?.textContent?.trim(), layout).toBe(
        'Marked line 25',
      );
      expect(document.activeElement, layout).toBe(outside);

      // Same value after scrolling does not move back; a new value moves there.
      modified.setScrollTop(0);
      host.line.set(25);
      f.detectChanges();
      await f.whenStable();
      expect(modified.getScrollTop(), layout).toBe(0);

      host.line.set(35);
      f.detectChanges();
      await f.whenStable();
      await loaded().diff?.waitForDiff();
      expect(modifiedMarks(), layout).toEqual([35]);
      expect(modified.getScrollTop(), layout).toBeGreaterThan(0);
      expect(document.activeElement, layout).toBe(outside);

      outside.remove();
      f.destroy();
    }
  });

  // jsdom gives no layout: where the bar stands is checked in the browser suite.
  const barOf = (el: HTMLElement) => el.querySelector<HTMLElement>('.bx-code-view-bar')!;
  const lines = (first: number, column: number, last: number, end: number) => ({
    startLineNumber: first,
    startColumn: column,
    endLineNumber: last,
    endColumn: end,
  });

  it('tells which lines are selected, whole, read-only and editable, and that none are any more (F-096-T01)', async () => {
    for (const editable of [false, true]) {
      const { f, host, loaded } = await setup((h) => {
        h.editable.set(editable);
        h.code.set('one\r\ntwo\r\nthree\r\nfour');
      });
      const view = loaded().view as editor.IStandaloneCodeEditor;
      expect(host.selections).toEqual([]);
      view.setSelection(lines(2, 3, 3, 2));
      expect(host.selections).toEqual([{ firstLine: 2, lastLine: 3, text: 'two\nthree' }]);
      // Another part of the same lines is the same choice; a selection that ends before a line leaves it out.
      view.setSelection(lines(2, 1, 4, 1));
      expect(host.selections).toHaveLength(1);
      view.setPosition({ lineNumber: 1, column: 2 });
      expect(host.selections.slice(1)).toEqual([null]);
      // Another text has no selection of the one before.
      view.setSelection(lines(1, 1, 1, 3));
      host.code.set('other');
      f.detectChanges();
      await f.whenStable();
      expect(host.selections.slice(2)).toEqual([{ firstLine: 1, lastLine: 1, text: 'one' }, null]);
      f.destroy();
    }
  });

  it('names the side of a diff, and of a file that is all new or all gone (F-096-T01)', async () => {
    for (const layout of ['side-by-side', 'inline'] as const) {
      const { f, host, loaded } = await setup((h) => {
        h.diff.set(true);
        h.layout.set(layout);
        h.before.set('a\nb\n');
        h.code.set('a\nc\n');
      });
      const diff = loaded().view as editor.IStandaloneDiffEditor;
      diff.getOriginalEditor().setSelection(lines(2, 1, 2, 2));
      diff.getModifiedEditor().setSelection(lines(1, 1, 2, 2));
      // The older selection of the other side goes: the newest stays the one that counts.
      diff.getOriginalEditor().setPosition({ lineNumber: 1, column: 1 });
      expect(host.selections, layout).toEqual([
        { side: 'before', firstLine: 2, lastLine: 2, text: 'b' },
        { side: 'after', firstLine: 1, lastLine: 2, text: 'a\nc' },
      ]);
      // The view is drawn anew for a file that is all gone, and its selection with it.
      host.code.set('');
      f.detectChanges();
      await f.whenStable();
      expect(host.selections.at(-1), layout).toBeNull();
      (loaded().view as editor.IStandaloneCodeEditor).setSelection(lines(1, 1, 1, 2));
      expect(host.selections.at(-1), layout).toEqual({
        side: 'before',
        firstLine: 1,
        lastLine: 1,
        text: 'a',
      });
      f.destroy();
    }
  });

  it("shows the page's bar after the code while lines are selected; Escape in it returns to the code (F-096-T01)", async () => {
    const { f, el, host, loaded } = await setup((h) => h.code.set('one\ntwo\nthree'));
    const view = loaded().view as editor.IStandaloneCodeEditor;
    view.setSelection(lines(1, 1, 2, 4));
    f.detectChanges();
    expect(barOf(el)).toBeNull();
    host.withBar.set(true);
    host.labels.set({ selectedLines: 'Righe scelte' });
    f.detectChanges();
    const bar = barOf(el);
    expect(bar.getAttribute('role')).toBe('group');
    expect(bar.getAttribute('aria-label')).toBe('Righe scelte');
    expect(bar.textContent?.trim()).toBe('Take 1 to 2');
    // Tab goes from the code to the bar.
    const code = el.querySelector('.monaco-editor')!;
    expect(code.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const button = bar.querySelector('button')!;
    button.focus();
    const taken = (e: Event) => e.preventDefault();
    button.addEventListener('keydown', taken);
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement, 'an Escape the page used').toBe(button);
    button.removeEventListener('keydown', taken);
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    expect(view.hasTextFocus()).toBe(true);
    expect(barOf(el)).toBeTruthy();
    view.setPosition({ lineNumber: 1, column: 1 });
    f.detectChanges();
    expect(barOf(el)).toBeNull();
    f.destroy();
  });
});

describe('BxCodeView when Monaco fails (F-006-T11 review)', { timeout: 30_000 }, () => {
  it('shows an error line instead of an empty box, with no unhandled rejection', async () => {
    const api = await import('monaco-editor/editor/editor.api');
    const create = vi.spyOn(api.editor, 'create').mockImplementationOnce(() => {
      throw new Error('chunk failed');
    });
    const f = TestBed.createComponent(Host);
    document.body.append(f.nativeElement);
    f.detectChanges();
    await f.whenStable();
    const el: HTMLElement = f.nativeElement;
    await vi.waitFor(
      () => expect(el.querySelector('[role="alert"]')?.textContent).toContain('chunk failed'),
      { timeout: 25_000 },
    );
    const line = () => el.querySelector('[role="alert"]')!.textContent;
    expect(line()).toBe('The code view could not load (chunk failed).');
    f.componentInstance.labels.set({ loadFailed: 'Impossibile caricare il codice' });
    f.detectChanges();
    expect(line()).toBe('Impossibile caricare il codice (chunk failed).');
    create.mockRestore();
    f.destroy();
  });
});

describe('loadOnce (F-006-T11 review)', () => {
  it('keeps a load that succeeded, and forgets one that failed so a later call retries', async () => {
    let calls = 0;
    const load = loadOnce(async () => {
      calls++;
      if (calls === 1) throw new Error('offline');
      return calls;
    });
    await expect(load()).rejects.toThrow('offline');
    await expect(load()).resolves.toBe(2);
    await expect(load()).resolves.toBe(2);
    expect(calls).toBe(2);
  });
});

describe('languageFor (F-006-T11)', () => {
  const languages = [
    { id: 'typescript', extensions: ['.ts', '.tsx'] },
    { id: 'markdown', extensions: ['.md'] },
    { id: 'dockerfile', extensions: ['.dockerfile'], filenames: ['Dockerfile'] },
    { id: 'plaintext', extensions: ['.txt'] },
  ];
  it('picks by exact file name, then by extension, case-insensitive, and plain text otherwise', () => {
    expect(languageFor('src/relay.TS', languages)).toBe('typescript');
    expect(languageFor('docs/notes.md', languages)).toBe('markdown');
    expect(languageFor('build/Dockerfile', languages)).toBe('dockerfile');
    expect(languageFor('LICENSE', languages)).toBe('plaintext');
    expect(languageFor('', languages)).toBe('plaintext');
  });
});

describe('tokenClassRules (F-006-T11)', () => {
  it("turns Monaco's token classes, coloured with the placeholder colours, into rules on the code tokens", () => {
    const css =
      '.mtk1 { color: #000000; }\n.mtk2 { color: #ffffff; }\n.mtk3 { color: #000002; }\n.mtk4 { color: #000001; }\n.mtki { font-style: italic; }';
    const rules = tokenClassRules(css);
    expect(rules).toContain('bx-code-view .mtk1 { color: var(--bx-code-fg); }');
    expect(rules).toContain('bx-code-view .mtk3 { color: var(--bx-code-keyword); }');
    expect(rules).toContain('bx-code-view .mtk4 { color: var(--bx-code-comment); }');
    expect(rules).not.toContain('mtk2');
  });
});
