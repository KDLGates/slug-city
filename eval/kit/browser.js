// Pictures of a browser game, taken in a hidden Edge or Chrome that is already on the computer. Nothing to install.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawn } = require('child_process');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml' };
const find = () => [process.env.BROWSER_EXE, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));
const wait = ms => new Promise(r => setTimeout(r, ms));
function serve(root) { // this computer only, and nothing outside the folder
  const base = path.resolve(root) + path.sep;
  const s = http.createServer((q, r) => { const f = path.resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!(f + path.sep).startsWith(base) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  return new Promise(res => s.listen(0, '127.0.0.1', () => res(s)));
}
// shots: [{ show: <expression run in the page>, file }]. settle: milliseconds between showing and the picture.
async function shoot({ root, page = 'index.html', ready = 'true', shots, width = 1200, height = 750, settle = 400, quality = 70 }) {
  const exe = find(); if (!exe) throw new Error('No Edge or Chrome found. Set BROWSER_EXE to one.');
  const s = await serve(root), home = fs.mkdtempSync(path.join(os.tmpdir(), 'playtest-')), b = spawn(exe, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${home}`, '--no-first-run', '--mute-audio', '--hide-scrollbars', `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let ws; const gone = new Promise(r => b.on('exit', r));
  try {
    const pf = path.join(home, 'DevToolsActivePort'); for (let i = 0; !fs.existsSync(pf) || !fs.readFileSync(pf, 'utf8').includes('\n'); i++) { if (i > 150) throw new Error('The browser did not start'); await wait(100); }
    const port = fs.readFileSync(pf, 'utf8').split('\n')[0], tab = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
    ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('No connection to the browser')); });
    let n = 0; const open = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data), p = open.get(d.id); if (p) { open.delete(d.id); d.error ? p.j(new Error(d.error.message)) : p.r(d.result); } };
    const send = (method, params = {}) => new Promise((r, j) => { open.set(++n, { r, j }); ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('In the page: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: `http://127.0.0.1:${s.address().port}/${page}` });
    for (let i = 0; ; i++) { if (i > 150) throw new Error(`The page was never ready: ${ready}`); if (await run(`(() => { try { return document.readyState === 'complete' && !!(${ready}); } catch { return false; } })()`)) break; await wait(100); }
    for (const x of shots) { await run(x.show); await wait(settle); const p = await send('Page.captureScreenshot', { format: 'jpeg', quality }); fs.mkdirSync(path.dirname(x.file), { recursive: true }); fs.writeFileSync(x.file, Buffer.from(p.data, 'base64')); }
  } finally { if (ws) ws.close(); b.kill(); await Promise.race([gone, wait(3000)]); s.close(); try { fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser still holds a file: the system clears its own temporary folder */ } }
}
module.exports = { shoot };
