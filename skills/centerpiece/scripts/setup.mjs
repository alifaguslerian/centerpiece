#!/usr/bin/env node
// Get ready to draw. Run it once, from any folder. Running it again does no harm.
//   node scripts/setup.mjs
// It uses the Chrome or Edge that is already here, and downloads a browser only when there is none.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { die, launch, ROOT } from './lib.mjs';
import { npm } from './npm.mjs';

if (+process.versions.node.split('.')[0] < 20) die(`This needs Node 20 or newer, and here is ${process.version}`);
const here = createRequire(path.join(ROOT, 'package.json')), cli = () => path.join(path.dirname(here.resolve('playwright/package.json')), 'cli.js');
try { cli(); } catch {
  console.log('Installing Playwright, which drives the browser …');
  try { npm(['install', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: ROOT, stdio: 'inherit' }); cli(); } catch { die(`npm install failed in ${ROOT}. The reason is above.\nIf that folder is read-only, copy engine, scripts, assets and package.json to a folder you may write in, and use that one from now on`); }
}
let b = await launch();
if (!b) {
  console.log('There is no Chrome or Edge here, so a browser is on its way (about 100 MB). On a slow connection this takes many minutes. Wait for it: nothing can be drawn before.');
  try { execFileSync(process.execPath, [cli(), 'install', '--only-shell', 'chromium'], { stdio: 'inherit' }); } catch { die('The download failed. Run this again, or install Chrome, or set CHROME_PATH to a browser that is based on Chromium'); }
  b = await launch() || die('The browser is here but does not start. On Linux it may lack system libraries: npx playwright install-deps chromium');
}
const page = await b.newPage(), able = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')), version = b.version(); await b.close();
if (!able) die(`The browser (${version}) starts, but has no WebGL 2, so solids and surfaces cannot be drawn. Update it, or set CHROME_PATH to another one`);
console.log(`Ready. Drawing with Chromium ${version}.`);
