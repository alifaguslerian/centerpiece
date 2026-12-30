import { execFileSync } from 'node:child_process';
/** npm is a script on Windows, so it needs cmd there. cmd would read signs such as & or %, so only plain arguments pass. When npm itself started us, its settings for that run are not ours. */
export const npm = (args, options) => { if (!args.every((a) => /^[\w@./:=-]+$/.test(a))) throw new Error(`npm.mjs only passes plain arguments, not ${args.join(' ')}`);
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^npm_(config_allow|lifecycle|package|command|execpath)/i.test(k))), all = { ...options, env };
  return process.platform === 'win32' ? execFileSync('cmd.exe', ['/d', '/s', '/c', 'npm', ...args], all) : execFileSync('npm', args, all); };
