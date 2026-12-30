'use strict';
// ================================================================
// HUD: bitmap font on a canvas the same size as the game's framebuffer
// ================================================================
const HUD = {
  glyphs: {}, msgs: [], goo: [], barks: [], quip: null, hintT: 0, hintS: '', mark: 0, markHead: false, markKill: 0, map: false,
  init(cv) { this.cv = cv; this.c = cv.getContext('2d'); },
  resize(w, h) { this.cv.width = w; this.cv.height = h; this.k = h >= 520 ? 2 : 1; this.c.imageSmoothingEnabled = false; },
  sheet(col) {
    if (this.glyphs[col]) return this.glyphs[col];
    const s = document.createElement('canvas'); s.width = 6 * FONT.length; s.height = 8; const c = s.getContext('2d'); c.fillStyle = col;
    FONT.forEach((g, i) => { for (let x = 0; x < 5; x++) for (let y = 0; y < 8; y++) if (g[x] & (1 << y)) c.fillRect(i * 6 + x, y, 1, 1); });
    return (this.glyphs[col] = s);
  },
  text(str, x, y, col = '#fff', k = 1, shadow = '#08060c') {
    str = String(str).toUpperCase(); x = Math.round(x); y = Math.round(y);
    const put = (sh, ox, oy) => { for (let i = 0; i < str.length; i++) { const g = str.charCodeAt(i) - 32; if (g > 0 && g < FONT.length) this.c.drawImage(sh, g * 6, 0, 6, 8, x + i * 6 * k + ox, y + oy, 6 * k, 8 * k); } };
    if (shadow) put(this.sheet(shadow), k, k); put(this.sheet(col), 0, 0);
  },
  ctext(s, x, y, col, k = 1, sh) { this.text(s, x - textW(String(s), k) / 2, y, col, k, sh); },
  panel(x, y, w, h) { const c = this.c; c.fillStyle = '#3a3844'; c.fillRect(x, y, w, h); c.fillStyle = '#5e5b6b'; c.fillRect(x, y, w, 1); c.fillRect(x, y, 1, h); c.fillStyle = '#1b1a22'; c.fillRect(x, y + h - 1, w, 1); c.fillRect(x + w - 1, y, 1, h); },
  well(x, y, w, h) { const c = this.c; c.fillStyle = '#14121a'; c.fillRect(x, y, w, h); c.fillStyle = '#4f4c5b'; c.fillRect(x, y + h - 1, w, 1); c.fillRect(x + w - 1, y, 1, h); },

  draw(dt) {
    const c = this.c, W = this.cv.width, H = this.cv.height, k = this.k, p = G.player; c.clearRect(0, 0, W, H); if (G.mode === 'menu' || !p) return;
    const cx = Math.round(W / 2), cy = Math.round(H / 2), A = p.arms, d = A.d, barH = 25 * k;
    if (G.mode === 'win') return;

    // ---- slug on the visor
    if (this.goo.length) { for (const q of this.goo) { q.t -= dt; q.y += q.v * dt; const r = q.r * k, x = q.x * W, y = q.y * H; c.globalAlpha = clamp(q.t, 0, 0.8); for (let i = 0; i < 5; i++) { const a = hash2(q.s, i, 1) * TAU, o = i ? r * 0.7 : 0, w = (i ? 0.3 + hash2(q.s, i, 2) * 0.5 : 1) * r; c.fillStyle = i & 1 ? '#6f9c2a' : '#8fc040'; const X = Math.round(x + Math.cos(a) * o), Y = Math.round(y + Math.sin(a) * o); c.fillRect(X - w * 0.5 | 0, Y - w | 0, w | 0, w * 2 | 0); c.fillRect(X - w | 0, Y - w * 0.5 | 0, w * 2 | 0, w | 0); } c.fillStyle = '#6f9c2a'; c.fillRect(x - k | 0, y | 0, 2 * k, (r * 1.6 + q.v * 260 * (3 - q.t)) | 0); } c.globalAlpha = 1; this.goo = this.goo.filter((q) => q.t > 0); }
    // ---- what they are shouting
    if (this.barks.length) { const v = this.bv || (this.bv = new THREE.Vector3()); this.barks = this.barks.filter((b) => (b.t -= dt) > 0 && !b.e.dead); const put = []; for (const b of this.barks) { if (!G.audible(b.e, b.far || 18)) continue; v.set(b.e.x, b.e.y + b.e.h + 0.35, b.e.z).project(R.cam); if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.2) continue; const w = textW(b.s, k), x = clamp((v.x * 0.5 + 0.5) * W, w / 2 + 4 * k, W - w / 2 - 4 * k); let y = clamp((0.5 - v.y * 0.5) * H, 58 * k, H - barH - 60 * k); for (let i = 0; i < 4; i++) if (put.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 + 6 * k && Math.abs(q[1] - y) < 11 * k)) y += 12 * k; put.push([x, y, w]); c.globalAlpha = Math.min(1, b.t * 3) * 0.6; c.fillStyle = '#0c0a12'; c.fillRect(Math.round(x - w / 2) - 3 * k, Math.round(y) - 2 * k, w + 6 * k, 11 * k); c.globalAlpha = Math.min(1, b.t * 3); this.ctext(b.s, x, y, '#cfe88a', k, null); c.globalAlpha = 1; } }
    // ---- damage direction
    for (const q of p.dirs) { const a = angDiff(yawTo(q.x - p.x, q.z - p.z), p.yaw), r = 44 * k; c.globalAlpha = q.t; c.fillStyle = '#ff4030'; for (let i = -4; i <= 4; i++) { const b = -a - Math.PI / 2 + i * 0.07; c.fillRect(Math.round(cx + Math.cos(b) * r), Math.round(cy + Math.sin(b) * r), 3 * k, 3 * k); } c.globalAlpha = 1; }
    // ---- live grenades
    for (const q of G.projectiles) if (q.type === 'nade' && Math.hypot(q.x - p.x, q.z - p.z) < 6.5 && q.src !== 'player') { const a = -angDiff(yawTo(q.x - p.x, q.z - p.z), p.yaw) - Math.PI / 2, x = cx + Math.cos(a) * 58 * k, y = cy + Math.sin(a) * 58 * k; if ((G.time * 8) & 1) { c.fillStyle = '#ffd040'; c.fillRect(x - 4 * k, y - 4 * k, 9 * k, 9 * k); } this.ctext('!', x + k, y - 3 * k, '#ff3020', k); }

    // ---- crosshair
    if (!p.dead && !p.vault) {
      const px = clamp((A.spreadNow(p) / Math.tan((R.vfov || 1) / 2)) * (H / 2), 2, H * 0.3);
      const col = p.blind ? '#ffb040' : p.braced ? '#80ffa0' : '#f4f0e0'; c.fillStyle = col;
      if (p.ads < 0.6 || A.cur === 'launcher') { const g = Math.round(px) + 1, l = 4 * k; c.fillRect(cx - g - l, cy, l, k); c.fillRect(cx + g + 1, cy, l, k); c.fillRect(cx, cy - g - l, k, l); c.fillRect(cx, cy + g + 1, k, l); if (A.cur === 'shotgun') { for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; c.fillRect(Math.round(cx + Math.cos(a) * px), Math.round(cy + Math.sin(a) * px), 1, 1); } } } else c.fillRect(cx, cy, k, k);
      if (this.markKill > 0) this.markKill -= dt;
      if (this.mark > 0) { this.mark -= dt; c.fillStyle = this.markKill > 0 ? '#ffe07a' : this.markHead ? '#ff5040' : '#ffffff'; const m = this.markKill > 0 ? 7 : this.markHead ? 6 : 5; for (let i = 3; i < 3 + m; i++) for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) c.fillRect(cx + sx * i * k, cy + sy * i * k, k, k); }
    }
    // ---- active reload bar
    if (A.reloadT >= 0 && !d.perShell) {
      const w = 60 * k, x = cx - w / 2, y = cy + 20 * k, t = A.reloadT / d.reload; c.fillStyle = '#14121a'; c.fillRect(x - 1, y - 1, w + 2, 5 * k + 2); c.fillStyle = '#54505e'; c.fillRect(x, y, w, 5 * k); c.fillStyle = A.tried ? '#7a3030' : '#50e070'; c.fillRect(x + w * SWEET[0], y, w * (SWEET[1] - SWEET[0]), 5 * k); c.fillStyle = '#fff'; c.fillRect(x + w * t - k, y - k, 2 * k, 7 * k); if (!A.tried) this.ctext('[R]', cx, y + 9 * k, '#c8c4d0', k);
    } else if (d.perShell && A.reloadT >= 0) this.ctext('LOADING', cx, cy + 20 * k, '#c8c4d0', k);
    else if (A.mag[A.cur] === 0) this.ctext(A.res[d.ammo] ? '[R] RELOAD' : 'OUT OF AMMO', cx, cy + 20 * k, '#ff7050', k);
    if (A.cook >= 0) { this.ctext((2.7 - A.cook).toFixed(1), cx, cy - 26 * k, A.cook > 1.7 ? '#ff4030' : '#ffd040', k * 2); }

    // ---- momentum: meter, chain name, finisher prompt
    { const w = 99 * k, x = W - 104 * k, y = H - barH - 17 * k, f = Rush.on > 0 ? clamp(Rush.on / 7, 0, 1) : Rush.v / 100, full = Rush.on > 0 || Rush.v >= 100, bl = (G.time * 6) & 1; this.text(Rush.on > 0 ? 'SALT RUSH' : full ? '[V] SALT RUSH' : 'RUSH', x, y - k, full ? (bl ? '#ffffff' : '#ffd040') : '#a29db0', k); c.fillStyle = '#14121a'; c.fillRect(x, y + 9 * k, w, 5 * k); c.fillStyle = full ? (bl ? '#fff3d0' : '#ffb020') : '#ff5a9a'; c.fillRect(x + 1, y + 9 * k + 1, (w - 2) * f, 5 * k - 2); if (G.time < Rush.saveT) { c.fillStyle = '#6a2030'; c.fillRect(x, y + 14 * k, w * clamp((Rush.saveT - G.time) / 80, 0, 1), k); } if (Rush.chain > 1) { const s = 'X' + Rush.chain; this.text(s, x + w - textW(s, k), y - k, '#ffe07a', k); } }
    if (Rush.ann) { const a = Rush.ann, age = 1.5 - a.t, kk = Math.min(k * (a.big > 1 ? 3 : 2) + (age < 0.07 ? k : 0), Math.max(1, Math.floor((W * 0.94) / textW(a.s)))); this.ctext(a.s, cx, cy - 74 * k, a.t < 0.3 && (G.time * 20) & 1 ? '#ff5a9a' : age < 0.12 ? '#ffffff' : '#ffd040', kk, '#6a1030'); }
    for (const e of G.enemies) if (!e.dead && (e.state === 'dazed' || p.sneak(e))) { const dx = e.x - p.x, dz = e.z - p.z, D = Math.hypot(dx, dz); if (D < 4 && (dx * fwdX(p.yaw) + dz * fwdZ(p.yaw)) / (D || 1) > 0.6) { this.ctext(e.awake ? '[F] FINISH HIM' : '[F] SURPRISE HIM', cx, cy - 34 * k, (G.time * 8) & 1 ? '#ffffff' : '#80ffa0', k); break; } }

    // ---- cover widget
    const y0 = H - barH - 22 * k;
    if (p.cover) {
      const safe = !p.exposed; c.fillStyle = safe ? '#58e08a' : '#ffb040'; const w = 74 * k, x = cx - w / 2; for (const s of [0, 1]) { c.fillRect(x + s * (w - 2 * k), y0 - 3 * k, 2 * k, 15 * k); c.fillRect(x + s * (w - 7 * k), y0 - 3 * k, 7 * k, k); c.fillRect(x + s * (w - 7 * k), y0 + 11 * k, 7 * k, k); }
      const soft = G.coverKind(p.cover) === 'SOFT';
      this.ctext(safe ? (p.blind && p.arms.flashT > 0 ? 'BLIND FIRE' : soft ? 'SOFT COVER' : 'IN COVER') : 'EXPOSED', cx, y0 + k, safe ? (soft ? '#d8e060' : '#58e08a') : '#ffb040', k);
      if (p.cover.prop && p.cover.prop.hp < Infinity) { const f = clamp(p.cover.prop.hp / p.cover.prop.hp0, 0, 1); c.fillStyle = '#14121a'; c.fillRect(x + 8 * k, y0 + 14 * k, w - 16 * k, 2 * k); c.fillStyle = f > 0.5 ? '#c8b070' : '#ff5030'; c.fillRect(x + 8 * k, y0 + 14 * k, (w - 16 * k) * f, 2 * k); }
      if (p.peekKind && safe) { const g = p.peekKind; c.fillStyle = '#f4f0e0'; const tri = (x, y, dx, dy) => { for (let i = 0; i < 4; i++) { const w = i; if (dy) c.fillRect(x - w * k, y + i * k, (2 * w + 1) * k, k); else c.fillRect(x - i * dx * k, y - w * k, k, (2 * w + 1) * k); } }; if (g === 'over') tri(cx, y0 - 12 * k, 0, 1); else if (g === 'side') tri(cx + Math.sign(p.edge) * 48 * k, y0 + 4 * k, Math.sign(p.edge), 0); }
    } else if (p.near && p.near.t < 1.25 && !p.vault && !p.dead) this.ctext(G.coverKind(p.near) === 'SOFT' ? '[Q] SOFT COVER' : '[Q] COVER', cx, y0 + k, '#a8a4b4', k);

    // ---- prompts and messages
    const u = p.dead ? null : p.useTarget; if (u && u.label) this.ctext('[E] ' + u.label, cx, cy + 34 * k, '#ffe07a', k);
    else if (p.kickTarget && !p.dead) this.ctext('[F] KICK IT OPEN', cx, cy + 34 * k, '#ffe07a', k);
    this.msgs = this.msgs.filter((m) => (m.t -= dt) > 0); this.msgs.forEach((m, i) => { c.globalAlpha = Math.min(1, m.t * 2); this.text(m.s, 6 * k, (6 + i * 10) * k, { item: '#ffe07a', good: '#80ffa0', bad: '#ff7050' }[m.kind] || '#fff', k); c.globalAlpha = 1; });
    if (this.quip) { this.quip.t -= dt; const q = this.quip; this.ctext(q.s, cx, 24 * k, '#ffffff', k); if (q.t <= 0) this.quip = null; }
    if (this.hintT > 0 && this.hintWhile && !this.hintWhile()) this.hintT = 0;
    if (this.hintT > 0) { this.hintT -= dt; this.ctext(this.hintS, cx, H - barH - 50 * k, '#8fd8ff', k); }
    if (G.objective) { const s = G.level.obj[G.objective] + (G.count ? ' ' + G.count() : ''); this.objT = Math.max(0, (this.objT || 0) - dt); this.text(s, W - textW(s, k) - 6 * k, 6 * k, this.objT > 0 && (G.time * 5) & 1 ? '#ffffff' : '#b9a8d8', k); }
    const b = G.bossE; if (b && b.awake && !b.dead) { const w = Math.min(W * 0.5, 240 * k), x = cx - w / 2, y = 38 * k; this.ctext(b.T.name + (b.phase === 'stun' ? ' - STUNNED, LET HIM HAVE IT' : ''), cx, y - 1, '#c8ff70', k); c.fillStyle = '#14121a'; c.fillRect(x - 1, y + 9 * k, w + 2, 6 * k); c.fillStyle = b.phase === 'shell' ? '#8a8894' : '#a4d040'; c.fillRect(x, y + 9 * k + 1, w * clamp(b.hp / b.hpMax, 0, 1), 6 * k - 2); }

    // ---- status bar
    const y = H - barH; this.panel(0, y, W, barH);
    const cell = (x, w, label, val, col, icon) => { this.text(label, x + 3 * k, y + 3 * k, '#a29db0', k, null); this.well(x + 3 * k, y + 11 * k, w - 6 * k, 12 * k); this.text(val, x + 6 * k, y + 13 * k, col, k, null); if (icon) icon(x, w); };
    const hp = Math.ceil(p.hp); const big = (x, label, v, col) => { this.text(label, x, y + 3 * k, '#a29db0', k, null); this.well(x, y + 11 * k, 46 * k, 12 * k); this.text(v, x + 3 * k, y + 13 * k, col, k, null); c.fillStyle = col; c.fillRect(x + 24 * k, y + 14 * k, (19 * k * clamp(parseInt(v) / 100, 0, 1)) | 0, 6 * k); };
    big(5 * k, 'HEALTH', String(hp), hp > 60 ? '#ff8a5a' : hp > 30 ? '#ffb040' : (G.time * 5) & 1 ? '#ff3020' : '#a01810'); big(56 * k, 'ARMOR', String(Math.ceil(p.armor)), '#6aa8ff');
    const wx = 110 * k; this.text('WEAPONS', wx, y + 3 * k, '#a29db0', k, null); WLIST.forEach((w, i) => { const x = wx + i * 15 * k; this.well(x, y + 11 * k, 13 * k, 12 * k); const own = A.own[w], cur = (A.next || A.cur) === w; if (cur) { c.fillStyle = '#7a5a1c'; c.fillRect(x + 1, y + 11 * k + 1, 13 * k - 2, 12 * k - 2); } this.text(String(i + 1), x + 4 * k, y + 13 * k, own ? (cur ? '#ffe07a' : '#d8d4e0') : '#3c3946', k, null); });
    const gx = wx + 79 * k; this.text('NADES', gx, y + 3 * k, '#a29db0', k, null); this.well(gx, y + 11 * k, 30 * k, 12 * k); for (let i = 0; i < 6; i++) { c.fillStyle = i < A.nades ? '#8fc040' : '#2a2833'; c.fillRect(gx + (3 + i * 4) * k, y + 14 * k, 3 * k, 6 * k); }
    for (const [i, q] of ['blue', 'red', 'gold'].filter((q) => G.keys[q]).entries()) { const x = gx + (36 + i * 20) * k; this.text('KEY', x, y + 3 * k, '#a29db0', k, null); this.well(x, y + 11 * k, 18 * k, 12 * k); c.fillStyle = { blue: '#3f7cff', red: '#ff4a3c', gold: '#e0a020' }[q]; c.fillRect(x + 3 * k, y + 14 * k, 11 * k, 6 * k); c.fillStyle = '#ffd050'; c.fillRect(x + 5 * k, y + 16 * k, 2 * k, 2 * k); }
    const ax = W - 104 * k; this.text(d.name, ax, y + 3 * k, '#a29db0', k, null); this.well(ax, y + 11 * k, 99 * k, 12 * k); const mag = A.mag[A.cur], s = mag + '/' + A.res[d.ammo]; this.text(s, ax + 3 * k, y + 13 * k, A.boost > 0 ? '#80ffa0' : mag <= d.mag * 0.25 ? '#ff6040' : '#ffe07a', k, null);
    const pw = 52 * k, per = Math.max(1, Math.floor(pw / d.mag)), bw = Math.max(1, per - (per > 2 ? 1 : 0)); for (let i = 0; i < d.mag; i++) { c.fillStyle = i < mag ? (A.boost > i ? '#80ffa0' : '#ffc850') : '#2a2833'; c.fillRect(ax + 96 * k - (i + 1) * per, y + 14 * k, bw, 6 * k); }

    if (this.card) { const q = this.card; q.t -= dt; c.globalAlpha = clamp(q.t * 1.5, 0, 1); this.ctext(q.id, cx, cy - 62 * k, '#b6e04a', k); this.ctext(q.s, cx, cy - 50 * k, '#fff3d0', 3 * k, '#6a1030'); c.globalAlpha = 1; if (q.t <= 0) this.card = null; }
    if (p.dead) { this.ctext('EXTERMINATED', cx, cy - 20 * k, '#ff4030', 3 * k); if (p.deadT > 1) this.ctext('CLICK TO CLOCK BACK IN', cx, cy + 14 * k, '#ffffff', k); }
    if (G.opts.fps) this.text(Math.round(G.fps) + ' FPS', 6 * k, H - barH - 12 * k, '#80ffa0', k);
    if (this.map) this.drawMap(W, H - barH, k);
  },
  drawMap(W, H, k) {
    const c = this.c, p = G.player, z = 5.2 * k, X = (x) => W / 2 + (x - p.x) * z, Y = (y) => H / 2 + (y - p.z) * z; c.fillStyle = 'rgba(8,6,14,0.72)'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    for (const s of G.world.sectors) { if (!s.seen) continue; for (const w of s.walls) { const solid = !w.nb || (!w.nb.upT && w.nb.openC !== undefined && w.nb.c - w.nb.f < 0.1), door = w.nb && (w.nb.upT || s.upT); if (!solid && !door && Math.abs(w.nb.f - s.f) < 0.1) continue; c.strokeStyle = solid ? '#e8b860' : door ? '#5a90ff' : '#6e6a7c'; c.beginPath(); c.moveTo(X(w.ax), Y(w.az)); c.lineTo(X(w.bx), Y(w.bz)); c.stroke(); } }
    c.fillStyle = '#7a4a26'; for (const q of G.world.props) if (q.solid && q.alive && q.sec.seen) c.fillRect(X(q.x0), Y(q.z0), (q.x1 - q.x0) * z, (q.z1 - q.z0) * z);
    c.fillStyle = '#ff5040'; for (const e of G.enemies) if (!e.dead && e.awake && e.lostT < 3) c.fillRect(X(e.x) - 2, Y(e.z) - 2, 4, 4);
    c.strokeStyle = '#80ffa0'; const a = p.yaw, fx = fwdX(a), fz = fwdZ(a); c.beginPath(); c.moveTo(W / 2 - fx * 4 * k - fz * 3 * k, H / 2 - fz * 4 * k + fx * 3 * k); c.lineTo(W / 2 + fx * 6 * k, H / 2 + fz * 6 * k); c.lineTo(W / 2 - fx * 4 * k + fz * 3 * k, H / 2 - fz * 4 * k - fx * 3 * k); c.stroke(); c.restore();
  },
};

// soft cover only weakens what hits you (docs/SPEC-COVER.md, rule 5)
G.coverKind = (c) => (c && c.prop && c.prop.pen ? 'SOFT' : 'HARD');
