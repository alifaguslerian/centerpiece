import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SKILL = path.join(REPO, 'skills/centerpiece');

/** Run a script of the skill. Returns its exit code and everything it said. */
export const run = (name, ...args) => new Promise((done) => execFile(process.execPath, [path.join(SKILL, 'scripts', `${name}.mjs`), ...args], { maxBuffer: 1e8 }, (e, out, err) => done({ code: e ? e.code : 0, said: out + err })));

export async function folder(t) { const d = await mkdtemp(path.join(os.tmpdir(), 'centerpiece-test-')); t.after(() => rm(d, { recursive: true, force: true })); return d; }
export async function put(dir, files) { for (const [name, text] of Object.entries(files)) { const f = path.join(dir, name); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, text); } }
export const read = (...p) => readFile(path.join(...p), 'utf8').catch(() => null);
export async function change(file, from, to) { const s = await readFile(file, 'utf8'); if (!(from instanceof RegExp ? from.test(s) : s.includes(from))) throw new Error(`${file} does not contain ${from}`); await writeFile(file, s.replace(from, to)); }

/** A finished page that passes every check, copied out of the gallery, so that it is judged like anybody's page. */
export async function finished(dir) { const page = path.join(dir, 'page'); await cp(path.join(REPO, 'gallery/hallam'), page, { recursive: true }); return page; }

export const SOAP = ['--name', 'Sea Soap', '--shape', 'round', '--feel', 'calm', '--colour', '#e8dcc4', '--of', 'plastic', '--line', 'Soap that lathers in salt water.', '--action', 'See soaps'];
