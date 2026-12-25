/*
 * Bricks as an installed app (F-088-T01), per NERV's app contract (nerv:F-265-T02): a built copy of the catalogue in
 * ~/.bricks that launchd starts on demand, without a terminal, npm or this checkout.
 */
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

export const APP_LABEL = 'com.voidbrain.bricks';
export const APP_PORT = 4360;

const PROGRAM = 'serve.mjs';

const pathsOf = (home) => {
  const base = join(home, '.bricks');
  return {
    base,
    first: join(base, 'app'),
    versions: join(base, 'versions'),
    // Only ever names a version that has answered, so a killed install changes nothing.
    agent: join(base, 'agent.plist'),
    // The version an install is trying.
    trial: join(base, 'agent.trial.plist'),
  };
};

const escapeXml = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const labelOf = (label) => `<key>Label</key><string>${escapeXml(label)}</string>`;

// Finder's file, or a launchd file a kill left half-written.
const isLitter = (name) =>
  name === '.DS_Store' || /^agent\.(?:trial\.)?plist\.\d+\.tmp$/.test(name);
const namesIn = (folder) =>
  existsSync(folder) ? readdirSync(folder).filter((name) => !isLitter(name)) : [];

const appFile = (version) => {
  const path = join(version, 'app.json');
  if (!lstatSync(path).isFile()) throw new Error('app.json is not a regular file');
  return JSON.parse(readFileSync(path, 'utf8'));
};

// The app's own folder that a launchd file runs from; undefined when it runs something else.
function versionIn(home, agent) {
  const { first, versions } = pathsOf(home);
  const text = readFileSync(agent, 'utf8');
  const commit = /\/versions\/([0-9a-f]{40})\/serve\.mjs</.exec(text)?.[1];
  const folder = commit ? join(versions, commit) : first;
  return text.includes(`<string>${escapeXml(join(folder, PROGRAM))}</string>`) ? folder : undefined;
}

// Something in ~/.bricks that is not this app's, or undefined. Checked before any write or delete.
// A copy is proven by its own app.json, or by this app's launchd file running from it; place alone proves nothing.
function foreign({ home, label }) {
  const { base, first, versions, agent, trial } = pathsOf(home);
  // lstat: a symlink is neither a file nor a folder here, whatever it leads to.
  const isFolder = (path) => lstatSync(path).isDirectory();
  if (lstatSync(base, { throwIfNoEntry: false })?.isDirectory() === false) return base;
  const isAgent = (path) =>
    lstatSync(path).isFile() && readFileSync(path, 'utf8').includes(labelOf(label));
  const runs = [agent, trial]
    .filter((path) => existsSync(path) && isAgent(path))
    .map((path) => versionIn(home, path));
  const isCopy = (folder) => {
    if (!isFolder(folder)) return false;
    if (runs.includes(folder) || readdirSync(folder).length === 0) return true;
    try {
      return appFile(folder).id === 'bricks';
    } catch {
      return false;
    }
  };
  const isOurs = (name) => {
    const path = join(base, name);
    if (path === agent || path === trial) return isAgent(path);
    if (path === first || path === `${first}.new`) return isCopy(path);
    if (!isFolder(path)) return false;
    if (path === versions)
      return namesIn(path).every(
        (commit) => /^[0-9a-f]{40}(?:\.new)?$/.test(commit) && isCopy(join(path, commit)),
      );
    return (
      name === 'logs' &&
      namesIn(path).every((log) => log === 'app.log' && lstatSync(join(path, log)).isFile())
    );
  };
  const name = namesIn(base).find((entry) => !isOurs(entry));
  return name && join(base, name);
}

function refuseForeign(options) {
  const { base } = pathsOf(options.home);
  const path = foreign(options);
  if (path) throw new Error(`${base} exists and is not this app's: look at ${path} first`);
}

/** Writes beside the target and renames, so a kill never leaves half a file under its name. */
function writeAtomic(file, text) {
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, text);
  renameSync(temp, file);
}

// Homebrew removes Cellar/node/<version> on upgrade; its opt/node link moves to the new one.
function stableNode(node) {
  const link = node.replace(/\/Cellar\/([^/]+)\/[^/]+\/bin\/node$/, '/opt/$1/bin/node');
  return existsSync(link) ? link : node;
}

function agentOf(options, version) {
  const { base } = pathsOf(options.home);
  const text = (value) => `<string>${escapeXml(value)}</string>`;
  const env = {
    BRICKS_PAGE: join(version, 'page'),
    BRICKS_PORT: String(options.port),
  };
  const variables = Object.entries(env).map(([key, value]) => `<key>${key}</key>${text(value)}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  ${labelOf(options.label)}
  <key>ProgramArguments</key><array>${text(stableNode(options.node))}${text(join(version, PROGRAM))}</array>
  <key>WorkingDirectory</key>${text(base)}
  <key>EnvironmentVariables</key><dict>${variables.join('')}</dict>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key>${text(join(base, 'logs/app.log'))}
  <key>StandardErrorPath</key>${text(join(base, 'logs/app.log'))}
</dict></plist>
`;
}

function currentVersion(home) {
  const { agent } = pathsOf(home);
  return existsSync(agent) ? versionIn(home, agent) : undefined;
}

// app.json goes last, so a copy half deleted by a kill still says whose it is.
function removeCopy(folder) {
  if (!existsSync(folder)) return;
  for (const name of readdirSync(folder))
    if (name !== 'app.json') rmSync(join(folder, name), { recursive: true, force: true });
  rmSync(folder, { recursive: true });
}

function isComplete(version) {
  try {
    return (
      typeof appFile(version).source.commit === 'string' &&
      existsSync(join(version, PROGRAM)) &&
      existsSync(join(version, 'page/index.html'))
    );
  } catch {
    return false;
  }
}

function copy({ repo, port }, folder, commit) {
  const next = `${folder}.new`;
  removeCopy(next);
  mkdirSync(next, { recursive: true });
  const { version } = JSON.parse(readFileSync(join(repo, 'projects/bricks/package.json'), 'utf8'));
  const app = {
    contract: 1,
    id: 'bricks',
    name: 'Bricks',
    icon: '🧱',
    what: {
      en: 'UI components and themes catalogue',
      it: 'Catalogo di componenti e temi UI',
    },
    version,
    source: { checkout: repo, commit },
    address: `http://127.0.0.1:${port}`,
    runs: 'on-demand',
    data: 'own',
  };
  // First: it says whose folder this is if the copy is killed.
  writeFileSync(join(next, 'app.json'), `${JSON.stringify(app, null, 2)}\n`);
  cpSync(join(repo, 'tools/app-serve.mjs'), join(next, PROGRAM));
  cpSync(join(repo, 'dist/catalogue/browser'), join(next, 'page'), { recursive: true });
  removeCopy(folder);
  renameSync(next, folder);
}

const target = (label) => `gui/${process.getuid()}/${label}`;
const isLoaded = ({ run, label }) => run('launchctl', ['print', target(label)]).status === 0;

const portFree = (port) =>
  new Promise((resolve) => {
    const probe = createServer();
    probe.once('error', () => resolve(false));
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)));
  });

/** Another program holds the port: nothing is loaded into launchd then, because it could not listen. */
async function refuseTakenPort(options) {
  if (!isLoaded(options) && !(await portFree(options.port)))
    throw new Error(`port ${options.port} is used by another program`);
}

async function answers(port, version) {
  try {
    const reply = await globalThis.fetch(`http://127.0.0.1:${port}/app/health`, {
      signal: globalThis.AbortSignal.timeout(2000),
    });
    const health = await reply.json();
    return health.app === 'bricks' && health.version === version;
  } catch {
    return false;
  }
}

// launchd answers before a change finishes, so each result is waited for.
async function eventually({ patienceMs }, attempt, failure) {
  const end = Date.now() + patienceMs;
  while (!(await attempt())) {
    if (Date.now() > end) throw new Error(failure);
    await wait(100);
  }
}

export async function stop(options) {
  if (!isLoaded(options)) return;
  options.run('launchctl', ['bootout', target(options.label)]);
  await eventually(options, () => !isLoaded(options), `launchd did not stop ${options.label}`);
  await eventually(options, () => portFree(options.port), `port ${options.port} still answers`);
}

export async function start(options) {
  const version = currentVersion(options.home);
  if (!version) throw new Error('Bricks is not installed');
  if (!isComplete(version)) throw new Error('The installed copy is not complete: install it again');
  await startFrom(options, pathsOf(options.home).agent, version);
}

async function startFrom(options, agent, version) {
  const { base } = pathsOf(options.home);
  // An app that ended by itself stays loaded without a process.
  if (!(await answers(options.port, appFile(version).version))) await stop(options);
  await refuseTakenPort(options);
  if (!isLoaded(options)) options.run('launchctl', ['bootstrap', `gui/${process.getuid()}`, agent]);
  const failure = `Bricks did not answer on port ${options.port}; what went wrong: ${join(base, 'logs/app.log')}`;
  await eventually(options, () => answers(options.port, appFile(version).version), failure);
}

async function check(options) {
  const { repo, run } = options;
  refuseForeign(options);
  // The copy names its commit, so it is made from that commit only.
  if (run('git', ['status', '--porcelain'], repo).stdout.trim() !== '')
    throw new Error(`${repo} has changes that are not committed`);
  const commit = run('git', ['rev-parse', 'HEAD'], repo).stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`${repo} is not a Git checkout`);
  await refuseTakenPort(options);
  return commit;
}

/** Installs Bricks, or updates it to this checkout. A version that does not answer is taken away again. */
export async function install(options) {
  const paths = pathsOf(options.home);
  const commit = await check(options);
  const installed = currentVersion(options.home);
  const old = installed && isComplete(installed) ? installed : undefined;
  const same = old !== undefined && appFile(old).source.commit === commit;
  const next = same ? old : old ? join(paths.versions, commit) : paths.first;
  if (!same && options.run('npm', ['run', 'build'], options.repo).status !== 0)
    throw new Error('npm run build failed');
  mkdirSync(paths.base, { recursive: true, mode: 0o700 });
  // First of all, so whatever a kill leaves here is known as this app's.
  writeAtomic(paths.trial, agentOf(options, next));
  mkdirSync(join(paths.base, 'logs'), { recursive: true, mode: 0o700 });
  if (!same) copy(options, next, commit);

  const oldAgent = old && readFileSync(paths.agent, 'utf8');
  const wasRunning = isLoaded(options);
  try {
    await stop(options);
    await startFrom(options, paths.trial, next);
    renameSync(paths.trial, paths.agent);
    // Once more if it stays on, so launchd has it from the file that stays.
    await stop(options);
    if (!old || wasRunning) await start(options);
  } catch (error) {
    // The files first: the port may belong to another program by now, and then neither stop nor start succeeds.
    if (oldAgent) writeAtomic(paths.agent, oldAgent);
    else rmSync(paths.agent, { force: true });
    let now = oldAgent
      ? 'The version before is installed again, and off as it was'
      : 'Nothing is installed';
    try {
      await stop(options);
      if (oldAgent && wasRunning) {
        await start(options);
        now = 'The version before runs again';
      }
    } catch (failure) {
      if (oldAgent && wasRunning)
        now = `The version before is installed again, but does not run: ${failure.message}`;
    }
    if (!same) removeCopy(next);
    rmSync(paths.trial, { force: true });
    throw new Error(`${error.message}. ${now}.`, { cause: error });
  }
  // The version before stays beside the new one; older ones go.
  if (!same)
    for (const folder of [paths.first, ...versionFolders(paths.versions)])
      if (folder !== next && folder !== old) removeCopy(folder);
  return { version: appFile(next).version, running: !old || wasRunning };
}

const versionFolders = (versions) => namesIn(versions).map((name) => join(versions, name));

/** Stops Bricks and removes its copy, its launchd file and its log. */
export async function uninstall(options) {
  const { base, first, versions, agent, trial } = pathsOf(options.home);
  refuseForeign(options);
  await stop(options);
  if (!existsSync(base)) return;
  // The launchd file first: should this end halfway, nothing starts a copy that is half gone.
  for (const file of [agent, trial]) rmSync(file, { force: true });
  for (const folder of [first, `${first}.new`, ...versionFolders(versions)]) removeCopy(folder);
  for (const name of ['versions', 'logs'])
    rmSync(join(base, name), { recursive: true, force: true });
  for (const name of readdirSync(base)) rmSync(join(base, name));
  rmdirSync(base);
}
