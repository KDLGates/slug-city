// npm run package  ->  the two files to upload (itch.io or elsewhere):
//   dist/slug-city-windows.zip  the full-screen Windows game
//   dist/slug-city-web.zip      the play-in-browser version (index.html at the top of the zip, as itch.io wants)
// Both are built from the same files as the development version: whatever index.html loads goes in. Run it again to update a release.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(root, f));
const runtime = path.join(root, 'node_modules', 'electron', 'dist');
if (!fs.existsSync(path.join(runtime, 'electron.exe'))) throw new Error('the desktop runtime is missing: run "npm install" once');

// releases use the bundled three.js, not the CDN copy, so the desktop game runs offline
let page = read('index.html').toString();
const cdn = /<script src="https:\/\/cdnjs[^"]*three[^"]*"><\/script>\r?\n<script>window\.THREE \|\|[^\r\n]*<\/script>/;
if (!cdn.test(page)) throw new Error('index.html no longer loads three.js the way this script expects');
page = page.replace(cdn, '<script src="vendor/three.min.js"></script>').replace(/<meta name="claude:search"[^>]*>\r?\n/, '');

const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
for (const n of scripts) {
  if (/^([a-z]+:|\/)/i.test(n)) throw new Error('outside or absolute path: ' + n);
  let dir = root; for (const part of n.split('/')) { if (!fs.readdirSync(dir).includes(part)) throw new Error('missing, or wrong case: ' + n); dir = path.join(dir, part); }
}
const pkg = JSON.parse(read('package.json'));
const game = [['index.html', Buffer.from(page)], ...scripts.map((n) => [n, read(n)])];
const app = [
  ['package.json', Buffer.from(JSON.stringify({ name: pkg.name, productName: pkg.productName, version: pkg.version, main: 'main.js' }))],
  ['main.js', read('desktop/main.js')], ...game,
].map(([n, data]) => ['resources/app/' + n, () => data]);

// the runtime, renamed, without its demo app
const walk = (dir, at = '') => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), at + e.name + '/') : [[at + e.name, () => fs.readFileSync(path.join(dir, e.name))]]));
const shell = walk(runtime).filter(([n]) => n !== 'resources/default_app.asar').map(([n, get]) => [n === 'electron.exe' ? 'Slug City.exe' : n, n === 'electron.exe' ? signed(get) : get]);

// Signs the game's exe with a certificate already installed in Windows (a USB token's shows up there too), named by
// its thumbprint in SIGN_THUMBPRINT. No key or password passes through here. Without it the build is left unsigned.
function signed(get) {
  const thumb = (process.env.SIGN_THUMBPRINT || '').replace(/\s/g, '');
  if (!thumb) return get;
  if (!/^[0-9a-f]{40}$/i.test(thumb)) throw new Error('SIGN_THUMBPRINT should be the 40 hex digits of a certificate thumbprint');
  return () => {
    const exe = path.join(root, 'dist', 'Slug City.exe'), env = { ...process.env, SIGN_FILE: exe };
    delete env.PSModulePath; // one inherited from PowerShell 7 stops Windows PowerShell loading its signing module
    fs.writeFileSync(exe, get());
    execFileSync('powershell.exe', ['-NoProfile', '-Command', `$ErrorActionPreference = 'Stop'; $r = Set-AuthenticodeSignature -FilePath $env:SIGN_FILE -Certificate (Get-Item Cert:\\CurrentUser\\My\\${thumb}) -HashAlgorithm SHA256 -TimestampServer http://timestamp.digicert.com; if ($r.Status -ne 'Valid') { throw $r.StatusMessage }`], { env, stdio: 'inherit' });
    const data = fs.readFileSync(exe); fs.unlinkSync(exe); console.log('signed Slug City.exe');
    return data;
  };
}

// a small zip writer: forward slashes, fixed date, so the same sources give the same bytes
const DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
function zip(file, entries) {
const out = path.join(root, 'dist', file), fd = fs.openSync(out, 'w'), central = []; let at = 0;
for (const [n, get] of entries) {
  const data = get(), packed = zlib.deflateRawSync(data, { level: 9 }), name = Buffer.from(n);
  const common = Buffer.alloc(26); // version, flags, method, time, date, crc, sizes, name and extra lengths
  common.writeUInt16LE(20, 0); common.writeUInt16LE(8, 4); common.writeUInt16LE(DATE, 8); common.writeUInt32LE(zlib.crc32(data), 10); common.writeUInt32LE(packed.length, 14); common.writeUInt32LE(data.length, 18); common.writeUInt16LE(name.length, 22);
  const local = Buffer.concat([Buffer.from('PK\x03\x04'), common, name]);
  const tail = Buffer.alloc(14); tail.writeUInt32LE(at, 10); // comment length, disk, attributes, offset
  central.push(Buffer.concat([Buffer.from('PK\x01\x02'), Buffer.from([20, 0]), common, tail, name]));
  fs.writeSync(fd, local); fs.writeSync(fd, packed); at += local.length + packed.length;
}
const dirBytes = Buffer.concat(central), end = Buffer.alloc(22);
end.write('PK\x05\x06'); end.writeUInt16LE(central.length, 8); end.writeUInt16LE(central.length, 10); end.writeUInt32LE(dirBytes.length, 12); end.writeUInt32LE(at, 16);
fs.writeSync(fd, dirBytes); fs.writeSync(fd, end); fs.closeSync(fd);
console.log(`${out}: ${central.length} files, ${(fs.statSync(out).size / 1048576).toFixed(1)} MB`);
}
zip('slug-city-web.zip', game.map(([n, data]) => [n, () => data]));
zip('slug-city-windows.zip', [...shell, ...app]);
if (!process.env.SIGN_THUMBPRINT) console.log('unsigned: Windows will warn players (see README, Publish)');
