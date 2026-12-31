// Opens one of these pages in a hidden Chrome on the graphics card, and keeps what it draws in out/.
//   node renders/host.mjs "look.html?s=vision&w=1200&spp=12" [seconds before it gives up]
// Chrome is looked for in its usual place; set CHROME to its path if it is somewhere else.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'out');
const THREE = path.join(dir, '..', 'frontend', 'node_modules', 'three');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.wgsl': 'text/plain', '.png': 'image/png' };

/** Opens `page` and waits until it says it is done. True if it drew everything without an error. */
export async function open(page, seconds = 60) {
  fs.mkdirSync(out, { recursive: true });
  let failed = false;
  let finish;
  const finished = new Promise((resolve) => (finish = resolve));

  // only this computer can reach it: the pages read these files, and send back pictures and messages
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (request.method === 'POST') {
      const chunks = [];
      request.on('data', (chunk) => chunks.push(chunk));
      request.on('end', () => {
        const body = Buffer.concat(chunks);
        if (pathname === '/log') {
          console.log(body.toString());
          if (/^(err|GPU|WGSL)/.test(body.toString())) failed = true;
        } else if (pathname === '/done') finish(true);
        else fs.writeFileSync(path.join(out, path.basename(pathname)), body);
        response.end('ok');
      });
      return;
    }
    // the people's models are read with three.js, which the site already has
    const three = pathname.startsWith('/three/');
    const root = three ? THREE : dir;
    const file = path.join(root, decodeURIComponent(three ? pathname.slice(6) : pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
      response.statusCode = 404;
      response.end();
      return;
    }
    response.setHeader('content-type', TYPES[path.extname(file)] ?? 'application/octet-stream');
    response.setHeader('cache-control', 'no-store');
    response.end(fs.readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'renders-'));
  const chrome = spawn(
    CHROME,
    ['--headless=new', '--enable-unsafe-webgpu', '--force_high_performance_gpu',
      '--use-webgpu-power-preference=force-high-performance', '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio',
      `http://127.0.0.1:${server.address().port}/${page}`],
    { stdio: 'ignore' },
  );
  chrome.on('error', () => {
    console.log(`Chrome did not start: ${CHROME}. Set CHROME to its path.`);
    finish(false);
  });
  const timer = setTimeout(() => {
    console.log(`Gave up on ${page} after ${seconds} s`);
    finish(false);
  }, seconds * 1000);
  const done = await finished;
  clearTimeout(timer);

  if (chrome.pid) {
    if (process.platform === 'win32') spawn('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
    else chrome.kill();
  }
  server.close();
  server.closeAllConnections();
  await new Promise((resolve) => setTimeout(resolve, 700));
  try {
    fs.rmSync(profile, { recursive: true, force: true });
  } catch {
    // Chrome may still be letting go of it; it is in the system's temporary folder
  }
  return done && !failed;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , page, seconds] = process.argv;
  if (!page) {
    console.log('Which page? For example: node renders/host.mjs "look.html?s=vision&w=1200&spp=12"');
    process.exit(1);
  }
  process.exit((await open(page, Number(seconds) || 60)) ? 0 : 1);
}
