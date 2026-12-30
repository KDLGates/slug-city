// Runs on disk, and which build they were played on.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const git = (root, ...a) => { try { return execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).trim(); } catch { return ''; } };
// The commit, and a mark for changes not committed yet, so two builds are never taken for one.
function build(fw) { if (fw.build) return fw.build(); const c = git(fw.root, 'rev-parse', '--short', 'HEAD') || 'unversioned', d = git(fw.root, 'diff', 'HEAD', '--', '.', ':!eval'); return d ? `${c}+${hash(d).slice(0, 5)}` : c; }
// What the runs were measured with: the game's framework and the parts of the kit that turn play into numbers. When this changes, the
// numbers may move though the game did not.
function ruler(fw) { if (fw.ruler) return fw.ruler(); const f = path.join(fw.root, 'eval', 'framework.js'); return hash([f, ...['session.js', 'interest.js', 'heuristics.js'].map(k => path.join(__dirname, k))].map(p => fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r/g, '') : '').join('\0')).slice(0, 6); }
const dir = fw => path.join(fw.root, 'eval', 'runs');
const file = (fw, batch) => path.join(dir(fw), batch, 'runs.jsonl');
function write(fw, batch, runs) { const f = file(fw, batch); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, runs.map(r => JSON.stringify(r)).join('\n') + '\n'); return f; }
function read(fw, batch) { const f = file(fw, batch); if (!fs.existsSync(f)) throw new Error(`No batch called "${batch}". There are: ${batches(fw).join(', ') || 'none'}`); return fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l)); }
const batches = fw => fs.existsSync(dir(fw)) ? fs.readdirSync(dir(fw)).filter(b => fs.existsSync(file(fw, b))) : [];
module.exports = { hash, build, ruler, dir, write, read, batches };
