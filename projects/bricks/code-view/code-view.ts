import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  type TemplateRef,
} from '@angular/core';
import type * as MonacoApi from 'monaco-editor/editor/editor.api';
import { loadOnce } from './load-once';

type Monaco = typeof MonacoApi;

/** How a diff shows its two texts. */
export type DiffLayout = 'side-by-side' | 'inline';

/** Every word of `bx-code-view`'s own, in the host's language; English by default. */
export interface CodeViewLabels {
  /** Spoken before the marked line number ("Marked line 12"). */
  readonly markedLine: string;
  /** Spoken before the column number when `column` is set (", column 4"). */
  readonly column: string;
  /** After `label`, the name of a diff's first side ("Relay change, before"). */
  readonly before: string;
  /** After `label`, the name of a diff's second side ("Relay change, after"). */
  readonly after: string;
  /** After `label`, the name of a file that is all new. */
  readonly newFile: string;
  /** After `label`, the name of a file that is all gone. */
  readonly deletedFile: string;
  /** The error line when Monaco does not load; the reason follows in brackets. */
  readonly loadFailed: string;
  /** The name of the bar beside selected lines (`selectionBar`). */
  readonly selectedLines: string;
}

/** F-096-T01: the lines a reader selected. */
export interface CodeSelection {
  /** Of a diff, a new or a deleted file: which text they are from. None in a plain file. */
  readonly side?: 'before' | 'after';
  /** 1-based. */
  readonly firstLine: number;
  readonly lastLine: number;
  /** The whole lines, also where the selection starts or ends inside one. */
  readonly text: string;
}

const CODE_VIEW_LABELS: CodeViewLabels = {
  markedLine: 'Marked line',
  column: 'column',
  before: 'before',
  after: 'after',
  newFile: 'new file',
  deletedFile: 'deleted file',
  loadFailed: 'The code view could not load',
  selectedLines: 'Selected lines',
};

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
  /** F-006-T30: the marked line and column decorations on the code side. */
  readonly lineMarks: MonacoApi.editor.IEditorDecorationsCollection;
}

/** Positive whole number, else null: zero, negatives, fractions and non-finite numbers are ignored. */
function positiveInt(value: number | null): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : null;
}

/** F-006-T30: whole-line, line-number and optional column decorations for a marked place. */
function markedLineDecorations(
  line: number,
  column: number | null,
  maxColumn: number,
  stickiness: MonacoApi.editor.TrackedRangeStickiness,
): MonacoApi.editor.IModelDeltaDecoration[] {
  const marks: MonacoApi.editor.IModelDeltaDecoration[] = [
    {
      range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 },
      options: {
        isWholeLine: true,
        stickiness,
        className: 'bx-code-view-marked-line',
        lineNumberClassName: 'bx-code-view-marked-number',
      },
    },
  ];
  if (column !== null) {
    marks.push({
      range: {
        startLineNumber: line,
        startColumn: column,
        endLineNumber: line,
        endColumn: Math.min(column + 1, maxColumn),
      },
      options: {
        stickiness,
        className: 'bx-code-view-marked-column',
        showIfCollapsed: true,
      },
    });
  }
  return marks;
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

/** F-096-T01: the whole lines a side's selection touches; one that ends before a line's first character leaves it out. */
function selectedLines(
  editor: MonacoApi.editor.ICodeEditor,
  side: CodeSelection['side'],
): CodeSelection | null {
  const range = editor.getSelection();
  const model = editor.getModel();
  if (!range || !model || range.isEmpty()) return null;
  const firstLine = range.startLineNumber;
  const lastLine = range.endLineNumber - (range.endColumn === 1 ? 1 : 0);
  const text = model
    .getLinesContent()
    .slice(firstLine - 1, lastLine)
    .join('\n');
  return { ...(side && { side }), firstLine, lastLine, text };
}

/** The code left in view, in px, where the selection bar takes the space under it. */
const CODE_LEFT_PX = 80;

/** B-112-T02: under this width the code gets the room of the strip with the change marks, and a thin scrollbar. */
const NARROW_PX = 480;

/**
 * A code view on Monaco, the VS Code editor (F-006-T11), loaded lazily on first render: `code` read-only by default,
 * `editable` for an input whose edits come out as `codeChange`; with `original` set before it renders, a diff of the
 * two texts (`diffLayout` side by side or inline). The language comes from `fileName`; colours, font and focus from
 * the `--bx-code-*` tokens of the theme it sits in. Named by `label` (each side of a diff: "label, before" / "after"; a whole file: "label, new file" / "deleted file").
 * An empty `original` is a new file and an empty `code` a deleted one: one side, every line marked (B-112-T03).
 * Selected lines come out as `selectionChange`, and `selectionBar` stands beside them (F-096-T01).
 * Tab moves focus out while it is read-only; in an editable view Ctrl+M (macOS: Ctrl+Shift+M) switches Tab to moving
 * focus.
 */
@Component({
  selector: 'bx-code-view',
  imports: [NgTemplateOutlet],
  host: { role: 'group', '[attr.aria-label]': 'label()' },
  template: `
    @if (error() !== null) {
      <p class="bx-code-view-error" role="alert">{{ words().loadFailed }} ({{ error() }}).</p>
    }
    <span class="bx-sr-only bx-code-view-status" role="status" aria-live="polite">{{
      markedText()
    }}</span>
    <!-- Moved after the code, so Tab goes from the code to it. -->
    <div #bar>
      @if (selectionBar(); as template) {
        @if (selection(); as lines) {
          <div
            class="bx-code-view-bar"
            role="group"
            [attr.aria-label]="words().selectedLines"
            (keydown.escape)="leaveBar($event)"
          >
            <ng-container
              [ngTemplateOutlet]="template"
              [ngTemplateOutletContext]="{ $implicit: lines }"
            />
          </div>
        }
      }
    </div>
  `,
  // Monaco draws its own nodes, outside Angular's style scoping: these rules name the element instead.
  encapsulation: ViewEncapsulation.None,
  styles: `
    bx-code-view {
      position: relative;
      display: block;
      min-inline-size: 0;
      block-size: 16rem;
      border: var(--bx-line-width) solid var(--bx-border);
      border-radius: var(--bx-radius-sm);
      background: var(--bx-code-bg);
      overflow: hidden;
    }
    .bx-code-view-status {
      inset-block-start: 0;
      inset-inline-start: 0;
    }
    .bx-code-view-bar {
      position: absolute;
      z-index: 5;
      box-sizing: border-box;
      max-inline-size: 100%;
      padding: var(--bx-space-2);
      border: var(--bx-line-width) solid var(--bx-accent);
      border-radius: var(--bx-radius-md);
      background: var(--bx-surface-raised);
      color: var(--bx-text);
    }
    .bx-code-view-error {
      margin: 0;
      padding: var(--bx-space-3);
      color: var(--bx-danger);
    }
    /* F-006-T30: marked line, its number and optional column, from code tokens only. */
    bx-code-view .monaco-editor .bx-code-view-marked-line {
      box-sizing: border-box;
      border-inline-start: 3px solid var(--bx-code-cursor);
      background: color-mix(in srgb, var(--bx-code-cursor) 8%, transparent);
    }
    bx-code-view .monaco-editor .line-numbers.bx-code-view-marked-number {
      color: var(--bx-code-fg);
      font-weight: var(--bx-font-weight-bold);
    }
    bx-code-view .monaco-editor .bx-code-view-marked-column {
      box-sizing: border-box;
      border-block-end: 2px solid var(--bx-code-cursor);
      border-inline-start: var(--bx-line-width) solid var(--bx-code-cursor);
    }
    /*
     * B-112-T01: Monaco colours brackets by their depth, in colours of no theme. Its option to turn that off does not
     * last on a diff's texts: Monaco sets it again with the next editor on the page.
     */
    bx-code-view .monaco-editor [class*='bracket-highlighting-'],
    bx-code-view .monaco-editor .unexpected-closing-bracket {
      color: var(--bx-code-fg);
    }
    /* B-129: Monaco's own marks have no line, and a ground from its script, on matches and without the focus. */
    bx-code-view .monaco-editor .findMatch,
    bx-code-view .monaco-editor .selectionHighlight {
      box-sizing: border-box;
      border: var(--bx-line-width) solid var(--bx-code-muted);
      background: transparent;
    }
    /* B-129-T02: the cursor's colour comes from Monaco's script too, black in a dark theme. */
    bx-code-view .monaco-editor .cursors-layer .cursor {
      border-color: var(--bx-code-cursor);
      background-color: var(--bx-code-cursor);
      color: var(--bx-code-bg);
    }
    bx-code-view:focus-within {
      outline: var(--bx-focus-width) solid var(--bx-focus);
      outline-offset: var(--bx-focus-offset);
    }
    /* A changed line is tinted at half the strength of the changed text on it, so code on both stays readable. */
    bx-code-view,
    bx-code-view .monaco-editor,
    bx-code-view .monaco-diff-editor,
    bx-code-view .monaco-component {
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
      /*
       * B-129: Monaco's theme here is its light one, so a colour not named keeps a light theme's value in a dark one too.
       * Named: every colour of what the view shows, or opens over the code: the sticky line, marks, menu, find field,
       * command list, hints, messages and suggestions.
       */
      --bx-code-view-hover: color-mix(in srgb, var(--bx-text) 12%, var(--bx-surface-raised));
      --vscode-foreground: var(--bx-text);
      --vscode-icon-foreground: var(--bx-text);
      --vscode-menu-foreground: var(--bx-text);
      --vscode-menu-selectionForeground: var(--bx-text);
      --vscode-quickInput-foreground: var(--bx-text);
      --vscode-quickInputList-focusForeground: var(--bx-text);
      --vscode-quickInputList-focusHighlightForeground: var(--bx-text);
      --vscode-quickInputList-focusIconForeground: var(--bx-text);
      --vscode-pickerGroup-foreground: var(--bx-text);
      --vscode-list-hoverForeground: var(--bx-text);
      --vscode-list-focusForeground: var(--bx-text);
      --vscode-list-activeSelectionForeground: var(--bx-text);
      --vscode-list-inactiveSelectionForeground: var(--bx-text);
      --vscode-list-highlightForeground: var(--bx-text);
      --vscode-list-focusHighlightForeground: var(--bx-text);
      --vscode-editorHoverWidget-foreground: var(--bx-text);
      --vscode-editorHoverWidget-highlightForeground: var(--bx-text);
      --vscode-editorSuggestWidget-foreground: var(--bx-text);
      --vscode-editorSuggestWidget-selectedForeground: var(--bx-text);
      --vscode-editorSuggestWidget-selectedIconForeground: var(--bx-text);
      --vscode-editorSuggestWidget-highlightForeground: var(--bx-text);
      --vscode-editorSuggestWidget-focusHighlightForeground: var(--bx-text);
      --vscode-editorActionList-foreground: var(--bx-text);
      --vscode-editorActionList-focusForeground: var(--bx-text);
      --vscode-inputOption-activeForeground: var(--bx-text);
      --vscode-inputValidation-infoForeground: var(--bx-text);
      --vscode-inputValidation-warningForeground: var(--bx-text);
      --vscode-inputValidation-errorForeground: var(--bx-text);
      --vscode-symbolIcon-textForeground: var(--bx-text);
      --vscode-badge-foreground: var(--bx-text);
      --vscode-keybindingLabel-foreground: var(--bx-text);
      --vscode-checkbox-foreground: var(--bx-text);
      --vscode-descriptionForeground: var(--bx-text-muted);
      --vscode-disabledForeground: var(--bx-text-muted);
      --vscode-editorSuggestWidgetStatus-foreground: var(--bx-text-muted);
      --vscode-input-placeholderForeground: var(--bx-text-muted);
      --vscode-menu-background: var(--bx-surface-raised);
      --vscode-quickInput-background: var(--bx-surface-raised);
      --vscode-quickInputTitle-background: var(--bx-surface-raised);
      --vscode-editorHoverWidget-background: var(--bx-surface-raised);
      --vscode-editorHoverWidget-statusBarBackground: var(--bx-surface-raised);
      --vscode-editorSuggestWidget-background: var(--bx-surface-raised);
      --vscode-editorActionList-background: var(--bx-surface-raised);
      --vscode-inputValidation-infoBackground: var(--bx-surface-raised);
      --vscode-inputValidation-warningBackground: var(--bx-surface-raised);
      --vscode-inputValidation-errorBackground: var(--bx-surface-raised);
      --vscode-badge-background: var(--bx-surface-raised);
      --vscode-keybindingLabel-background: var(--bx-surface-raised);
      --vscode-checkbox-background: var(--bx-surface-raised);
      --vscode-menu-selectionBackground: var(--bx-code-view-hover);
      --vscode-quickInputList-focusBackground: var(--bx-code-view-hover);
      --vscode-list-hoverBackground: var(--bx-code-view-hover);
      --vscode-list-focusBackground: var(--bx-code-view-hover);
      --vscode-list-activeSelectionBackground: var(--bx-code-view-hover);
      --vscode-list-inactiveSelectionBackground: var(--bx-code-view-hover);
      --vscode-editorSuggestWidget-selectedBackground: var(--bx-code-view-hover);
      --vscode-editorActionList-focusBackground: var(--bx-code-view-hover);
      --vscode-toolbar-hoverBackground: var(--bx-code-view-hover);
      --vscode-toolbar-activeBackground: var(--bx-code-view-hover);
      --vscode-inputOption-hoverBackground: var(--bx-code-view-hover);
      --vscode-inputOption-activeBackground: var(--bx-code-view-hover);
      --vscode-widget-border: var(--bx-border);
      --vscode-strokeThickness: var(--bx-line-width);
      --vscode-menu-border: var(--bx-border);
      --vscode-menu-selectionBorder: var(--bx-focus);
      --vscode-menu-separatorBackground: var(--bx-border);
      --vscode-pickerGroup-border: var(--bx-border);
      --vscode-editorWidget-border: var(--bx-border);
      --vscode-editorHoverWidget-border: var(--bx-border);
      --vscode-editorSuggestWidget-border: var(--bx-border);
      --vscode-keybindingLabel-border: var(--bx-border);
      --vscode-keybindingLabel-bottomBorder: var(--bx-border);
      --vscode-checkbox-border: var(--bx-border);
      --vscode-diffEditor-border: var(--bx-border);
      --vscode-editorStickyScroll-border: var(--bx-border);
      --vscode-sash-hoverBorder: var(--bx-focus);
      --vscode-list-focusOutline: var(--bx-focus);
      --vscode-inputOption-activeBorder: var(--bx-focus);
      --vscode-input-background: var(--bx-control-bg);
      --vscode-input-foreground: var(--bx-control-fg);
      --vscode-input-border: var(--bx-control-border);
      --vscode-textLink-foreground: var(--bx-accent);
      --vscode-textLink-activeForeground: var(--bx-accent);
      --vscode-editorLink-activeForeground: var(--bx-code-fg);
      --vscode-errorForeground: var(--bx-danger);
      --vscode-editorError-foreground: var(--bx-danger);
      --vscode-problemsErrorIcon-foreground: var(--bx-danger);
      --vscode-inputValidation-errorBorder: var(--bx-danger);
      --vscode-editorWarning-foreground: var(--bx-warn);
      --vscode-problemsWarningIcon-foreground: var(--bx-warn);
      --vscode-inputValidation-warningBorder: var(--bx-warn);
      --vscode-editorUnicodeHighlight-border: var(--bx-warn);
      --vscode-editorInfo-foreground: var(--bx-info);
      --vscode-problemsInfoIcon-foreground: var(--bx-info);
      --vscode-inputValidation-infoBorder: var(--bx-info);
      --vscode-editorStickyScroll-background: var(--bx-code-bg);
      --vscode-editorStickyScrollGutter-background: var(--bx-code-bg);
      --vscode-editorStickyScrollHover-background: color-mix(in srgb, var(--bx-code-fg) 12%, var(--bx-code-bg));
      --vscode-scrollbar-shadow: transparent;
      --vscode-editorStickyScroll-shadow: transparent;
      /* A mark on a word is a line around it: a ground under it would take contrast from the code. */
      --vscode-editor-selectionHighlightBackground: transparent;
      --vscode-editor-wordHighlightBackground: transparent;
      --vscode-editor-wordHighlightStrongBackground: transparent;
      --vscode-editor-wordHighlightTextBackground: transparent;
      --vscode-editor-findMatchHighlightBackground: transparent;
      --vscode-editorBracketMatch-background: transparent;
      --vscode-editor-rangeHighlightBackground: transparent;
      --vscode-editor-selectionHighlightBorder: var(--bx-code-muted);
      --vscode-editor-wordHighlightBorder: var(--bx-code-muted);
      --vscode-editor-wordHighlightStrongBorder: var(--bx-code-muted);
      --vscode-editor-wordHighlightTextBorder: var(--bx-code-muted);
      --vscode-editorBracketMatch-border: var(--bx-code-muted);
      --vscode-editor-findMatchBackground: var(--bx-code-selection);
      --vscode-editor-findMatchBorder: var(--bx-focus);
      --vscode-editorWhitespace-foreground: var(--bx-code-muted);
      --vscode-editorWordWrapIndicator-foreground: var(--bx-code-muted);
      --vscode-editorGutter-foldingControlForeground: var(--bx-code-muted);
      --vscode-editorRuler-foreground: var(--bx-code-muted);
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
  /** Optional 1-based line to center in view and mark (on the new side in a diff). */
  readonly line = input<number | null>(null);
  /** Optional 1-based column on `line` to reveal and mark. */
  readonly column = input<number | null>(null);
  /** The view's own words, in the host's language; English by default. */
  readonly labels = input<Partial<CodeViewLabels>>({});
  /**
   * F-096-T01: shown beside the selected lines, never over them, with the selection as `$implicit`. Without it nothing
   * shows.
   */
  readonly selectionBar = input<TemplateRef<{ $implicit: CodeSelection }> | null>(null);
  /** The whole text after each edit in an editable view (never for a change of `code`). */
  readonly codeChange = output<string>();
  /** The lines selected now; null when none are any more. While a pointer draws the selection it waits for its end. */
  readonly selectionChange = output<CodeSelection | null>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly loaded = signal<Loaded | null>(null);
  /** Why Monaco did not load, in its own words; null while nothing went wrong. */
  protected readonly error = signal<string | null>(null);
  protected readonly marked = signal<{
    readonly line: number;
    readonly column: number | null;
  } | null>(null);
  protected readonly words = computed(() => ({ ...CODE_VIEW_LABELS, ...this.labels() }));
  protected readonly markedText = computed(() => {
    const at = this.marked();
    if (!at) return '';
    const words = this.words();
    return at.column === null
      ? `${words.markedLine} ${at.line}`
      : `${words.markedLine} ${at.line}, ${words.column} ${at.column}`;
  });

  protected readonly selection = signal<CodeSelection | null>(null);
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');
  /** The side `selection` is on. */
  private selectedIn: MonacoApi.editor.ICodeEditor | null = null;
  /** A pointer that draws a selection is down. */
  private drawing = false;
  /** The bar has the space under the code, which it keeps for as long as these lines are selected. */
  private docked = false;

  private lastRevealed: string | null = null;
  private lastRevealedView: Loaded['view'] | null = null;
  private revealToken = 0;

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
        if (!destroyed) this.error.set((e as Error).message);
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
        this.choose(null, null);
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
    effect(() => {
      const l = this.loaded();
      const rawLine = positiveInt(this.line());
      const rawColumn = positiveInt(this.column());
      this.code();
      this.fileName();
      if (!l) return;
      untracked(() => this.applyLine(l, rawLine, rawColumn));
    });
    const resized = new ResizeObserver(() => this.placeBar());
    afterRenderEffect(() => {
      this.selection();
      this.selectionBar();
      const shown = this.bar().nativeElement.firstElementChild;
      resized.disconnect();
      if (shown) resized.observe(shown);
      this.placeBar();
    });
    this.watchPointer();
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      resized.disconnect();
      this.revealToken++;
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
      // B-118-T01: Linux defaults to 'dimmed', whose colour drops below AA contrast.
      renderFinalNewline: 'on',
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
        side.onDidChangeConfiguration(() => untracked(() => this.nameSides(view)));
      const lineMarks = view.getModifiedEditor().createDecorationsCollection();
      loaded = { monaco, model, original, shape, view, diff, lineMarks };
    } else {
      const shown = shape === 'deleted' ? original! : model;
      const view = monaco.editor.create(this.host, { ...options, model: shown });
      if (shape !== 'file') {
        const marks = view.createDecorationsCollection(wholeFileMarks(shown, shape));
        view.onDidChangeModelContent(() => marks.set(wholeFileMarks(shown, shape)));
      }
      const lineMarks = view.createDecorationsCollection();
      loaded = { monaco, model, original, shape, view, lineMarks };
    }
    this.applyLanguage(loaded);
    this.applyOptions(loaded);
    this.fitWidth(loaded);
    for (const [editor, side] of this.sides(loaded)) {
      editor.onDidChangeCursorSelection(() => this.readSelection(editor, side));
      editor.onDidScrollChange(() => this.placeBar());
      editor.onDidLayoutChange(() => this.placeBar());
    }
    this.host.append(this.bar().nativeElement);
    return loaded;
  }

  private sides(l: Loaded): [MonacoApi.editor.ICodeEditor, CodeSelection['side']][] {
    if ('getModifiedEditor' in l.view)
      return [
        [l.view.getOriginalEditor(), 'before'],
        [l.view.getModifiedEditor(), 'after'],
      ];
    return [[l.view, l.shape === 'added' ? 'after' : l.shape === 'deleted' ? 'before' : undefined]];
  }

  private readSelection(editor: MonacoApi.editor.ICodeEditor, side: CodeSelection['side']): void {
    const lines = this.drawing ? null : selectedLines(editor, side);
    // An older selection of the other side that goes changes nothing.
    if (lines || editor === this.selectedIn) this.choose(lines, editor);
  }

  private choose(lines: CodeSelection | null, editor: MonacoApi.editor.ICodeEditor | null): void {
    const before = this.selection();
    if (JSON.stringify(before) === JSON.stringify(lines)) return;
    // The bar goes, and the focus in it would go to the page.
    if (!lines && this.bar().nativeElement.contains(document.activeElement)) this.focusCode();
    this.selectedIn = lines && editor;
    this.selection.set(lines);
    this.docked = false;
    this.selectionChange.emit(lines);
  }

  private focusCode(): void {
    const l = this.loaded();
    if (l) (this.selectedIn ?? codeSide(l)).focus();
  }

  protected leaveBar(event: Event): void {
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    this.focusCode();
  }

  private watchPointer(): void {
    const inCode = (event: Event) => !this.bar().nativeElement.contains(event.target as Node);
    // On a computer with a touch screen Monaco takes the line of a tap by itself, before the click comes.
    let touched: { editor: MonacoApi.editor.ICodeEditor | null; lines: CodeSelection | null };
    const down = (event: PointerEvent) => {
      this.drawing = event.pointerType !== 'touch' && inCode(event);
      touched = { editor: this.selectedIn, lines: this.selection() };
    };
    const up = () => {
      if (!this.drawing) return;
      this.drawing = false;
      const l = this.loaded();
      // The side that was drawn on has the focus.
      for (const [editor, side] of l ? this.sides(l) : [])
        if (editor.hasTextFocus()) this.readSelection(editor, side);
    };
    // On a phone Monaco selects no lines: a tap on a line's number does, and one on another number extends to it.
    const tap = (event: MouseEvent) => {
      const l = this.loaded();
      if (!l || (event as PointerEvent).pointerType !== 'touch' || !inCode(event)) return;
      for (const [editor] of this.sides(l)) {
        if (!editor.getDomNode()?.contains(event.target as Node)) continue;
        const target = (editor as MonacoApi.editor.IStandaloneCodeEditor).getTargetAtClientPoint(
          event.clientX,
          event.clientY,
        );
        if (target?.type !== l.monaco.editor.MouseTargetType.GUTTER_LINE_NUMBERS) continue;
        const line = target.position.lineNumber;
        const now = editor === touched.editor ? touched.lines : null;
        const inside = now && line >= now.firstLine && line <= now.lastLine;
        const first = now && !inside ? Math.min(line, now.firstLine) : line;
        const last = now && !inside ? Math.max(line, now.lastLine) : line;
        const end = editor.getModel()!.getLineMaxColumn(last);
        // An empty line is selected only with its end.
        const range = end > 1 ? ([last, end] as const) : ([last + 1, 1] as const);
        editor.setSelection(new l.monaco.Range(first, 1, ...range));
      }
    };
    const { host } = this;
    host.addEventListener('pointerdown', down, { capture: true });
    host.addEventListener('click', tap);
    const ends = ['pointerup', 'pointercancel'] as const;
    for (const end of ends) document.addEventListener(end, up);
    inject(DestroyRef).onDestroy(() => {
      for (const end of ends) document.removeEventListener(end, up);
    });
  }

  /** Under the selected lines, else over them, else in the space under the code, which gets smaller for it. */
  private placeBar(): void {
    const bar = this.bar().nativeElement.firstElementChild as HTMLElement | null;
    const lines = this.selection();
    const editor = this.selectedIn;
    const { host } = this;
    if (bar && lines && editor) {
      const top = editor.getTopForLineNumber(lines.firstLine) - editor.getScrollTop();
      const bottom = editor.getBottomForLineNumber(lines.lastLine) - editor.getScrollTop();
      const height = bar.offsetHeight;
      const under = Math.max(0, bottom);
      const over = Math.min(top, host.clientHeight) - height;
      if (under + height > host.clientHeight && over < 0) this.docked = true;
      if (!this.docked)
        bar.style.insetBlockStart = `${under + height <= host.clientHeight ? under : over}px`;
      const left =
        editor.getDomNode()!.getBoundingClientRect().left -
        host.getBoundingClientRect().left +
        editor.getLayoutInfo().contentLeft;
      bar.style.insetInlineStart = `${Math.max(0, Math.min(left, host.clientWidth - bar.offsetWidth))}px`;
      if (this.docked) {
        bar.style.insetBlock = 'auto 0';
        host.style.paddingBlockEnd = `${height}px`;
        host.style.minBlockSize = `${height + CODE_LEFT_PX}px`;
        return;
      }
    }
    host.style.paddingBlockEnd = '';
    host.style.minBlockSize = '';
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
  private nameSides(diff: MonacoApi.editor.IStandaloneDiffEditor): void {
    const label = this.label();
    const words = this.words();
    for (const [side, ariaLabel] of [
      [diff.getOriginalEditor(), `${label}, ${words.before}`],
      [diff.getModifiedEditor(), `${label}, ${words.after}`],
    ] as const)
      if (side.getRawOptions().ariaLabel !== ariaLabel) side.updateOptions({ ariaLabel });
  }

  private applyLanguage(l: Loaded): void {
    const language = languageFor(this.fileName(), l.monaco.languages.getLanguages());
    for (const m of [l.model, l.original]) if (m) l.monaco.editor.setModelLanguage(m, language);
  }

  private applyOptions(l: Loaded): void {
    const readOnly = !this.editable();
    if ('getModifiedEditor' in l.view) {
      l.view.updateOptions({ readOnly, renderSideBySide: this.diffLayout() !== 'inline' });
      l.view.getModifiedEditor().updateOptions({ tabFocusMode: readOnly });
      this.nameSides(l.view);
      return;
    }
    const words = this.words();
    const side = { file: '', diff: '', added: words.newFile, deleted: words.deletedFile }[l.shape];
    const ariaLabel = side ? `${this.label()}, ${side}` : this.label();
    l.view.updateOptions({ readOnly, ariaLabel, tabFocusMode: readOnly });
  }

  private applyLine(l: Loaded, rawLine: number | null, rawColumn: number | null): void {
    if (rawLine === null) {
      l.lineMarks.clear();
      if (this.marked() !== null) this.marked.set(null);
      this.lastRevealed = null;
      this.lastRevealedView = null;
      this.revealToken++;
      return;
    }
    const editor = codeSide(l);
    const model = editor.getModel();
    if (!model) return;
    const line = Math.min(rawLine, model.getLineCount());
    const maxColumn = model.getLineMaxColumn(line);
    const column = rawColumn === null ? null : Math.min(rawColumn, maxColumn);
    l.lineMarks.set(
      markedLineDecorations(
        line,
        column,
        maxColumn,
        l.monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
      ),
    );
    const prev = this.marked();
    if (prev?.line !== line || prev?.column !== column) this.marked.set({ line, column });
    // A text that comes after its line, or another file at the same line, is a new place to go to.
    const late = rawLine > model.getLineCount();
    const key = JSON.stringify([this.fileName(), rawLine, rawColumn, late]);
    if (this.lastRevealed === key && this.lastRevealedView === l.view) return;
    this.lastRevealed = key;
    this.lastRevealedView = l.view;
    const token = ++this.revealToken;
    const reveal = () => {
      if (column === null) editor.revealLineInCenter(line, l.monaco.editor.ScrollType.Immediate);
      else
        editor.revealPositionInCenter(
          { lineNumber: line, column },
          l.monaco.editor.ScrollType.Immediate,
        );
    };
    reveal();
    if (l.diff) {
      void l.diff
        .waitForDiff()
        .then(() => {
          if (this.loaded() === l && this.revealToken === token) reveal();
        })
        .catch(() => undefined);
    }
  }
}
