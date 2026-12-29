// Everything known about a game from its files, as plain data: for the command line, the dashboard, or whatever comes next.
'use strict';
const fs = require('fs'), path = require('path'), store = require('./store.js'), D = require('./dossier.js'), J = require('./judge.js'), { compare, sameRuler } = require('./compare.js');
// ok: true, false, or null when these runs cannot say. A proposed rule is one the designer has not agreed to.
const rules = (fw, runs) => fw.rules.map(r => { const c = r.check(runs); return { id: r.id, text: r.text, proposed: !!r.proposed, ok: c ? c.ok : null, saw: c ? (c.ok === null ? 'too close to call: ' : '') + c.saw : '' }; });
const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
function report(fw, { most = 6 } = {}) {
  const root = store.dir(fw), when = b => fs.statSync(path.join(root, b, 'runs.jsonl')).mtimeMs, names = store.batches(fw).sort((a, b) => when(b) - when(a)), read = {}, get = b => read[b] ||= store.read(fw, b).filter(r => !r.error);
  const spoiled = b => get(b).some(r => r.recipe.spoiled);
  const batches = names.slice(0, most).map(b => {
    const runs = get(b); if (!runs.length) return { name: b, at: when(b), runs: 0 }; const pics = path.join(root, b, 'pictures'), v = json(path.join(root, b, 'verdict.json'));
    let change = null; if (!spoiled(b)) for (const o of names.filter(o => when(o) < when(b) && !spoiled(o) && sameRuler(get(o), runs))) { const c = compare(fw, get(o), runs); if (c.pairs >= 8) { change = { since: o, before: [...new Set(get(o).map(r => r.build))].join(', '), pairs: c.pairs, rows: c.rows.filter(r => r.sure) }; break; } }
    return { name: b, at: when(b), runs: runs.length, builds: [...new Set(runs.map(r => r.build))], spoiled: spoiled(b), table: D.rows(fw, runs), rules: rules(fw, runs), change, verdict: v,
      picks: D.pick(fw, runs).map(({ run, why }) => ({ id: run.id, why, start: run.start, end: run.end, over: run.over, looks: run.looks, moments: run.sum.moments })), pictures: fs.existsSync(pics) ? fs.readdirSync(pics).filter(f => /\.(jpe?g|png)$/i.test(f)) : [] };
  });
  const book = path.join(root, 'ledger.jsonl'), spent = fs.existsSync(book) ? fs.readFileSync(book, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  return { id: fw.id, title: fw.title, promise: fw.promise, root: fw.root, build: store.build(fw), kit: J.kit(fw), signals: Object.fromEntries(Object.entries(fw.signals).map(([k, s]) => [k, { role: s.role, text: s.text }])), bots: Object.fromEntries(Object.entries(fw.bots).map(([k, b]) => [k, b.intent])), aspects: fw.aspects, batches, judges: J.record(fw), spent: { today: J.spent(fw), all: spent.reduce((a, l) => a + (l.usd || 0), 0) } };
}
module.exports = { rules, report };
