import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { editor } from 'monaco-editor/editor/editor.api';
import { BxCodeView, languageFor, tokenClassRules, type DiffLayout } from './code-view';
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
    @if (diff()) {
      <bx-code-view
        label="Relay diff"
        fileName="relay.ts"
        [original]="before()"
        [code]="code()"
        [diffLayout]="layout()"
      />
    } @else {
      <bx-code-view
        label="Relay source"
        [fileName]="fileName()"
        [code]="code()"
        [editable]="editable()"
        (codeChange)="changes.push($event)"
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
  readonly changes: string[] = [];
}

interface Loaded {
  model: editor.ITextModel;
  original: editor.ITextModel | null;
  view: editor.IStandaloneCodeEditor | editor.IStandaloneDiffEditor;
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
