#!/usr/bin/env node
// Every production dependency carries a licence on the allow-list in docs/licences.json (F-012-T01).
// The production tree is the lock file's entries without npm's dev-only flag (`dev: true`): the
// `npm ls --omit=dev` equivalent, transitive dependencies included. Each licence is the SPDX `license`
// field of the installed package's package.json; a missing one is unknown and fails.
// An `OR` expression passes when any side is allowed; any other expression must match the allow-list
// exactly. A package listed under `exceptions` with a reason passes without an allowed licence.
// Usage: node tools/check-licences.mjs   (from the repository root; npm run check:licences)
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Whether an SPDX licence expression is allowed: any side of an `OR` may match the allow-list. */
export function licenceAllowed(expression, allowed) {
  if (typeof expression !== 'string' || !expression.trim()) return false;
  const sides = expression
    .trim()
    .replace(/^\((.*)\)$/, '$1')
    .split(/\s+OR\s+/);
  return sides.some((side) => allowed.includes(side.trim()));
}

/** The problems with the production licences of the repository at `root`; empty when all are allowed. */
export function licenceErrors(root) {
  const lockPath = join(root, 'package-lock.json');
  if (!existsSync(lockPath)) return ['package-lock.json is missing: run npm ci.'];
  const listPath = join(root, 'docs/licences.json');
  if (!existsSync(listPath)) return ['docs/licences.json (the licence allow-list) is missing.'];
  const { allowed, exceptions } = JSON.parse(readFileSync(listPath, 'utf8'));
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
  const errors = [];
  for (const [key, entry] of Object.entries(lock.packages ?? {})) {
    if (!key || entry.dev) continue; // the workspace itself and dev-only packages are not production dependencies
    const name = key.split('node_modules/').pop();
    const reason = exceptions?.[name];
    if (typeof reason === 'string' && reason.trim()) continue; // a recorded exception, with its reason
    const manifest = join(root, key, 'package.json');
    if (!existsSync(manifest)) {
      errors.push(`${name} is not installed (${key}): run npm ci.`);
      continue;
    }
    const licence = JSON.parse(readFileSync(manifest, 'utf8')).license;
    if (typeof licence !== 'string' || !licence.trim())
      errors.push(`${name} has no SPDX licence (unknown).`);
    else if (!licenceAllowed(licence, allowed))
      errors.push(`${name}: licence "${licence}" is not in docs/licences.json.`);
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = licenceErrors(process.cwd());
  for (const e of errors) console.error(`✖ ${e}`);
  if (errors.length) {
    console.error(
      'Allow only licences in docs/licences.json, or record an exception there with its reason (F-012).',
    );
    process.exit(1);
  }
  console.log('Every production dependency has an allowed licence.');
}
