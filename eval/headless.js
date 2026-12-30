// The game with no screen: the real scripts index.html loads, run in Node with stand-ins for the browser and Three.js, and
// with every random number drawn from one seed. One call to load() is one game, sharing nothing with another.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');

// a stand-in that accepts anything: any property, call or construction gives another stand-in
function stub() {
  const own = new Map();
  const p = new Proxy(function () {}, {
    get(_, k) {
      if (own.has(k)) return own.get(k);
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined;
      if (k === 'length' || k === 'count') return 0;
      const v = stub(); own.set(k, v); return v;
    },
    set(_, k, v) { own.set(k, v); return true; },
    apply() { return stub(); },
    construct() { return stub(); },
  });
  return p;
}

// the scripts, in the order the page loads them, then the map kit, the tools and the maps
const pageScripts = () => [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="((?:js|maps)\/[^"]+)"/g)].map((m) => m[1]);
const EXTRA = ['tools/dbg.js', 'tools/mapcheck.js', 'js/mapkit.js'];
const mapFiles = () => { const page = pageScripts().filter((f) => f.startsWith('maps/')); return [...page, ...fs.readdirSync(path.join(ROOT, 'maps')).filter((f) => f.endsWith('.js')).sort().map((f) => 'maps/' + f).filter((f) => !page.includes(f))]; };
const cache = new Map();
const compile = (file) => { let s = cache.get(file); if (!s) cache.set(file, (s = new vm.Script(fs.readFileSync(path.join(ROOT, file), 'utf8'), { filename: file }))); return s; };

// opts.maps: extra map files (absolute or repository paths) to load after the kit
function load(opts = {}) {
  const doc = stub(), noop = () => {}; doc.fonts = null; doc.fullscreenEnabled = false;
  const ctx = vm.createContext({
    console, document: doc, navigator: {}, location: { search: '' }, localStorage: { getItem: () => null, setItem: noop },
    addEventListener: noop, removeEventListener: noop, requestAnimationFrame: noop, setTimeout: noop, clearTimeout: noop,
    setInterval: noop, performance: { now: () => Number(process.hrtime.bigint()) / 1e6 }, THREE: stub(),
    MessageChannel: class { constructor() { const a = { onmessage: null }, b = { onmessage: null }; a.postMessage = (d) => queueMicrotask(() => b.onmessage && b.onmessage({ data: d })); b.postMessage = (d) => queueMicrotask(() => a.onmessage && a.onmessage({ data: d })); this.port1 = a; this.port2 = b; } },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, queueMicrotask,
  });
  ctx.window = ctx;
  // one seeded stream for the whole game, whose position can be read and put back
  vm.runInContext('var __rng = { s: 1 }; Math.random = () => { let t = (__rng.s = (__rng.s + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };', ctx);
  const files = [...pageScripts().filter((f) => !f.startsWith('maps/') && f !== 'js/mapkit.js'), ...EXTRA];
  for (const f of files) compile(f).runInContext(ctx);
  // nothing is drawn or heard: the renderer, the screen and the sound are stand-ins from here on
  const quiet = stub(); ctx.__quiet = quiet;
  vm.runInContext(`
    R.vm = new Proxy({}, { get: () => __quiet }); R.mirrorRT = __quiet; R.camRT = __quiet; R.shared = __quiet; R.dawn = __quiet; R.sectorMeshes = []; R.scene = __quiet; R.buildSector = () => {}; R.dirty = new Set(); R.sheets = {}; R.spr = __quiet; R.items = __quiet;
    R.decals = { geometry: { attributes: { position: { count: 0, setY() {} } } } }; R.decalOwner = []; R.shadows = [];
    Object.setPrototypeOf(Tex, new Proxy({}, { get: () => ({ w: 64, h: 64, x: 0, y: 0 }) }));
    Grime.update = () => {}; Grime.build = () => {};
    R.decal = () => {}; Snd.play = () => {}; drawWorld = () => {};
    G.manual = true; G.headless = true;
  `, ctx);
  for (const m of [...mapFiles(), ...(opts.maps || [])]) {
    const file = path.isAbsolute(m) ? path.relative(ROOT, m) : m;
    compile(file).runInContext(ctx);
  }
  const run = (code) => vm.runInContext(code, ctx);
  const file = (f) => compile(path.isAbsolute(f) ? path.relative(ROOT, f) : f).runInContext(ctx);
  return { ctx, run, file, seed: (n) => { ctx.__rng.s = n | 0; } };
}
module.exports = { load, stub, ROOT, mapFiles };
