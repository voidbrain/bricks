/*
 * @voidbrain/bricks/terminal: bx-terminal on xterm.js (F-037-T01), apart from /components so a project without the
 * optional @xterm peers still builds. A project using it installs @xterm/xterm and @xterm/addon-fit and imports
 * @voidbrain/bricks/styles/terminal.css.
 */
export * from './terminal';
export { type TerminalLink, type TerminalTarget } from './terminal-links';
