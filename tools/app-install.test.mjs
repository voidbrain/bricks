/*
 * The installed app (F-088-T01): install, start, stop and uninstall with a stand-in launchctl and a scratch home. The
 * stand-in starts the program the launchd file names, with nothing from this shell, as launchd does.
 */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { install, start, stop, uninstall } from './app-install.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE_SERVER = 'tools/app-serve.mjs';
const [FIRST, SECOND, THIRD] = ['1', '2', '3'].map((digit) => digit.repeat(40));

async function freePort() {
  const probe = createServer();
  await new Promise((done) => probe.listen(0, '127.0.0.1', done));
  const { port } = probe.address();
  await new Promise((done) => probe.close(done));
  return port;
}

function setVersion(repo, version) {
  mkdirSync(join(repo, 'projects/bricks'), { recursive: true });
  writeFileSync(join(repo, 'projects/bricks/package.json'), JSON.stringify({ version }));
}

async function scratch(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'bricks app & co ')));
  const repo = join(dir, 'checkout');
  mkdirSync(join(repo, 'tools'), { recursive: true });
  cpSync(join(ROOT, SOURCE_SERVER), join(repo, SOURCE_SERVER));
  setVersion(repo, '1.2.3');
  mkdirSync(join(repo, 'dist/catalogue/browser'), { recursive: true });
  writeFileSync(join(repo, 'dist/catalogue/browser/index.html'), '<title>Bricks</title>');

  const mac = {
    commit: FIRST,
    dirty: '',
    builds: 0,
    child: undefined,
    ended: undefined,
    lateMs: 0,
    calls: [],
  };
  const strings = (xml) =>
    [...xml.matchAll(/<string>(.*?)<\/string>/g)].map((m) => m[1].replaceAll('&amp;', '&'));
  const run = (command, args) => {
    mac.calls.push([command, ...args].join(' '));
    if (command === 'npm') mac.builds += 1;
    if (command === 'git')
      return { status: 0, stdout: args[0] === 'status' ? mac.dirty : `${mac.commit}\n` };
    if (command !== 'launchctl') return { status: 0, stdout: '' };
    if (args[0] === 'print') return { status: mac.child ? 0 : 113, stdout: '' };
    if (args[0] === 'bootout') {
      const { child, lateMs } = mac;
      const gone = () => {
        if (mac.child === child) mac.child = undefined;
      };
      if (!child || child.exitCode !== null || child.signalCode !== null) gone();
      else {
        mac.ended = new Promise((done) => child.once('exit', done)).then(gone);
        if (lateMs) globalThis.setTimeout(() => child.kill(), lateMs);
        else child.kill();
      }
      return { status: 0, stdout: '' };
    }
    const plist = readFileSync(args[2], 'utf8');
    const part = (key, tag) =>
      new RegExp(`<key>${key}</key>\\s*<${tag}>([\\s\\S]*?)</${tag}>`).exec(plist)[1];
    const [node, ...program] = strings(part('ProgramArguments', 'array'));
    const env = part('EnvironmentVariables', 'dict');
    const names = [...env.matchAll(/<key>(.*?)<\/key>/g)].map((m) => m[1]);
    const values = strings(env);
    mac.child = spawn(node, program, {
      env: Object.fromEntries(names.map((name, i) => [name, values[i]])),
      stdio: 'ignore',
    });
    return { status: 0, stdout: '' };
  };
  const options = {
    repo,
    home: join(dir, 'home'),
    label: 'com.example.bricks-test',
    port: await freePort(),
    node: process.execPath,
    run,
    patienceMs: 5000,
  };
  t.after(() => {
    mac.child?.kill();
    rmSync(dir, { recursive: true, force: true });
  });
  const get = async (path) => globalThis.fetch(`http://127.0.0.1:${options.port}${path}`);
  const base = join(options.home, '.bricks');
  return {
    dir,
    repo,
    mac,
    options,
    get,
    base,
    plist: () => readFileSync(join(base, 'agent.plist'), 'utf8'),
  };
}

const health = async (get) => await (await get('/app/health')).json();
const contents = (folder) =>
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort()
    .map((file) => [file, readFileSync(file, 'utf8')]);

test('one install makes a copy that runs without the checkout, on demand and on loopback', async (t) => {
  const { repo, options, get, base, plist } = await scratch(t);
  await install(options);
  rmSync(repo, { recursive: true });
  const page = await get('/');
  assert.match(await page.text(), /<title>Bricks/);
  assert.equal(page.headers.get('content-security-policy'), "frame-ancestors 'none'");
  const h = await health(get);
  assert.deepEqual(Object.keys(h), ['app', 'version', 'lastUse', 'busy']);
  assert.equal(h.app, 'bricks');
  assert.equal(h.version, '1.2.3');
  assert.equal(h.busy, false);

  // Not in LaunchAgents: launchd does not start it at login, and does not start it again after a crash.
  assert.equal(existsSync(join(options.home, 'Library')), false);
  assert.match(plist(), /<key>RunAtLoad<\/key><true\/>/);
  assert.doesNotMatch(plist(), /KeepAlive/);
  assert.deepEqual(
    [...plist().matchAll(/^ {2}<key>(.*?)<\/key>/gm)].map((m) => m[1]),
    [
      'Label',
      'ProgramArguments',
      'WorkingDirectory',
      'EnvironmentVariables',
      'RunAtLoad',
      'StandardOutPath',
      'StandardErrorPath',
    ],
  );
  const app = JSON.parse(readFileSync(join(base, 'app/app.json'), 'utf8'));
  assert.deepEqual(app, {
    contract: 1,
    id: 'bricks',
    name: 'Bricks',
    icon: '🧱',
    what: app.what,
    version: '1.2.3',
    source: { checkout: repo, commit: FIRST },
    address: `http://127.0.0.1:${options.port}`,
    runs: 'on-demand',
    data: 'own',
  });
  assert.deepEqual(Object.keys(app.what), ['en', 'it']);
  assert.equal('build' in app, false);
});

test('start and stop go through launchd; a stopped page does not answer', async (t) => {
  const { mac, options, get } = await scratch(t);
  await install(options);
  mac.calls.length = 0;
  await stop(options);
  await assert.rejects(get('/'));
  await start(options);
  assert.equal((await health(get)).app, 'bricks');
  assert.deepEqual(
    mac.calls.filter((call) => !/^launchctl (?:print|bootstrap|bootout) /.test(call)),
    [],
  );
});

test('a start with the port taken says so and loads nothing', async (t) => {
  const { mac, options } = await scratch(t);
  await install(options);
  await stop(options);
  mac.calls.length = 0;
  const other = createServer();
  await new Promise((done) => other.listen(options.port, '127.0.0.1', done));
  t.after(() => other.close());
  await assert.rejects(
    start({ ...options, patienceMs: 1000 }),
    /port \d+ is used by another program/,
  );
  assert.deepEqual(
    mac.calls.filter((call) => !call.startsWith('launchctl print ')),
    [],
  );
  assert.equal(mac.child, undefined);
  assert.equal(other.listening, true);
});

test('an update adds a version beside the old one; the one before stays, older ones go', async (t) => {
  const { repo, mac, options, get, base, plist } = await scratch(t);
  await install(options);
  const old = (await health(get)).version;
  mac.commit = SECOND;
  setVersion(repo, '1.3.0');
  await install(options);
  assert.equal((await health(get)).version, '1.3.0');
  assert.notEqual((await health(get)).version, old);
  assert.match(plist(), new RegExp(`/versions/${SECOND}/`));
  assert.deepEqual(readdirSync(base).sort(), ['agent.plist', 'app', 'logs', 'versions']);
  mac.commit = THIRD;
  setVersion(repo, '1.4.0');
  await stop(options);
  await install(options);
  assert.equal(mac.child, undefined, 'it was off, so it is off again');
  assert.deepEqual(readdirSync(join(base, 'versions')).sort(), [SECOND, THIRD]);
  assert.equal(existsSync(join(base, 'app')), false);
});

test('an update that does not answer leaves the version before running', async (t) => {
  const { repo, mac, options, get, base, plist } = await scratch(t);
  await install(options);
  const [old, agent] = [(await health(get)).version, plist()];
  mac.commit = SECOND;
  setVersion(repo, '1.3.0');
  writeFileSync(join(repo, SOURCE_SERVER), 'process.exit(1);');
  await assert.rejects(
    install({ ...options, patienceMs: 1500 }),
    /did not answer.*The version before runs again/s,
  );
  assert.equal((await health(get)).version, old);
  assert.equal(plist(), agent);
  assert.equal(existsSync(join(base, 'versions', SECOND)), false);
});

// What is on the disk when an install is killed: the launchd file may only name a version that has answered.
const killedAtAnyPoint = async (t, lateMs) => {
  const { dir, repo, mac, options, get, base, plist } = await scratch(t);
  mac.lateMs = lateMs;
  await install(options);
  const [old, agent] = [(await health(get)).version, plist()];
  mac.commit = SECOND;
  setVersion(repo, '1.3.0');
  const seen = [];
  const disk = join(dir, 'as the kill left it');
  const killedAt = async (n) => {
    let changes = 0;
    const run = (command, args, cwd) => {
      if (changes >= n) throw new Error('killed');
      if (command === 'launchctl' && args[0] !== 'print' && ++changes === n) {
        options.run(command, args, cwd);
        cpSync(base, disk, { recursive: true });
        throw new Error('killed');
      }
      return options.run(command, args, cwd);
    };
    await assert.rejects(install({ ...options, run }), /killed/);
    await mac.ended; // B-147: still ending, the old server can answer for the one that start() has only just begun
    rmSync(base, { recursive: true });
    renameSync(disk, base);
    seen.push(/versions\/2+\//.test(plist()) ? 'new' : 'old');
    await start(options);
    const now = (await health(get)).version;
    assert.equal(now === old, seen.at(-1) === 'old', `killed at change ${n}`);
    if (seen.at(-1) === 'old') assert.equal(plist(), agent);
  };
  await killedAt(1); // the old version is stopped
  await killedAt(2); // the new one is started, and has not answered yet
  assert.deepEqual(seen, ['old', 'old']);
  await killedAt(3); // it has answered and is stopped, to start again from the launchd file that stays
  await install(options);
  assert.equal((await health(get)).version, '1.3.0');
  assert.deepEqual(readdirSync(base).sort(), ['agent.plist', 'app', 'logs', 'versions']);
};
test('an install killed at any point leaves the version before in place, and it starts', (t) =>
  killedAtAnyPoint(t, 0));
// B-147: a busy machine tells the old server late that it must end; until then it still answers on the port.
test('an install killed at any point: the same when the old server ends late', (t) =>
  killedAtAnyPoint(t, 50));
// B-147: told to end before it listens, a server still takes the port; launchd lists it until it has ended.
test('an install killed at any point: the same when a server ends long after it was told', (t) =>
  killedAtAnyPoint(t, 300));

test('a first install killed before it answers can be made again', async (t) => {
  const { mac, options, get, base } = await scratch(t);
  const run = (command, args, cwd) => {
    if (command === 'launchctl' && args[0] === 'bootstrap') throw new Error('killed');
    return options.run(command, args, cwd);
  };
  await assert.rejects(install({ ...options, run }));
  assert.equal(existsSync(join(base, 'agent.plist')), false);
  writeFileSync(join(base, 'agent.plist.123.tmp'), 'half');
  await install(options);
  assert.equal((await health(get)).app, 'bricks');
  await uninstall(options);
  assert.equal(existsSync(base), false);
  assert.equal(mac.child, undefined);
});

test('a first install that does not answer leaves nothing behind but its log', async (t) => {
  const { repo, mac, options, base } = await scratch(t);
  writeFileSync(join(repo, SOURCE_SERVER), 'process.exit(1);');
  await assert.rejects(
    install({ ...options, patienceMs: 1000 }),
    /did not answer.*Nothing is installed/s,
  );
  assert.equal(mac.child, undefined);
  assert.deepEqual(readdirSync(base), ['logs']);
});

test('the same version again builds nothing', async (t) => {
  const { mac, options, get } = await scratch(t);
  await install(options);
  await install(options);
  assert.equal(mac.builds, 1);
  assert.equal((await health(get)).app, 'bricks');
});

test('an install that cannot be right is refused before anything is built or stopped', async (t) => {
  const { mac, options, base } = await scratch(t);
  mac.dirty = ' M README.md';
  await assert.rejects(install(options), /changes that are not committed/);
  mac.dirty = '';
  const other = createServer();
  await new Promise((done) => other.listen(options.port, '127.0.0.1', done));
  await assert.rejects(install(options), /port \d+ is used by another program/);
  await new Promise((done) => other.close(done));
  mkdirSync(base, { recursive: true });
  writeFileSync(join(base, 'diary.txt'), 'someone else’s');
  await assert.rejects(install(options), /\.bricks exists and is not this app's/);
  assert.equal(mac.builds, 0);
  assert.equal(readFileSync(join(base, 'diary.txt'), 'utf8'), 'someone else’s');
});

test('another program’s ~/.bricks is never written to or deleted', async (t) => {
  const { mac, options, base, plist } = await scratch(t);
  const theirs = {
    'an app folder': ['app/their-data.db'],
    'an app of another name': ['app/app.json'],
    'a versions folder': ['versions/2/notes.txt'],
    'a launchd file': ['agent.plist'],
    'a log': ['logs/their.log'],
    'a data folder': ['data/mine.txt'],
  };
  for (const [what, files] of Object.entries(theirs)) {
    for (const file of files) {
      mkdirSync(join(base, file, '..'), { recursive: true });
      writeFileSync(join(base, file), '{"id":"theirs"}');
    }
    const before = contents(base);
    await assert.rejects(install(options), /is not this app's/, what);
    await assert.rejects(uninstall(options), /is not this app's/, what);
    assert.deepEqual(contents(base), before, what);
    rmSync(base, { recursive: true });
  }
  assert.equal(mac.builds, 0);

  // This app's launchd file proves the folder it runs from, and nothing beside it.
  await install(options);
  mac.commit = SECOND;
  await install(options);
  rmSync(join(base, 'app/app.json'));
  await assert.rejects(uninstall(options), /is not this app's: look at .*\/app first/);
  rmSync(join(base, 'app'), { recursive: true });
  // The label alone proves nothing: the file must run from that folder.
  const agent = plist();
  mkdirSync(join(base, 'app'));
  writeFileSync(join(base, 'app/their-data.db'), 'theirs');
  const elsewhere = agent.replaceAll(
    join(base, 'versions', SECOND).replaceAll('&', '&amp;'),
    '/elsewhere',
  );
  assert.notEqual(elsewhere, agent);
  writeFileSync(join(base, 'agent.plist'), elsewhere);
  await assert.rejects(uninstall(options), /is not this app's: look at .*\/app first/);
  writeFileSync(join(base, 'agent.plist'), agent);
  rmSync(join(base, 'app'), { recursive: true });
  // Nor is a link followed, whatever it leads to.
  symlinkSync(join(base, 'versions', SECOND), join(base, 'app'));
  await assert.rejects(uninstall(options), /is not this app's/);
  rmSync(join(base, 'app'));
  // Nor is a symlinked app.json accepted as proof.
  mkdirSync(join(base, 'app'));
  symlinkSync(join(base, 'versions', SECOND, 'app.json'), join(base, 'app/app.json'));
  await assert.rejects(uninstall(options), /is not this app's/);
  rmSync(join(base, 'app'), { recursive: true });
  writeFileSync(join(base, 'versions.txt'), 'theirs');
  mkdirSync(join(base, 'versions/mine'), { recursive: true });
  const before = contents(base);
  mac.commit = THIRD;
  await assert.rejects(install(options), /is not this app's/);
  await assert.rejects(uninstall(options), /is not this app's/);
  assert.deepEqual(contents(base), before);
  assert.notEqual(mac.child, undefined, 'it still runs');
});

test('what macOS or a killed write leaves in the folder blocks nothing', async (t) => {
  const { repo, mac, options, get, base } = await scratch(t);
  await install(options);
  mac.commit = SECOND;
  setVersion(repo, '1.3.0');
  await install(options);
  for (const name of ['.DS_Store', 'agent.plist.123.tmp', 'versions/.DS_Store', 'logs/.DS_Store'])
    writeFileSync(join(base, name), 'x');
  mkdirSync(join(base, 'versions', `${THIRD}.new`));
  mac.commit = THIRD;
  setVersion(repo, '1.4.0');
  await install(options);
  assert.equal((await health(get)).version, '1.4.0');
  await uninstall(options);
  assert.equal(existsSync(base), false);
});

test('a first install killed while it copies can be made again, or taken away', async (t) => {
  const { repo, options, get, base } = await scratch(t);
  const page = join(repo, 'dist/catalogue/browser');
  rmSync(page, { recursive: true }); // the copy ends halfway
  for (const next of [uninstall, install]) {
    await assert.rejects(install(options), /ENOENT/);
    assert.equal(existsSync(join(base, 'app.new')), true);
    if (next === install) {
      mkdirSync(page);
      writeFileSync(join(page, 'index.html'), '<title>Bricks</title>');
    }
    await next(options);
    assert.equal(existsSync(join(base, 'app.new')), false);
  }
  assert.equal((await health(get)).app, 'bricks');
});

test('a port taken in the middle of an update leaves the version before installed', async (t) => {
  const { repo, mac, options, get, base, plist } = await scratch(t);
  await install(options);
  const [old, agent] = [(await health(get)).version, plist()];
  mac.commit = SECOND;
  setVersion(repo, '1.3.0');
  const thief = createServer((socket) => socket.destroy());
  t.after(() => thief.close());
  let stops = 0;
  const run = (command, args, cwd) => {
    const answer = options.run(command, args, cwd);
    if (args[0] === 'bootout' && ++stops === 2) {
      spawnSync(process.execPath, ['-e', 'setTimeout(() => {}, 500)']); // until the program has ended
      thief.listen(options.port, '127.0.0.1');
    }
    return answer;
  };
  await assert.rejects(
    install({ ...options, run, patienceMs: 1000 }),
    /port \d+ still answers.*The version before is installed again, but does not run/s,
  );
  assert.equal(plist(), agent);
  assert.equal(existsSync(join(base, 'versions', SECOND)), false);
  await new Promise((done) => thief.close(done));
  await start(options);
  assert.equal((await health(get)).version, old);
});

test('a copy that is gone is said plainly, installed again or taken away', async (t) => {
  const { options, get, base } = await scratch(t);
  await install(options);
  await stop(options);
  rmSync(join(base, 'app'), { recursive: true });
  await assert.rejects(start(options), /not complete: install it again/);
  mkdirSync(join(base, 'app'));
  writeFileSync(join(base, 'app/app.json'), '');
  await assert.rejects(start(options), /not complete: install it again/);
  await install(options);
  assert.equal((await health(get)).app, 'bricks');
  // An uninstall that ended halfway: the launchd file goes first and app.json last.
  await stop(options);
  rmSync(join(base, 'agent.plist'));
  rmSync(join(base, 'app/page'), { recursive: true });
  await install(options);
  assert.equal((await health(get)).app, 'bricks');
  rmSync(join(base, 'app/app.json'));
  await uninstall(options);
  assert.equal(existsSync(base), false);
});

test('an uninstall that ends halfway leaves nothing that starts, and a copy that still says whose it is', async (t) => {
  const { options, base } = await scratch(t);
  await install(options);
  chmodSync(join(base, 'app/page'), 0o555); // its files cannot be deleted
  await assert.rejects(uninstall(options), /EACCES|ENOTEMPTY/);
  chmodSync(join(base, 'app/page'), 0o755);
  assert.equal(existsSync(join(base, 'agent.plist')), false);
  assert.equal(existsSync(join(base, 'app/app.json')), true);
  await uninstall(options);
  assert.equal(existsSync(base), false);
});

test('an uninstall stops it and removes the copy', async (t) => {
  const { mac, options, get, base } = await scratch(t);
  await install(options);
  await uninstall(options);
  assert.equal(mac.child, undefined);
  await assert.rejects(get('/'));
  assert.equal(existsSync(base), false);
});
