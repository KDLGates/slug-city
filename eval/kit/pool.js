// Plays many runs at once, one worker thread for each processor but one.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os');
async function play(fw, job) {
  const { Session, resolve } = require('./session.js'), { sumUp } = require('./interest.js'); let s;
  try { s = await Session.open(fw, resolve(job.recipe)); await s.to(s.t0 + (job.seconds || fw.tempo.limit)); const r = await s.record(); return { id: job.id, build: job.build, ruler: job.ruler, bot: job.recipe.bot, ...r, sum: sumUp(fw, r) }; }
  catch (e) { return { id: job.id, error: String(e.stack || e).split('\n').slice(0, 4).join(' | ') }; } finally { if (s && s.world) await s.close(); }
}
if (!isMainThread && workerData && workerData.framework) { const fw = require(workerData.framework); parentPort.on('message', async j => parentPort.postMessage(await play(fw, j))); }
function playAll(framework, jobs, { workers = Math.max(1, os.cpus().length - 1), tell } = {}) {
  const out = []; let k = 0;
  return Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, () => new Promise((res, rej) => {
    const w = new Worker(__filename, { workerData: { framework } }), next = () => { if (k >= jobs.length) { w.terminate(); return res(); } w.postMessage(jobs[k++]); };
    w.on('message', r => { out.push(r); if (tell) tell(out.length, jobs.length, r); next(); }); w.on('error', rej); next();
  }))).then(() => out.sort((a, b) => a.id < b.id ? -1 : 1));
}
module.exports = { play, playAll };
