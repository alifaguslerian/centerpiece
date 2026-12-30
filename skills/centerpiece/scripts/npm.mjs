import { execFileSync } from 'node:child_process';
/** npm is a script on Windows, so it needs cmd there. Only pass arguments that have no spaces or quotes. */
export const npm = (args, options) => (process.platform === 'win32' ? execFileSync('cmd.exe', ['/d', '/s', '/c', 'npm', ...args], options) : execFileSync('npm', args, options));
