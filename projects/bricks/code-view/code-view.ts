import {
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import type * as MonacoApi from 'monaco-editor/editor/editor.api';
import { loadOnce } from './load-once';

type Monaco = typeof MonacoApi;

/** How a diff shows its two texts. */
export type DiffLayout = 'side-by-side' | 'inline';

/** A language Monaco knows: its id, extensions (with the dot) and exact file names. */
export interface CodeLanguage {
  readonly id: string;
  readonly extensions?: readonly string[];
  readonly filenames?: readonly string[];
}

/**
 * F-006-T11: the language of a file, from its exact name (`Dockerfile`), else its longest matching extension, ignoring
 * case; `plaintext` when nothing matches.
 */
export function languageFor(fileName: string, languages: readonly CodeLanguage[]): string {
  const name = (fileName.split('/').pop() ?? '').toLowerCase();
  let best = { id: 'plaintext', length: 0 };
  for (const lang of languages) {
    if (lang.filenames?.some((f) => f.toLowerCase() === name)) return lang.id;
    for (const ext of lang.extensions ?? [])
      if (name.endsWith(ext.toLowerCase()) && ext.length > best.length)
        best = { id: lang.id, length: ext.length };
  }
  return best.id;
}

/**
 * Monaco keeps one colour theme for the whole page; bricks has a theme per element. So its theme gives each token kind
 * a placeholder colour (`#000001` …), and a rule per Monaco token class points that class at the kind's token, which
 * resolves inside each view's own theme.
 */
const TOKEN_KINDS = ['comment', 'keyword', 'string', 'number', 'type'] as const;
const placeholder = (i: number) => `#${String(i).padStart(6, '0')}`;
const THEME: MonacoApi.editor.IStandaloneThemeData = {
  base: 'vs',
  inherit: false,
  rules: [
    { token: '', foreground: placeholder(0) },
    ...TOKEN_KINDS.map((token, i) => ({ token, foreground: placeholder(i + 1) })),
    { token: 'regexp', foreground: placeholder(3) },
    { token: 'tag', foreground: placeholder(2) },
    { token: 'attribute.value', foreground: placeholder(3) },
  ],
  // No box around the line of the cursor: Monaco takes its colour from here, not from its CSS variable (B-112-T04).
  colors: { 'editor.foreground': placeholder(0), 'editor.lineHighlightBorder': '#00000000' },
};

/** F-006-T11: Monaco's `.mtkN { color: … }` rules, with placeholder colours, as rules on the `--bx-code-*` tokens. */
export function tokenClassRules(monacoCss: string): string {
  const kinds = new Map<string, string>([
    [placeholder(0), 'fg'],
    ...TOKEN_KINDS.map((k, i) => [placeholder(i + 1), k] as [string, string]),
  ]);
  const rules: string[] = [];
  for (const [, n, color] of monacoCss.matchAll(/\.mtk(\d+)\s*\{\s*color:\s*(#[0-9a-f]{6})/gi)) {
    const kind = kinds.get(color.toLowerCase());
    if (kind) rules.push(`bx-code-view .mtk${n} { color: var(--bx-code-${kind}); }`);
  }
  return rules.join('\n');
}

/** The file name of Monaco's stylesheet an app serves beside its pages (style guide, `bx-code-view`). */
export const CODE_VIEW_STYLESHEET = 'monaco-editor.css';

/** Links Monaco's stylesheet unless the page already has it; resolves once it has loaded (or failed). */
function linkStylesheet(): Promise<unknown> {
  if (document.querySelector(`link[href$="${CODE_VIEW_STYLESHEET}"]`)) return Promise.resolve();
  const link = Object.assign(document.createElement('link'), {
    rel: 'stylesheet',
    href: CODE_VIEW_STYLESHEET,
  });
  const loaded = new Promise((done) => {
    link.onload = done;
    link.onerror = done;
  });
  document.head.append(link);
  return loaded;
}

/**
 * Monaco's code, loaded once on first use (a lazy chunk): the editor, its features and the language grammars, with
 * its stylesheet. Its editor worker (diffs, word suggestions) is the host's: an app that sets
 * `MonacoEnvironment.getWorker` gets it in a worker; otherwise Monaco runs that code on the main thread and warns once,
 * enough for a file or a diff. An app's own `MonacoEnvironment` is kept. Monaco's theme is page-wide: bricks sets
 * its own (`bx-code`), so another Monaco editor on the page draws with it too.
 */
const loadMonaco = loadOnce(async (): Promise<Monaco> => {
  const env = globalThis as { MonacoEnvironment?: MonacoApi.Environment };
  env.MonacoEnvironment ??= {
    getWorker: () => {
      throw new Error('bx-code-view: no editor worker set, so Monaco runs it on the main thread');
    },
  };
  const [monaco] = await Promise.all([
    import('monaco-editor/editor/editor.api'),
    import('monaco-editor/features/register.all'),
    import('monaco-editor/languages/definitions/register.all'),
    linkStylesheet(),
  ]);
  monaco.editor.defineTheme('bx-code', THEME);
  monaco.editor.setTheme('bx-code');
  return monaco;
});

let tokenStyle: HTMLStyleElement | undefined;
/** Adds the token rules once Monaco has written its colours (with the first view). */
function addTokenStyle(): void {
  if (tokenStyle) return;
  const css = [...document.querySelectorAll('style.monaco-colors')].map((s) => s.textContent);
  tokenStyle = document.createElement('style');
  tokenStyle.textContent = tokenClassRules(css.join('\n'));
  document.head.append(tokenStyle);
}

interface Texts {
  readonly monaco: Monaco;
  readonly model: MonacoApi.editor.ITextModel;
  readonly original: MonacoApi.editor.ITextModel | null;
}

/** What the view draws: a file, a diff of two texts, or a file that is all new or all gone. */
type Shape = 'file' | 'diff' | 'added' | 'deleted';

interface Loaded extends Texts {
  readonly shape: Shape;
  readonly view: MonacoApi.editor.IStandaloneCodeEditor | MonacoApi.editor.IStandaloneDiffEditor;
  /** The diff's own model of the two texts, which computes the changes. */
  readonly diff?: MonacoApi.editor.IDiffEditorViewModel;
}

/**
 * B-112-T03: every line of a new or deleted file, with the marks Monaco's diff gives its lines. Its diff counts an empty
 * text as one empty line, so a new file would start with a deleted line. A line end closes the last line.
 */
function wholeFileMarks(
  model: MonacoApi.editor.ITextModel,
  shape: 'added' | 'deleted',
): MonacoApi.editor.IModelDeltaDecoration[] {
  const last = model.getLineCount() - (model.getLineLength(model.getLineCount()) ? 0 : 1);
  if (!last) return [];
  const kind = shape === 'added' ? 'insert' : 'delete';
  const range = { startLineNumber: 1, startColumn: 1, endLineNumber: last, endColumn: 1 };
  return [
    {
      range,
      options: {
        isWholeLine: true,
        className: `line-${kind}`,
        marginClassName: `gutter-${kind}`,
        linesDecorationsClassName: `${kind}-sign codicon codicon-diff-${shape === 'added' ? 'insert' : 'remove'}`,
      },
    },
    { range, options: { isWholeLine: true, className: `char-${kind}` } },
  ];
}

/** The editor that holds the code: the new side of a diff, else the view itself. */
function codeSide(l: Loaded): MonacoApi.editor.ICodeEditor {
  return 'getModifiedEditor' in l.view ? l.view.getModifiedEditor() : l.view;
}

/** B-112-T02: under this width the code gets the room of the strip with the change marks, and a thin scrollbar. */
const NARROW_PX = 480;

/**
 * A code view on Monaco, the VS Code editor (F-006-T11), loaded lazily on first render: `code` read-only by default,
 * `editable` for an input whose edits come out as `codeChange`; with `original` set before it renders, a diff of the
 * two texts (`diffLayout` side by side or inline). The language comes from `fileName`; colours, font and focus from
 * the `--bx-code-*` tokens of the theme it sits in. Named by `label` (each side of a diff: "label, before" / "after"; a whole file: "label, new file" / "deleted file").
 * An empty `original` is a new file and an empty `code` a deleted one: one side, every line marked (B-112-T03).
 * Tab moves focus out while it is read-only; in an editable view Ctrl+M (macOS: Ctrl+Shift+M) switches Tab to moving
 * focus.
 */
@Component({
  selector: 'bx-code-view',
  host: { role: 'group', '[attr.aria-label]': 'label()' },
  template: `
    @if (error()) {
      <p class="bx-code-view-error" role="alert">{{ error() }}</p>
    }
  `,
  // Monaco draws its own nodes, outside Angular's style scoping: these rules name the element instead.
  encapsulation: ViewEncapsulation.None,
  styles: `
    bx-code-view {
      display: block;
      min-inline-size: 0;
      block-size: 16rem;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-code-bg);
      overflow: hidden;
    }
    .bx-code-view-error {
      margin: 0;
      padding: var(--bx-space-3);
      color: var(--bx-danger);
    }
    /*
     * B-112-T01: Monaco colours brackets by their depth, in colours of no theme. Its option to turn that off does not
     * last on a diff's texts: Monaco sets it again with the next editor on the page.
     */
    bx-code-view .monaco-editor [class*='bracket-highlighting-'],
    bx-code-view .monaco-editor .unexpected-closing-bracket {
      color: var(--bx-code-fg);
    }
    bx-code-view:focus-within {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    /* A changed line is tinted at half the strength of the changed text on it, so code on both stays readable. */
    bx-code-view .monaco-editor,
    bx-code-view .monaco-diff-editor {
      --vscode-editor-background: var(--bx-code-bg);
      --vscode-editorGutter-background: var(--bx-code-bg);
      --vscode-editor-foreground: var(--bx-code-fg);
      --vscode-editorLineNumber-foreground: var(--bx-code-muted);
      --vscode-editorLineNumber-activeForeground: var(--bx-code-fg);
      --vscode-editorCursor-foreground: var(--bx-code-cursor);
      --vscode-editor-selectionBackground: var(--bx-code-selection);
      --vscode-editor-inactiveSelectionBackground: var(--bx-code-selection);
      --vscode-focusBorder: var(--bx-focus);
      --vscode-editorWidget-background: var(--bx-surface-raised);
      --vscode-editorWidget-foreground: var(--bx-text);
      --vscode-diffEditor-insertedTextBackground: var(--bx-code-added);
      --vscode-diffEditor-insertedLineBackground: color-mix(in srgb, var(--bx-code-added) 50%, transparent);
      --vscode-diffEditor-removedTextBackground: var(--bx-code-removed);
      --vscode-diffEditor-removedLineBackground: color-mix(in srgb, var(--bx-code-removed) 50%, transparent);
      --vscode-diffEditorGutter-insertedLineBackground: color-mix(in srgb, var(--bx-code-added) 50%, transparent);
      --vscode-diffEditorGutter-removedLineBackground: color-mix(in srgb, var(--bx-code-removed) 50%, transparent);
      /* B-129: what is not named here keeps the colours of Monaco's light theme, in a dark one too. */
      --vscode-scrollbar-shadow: transparent;
      --vscode-diffEditor-border: var(--bx-border);
      --vscode-diffEditor-diagonalFill: color-mix(in srgb, var(--bx-code-fg) 20%, transparent);
      --vscode-scrollbarSlider-activeBackground: color-mix(in srgb, var(--bx-code-fg) 40%, transparent);
    }
  `,
})
export class BxCodeView {
  readonly label = input.required<string>();
  readonly code = input('');
  /** The file's name or path: it picks the language. */
  readonly fileName = input('');
  readonly editable = input(false, { transform: booleanAttribute });
  /** The text before: set (even to '') before the view renders for a diff of `original` and `code`. */
  readonly original = input<string | null>(null);
  readonly diffLayout = input<DiffLayout>('side-by-side');
  /** The whole text after each edit in an editable view (never for a change of `code`). */
  readonly codeChange = output<string>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly loaded = signal<Loaded | null>(null);
  protected readonly error = signal('');

  constructor() {
    let destroyed = false;
    let syncing = false;
    afterNextRender(async () => {
      try {
        const monaco = await loadMonaco();
        if (destroyed) return;
        const loaded = this.open(this.createTexts(monaco));
        loaded.model.onDidChangeContent(() => {
          if (!syncing) this.codeChange.emit(loaded.model.getValue());
        });
        addTokenStyle();
        this.loaded.set(loaded);
      } catch (e) {
        // The next view to render loads again (loadOnce forgets a failure).
        if (!destroyed) this.error.set(`The code view could not load (${(e as Error).message}).`);
      }
    });
    effect(() => {
      const l = this.loaded();
      if (!l) return;
      const code = this.code();
      const original = this.original();
      syncing = true;
      if (l.model.getValue() !== code) l.model.setValue(code);
      if (l.original && original !== null && l.original.getValue() !== original)
        l.original.setValue(original);
      syncing = false;
    });
    // A file that stops being new or deleted, or becomes it, is drawn by another view of the same texts.
    effect(() => {
      const l = this.loaded();
      if (!l || this.shapeOf(l) === l.shape) return;
      untracked(() => {
        const focused = this.host.contains(document.activeElement);
        this.close(l);
        const next = this.open(l);
        if (focused) codeSide(next).focus();
        this.loaded.set(next);
      });
    });
    effect(() => {
      const l = this.loaded();
      if (l) this.applyLanguage(l);
    });
    effect(() => {
      const l = this.loaded();
      if (l) this.applyOptions(l);
    });
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      const l = this.loaded();
      if (!l) return;
      this.close(l);
      l.model.dispose();
      l.original?.dispose();
    });
  }

  private createTexts(monaco: Monaco): Texts {
    const text = (value: string) => monaco.editor.createModel(value, 'plaintext');
    const before = this.original();
    return { monaco, model: text(this.code()), original: before === null ? null : text(before) };
  }

  private shapeOf(texts: Texts): Shape {
    const before = this.original();
    if (!texts.original || before === null) return 'file';
    if (before === '') return 'added';
    // An emptied text that is edited stays a diff: what is typed next belongs to it.
    return this.code() === '' && !this.editable() ? 'deleted' : 'diff';
  }

  private open(texts: Texts): Loaded {
    const { monaco, model, original } = texts;
    const options: MonacoApi.editor.IEditorOptions = {
      automaticLayout: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      fontSize: 13,
      fontFamily: getComputedStyle(this.host).getPropertyValue('--bx-code-font').trim(),
    };
    const shape = this.shapeOf(texts);
    let loaded: Loaded;
    if (shape === 'diff') {
      const view = monaco.editor.createDiffEditor(this.host, {
        ...options,
        originalEditable: false,
      });
      const diff = view.createViewModel({ original: original!, modified: model });
      view.setModel(diff);
      for (const side of [view.getOriginalEditor(), view.getModifiedEditor()])
        side.onDidChangeConfiguration(() => this.nameSides(view, untracked(this.label)));
      loaded = { monaco, model, original, shape, view, diff };
    } else {
      const shown = shape === 'deleted' ? original! : model;
      const view = monaco.editor.create(this.host, { ...options, model: shown });
      if (shape !== 'file') {
        const marks = view.createDecorationsCollection(wholeFileMarks(shown, shape));
        view.onDidChangeModelContent(() => marks.set(wholeFileMarks(shown, shape)));
      }
      loaded = { monaco, model, original, shape, view };
    }
    this.applyLanguage(loaded);
    this.applyOptions(loaded);
    this.fitWidth(loaded);
    return loaded;
  }

  private close(l: Loaded): void {
    // B-091: Monaco's diff editor does not let go of itself on dispose(). Its overview ruler and its layout observe
    // each other, so its gutter's menu still reads disposed services on a timer; and it leaves a diff being computed
    // to fail on disposed texts. So the ruler goes first, and the diff's model, which cancels the work, is ours.
    if ('getModifiedEditor' in l.view) l.view.updateOptions({ renderOverviewRuler: false });
    l.view.dispose();
    l.diff?.dispose();
  }

  /** B-112-T02: a narrow view gives its width to the code, whenever its box crosses the line. */
  private fitWidth(l: Loaded): void {
    let narrow = false;
    const fit = () => {
      const width = this.host.clientWidth;
      if (!width || width < NARROW_PX === narrow) return;
      narrow = !narrow;
      const options = {
        scrollbar: { verticalScrollbarSize: narrow ? 8 : 14 },
        overviewRulerLanes: narrow ? 0 : 3,
      };
      if ('getModifiedEditor' in l.view)
        l.view.updateOptions({ ...options, renderOverviewRuler: !narrow });
      else l.view.updateOptions(options);
    };
    fit();
    codeSide(l).onDidLayoutChange(fit);
  }

  /**
   * Monaco clears the names of a diff's two sides with every change of its options, its own too, such as from two
   * columns to one in a box under 900 px.
   */
  private nameSides(diff: MonacoApi.editor.IStandaloneDiffEditor, label: string): void {
    for (const [side, ariaLabel] of [
      [diff.getOriginalEditor(), `${label}, before`],
      [diff.getModifiedEditor(), `${label}, after`],
    ] as const)
      if (side.getRawOptions().ariaLabel !== ariaLabel) side.updateOptions({ ariaLabel });
  }

  private applyLanguage(l: Loaded): void {
    const language = languageFor(this.fileName(), l.monaco.languages.getLanguages());
    for (const m of [l.model, l.original]) if (m) l.monaco.editor.setModelLanguage(m, language);
  }

  private applyOptions(l: Loaded): void {
    const readOnly = !this.editable();
    const label = this.label();
    if ('getModifiedEditor' in l.view) {
      l.view.updateOptions({ readOnly, renderSideBySide: this.diffLayout() !== 'inline' });
      l.view.getModifiedEditor().updateOptions({ tabFocusMode: readOnly });
      this.nameSides(l.view, label);
      return;
    }
    const side = { file: '', diff: '', added: ', new file', deleted: ', deleted file' }[l.shape];
    l.view.updateOptions({ readOnly, ariaLabel: label + side, tabFocusMode: readOnly });
  }
}
