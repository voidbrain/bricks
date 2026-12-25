/*
 * npm run app -- install | start | stop | uninstall: Bricks catalogue as an installed app (app-install.mjs).
 */
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { APP_LABEL, APP_PORT, install, start, stop, uninstall } from './app-install.mjs';

const options = {
  repo: join(import.meta.dirname, '..'),
  home: homedir(),
  label: APP_LABEL,
  port: APP_PORT,
  node: process.execPath,
  run: (program, args, cwd) => {
    const { status, stdout } = spawnSync(program, args, { cwd, encoding: 'utf8' });
    return { status, stdout: stdout ?? '' };
  },
  patienceMs: 30_000,
};
const address = `http://127.0.0.1:${APP_PORT}`;

try {
  switch (process.argv[2]) {
    case 'install': {
      const { version, running } = await install(options);
      console.log(
        `Bricks ${version} is installed and ${running ? `runs on ${address}` : 'off, as before'}`,
      );
      break;
    }
    case 'start':
      await start(options);
      console.log(`Bricks runs on ${address}`);
      break;
    case 'stop':
      await stop(options);
      console.log('Bricks is off');
      break;
    case 'uninstall':
      await uninstall(options);
      console.log('Bricks is removed');
      break;
    default:
      console.error('Usage: npm run app -- install | start | stop | uninstall');
      process.exitCode = 2;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
