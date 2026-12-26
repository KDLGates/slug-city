// npm run cover  ->  press/cover-630x500.png, the itch.io cover, drawn by the game's own renderer.
// Change the staging below (camera, who stands where) to compose a different shot.
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'press', 'cover-630x500.png');

// runs inside the game page, after tools/dbg.js
async function shoot() {
  while (!(typeof G === 'object' && G.world && typeof R === 'object' && R.shMesh && R.main)) await new Promise((r) => setTimeout(r, 50)); // the game has finished starting
  await document.fonts.load('700 96px Silkscreen'); // the menu's title face
  if (!document.fonts.check('700 96px Silkscreen')) throw new Error('the title font did not load: connect to the internet and retry');
  const W = 630, H = 500, cam = { x: 1.5, z: 9.4, yaw: -1.05, pitch: 0.09 };
  const foes = [['boss', 4.6, -0.7], ['goon', 3.3, -2.0], ['enforcer', 3.6, 1.5]]; // type, metres ahead, metres to the right

  T.level(0); G.manual = true; G.god = true; G.opts.res = H; R.resize(); G.enemies = []; G.zones = []; G.onTick = null; G.onEnter = () => {};
  T.put(cam.x, cam.z, cam.yaw, cam.pitch);
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  for (const [type, ahead, right] of foes) {
    const x = cam.x + fx * ahead + rx * right, z = cam.z + fz * ahead + rz * right, e = new Enemy(type, x, z, { yaw: yawTo(cam.x - x, cam.z - z) });
    e.state = 'aim'; G.enemies.push(e);
  }
  G.player.arms.cur = 'shotgun'; G.player.arms.flashT = 0; G.time = 3.2; drawWorld(); // flashT 0: no gunfire

  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(document.getElementById('game'), 0, 0, W, H);
  const fade = g.createLinearGradient(0, 0, 0, 210); fade.addColorStop(0, 'rgba(11,8,18,.92)'); fade.addColorStop(0.6, 'rgba(11,8,18,.6)'); fade.addColorStop(1, 'rgba(11,8,18,0)');
  g.fillStyle = fade; g.fillRect(0, 0, W, 210); g.textAlign = 'center';
  const word = (s, y, size, fill, shade) => {
    g.font = `700 ${size}px Silkscreen`; const put = (colour, dx, dy) => { g.fillStyle = colour; g.fillText(s, W / 2 + dx, y + dy, W - 40); };
    for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [-4, -4], [4, -4], [0, 12], [-4, 12], [4, 12]]) put('#0b0812', dx, dy);
    put(shade, 0, 8); put(fill, 0, 0);
  };
  word('SLUG CITY', 96, 96, '#fff0d0', '#b02668'); word('LAST CALL', 148, 46, '#b6e04a', '#4c6a14');
  const px = g.getImageData(0, H / 2, W, H / 2).data; let lit = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 60) lit++;
  if (lit < px.length / 40) throw new Error('the scene came out blank, so nothing was written');
  return c.toDataURL('image/png');
}

app.commandLine.appendSwitch('force-device-scale-factor', '1');
app.setPath('userData', path.join(app.getPath('temp'), 'slug-city-cover'));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 630, height: 500, useContentSize: true, webPreferences: { offscreen: true } });
  try {
    await win.loadFile(path.join(root, 'index.html'));
    await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, 'dbg.js'), 'utf8') + ';0');
    const png = Buffer.from((await win.webContents.executeJavaScript(`(${shoot})()`)).split(',')[1], 'base64');
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, png);
    console.log(`${out}: ${png.readUInt32BE(16)}x${png.readUInt32BE(20)}, ${(png.length / 1024).toFixed(0)} KB`);
    app.exit(0);
  } catch (e) { console.error('cover failed: ' + e.message); app.exit(1); }
});
