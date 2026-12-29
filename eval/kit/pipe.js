// Drives a game in another language: one JSON object a line in, one a line out, answered in order. { error } in an answer is thrown.
'use strict';
const { spawn } = require('child_process'), readline = require('readline');
class Pipe {
  constructor(cmd, args, opt = {}) {
    this.p = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, ...opt }); this.wait = []; this.err = '';
    const fail = why => { this.dead = why; for (const w of this.wait.splice(0)) w.rej(new Error(why)); };
    this.p.on('error', e => fail(`${cmd}: ${e.message}`)); this.p.on('exit', c => fail(`${cmd} ended (${c}). ${this.err.slice(-600)}`)); this.p.stdin.on('error', () => { });
    this.p.stderr.on('data', d => { this.err = (this.err + d).slice(-4000); });
    readline.createInterface({ input: this.p.stdout }).on('line', l => { const w = this.wait.shift(); if (!w) return; let m; try { m = JSON.parse(l); } catch { return w.rej(new Error(`Not JSON: ${l.slice(0, 200)}`)); } m && m.error ? w.rej(new Error(m.error)) : w.res(m); });
  }
  ask(m) { return new Promise((res, rej) => { if (this.dead) return rej(new Error(this.dead)); this.wait.push({ res, rej }); this.p.stdin.write(JSON.stringify(m) + '\n'); }); }
  close() { this.wait = []; this.p.stdin.end(); this.p.kill(); }
}
module.exports = { Pipe };
