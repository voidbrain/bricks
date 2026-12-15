import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  BX_MONACO,
  BxCodeView,
  codeLanguage,
  type MonacoApi,
  type MonacoEditor,
  type MonacoModel,
} from './code-view';

/** A stand-in for Monaco: records what the component asks of it. */
function fakeMonaco() {
  const log: { kind: string; options: Record<string, unknown> }[] = [];
  const themes: string[] = [];
  /** A diff side: Monaco's own editor, whose options the diff editor rewrites (and whose name it clears). */
  const side = () => {
    const options: Record<string, unknown> = {};
    const listeners: (() => void)[] = [];
    return {
      options,
      getRawOptions: () => options,
      updateOptions: (o: Record<string, unknown>) => {
        Object.assign(options, o);
        listeners.forEach((l) => l());
      },
      onDidChangeConfiguration: (l: () => void) => {
        listeners.push(l);
        return { dispose: () => undefined };
      },
    };
  };
  const sides = { original: side(), modified: side() };
  const models: (MonacoModel & { language: string; listeners: (() => void)[] })[] = [];
  const model = (
    text: string,
    language = '',
  ): MonacoModel & { language: string; listeners: (() => void)[] } => {
    let value = text;
    const m = {
      language,
      listeners: [] as (() => void)[],
      getValue: () => value,
      setValue: (v: string) => {
        value = v;
        m.listeners.forEach((l) => l());
      },
      onDidChangeContent: (l: () => void) => {
        m.listeners.push(l);
        return { dispose: () => undefined };
      },
      dispose: () => undefined,
    };
    models.push(m);
    return m;
  };
  const editor = (options: Record<string, unknown>): MonacoEditor => ({
    updateOptions: (o) => Object.assign(options, o),
    dispose: () => undefined,
  });
  const api: MonacoApi = {
    editor: {
      create: (_el, options) => {
        log.push({ kind: 'editor', options });
        return editor(options);
      },
      createDiffEditor: (_el, options) => {
        log.push({ kind: 'diff', options });
        return {
          ...editor(options),
          setModel: (pair) => Object.assign(options, { pair }),
          getOriginalEditor: () => sides.original,
          getModifiedEditor: () => sides.modified,
        };
      },
      createModel: (text, language) => model(text, language),
      defineTheme: (name) => themes.push(name),
    },
  };
  return { api, log, themes, models, sides };
}

@Component({
  imports: [BxCodeView],
  template: `
    <bx-code-view
      label="main.ts"
      fileName="src/main.ts"
      [editable]="editable()"
      [original]="original()"
      [(value)]="value"
    />
  `,
})
class Host {
  readonly value = signal('const a = 1;\n');
  readonly original = signal<string | undefined>(undefined);
  readonly editable = signal(false);
}

async function mount(monaco: MonacoApi | Promise<MonacoApi>) {
  TestBed.configureTestingModule({
    providers: [{ provide: BX_MONACO, useValue: () => Promise.resolve(monaco) }],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((r) => setTimeout(r));
  fixture.detectChanges();
  return fixture;
}

describe('codeLanguage (F-006-T11)', () => {
  it('reads the language from the file name, plain text when unknown', () => {
    expect(codeLanguage('src/app/main.ts')).toBe('typescript');
    expect(codeLanguage('tools/build.MJS')).toBe('javascript');
    expect(codeLanguage('package.json')).toBe('json');
    expect(codeLanguage('docs/README.md')).toBe('markdown');
    expect(codeLanguage('styles.css')).toBe('css');
    expect(codeLanguage('scripts/run.sh')).toBe('shell');
    expect(codeLanguage('ci.yml')).toBe('yaml');
    expect(codeLanguage('Dockerfile')).toBe('dockerfile');
    expect(codeLanguage('notes.txt')).toBe('plaintext');
    expect(codeLanguage('')).toBe('plaintext');
  });
});

describe('BxCodeView (F-006-T11)', () => {
  it('shows the text as plain code until the editor loads, named by its label', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: BX_MONACO, useValue: () => new Promise(() => undefined) }],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    const region = el.querySelector('[role="region"]');
    expect(region?.getAttribute('aria-label')).toBe('main.ts');
    expect(el.querySelector('pre')?.textContent).toBe('const a = 1;\n');
  });

  it('opens a read-only editor in the file’s language with the theme colours and its label', async () => {
    const fake = fakeMonaco();
    const fixture = await mount(fake.api);
    expect(fake.log).toHaveLength(1);
    expect(fake.log[0].kind).toBe('editor');
    expect(fake.log[0].options).toMatchObject({
      readOnly: true,
      ariaLabel: 'main.ts',
      theme: 'bx',
      tabFocusMode: true,
    });
    expect(fake.models[0].language).toBe('typescript');
    expect(fake.themes).toContain('bx');
    expect((fixture.nativeElement as HTMLElement).querySelector('pre')).toBeNull();
  });

  it('when editable, reports each change through value and takes the host’s new text', async () => {
    const fake = fakeMonaco();
    const fixture = await mount(fake.api);
    const host = fixture.componentInstance;
    host.editable.set(true);
    fixture.detectChanges();
    expect(fake.log[0].options['readOnly']).toBe(false);
    fake.models[0].setValue('const a = 2;\n');
    expect(host.value()).toBe('const a = 2;\n');
    host.value.set('let b;\n');
    fixture.detectChanges();
    expect(fake.models[0].getValue()).toBe('let b;\n');
  });

  it('shows a diff of original and value side by side when original is set', async () => {
    const fake = fakeMonaco();
    const fixture = await mount(fake.api);
    fixture.componentInstance.original.set('const a = 0;\n');
    fixture.detectChanges();
    await fixture.whenStable();
    const diff = fake.log.find((l) => l.kind === 'diff');
    expect(diff?.options).toMatchObject({
      renderSideBySide: true,
      originalAriaLabel: 'main.ts, before',
      modifiedAriaLabel: 'main.ts, after',
    });
    const pair = diff?.options['pair'] as { original: MonacoModel; modified: MonacoModel };
    expect(pair.original.getValue()).toBe('const a = 0;\n');
    expect(pair.modified.getValue()).toBe('const a = 1;\n');
  });

  it('keeps both diff sides named when Monaco clears their names (axe aria-input-field-name)', async () => {
    const fake = fakeMonaco();
    const fixture = await mount(fake.api);
    fixture.componentInstance.original.set('const a = 0;\n');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fake.sides.original.options['ariaLabel']).toBe('main.ts, before');
    expect(fake.sides.modified.options['ariaLabel']).toBe('main.ts, after');
    // Monaco's diff editor rewrites each side's options and leaves ariaLabel empty when its pass carries no name.
    fake.sides.original.updateOptions({ ariaLabel: '' });
    fake.sides.modified.updateOptions({ ariaLabel: '' });
    expect(fake.sides.original.options['ariaLabel']).toBe('main.ts, before');
    expect(fake.sides.modified.options['ariaLabel']).toBe('main.ts, after');
  });

  it('says so in an alert when the editor cannot load, and keeps the plain code', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: BX_MONACO, useValue: () => Promise.reject(new Error('offline')) }],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('could not load');
    expect(el.querySelector('pre')?.textContent).toBe('const a = 1;\n');
  });
});
