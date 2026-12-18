// A consumer's build of the packed library (PR #416): after `ng build bricks`, packs dist/bricks, unpacks it into a
// temporary project and bundles with esbuild. Without @xterm installed, `@voidbrain/bricks/components` must bundle
// (xterm is an optional peer); with it, `@voidbrain/bricks/terminal` must bundle too. Angular, rxjs and tslib stay
// external, so nothing is downloaded and only the temporary project's node_modules is searched.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';

const root = resolve(import.meta.dirname, '..');
const work = mkdtempSync(join(tmpdir(), 'bricks-consumer-'));

async function bundle(source) {
  await build({
    stdin: { contents: source, resolveDir: work, loader: 'js' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    logLevel: 'silent',
    external: ['@angular/*', 'rxjs', 'rxjs/*', 'tslib'],
  });
}

let failed = false;
async function step(name, source) {
  try {
    await bundle(source);
    console.log(`ok: ${name}`);
  } catch (error) {
    failed = true;
    console.error(`FAIL: ${name}\n${error.message}`);
  }
}

try {
  execFileSync('npm', ['pack', join(root, 'dist', 'bricks'), '--pack-destination', work, '--silent'], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  const tarball = readdirSync(work).find((f) => f.endsWith('.tgz'));
  const target = join(work, 'node_modules', '@voidbrain', 'bricks');
  mkdirSync(target, { recursive: true });
  execFileSync('tar', ['-xzf', join(work, tarball), '-C', target, '--strip-components=1']);

  await step(
    'a project without @xterm bundles @voidbrain/bricks/components',
    `import { BxButton } from '@voidbrain/bricks/components'; console.log(BxButton);`,
  );

  cpSync(join(root, 'node_modules', '@xterm'), join(work, 'node_modules', '@xterm'), {
    recursive: true,
  });
  await step(
    'a project with @xterm bundles @voidbrain/bricks/terminal',
    `import { BxTerminal } from '@voidbrain/bricks/terminal'; console.log(BxTerminal);`,
  );
} finally {
  rmSync(work, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
