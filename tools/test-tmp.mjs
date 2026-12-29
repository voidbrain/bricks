// B-125-T01: gives the process one temporary folder of its own and removes it, with all it holds, when the process
// ends, also after a failed test. `npm run test:tools` loads it with --import; `node --test` passes that on to the
// process of each test file, whose folder is made inside the run's own. A test file run alone needs the flag too:
//   node --import ./tools/test-tmp.mjs --test tools/<name>.test.mjs
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'bricks-'));
process.env.TMPDIR = dir;
process.on('exit', () => rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
