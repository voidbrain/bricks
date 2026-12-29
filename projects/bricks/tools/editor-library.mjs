#!/usr/bin/env node
// monaco-editor carries its own copy of DOMPurify inside its files, so a newer DOMPurify in the project does not reach
// it. This puts the project's DOMPurify in the place of that copy. Run it before every build, start and test that
// loads the editor: `node node_modules/@voidbrain/bricks/tools/editor-library.mjs [project folder]`.
// `--check <built folder>` instead reads the built files and fails when one carries another version.
// It can go when a monaco-editor release brings DOMPurify 3.5.0 or newer by itself.
import { readdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const INNER = 'node_modules/monaco-editor/esm/vs/base/browser/dompurify/dompurify.js';
const OURS = 'node_modules/dompurify/dist/purify.es.mjs';
const SHAPE = /export \{ purify_default as default \};/;
/** The version a source names in its licence line. */
const versions = (text) => [...text.matchAll(/@license DOMPurify (\d+\.\d+\.\d+)/g)].map((m) => m[1]);
// Builds may leave the licence lines out, but not what the library sets on itself: `x.version="3.5.1",x.removed=[]`.
const BUILT = /\b([\w$]+)\.version\s*=\s*["'`](\d+\.\d+\.\d+)["'`]\s*[,;]\s*\1\.removed\s*=\s*\[\]/g;

/** Puts the project's DOMPurify inside the editor; resolves to { from, to }. */
export function replaceInner(root) {
  const inner = join(root, INNER);
  const old = readFileSync(inner, 'utf8');
  const text = readFileSync(join(root, OURS), 'utf8').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n');
  const [from] = versions(old);
  const [to] = versions(text);
  if (!from || !to || !SHAPE.test(old) || !SHAPE.test(text))
    throw new Error("The editor's DOMPurify or the project's has another form now: look before replacing it.");
  if (old !== text) {
    // A new file, never a write into the old one: with a linked install that file can belong to other projects too.
    writeFileSync(`${inner}.new`, text);
    renameSync(`${inner}.new`, inner);
  }
  return { from, to };
}

/** The built files that carry DOMPurify: [{ file, version }]. */
export function carried(built) {
  return readdirSync(built, { recursive: true })
    .filter((file) => /\.m?js$/.test(file))
    .flatMap((file) => [...readFileSync(join(built, file), 'utf8').matchAll(BUILT)].map((m) => ({ file, version: m[2] })));
}

const isMain = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (isMain()) {
  const args = process.argv.slice(2);
  const check = args[0] === '--check';
  const root = process.cwd();
  if (!check) {
    const { from, to } = replaceInner(resolve(args[0] ?? '.'));
    console.log(`The editor uses DOMPurify ${to}${from === to ? '' : ` (it came with ${from})`}.`);
  } else {
    const [want] = versions(readFileSync(join(root, OURS), 'utf8'));
    const found = carried(resolve(args[1]));
    const wrong = found.filter((f) => f.version !== want);
    // None at all means that the library writes itself another way, or the editor is gone, and then this check sees nothing.
    if (!found.length || wrong.length) {
      const what = wrong.map((f) => `${f.file} carries ${f.version}`).join('; ') || 'no built file names DOMPurify';
      console.error(`! DOMPurify ${want} is expected in the build: ${what}. Run tools/editor-library.mjs before it.`);
      process.exit(1);
    }
    console.log(`The build carries only DOMPurify ${want}.`);
  }
}
