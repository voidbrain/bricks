import {
  Component,
  DestroyRef,
  ElementRef,
  InjectionToken,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

/** The part of a Monaco text model `bx-code-view` uses. */
export interface MonacoModel {
  getValue(): string;
  setValue(value: string): void;
  onDidChangeContent(listener: () => void): { dispose(): void };
  dispose(): void;
}

/** The part of a Monaco editor (or diff editor) `bx-code-view` uses. */
export interface MonacoEditor {
  updateOptions(options: Record<string, unknown>): void;
  dispose(): void;
}

/** One side of a diff: Monaco's own editor inside the diff editor. */
export interface MonacoDiffSide {
  getRawOptions(): { ariaLabel?: string };
  updateOptions(options: Record<string, unknown>): void;
  onDidChangeConfiguration(listener: () => void): { dispose(): void };
}

export interface MonacoDiffEditor extends MonacoEditor {
  setModel(pair: { original: MonacoModel; modified: MonacoModel }): void;
  getOriginalEditor(): MonacoDiffSide;
  getModifiedEditor(): MonacoDiffSide;
}

/** Names a diff side and keeps it named: Monaco's diff editor clears a side's ariaLabel on its own option passes. */
function keepNamed(side: MonacoDiffSide, name: string): void {
  const rename = () => {
    if (side.getRawOptions().ariaLabel !== name) side.updateOptions({ ariaLabel: name });
  };
  side.onDidChangeConfiguration(rename);
  rename();
}

/** The part of the `monaco` namespace `bx-code-view` uses; Bricks imports no Monaco code or type. */
export interface MonacoApi {
  editor: {
    create(element: HTMLElement, options: Record<string, unknown>): MonacoEditor;
    createDiffEditor(element: HTMLElement, options: Record<string, unknown>): MonacoDiffEditor;
    createModel(value: string, language?: string): MonacoModel;
    defineTheme(name: string, data: Record<string, unknown>): void;
  };
}

/** Where the default loader finds Monaco's AMD build (`monaco-editor/min/vs`, copied into the app's assets). */
export const BX_MONACO_PATH = new InjectionToken<string>('BX_MONACO_PATH', {
  providedIn: 'root',
  factory: () => 'monaco/vs',
});

let loading: Promise<MonacoApi> | undefined;

interface AmdWindow {
  require?: {
    (deps: string[], ok: () => void, fail: (e: unknown) => void): void;
    config(c: object): void;
  };
  monaco?: MonacoApi;
}

/** Loads Monaco once per page from `path` with its AMD loader: nothing of Monaco is in the bundle. */
export function loadMonaco(path: string): Promise<MonacoApi> {
  loading ??= new Promise<MonacoApi>((resolve, reject) => {
    const w = window as unknown as AmdWindow;
    const script = document.createElement('script');
    script.src = `${path}/loader.js`;
    script.onerror = () => reject(new Error(`Monaco not found at ${path}`));
    script.onload = () => {
      w.require?.config({ paths: { vs: path } });
      w.require?.(
        ['vs/editor/editor.main'],
        () => (w.monaco ? resolve(w.monaco) : reject(new Error('No Monaco'))),
        reject,
      );
    };
    document.head.appendChild(script);
  }).catch((e: unknown) => {
    loading = undefined;
    throw e;
  });
  return loading;
}

/** How `bx-code-view` gets Monaco; provide another function to load it some other way (an ESM import, a stub). */
export const BX_MONACO = new InjectionToken<() => Promise<MonacoApi>>('BX_MONACO', {
  providedIn: 'root',
  factory: () => {
    const path = inject(BX_MONACO_PATH);
    return () => loadMonaco(path);
  },
});

const LANGUAGES: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  json: 'json',
  md: 'markdown',
  html: 'html',
  htm: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  py: 'python',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  yml: 'yaml',
  yaml: 'yaml',
  xml: 'xml',
  svg: 'xml',
  sql: 'sql',
  go: 'go',
  rs: 'rust',
  java: 'java',
  kt: 'kotlin',
  swift: 'swift',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  hpp: 'cpp',
  cs: 'csharp',
  rb: 'ruby',
  php: 'php',
};

/** The Monaco language id for a file name or path, from its extension; `plaintext` when unknown. */
export function codeLanguage(fileName: string): string {
  const name = fileName.split('/').pop() ?? '';
  if (/^dockerfile$/i.test(name)) return 'dockerfile';
  const dot = name.lastIndexOf('.');
  return (dot > 0 && LANGUAGES[name.slice(dot + 1).toLowerCase()]) || 'plaintext';
}

/**
 * Token kinds the `bx` Monaco theme colours, each with a sentinel colour Monaco turns into an `.mtkN` class; the
 * stylesheet below maps those classes to Bricks tokens, so every section on a page shows its own theme and mode.
 */
const SYNTAX: readonly (readonly [string, string, string])[] = [
  ['', '010101', '--bx-text'],
  ['comment', '010102', '--bx-text-muted'],
  ['keyword', '010103', '--bx-series-blue'],
  ['string', '010104', '--bx-series-green'],
  ['number', '010105', '--bx-series-orange'],
  ['type', '010106', '--bx-series-violet'],
  ['regexp', '010107', '--bx-series-orange'],
  ['tag', '010108', '--bx-series-blue'],
  ['attribute.name', '010109', '--bx-series-violet'],
];

/** Defines the `bx` theme once and maps its token classes to Bricks tokens in one page stylesheet. */
function useBricksTheme(monaco: MonacoApi): void {
  monaco.editor.defineTheme('bx', {
    base: 'vs',
    inherit: false,
    rules: SYNTAX.map(([token, foreground]) => ({ token, foreground })),
    colors: {},
  });
  queueMicrotask(() => {
    const monacoCss = [...document.querySelectorAll('style')]
      .map((s) => s.textContent ?? '')
      .join('\n');
    const rules: string[] = [];
    for (const m of monacoCss.matchAll(/\.mtk(\d+)\s*\{\s*color:\s*#([0-9a-f]{6})/gi)) {
      const kind = SYNTAX.find(([, colour]) => colour === m[2].toLowerCase());
      if (kind) rules.push(`bx-code-view .monaco-editor .mtk${m[1]} { color: var(${kind[2]}); }`);
    }
    let sheet = document.getElementById('bx-code-view-syntax');
    if (!sheet) {
      sheet = document.createElement('style');
      sheet.id = 'bx-code-view-syntax';
      document.head.appendChild(sheet);
    }
    sheet.textContent = rules.join('\n');
  });
}

/**
 * Code in Monaco, the VS Code editor (F-006-T11; NERV's Coding page): read-only by default, `editable` with
 * `[(value)]`, or a diff of `original` against `value` side by side or `inline`. The language comes from `fileName`
 * (`codeLanguage`) unless `language` names it; colours come from the theme tokens. Monaco loads on first use from
 * `BX_MONACO_PATH` (copy `monaco-editor/min/vs` there), so pages without a code view never load it; until it loads, and
 * if it cannot, the text shows as plain code. `label` names the region and the editor for screen readers; when
 * read-only, Tab leaves the editor.
 */
@Component({
  selector: 'bx-code-view',
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="bx-cv" role="region" [attr.aria-label]="label()">
      @if (failed()) {
        <p class="bx-cv-error" role="alert">{{ errorText() }}</p>
      }
      @if (!ready()) {
        <pre class="bx-cv-plain" tabindex="0">{{ value() }}</pre>
      }
      <div class="bx-cv-editor" #editor [hidden]="!ready()"></div>
    </div>
  `,
  styles: `
    /* Monaco sets pixel widths inside: without containment those widths become the host's own minimum, so a grid
       or flex parent never lets it shrink (a 936 px page scroll at 320 px). The host takes its width from outside. */
    bx-code-view {
      display: block;
      block-size: 20rem;
      min-inline-size: 0;
      contain: inline-size;
    }
    bx-code-view .bx-cv {
      display: flex;
      flex-direction: column;
      block-size: 100%;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius);
      background: var(--bx-surface-sunken);
      color: var(--bx-text);
      overflow: hidden;
    }
    bx-code-view .bx-cv-editor {
      flex: 1;
      min-block-size: 0;
    }
    bx-code-view .bx-cv-plain {
      flex: 1;
      margin: 0;
      padding: var(--bx-space-2) var(--bx-space-3);
      overflow: auto;
      font-family: var(--bx-font-mono);
      font-size: var(--bx-font-size-sm);
    }
    bx-code-view .bx-cv-error {
      margin: 0;
      padding: var(--bx-space-2) var(--bx-space-3);
      border-block-end: var(--bx-line-width) solid var(--bx-danger);
      font-size: var(--bx-font-size-sm);
    }
    bx-code-view .bx-cv-plain:focus-visible {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: calc(-1 * var(--bx-focus-width));
    }
    bx-code-view .monaco-editor,
    bx-code-view .monaco-diff-editor {
      --vscode-editor-background: var(--bx-surface-sunken);
      --vscode-editor-foreground: var(--bx-text);
      --vscode-editorGutter-background: var(--bx-surface-sunken);
      --vscode-editorLineNumber-foreground: var(--bx-text-muted);
      --vscode-editorLineNumber-activeForeground: var(--bx-text);
      --vscode-editorCursor-foreground: var(--bx-text);
      --vscode-editor-selectionBackground: color-mix(in srgb, var(--bx-accent) 30%, transparent);
      --vscode-editor-inactiveSelectionBackground: color-mix(in srgb, var(--bx-accent) 18%, transparent);
      --vscode-editor-lineHighlightBorder: var(--bx-border);
      --vscode-focusBorder: var(--bx-focus);
      /* Changed words keep no tint of their own: on a tinted line it cost the syntax colours their contrast. */
      --vscode-diffEditor-insertedTextBackground: transparent;
      --vscode-diffEditor-removedTextBackground: transparent;
      --vscode-diffEditor-insertedLineBackground: color-mix(in srgb, var(--bx-ok) 6%, transparent);
      --vscode-diffEditor-removedLineBackground: color-mix(in srgb, var(--bx-danger) 6%, transparent);
      --vscode-diffEditorGutter-insertedLineBackground: color-mix(in srgb, var(--bx-ok) 6%, transparent);
      --vscode-diffEditorGutter-removedLineBackground: color-mix(in srgb, var(--bx-danger) 6%, transparent);
      --vscode-diffEditor-border: var(--bx-border);
    }
  `,
})
export class BxCodeView {
  /** The region's and the editor's name for screen readers, in the host's words (a file name will do). */
  readonly label = input.required<string>();
  /** The text; with `original` set, the new side of the diff. Two-way when `editable`. */
  readonly value = model('');
  /** The old text: when set, a diff of `original` against `value`. */
  readonly original = input<string | undefined>(undefined);
  readonly fileName = input('');
  /** A Monaco language id; overrides the one read from `fileName`. */
  readonly language = input('');
  readonly editable = input(false);
  readonly diffStyle = input<'side-by-side' | 'inline'>('side-by-side');
  /** Appended to `label` to name the diff's two sides, in the host's language. */
  readonly beforeLabel = input('before');
  readonly afterLabel = input('after');
  readonly errorText = input('The code editor could not load: the code shows as plain text.');

  protected readonly ready = signal(false);
  protected readonly failed = signal(false);
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('editor');
  private readonly load = inject(BX_MONACO);
  private readonly monaco = signal<MonacoApi | undefined>(undefined);
  private readonly lang = computed(() => this.language() || codeLanguage(this.fileName()));
  private readonly diff = computed(() => this.original() !== undefined);
  private editor?: MonacoEditor;
  private models: MonacoModel[] = [];
  private modified?: MonacoModel;
  private before?: MonacoModel;

  constructor() {
    afterNextRender(() => {
      this.load().then(
        (m) => this.monaco.set(m),
        () => this.failed.set(true),
      );
    });
    // (Re)build when Monaco arrives or the kind of view changes.
    effect(() => {
      const monaco = this.monaco();
      if (!monaco) return;
      const diff = this.diff(),
        lang = this.lang(),
        sideBySide = this.diffStyle() === 'side-by-side';
      untracked(() => this.build(monaco, diff, lang, sideBySide));
    });
    effect(() => {
      const readOnly = !this.editable();
      this.editor?.updateOptions({ readOnly, tabFocusMode: readOnly });
      this.monaco(); // re-run once the editor exists
    });
    effect(() => {
      const text = this.value();
      this.monaco();
      if (this.modified && this.modified.getValue() !== text) this.modified.setValue(text);
    });
    effect(() => {
      const text = this.original();
      this.monaco();
      if (this.before && text !== undefined && this.before.getValue() !== text)
        this.before.setValue(text);
    });
    inject(DestroyRef).onDestroy(() => this.dispose());
  }

  private build(monaco: MonacoApi, diff: boolean, lang: string, sideBySide: boolean): void {
    this.dispose();
    useBricksTheme(monaco);
    const readOnly = !this.editable();
    const options = {
      theme: 'bx',
      readOnly,
      tabFocusMode: readOnly,
      automaticLayout: true,
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      fontFamily:
        getComputedStyle(this.host().nativeElement).getPropertyValue('--bx-font-mono') ||
        'monospace',
    };
    this.modified = monaco.editor.createModel(this.value(), lang);
    this.modified.onDidChangeContent(() => {
      const text = this.modified?.getValue() ?? '';
      if (text !== this.value()) this.value.set(text);
    });
    this.models = [this.modified];
    if (diff) {
      this.before = monaco.editor.createModel(this.original() ?? '', lang);
      this.models.push(this.before);
      const editor = monaco.editor.createDiffEditor(this.host().nativeElement, {
        ...options,
        originalEditable: false,
        renderSideBySide: sideBySide,
        useInlineViewWhenSpaceIsLimited: true,
        originalAriaLabel: `${this.label()}, ${this.beforeLabel()}`,
        modifiedAriaLabel: `${this.label()}, ${this.afterLabel()}`,
      });
      editor.setModel({ original: this.before, modified: this.modified });
      keepNamed(editor.getOriginalEditor(), `${this.label()}, ${this.beforeLabel()}`);
      keepNamed(editor.getModifiedEditor(), `${this.label()}, ${this.afterLabel()}`);
      this.editor = editor;
    } else {
      this.editor = monaco.editor.create(this.host().nativeElement, {
        ...options,
        model: this.modified,
        ariaLabel: this.label(),
      });
    }
    this.ready.set(true);
  }

  private dispose(): void {
    this.editor?.dispose();
    this.models.forEach((m) => m.dispose());
    this.editor = this.modified = this.before = undefined;
    this.models = [];
  }
}
