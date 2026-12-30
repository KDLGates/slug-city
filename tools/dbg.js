window.T = {
  start(){ G.manual=true; G.mode='play'; show(null); },
  step(n,inp={},dt=1/60){ const off={firePressed:false,jump:false,crouch:false,cover:false,use:false,reload:false,kick:false,nadeDown:false}; for(let i=0;i<n;i++) tick(dt,{...inp,...(i?off:{})}); },
  put(x,z,yaw,pitch=0,y){ const p=G.player; p.x=x;p.z=z;p.sec=G.world.find(x,z);p.y=y??G.world.fl(p.sec,x,z);p.yaw=yaw;p.pitch=pitch;p.vx=p.vy=p.vz=0;p.vault=null;p.slideT=0;p.ground=true;p.cover=null;p.crouch=false;p.pushed=p.breakOut=false;p.shotT=0;p.near=null;p.recP=p.recY=0;p.shake=0;p.stepOff=0;p.eye=1.6;p.rise=p.lean=p.roll=0;p.camera(0.016);p.sec.seen=true; },
  sheet(views,cols=2){ let c=document.getElementById('dbg'); if(!c){c=document.createElement('canvas');c.id='dbg';c.style.cssText='position:fixed;inset:0;z-index:99;width:100%;height:100%;background:#222';document.body.append(c);} const rows=Math.ceil(views.length/cols); c.width=R.w*cols;c.height=R.h*rows; const x=c.getContext('2d');x.imageSmoothingEnabled=false; views.forEach((v,i)=>{ if(typeof v==='function')v(); else T.put(...v); drawWorld(); HUD.draw(0.016); const X=(i%cols)*R.w,Y=((i/cols)|0)*R.h; x.drawImage(document.getElementById('game'),X,Y); x.drawImage(document.getElementById('hud'),X,Y);}); },
  off(){const c=document.getElementById('dbg'); if(c)c.remove();},
  fresh(){ newGame(); T.start(); }
};
T.go=(x,z,o={})=>{ const p=G.player; let n=0,best=1e9,stall=0; const path=o.direct?[{x,z}]:(G.nav.path(p.x,p.z,x,z,60000,false,0.8,p.y,o.y)||[{x,z}]); if(path.length>1)path.shift(); path.push({x,z});
  for(const q of path){ let m=0; while(Math.hypot(q.x-p.x,q.z-p.z)>0.3 && m++<400){ p.yaw=yawTo(q.x-p.x,q.z-p.z); const inp={fwd:true,sprint:o.sprint}; const u=p.useTarget; if(m%30===10&&u&&u.door&&!u.door.open) inp.use=true; tick(1/60,inp); n++; } if(m>=400) return {ok:false,at:[+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2)],want:[q.x,q.z],sec:p.sec.id}; }
  return {ok:true,t:+(n/60).toFixed(1),sec:p.sec.id}; };
T.quiet=()=>{ G.enemies.forEach(e=>{e.ambush=true;e.sense=()=>{};}); G._n=G.noise; G.noise=()=>{}; G.wake=()=>{}; };
T.act=(k,yaw,pitch=0)=>{ const p=G.player; if(yaw!==undefined)p.yaw=yaw; p.pitch=pitch; T.step(2); T.step(1,{[k]:true}); T.step(30); };
// crude human: hides, peeks, shoots with reaction time and aim error
T.fight=(secs,o={})=>{ const p=G.player, st={}, kinds={}; let react=0,hideT=0,t=0,hp0=p.hp,dmg=0,last=p.hp,flips=0,nades=0,shots=0; const FB=fireBullet; const n0=G.stats.kills;
  for(;t<secs&&!p.dead;t+=1/60){ let tgt=null,bd=1e9; for(const e of G.enemies){ if(e.dead||!e.awake)continue; st[e.state]=(st[e.state]||0)+1; if(e.cover&&e.state==='run')kinds[e.cover.table?'table':e.cover.kind]=(kinds[e.cover.table?'table':e.cover.kind]||0)+1; const d=Math.hypot(e.x-p.x,e.z-p.z); if(d<bd&&d<30){ if(G.world.los(p.x,p.y+1.5,p.z,e.x,e.eyeY,e.z)){bd=d;tgt=e;} } }
    if(p.hp<last){dmg+=last-p.hp; if(last-p.hp>6)hideT=Math.max(hideT,0.9);} last=p.hp; hideT-=1/60; const inp={}; const A=p.arms; if(A.mag[A.cur]===0||(!tgt&&A.mag[A.cur]<A.d.mag*0.5)) inp.reload=A.reloadT<0;
    if(tgt){ react+=1/60; const k=Math.min(1,0.14), ty=yawTo(tgt.x-p.camX,tgt.z-p.camZ), tp=Math.atan2(tgt.eyeY-0.25-p.camY,bd); p.yaw+=angDiff(ty,p.yaw)*k+rnd(-.006,.006); p.pitch+=(tp-p.pitch)*k+rnd(-.005,.005); if(hideT<=0&&A.reloadT<0) {inp.aim=true; if(react>0.35&&p.ads>0.8&&A.cool<=0) {inp.fire=true;inp.firePressed=(t*60|0)%9===0;} } } else react=0;
    if(o.cover&&!p.cover&&(t*60|0)%30===0) inp.cover=true; tick(1/60,inp); }
  return {t:+t.toFixed(1),hp:Math.round(p.hp),dmg:Math.round(dmg),kills:G.stats.kills-n0,alive:G.enemies.filter(e=>e.awake&&!e.dead).length,states:Object.fromEntries(Object.entries(st).map(([k,v])=>[k,+(v/60).toFixed(1)])),kinds,flips:G.world.props.filter(q=>q.type==='table'&&q.flipped).length,shots:G.stats.shots,hits:G.stats.hits,heads:G.stats.heads}; };
T.log=()=>{ G.dmgBy={}; const h=Player.prototype.hurt; if(!window.__h){window.__h=h; Player.prototype.hurt=function(d,f,k){ const b=this.hp; window.__h.call(this,d,f,k); const n=k+(f&&f.type?':'+f.type:''); G.dmgBy=G.dmgBy||{}; G.dmgBy[n]=Math.round(((G.dmgBy[n]||0)+b-this.hp)*10)/10; }; } };
T.soak=(ms,lv=0)=>{ T.level(lv); const end=performance.now()+ms, bad=[]; let n=0,deaths=0,keys={},tele=0,sim=0,worst=0; const p=()=>G.player; G.god=false; const vis={};
  while(performance.now()<end&&bad.length<5){ if(n%40===0){ keys={fwd:Math.random()<.7,back:Math.random()<.15,left:Math.random()<.3,right:Math.random()<.3,sprint:Math.random()<.4,aim:Math.random()<.35,fire:Math.random()<.3,nadeHeld:Math.random()<.1}; }
    if(n%420===0){ const s=pick(G.world.sectors.filter(s=>s.c-s.f>1.8)); const q=pick(s.walls); const x=(q.ax+q.bx)/2+q.nx*.8,z=(q.az+q.bz)/2+q.nz*.8; if(G.world.inside(s,x,z)&&G.world.fits(x,z,G.world.fl(s,x,z),.32,1.7)){T.put(x,z,rnd(TAU));G.onEnter(p().sec);tele++;} G.keys.blue=true; const A=p().arms; for(const w of WLIST)A.own[w]=true; A.res={cal:99,shells:40,drum:200,rockets:9}; A.nades=4; }
    p().look(rnd(-60,60),rnd(-25,25)); const r=Math.random; const inp={...keys,firePressed:r()<.05,jump:r()<.02,crouch:r()<.01,cover:r()<.02,use:r()<.04,reload:r()<.01,kick:r()<.02,nadeDown:keys.nadeHeld&&r()<.1};
    try{ const t0=performance.now(); tick(1/60,inp); if(n%30===0){drawWorld();HUD.draw(1/60);} worst=Math.max(worst,performance.now()-t0); if(p().dead&&p().deadT>1.1){deaths++;respawn();} }catch(e){ bad.push(String(e.stack).slice(0,400)); }
    const q=p(); if(!q.sec||!isFinite(q.x+q.y+q.z+q.camY+q.vx)) {bad.push('NaN/void '+JSON.stringify([q.x,q.y,q.z]));} else { vis[q.sec.id]=1; if(!G.world.inside(q.sec,q.x,q.z)) bad.push('outside '+q.sec.id+[q.x,q.z]); if(!q.vault&&!q.dead&&q.y<G.world.fl(q.sec,q.x,q.z)-0.12) bad.push('under floor '+q.sec.id+' '+q.y); }
    for(const e of G.enemies) if(!isFinite(e.x+e.y+e.z)){bad.push('enemy NaN '+e.type+e.state);break;}
    if(G.mode==='win'){T.level(G.levelI);} n++; sim+=1/60; }
  return JSON.stringify({simSecs:Math.round(sim),tele,deaths,worstMs:+worst.toFixed(1),avgMs:+(ms/n).toFixed(2),visited:Object.keys(vis).length+'/'+G.world.sectors.length,kills:G.stats.kills,secrets:G.stats.secrets,parts:FX.parts.length,bad}); };

// enter cover on every side of every chest-high prop, from several distances and angles
T.cover=(skip=1)=>{ let cs=0; const W=G.world,p=G.player,r={tried:0,entered:0,dropped:0,offSnug:0,jump:0,flick:0,slow:0,maxT:0,bad:[]}; const want=['crate','cratemetal','barrier','sandbags','car','lowwall','column','dumpster','pooltable','counter'];
  for(const q of W.props.filter(q=>want.includes(q.type)&&q.alive)) for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]) for(const dist of [0.45,0.8,1.2]) for(const ang of [0,0.5,-0.5]) for(const along of [0,0.8]) {
    const hw=(q.x1-q.x0)/2,hd=(q.z1-q.z0)/2, off=along*(nx?hd:hw); const x=q.x+nx*(hw+dist)+(nz?off:0), z=q.z+nz*(hd+dist)+(nx?off:0), s=W.find(x,z); if(!s)continue; const y=W.fl(s,x,z); if(Math.abs(y-q.y0)>0.05||!W.fits(x,z,y,0.32,1.7))continue;
    T.put(x,z,yawTo(-nx,-nz)+ang); p.update(1/60,{}); if(!p.near||cs++%skip)continue; r.tried++; let px=p.x,pz=p.z,pe=p.camY,dir=0,mx=0,fl=0; p.update(1/60,{cover:true}); if(!p.cover){r.bad.push(['noentry',q.type,dist,ang,along]);continue;} r.entered++; let done=-1,lost=false;
    for(let i=0;i<60;i++){ p.update(1/60,{}); mx=Math.max(mx,Math.hypot(p.x-px,p.z-pz)); const v=Math.sign(Math.round((p.camY-pe)*500)); if(v&&dir&&v!==dir)fl++; if(v)dir=v; px=p.x;pz=p.z;pe=p.camY; if(!p.cover){lost=true;break;} if(done<0&&!p.cover.snap)done=i; }
    if(lost){r.dropped++;if(r.bad.length<14)r.bad.push(['dropped',q.type,dist,ang,along,nx,nz]);continue;} const g=Math.abs(p.near.t-(p.cover.low?0.62:0.37)); if(g>0.08){r.offSnug++;if(r.bad.length<14)r.bad.push(['snug',q.type,+p.near.t.toFixed(2),p.cover.low]);} if(mx>0.2)r.jump++; if(fl>1)r.flick++; r.maxT=Math.max(r.maxT,done); }
  return JSON.stringify(r); };
T.moves=()=>{ T.range(); const p=G.player,o={}; const at=(d)=>{T.put(13+0.28+d,26.2,WEST);}; // barrier at 13,26.2 turned
  at(2.2); T.step(1,{cover:true,fwd:true,sprint:true}); let k=0; while(!p.cover&&k++<40)T.step(1,{fwd:true,sprint:true}); o.buffered=!!p.cover; T.step(40); o.held=!!p.cover; o.d=+p.near.t.toFixed(2);
  T.step(30,{aim:true}); o.peekEye=+p.camY.toFixed(2); T.step(30); o.downEye=+p.camY.toFixed(2); T.step(60,{left:true}); o.strafeHeld=!!p.cover; T.step(1,{jump:true}); o.vault=!!p.vault; T.step(40); o.over=p.x<13;
  at(1); T.step(1,{cover:true}); T.step(40); T.step(20,{back:true}); o.backOut=!p.cover; at(1); T.step(1,{cover:true}); T.step(5); T.step(1,{cover:true}); o.toggleOff=!p.cover;
  at(5); T.step(40,{fwd:true,sprint:true}); at(3.5); p.vx=-8; T.step(1,{fwd:true,sprint:true,crouch:true,crouchHeld:true}); k=0; while(!p.cover&&k++<60)T.step(1,{crouchHeld:true}); T.step(30); o.slideIn=!!p.cover;
  T.put(8,11,EAST); T.step(1,{cover:true}); o.noneYet=!p.cover; HUD.hintS=''; T.step(30); o.hint=HUD.hintS; const tb=G.world.props.find(q=>q.type==='table'&&q.alive&&!q.flipped); T.put(tb.x-1.6,tb.z,EAST); tb.use(); T.step(20); const tx=tb.x,tz=tb.z; T.step(1,{cover:true}); T.step(40); o.table=[!!p.cover,tb.flipped];
  return JSON.stringify(o); };
// notes per bar as text, to count how often a bar comes back
T.music=async(bars=96)=>{ const out={}; const rec=(M,drive)=>{ const seen=[],bar=[]; const tn=Snd.tone,nz=Snd.noise; Snd.tone=(d,o)=>bar.push('t'+Math.round(o.f0)+(o.type||''));Snd.noise=(d,o)=>bar.push('n'+Math.round(o.f0)); for(let b=0;b<bars;b++){bar.length=0;for(let s=0;s<16;s++){bar.push('|');drive();} seen.push(bar.join());} Snd.tone=tn;Snd.noise=nz; return seen; };
  const oldDrive=()=>{ const c=Snd.ctx,m=G.mode; G.mode='play'; Snd.ctx={currentTime:0}; const M=OldMusic; const T0=M.tracks[M.track]; M.next=0.139; M.update(); Snd.ctx=c;G.mode=m; };
  for(const [n,tr] of [['track0',0],['track1',1]]) for(const heat of [0,1]){ OldMusic.setTrack(tr);OldMusic.heat=heat; Music.setTrack(tr);Music.heat=heat; const u=(a)=>new Set(a).size; const a=rec(OldMusic,oldDrive), b=rec(Music,()=>Music.emit(0)); out[n+(heat?' fight':' calm')]={oldUnique:u(a),newUnique:u(b),of:bars}; }
  const render=async(M,secs,old)=>{ const c=new OfflineAudioContext(1,44100*secs,44100),sv=[Snd.ctx,Snd.mus,Snd.noiseBuf]; Snd.ctx=c; Snd.mus=c.createGain(); Snd.mus.connect(c.destination); const nb=c.createBuffer(1,88200,44100),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;Snd.noiseBuf=nb; let t=0.05; const tn=Snd.tone,nz=Snd.noise; if(old){ const m=G.mode;G.mode='play'; let off=0; Snd.tone=function(a,o){tn.call(Snd,a,{...o,t:(o.t||0)-0.139+off})};Snd.noise=function(a,o){nz.call(Snd,a,{...o,t:(o.t||0)-0.139+off})}; while(t<secs-1){off=t;M.next=0.139;M.update();t+=60/M.tracks[M.track].bpm/4;} G.mode=m;Snd.tone=tn;Snd.noise=nz; } else while(t<secs-1)t+=M.emit(t);
    [Snd.ctx,Snd.mus,Snd.noiseBuf]=sv; const x=(await c.startRendering()).getChannelData(0); let pk=0,s=0; for(const v of x){pk=Math.max(pk,Math.abs(v));s+=v*v;} return [+pk.toFixed(2),+Math.sqrt(s/x.length).toFixed(3)]; };
  for(const heat of [0,1]) { for(const M of [OldMusic,Music]){M.setTrack(0);M.heat=heat;} out['peak,rms old heat'+heat]=await render(OldMusic,40,true); out['peak,rms new heat'+heat]=await render(Music,40); } Music.setTrack(0);Music.heat=0; return JSON.stringify(out,null,1); };

// aggressive bot: closes on dazed enemies to finish them, uses Salt Rush, strafes. skill 0..1 sets aim error and reactions
T.brawl=(secs,o={})=>{ const p=G.player, sk=o.skill??0.5; let t=0,react=0,sd=1,sc=0,minhp=p.hp,rushes=0,dmg=0,last=p.hp; const n0=G.stats.kills,x0=G.stats.execs||0, d0=G.stats.deaths; const byT={}; const died=[]; let idle=0;
  for(;t<secs&&!p.dead;t+=1/60){ if(p.hp<last)dmg+=last-p.hp; last=p.hp; minhp=Math.min(minhp,p.hp); const inp={}, A=p.arms; let tgt=null,bs=-1e9,dz=null; for(const e of G.enemies){ if(e.dead||!e.awake)continue; const d=Math.hypot(e.x-p.x,e.z-p.z); if(d>34||!G.world.los(p.x,p.y+1.5,p.z,e.x,e.eyeY,e.z))continue; if(e.state==='dazed'&&d<4)dz=e; let s=-d; if(e.type==='kegger')s+=9; if(e.type==='marksman')s+=8; if(e.type==='leech')s+=d<4?6:-4; if(s>bs){bs=s;tgt=e;} }
    if(dz)tgt=dz; sc-=1/60; if(sc<=0){sc=rnd(0.5,1.3);sd*=-1;}
    if(tgt){ idle=0; react+=1/60; const d=Math.hypot(tgt.x-p.x,tgt.z-p.z), k=0.1+sk*0.14, er=(1-sk)*0.022; p.yaw+=angDiff(yawTo(tgt.x-p.camX,tgt.z-p.camZ),p.yaw)*k+rnd(-er,er); p.pitch+=(Math.atan2((tgt.type==='leech'?tgt.y+0.25:tgt.type==='shellback'?tgt.y+1.55:tgt.eyeY-0.3)-p.camY,d)-p.pitch)*k+rnd(-er,er);
      if(dz){ if((t*60|0)%12===0)inp.kick=true; inp.fwd=d>1.4; } else { if(d<2&&(t*60|0)%30===0)inp.kick=true; inp.fire=react>0.28-0.15*sk; inp.firePressed=inp.fire&&(t*60|0)%(10-4*sk|0)===0; inp[sd>0?'left':'right']=true; if(d>13)inp.fwd=true; if(d<4.5)inp.back=true; }
      const own=A.own, want=d<8&&own.shotgun&&A.mag.shotgun+A.res.shells>0?'shotgun':own.smg&&A.mag.smg+A.res.drum>0?'smg':'pistol'; if(A.cur!==want&&!A.next&&A.reloadT<0)A.select(want);
    } else { react=0; idle+=1/60; if(A.mag[A.cur]<A.d.mag*0.7&&A.reloadT<0)inp.reload=true; const e=G.enemies.filter(e=>!e.dead&&e.awake).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]; if(e){ if((t*60|0)%20===0)p._pth=G.nav.path(p.x,p.z,e.x,e.z,20000); const q=p._pth&&(p._pth.find((q,i)=>i&&Math.hypot(q.x-p.x,q.z-p.z)>0.5)); if(q){p.yaw+=angDiff(yawTo(q.x-p.x,q.z-p.z),p.yaw)*0.2;inp.fwd=true;} } else if(idle>3.5)break; }
    T.dodge&&T.dodge(inp); if(Rush.v>=100&&Rush.on<=0&&tgt){inp.rush=true;rushes++;} tick(1/60,inp); }
  return {t:+t.toFixed(1),hp:Math.round(p.hp),minhp:Math.round(minhp),dmg:Math.round(dmg),kills:G.stats.kills-n0,execs:(G.stats.execs||0)-x0,chain:Rush.best,rushes,left:G.enemies.filter(e=>e.awake&&!e.dead).map(e=>e.type+':'+e.state).join()}; };
// every spawn point must be on open floor and able to reach the player's side of the map
T.spawns=()=>{ const bad=[]; const ck=(n,t,x,z,Y)=>{ const s=G.world.find(x,z); if(!s)return bad.push([n,t,x,z,'void']); const y=Y===undefined?G.world.fl(s,x,z):Y; if(!G.world.fits(x,z,y,t==='bruiser'?0.46:t==='leech'?0.2:0.34,t==='leech'?0.4:1.6))bad.push([n,t,x,z,'blocked']); const k=G.nav.idx(x,z,y); if(k<0||!G.nav.ok[k]||Math.abs(G.nav.y[k]-y)>0.6)bad.push([n,t,x,z,'nonav']); }; for(const n in G.waves)for(const [t,x,z] of G.waves[n]||[])ck(n,t,x,z); for(const e of G.enemies)if(e.type!=='boss')ck('init',e.type,e.x,e.z,e.y); for(const c of G.chains)for(const d of c.doors){ ck('door '+c.id,'goon',d.x,d.z,d.y); const g=G.enemies.find(e=>c.set.has(e.group)); if(g&&!G.nav.path(d.x,d.z,g.x,g.z,60000,true,0.8,d.y,g.y))bad.push(['noroute',c.id,d.x,d.z]); } for(const k in G.via)for(const d of G.via[k])ck('via '+k,'goon',d.x,d.z,d.y); return JSON.stringify(bad); };
// the wall grid must give exactly the same answers as scanning every wall
T.grid=(n=3000)=>{ const W=G.world,b=W.bounds; let bad=0,free=0; const near=W.near; for(let i=0;i<n;i++){ const x=rnd(b[0],b[2]),z=rnd(b[1],b[3]),s=W.find(x,z); if(!s)continue; const y=W.fl(s,x,z),r=rnd(0.2,0.46),dx=rnd(-1,1),dz=rnd(-1,1); const run=()=>{const a={x,z,y,r,h:1.7,sec:s}; const f=W.fits(x,z,y,r,1.7),k=W.slide(a,dx,dz); return [f,k,a.x.toFixed(6),a.z.toFixed(6)].join();}; const A=run(); W.near=()=>W.walls; const B=run(); W.near=near; delete W.near; if(A!==B)bad++; if(A.startsWith('true'))free++; } return {bad,free}; };

// ---------------------------------------------------------------- episode
T.level=(i,diff=1)=>{ G.opts.difficulty=diff; newGame(i); T.start(); };
// a flat yard to try things in, so that no test depends on a level: open ground, one car, a barrier, chest-high cover at 35,6.9,
// a hot plate and a ledge too high to climb
T.range=()=>{ const lot={rect:[-10,-20,100,30],f:0,c:8,ft:'asphalt',ct:null,wt:'brick',light:[.7,.7,.7]}, plate={in:'lot',f:0,c:8,ft:'hotplate',ct:null,wt:'metal',light:[.6,.42,.36]};
  LEVELS.push({ id:'RANGE', name:'RANGE', par:'1:00', music:0, obj:{start:'TEST'}, first:'start', keyObj:{}, marks:[], looks:['goon'], start:[0,9,EAST], kit:LEVELS[0].kit, quips:[],
    sectors:[{id:'lot',...lot},{id:'hot1',...plate,rect:[69,-7.5,75,-2],hot:.01},{id:'ledge',in:'lot',...lot,rect:[35,-19.4,40,-17],f:3.2},{id:'next',...lot,rect:[100.3,-20,110,30]}],
    build(){ S('car',24,22,0,{t:'carred'}); S('barrier',13,26.2,1); S('lowwall',35,6.9,0,{t:'brick',w:1.4}); S('crate',30,-2); S('crate',42,-1); S('boiler',60,-12); S('column',50,14); S('table',18,22); S('table',14,3,1); wireLevel({}); } });
  try{ T.level(LEVELS.length-1); } finally { LEVELS.pop(); } };
// sectors must not overlap (unless nested), props and pickups must stand in the world, spawns on open floor
T.audit=(i)=>{ T.level(i); const W=G.world, out={sectors:W.sectors.length,props:W.props.length,enemies:G.enemies.length,overlap:[],voids:[],stuck:[],unlinked:[]}; const up=(s)=>{const r=[];while(s.def&&s.def.in){s=W.byId[s.def.in];r.push(s);}return r;}; const seen={};
  const b=W.bounds; for(let x=b[0]+.13;x<b[2];x+=.37)for(let z=b[1]+.17;z<b[3];z+=.37){ const h=W.sectors.filter(s=>W.inside(s,x,z)); if(h.length>1){ const k=h.map(s=>s.id).join('+'); if(!seen[k]){seen[k]=1;out.overlap.push(k+'@'+x.toFixed(1)+','+z.toFixed(1));} } }
  for(const s of W.sectors){ if(!s.walls.some(w=>w.nb)) out.unlinked.push(s.id); }
  for(const p of W.props) if(!W.find(p.x,p.z)) out.voids.push(p.type+'@'+p.x+','+p.z); for(const p of G.pickups) { const s=W.find(p.x,p.z); if(!s||!W.fits(p.x,p.z,Math.max(p.y||0,W.fl(s,p.x,p.z)),0.05,0.3)) out.stuck.push((p.type||p.kind||p.id)+'@'+p.x+','+p.z+(s?' in prop':' void')); }
  out.spawns=JSON.parse(T.spawns()); return out; };
// overlapping solid props
T.clash=()=>{ const P=G.world.props.filter(p=>p.solid&&p.alive),r=[]; for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j]; const ox=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),oz=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0),oy=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0); if(ox>.06&&oz>.06&&oy>.06)r.push(a.type+'/'+b.type+'@'+a.x.toFixed(1)+','+a.z.toFixed(1));} return r; };
// save the contact sheet through a small local receiver, for when the page is not on screen
T.save=async(name)=>{ const c=document.getElementById('dbg'); const b=await new Promise(r=>c.toBlob(r,'image/png')); await fetch('http://127.0.0.1:8418/'+name,{method:'POST',body:b}); return [c.width,c.height]; };
// stand a slug in front of the camera
T.dummy=(type,x,z,yaw)=>{ const e=new Enemy(type,x,z,yaw,{group:'dbg'}); e.ambush=true; G.enemies.push(e); return e; };
// clear whatever is awake, letting waves arrive, until the chain is over
T.mop=(id,secs=60)=>{ const c=G.chains.find(c=>c.id===id); let n=0; while(n++<secs*4&&(!c||!c.over)){ T.step(15); for(const e of G.enemies) if(!e.dead&&!e.T.boss&&(e.awake||(c&&c.set.has(e.group)))) e.hurt(9999,{src:'player',dx:1,dz:0}); if(!c)break; } return c?!!c.over:true; };
// use every door the player could open right now, then let the nav map catch up
T.doors=()=>{ for(const d of G.doors){ if(d.hidden||d.shut||d.open||(d.locked&&!(d.key&&G.keys[d.key])))continue; d.use(); } T.step(50); };
{ const go=T.go; T.go=(x,z,o)=>{ if(T.auto)T.doors(); return go(x,z,o); }; }
// one of each new type against a player who strafes slowly and does not shoot
T.solo=(type,secs=25,move=0)=>{ T.range(); T.log(); G.god=false; G.enemies=G.enemies.filter(e=>e.T.boss); G.onEnter=()=>{}; G.zones=[]; T.put(68,6,EAST); const e=new Enemy(type,79,1.5,{yaw:WEST}); G.enemies.push(e); let m; if(type==='masseur'){ m=new Enemy('bruiser',82,6,{yaw:WEST}); G.enemies.push(m); m.hp=60; m.alert(); } e.alert(); G.dmgBy={}; const st={}; let heal=0,jumps=0; for(let t=0;t<secs*60;t++){ const p=G.player; p.hp=100; p.armor=0; p.dead=false; const h=m&&m.hp; tick(1/60,move?{left:(t%180)<90,right:(t%180)>=90,sprint:true}:{}); if(m&&m.hp>h)heal+=m.hp-h; if(e.dead)break; st[e.state+(e.act?':'+e.act:'')]=(st[e.state+(e.act?':'+e.act:'')]||0)+1; } return type+(move?' (moving)':'')+' '+JSON.stringify(G.dmgBy)+' '+JSON.stringify(Object.fromEntries(Object.entries(st).map(([k,v])=>[k,+(v/60).toFixed(1)])))+(heal?' healed '+Math.round(heal):'')+(e.dead?' DEAD':''); };
// step out of puddles, off hot plates and belts, away from deep water, and hop shockwaves, as anyone would
T.dodge=(inp)=>{ const p=G.player; let ax=0,az=0; for(const q of G.pools||[]){ const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz); if(d<q.r+0.4&&Math.abs(p.y-q.y)<0.6){ax+=dx/(d+.05);az+=dz/(d+.05);} } for(const s of G.world.sectors) if(s.hurt||s.hot||s.push){ const l=s.loops[0],xs=l.map(a=>a[0]),zs=l.map(a=>a[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs); if(s.drown||p.sec===s){ if(p.sec===s){const u=[[p.x-x0,-1,0],[x1-p.x,1,0],[p.z-z0,0,-1],[z1-p.z,0,1]].sort((a,b)=>a[0]-b[0])[0]; if(!s.drown){ax+=u[1]*2;az+=u[2]*2;}} } }
 for(const [ux,uz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const s=G.world.find(p.x+ux*0.9,p.z+uz*0.9); if(s&&(s.drown||s.hurt||s.push)&&s!==p.sec){ax-=ux;az-=uz;} } if(p.sec.drown){ const d=G.world.byId.dock; ax=99-p.x;az=8-p.z; inp.jump=true; }
 for(const q of G.rings||[]) if(!q.hit){ const g=Math.hypot(p.x-q.x,p.z-q.z)-q.r; if(g>0&&g<2.2)inp.jump=true; }
 if(Math.hypot(ax,az)<0.2)return; const f=ax*fwdX(p.yaw)+az*fwdZ(p.yaw), r=-ax*fwdZ(p.yaw)+az*fwdX(p.yaw); inp.fwd=f>0.15;inp.back=f<-0.15;inp.right=r>0.15;inp.left=r<-0.15; };
// docs/SPEC-FULLSCREEN.md, with the browser's part stood in for (a real grant needs a click)
T.fullscreen=()=>{ const d=document, r=d.documentElement, btn=d.querySelector('.fsbtn'), box=d.getElementById('fullscreen'), asked=[], saved=localStorage.getItem('slugcity.opts'); let el=null; const bad=[], ok=(c,m)=>{ if(!c)bad.push(m); };
 const flip=(v)=>{ el=v; d.dispatchEvent(new Event('fullscreenchange')); }; Object.defineProperty(d,'fullscreenElement',{configurable:true,get:()=>el}); r.requestFullscreen=()=>{ asked.push('on'); flip(r); return Promise.resolve(); }; d.exitFullscreen=()=>{ asked.push('off'); flip(null); return Promise.resolve(); };
 try{ ok(!btn.hidden&&!d.querySelector('.fsopt').hidden,'controls hidden'); btn.click(); ok(box.checked&&btn.textContent==='Exit full screen','button did not turn on'); btn.click(); ok(!box.checked&&btn.textContent==='Full screen','button did not turn off');
  box.click(); ok(el===r&&btn.textContent==='Exit full screen','setting did not turn on'); flip(null); ok(!box.checked&&btn.textContent==='Full screen','Esc not reflected'); ok(asked.join()==='on,off,on','asked: '+asked); ok(localStorage.getItem('slugcity.opts')===saved,'saved');
 } finally { delete d.fullscreenElement; delete r.requestFullscreen; delete d.exitFullscreen; flip(null); } return bad.length?'FAIL '+bad.join('; '):'full screen ok'; };
// docs/SPEC-WEAPONS.md: kick, recoil, hits, and each gun's identity
T.guns=()=>{ T.range(); G.god=true; G.opts.difficulty=1; const p=G.player, A=p.arms, bad=[], ok=(c,m)=>{ if(!c)bad.push(m); };
  const kit=()=>{ for(const w of WLIST){ A.own[w]=true; A.mag[w]=WEAPONS[w].mag; } A.res={cal:120,shells:48,drum:200,rockets:12,fuel:200}; A.cur='pistol'; A.next=null; A.swap=0; A.reloadT=-1; A.cool=0; A.bloom=0; A.burstN=0; };
  const rest=()=>{ p.recP=p.recY=0; p.recHold=0; p.ads=0; p.shake=0; A.cool=0; A.kickZ=A.kickR=A.kickX=0; A.flashT=0; A.burstN=0; };
  const shot=(w,ads)=>{ kit(); A.cur=w; rest(); T.put(0,9,EAST,0); if(ads)T.step(24,{aim:true}); p.ads=ads?1:0; T.step(1,{fire:true,firePressed:true,aim:!!ads}); return { recP:p.recP, recY:p.recY, recHold:p.recHold, kickZ:A.kickZ, flash:A.flashT, mag:A.mag[w], shots:G.stats.shots }; };
  kit();
  const kicks={}; for(const w of WLIST){ const s=shot(w); kicks[w]=s; }
  ok(kicks.pistol.recP>=0.018,'pistol kick '+kicks.pistol.recP.toFixed(3));
  ok(kicks.shotgun.recP>=0.055,'shotgun kick '+kicks.shotgun.recP.toFixed(3));
  ok(kicks.smg.recP>=0.012,'smg kick '+kicks.smg.recP.toFixed(3));
  ok(kicks.launcher.recP>=0.055,'launcher kick '+kicks.launcher.recP.toFixed(3));
  ok(kicks.burner.recP>=0.003,'burner kick '+kicks.burner.recP.toFixed(3));
  const hip=shot('pistol',0), aimed=shot('pistol',1); ok(aimed.recP>=hip.recP*0.6&&aimed.recP<=hip.recP*0.8,'ads kick '+aimed.recP.toFixed(3)+' vs hip '+hip.recP.toFixed(3));
  shot('pistol'); const held=p.recP; T.step(1); ok(p.recHold>0&&p.recP>=held*0.85,'hold '+p.recP.toFixed(4)+' from '+held.toFixed(4));
  T.step(15); ok(Math.abs(p.recP)<0.008,'recover '+p.recP.toFixed(4));
  kit(); A.cur='smg'; rest(); T.put(0,9,EAST,0); const yaws=[], pitches=[];
  for(let n=0;n<8;n++){ T.step(1,{fire:true,firePressed:n===0}); yaws.push(p.recY); pitches.push(p.recP); let g=0; while(A.cool>0&&g++<12) T.step(1,{fire:true}); }
  ok(pitches[7]>pitches[0],'smg climb '+pitches[0].toFixed(3)+' -> '+pitches[7].toFixed(3));
  ok(yaws.some((y)=>y>0.002)&&yaws.some((y)=>y<-0.002),'smg weave '+yaws.map((y)=>y.toFixed(3)).join(','));
  const dummy=(hp)=>{ G.enemies=G.enemies.filter((e)=>e.T.boss); const e=new Enemy('goon',3.2,9,{yaw:WEST,group:'dbg'}); e.hp=e.hpMax=hp||999; e.ambush=true; G.enemies.push(e); return e; };
  const ready=()=>{ A.cool=0; A.reloadT=-1; };
  kit(); A.cur='pistol'; rest(); T.put(0,9,EAST,-0.08); HUD.mark=0; HUD.markHead=false; HUD.markKill=0; G.hitStop=0;
  let e=dummy(); T.step(1,{fire:true,firePressed:true}); T.step(2);
  ok(HUD.mark>0&&!HUD.markKill,'body marker'); ok(e.flash>0.08,'flash '+e.flash); ok(G.hitStop>=0.012&&G.hitStop<=0.03,'body stop '+G.hitStop);
  const bodyStop=G.hitStop; e=dummy(); ready(); T.put(0,9,EAST,-0.02); G.hitStop=0; HUD.markHead=false; T.step(1,{fire:true,firePressed:true}); T.step(2);
  ok(HUD.markHead,'head marker'); ok(G.hitStop>=0.03&&G.hitStop<=0.055,'head stop '+G.hitStop+' body was '+bodyStop);
  e=dummy(10); ready(); T.put(0,9,EAST,-0.08); HUD.markKill=0; T.step(1,{fire:true,firePressed:true}); T.step(2); ok(e.dead&&HUD.markKill>0,'kill marker');
  const shove=(w)=>{ kit(); A.cur=w; rest(); T.put(0,9,EAST,-0.08); const q=dummy(); q.kx=q.kz=0; T.step(1,{fire:true,firePressed:true}); T.step(1); return Math.hypot(q.kx,q.kz); };
  const ks=shove('shotgun'), kp=shove('pistol'), km=shove('smg'); ok(ks>kp&&kp>km,'knock sg/p/smg '+[ks,kp,km].map((n)=>n.toFixed(2)).join('/'));
  ok(WEAPONS.shotgun.flash>WEAPONS.pistol.flash&&WEAPONS.smg.flash<WEAPONS.pistol.flash,'flash times');
  ok(new Set(WLIST.map((w)=>WEAPONS[w].snd)).size===5,'distinct fire sounds');
  ok(kicks.shotgun.kickZ>kicks.pistol.kickZ&&kicks.shotgun.kickZ>kicks.launcher.kickZ,'view punch sg '+kicks.shotgun.kickZ.toFixed(3));
  p.ads=0; A.cur='shotgun'; const hipS=A.spreadNow(p); p.ads=1; const adsS=A.spreadNow(p); p.ads=0; ok(hipS>=adsS*2,'shotgun spread hip/ads '+hipS.toFixed(3)+'/'+adsS.toFixed(3));
  kit(); A.cur='pistol'; rest(); T.put(0,9,EAST,0); const mag0=A.mag.pistol; T.step(1,{fire:true,firePressed:true}); T.step(20,{fire:true}); ok(A.mag.pistol===mag0-1,'pistol semi '+A.mag.pistol);
  kit(); A.cur='smg'; rest(); const magS=A.mag.smg; T.step(1,{fire:true,firePressed:true}); T.step(20,{fire:true}); ok(A.mag.smg<=magS-3,'smg auto '+A.mag.smg);
  kit(); A.cur='shotgun'; rest(); T.step(1,{fire:true,firePressed:true}); const magG=A.mag.shotgun; T.step(34); T.step(1,{fire:true,firePressed:true}); let wait=0; while(A.mag.shotgun===magG&&wait++<40) T.step(1,{fire:true}); ok(A.mag.shotgun===magG-1,'shotgun queue '+A.mag.shotgun);
  kit(); A.cur='pistol'; A.mag.pistol=0; A.res.cal=12; rest(); T.step(1,{fire:true,firePressed:true}); ok(A.reloadT>=0,'reload on empty');
  kit(); A.cur='pistol'; A.mag.pistol=0; A.res.cal=0; A.reloadT=-1; rest(); T.step(1,{fire:true,firePressed:true}); ok(A.mag.pistol===0&&A.reloadT<0,'dry fire');
  return bad.length?'FAIL '+bad.join('; '):'guns ok'; };
// docs/SPEC-SOUND.md: where the rain settles, out and in, on each level
T.rain=()=>{ const keep=[Snd.rain,G.level,G.mode,G.player.sec], out=[]; Snd.rain={gain:{value:0}}; G.mode='play';
 try{ for(const L of LEVELS){ G.level=L; const v=[true,false].map((sky)=>{ G.player.sec={sky}; for(let i=0;i<200;i++)Snd.setRain(); return +Snd.rain.gain.value.toFixed(4); }); out.push([L.id,...v]); } } finally { [Snd.rain,G.level,G.mode,G.player.sec]=keep; }
 const ok=out.every((r)=>r[1]<=0.11*0.25+1e-4&&r[1]>r[2]); return (ok?'rain ok ':'FAIL rain ')+JSON.stringify(out); };
// docs/SPEC-FULLSCREEN.md rules 1 and 7, at this window size
T.menu=()=>{ show('menu'); const m=document.getElementById('menu'), h=m.querySelector('h1').getBoundingClientRect(), b=m.querySelector('.fsbtn').getBoundingClientRect(), low=Math.max(...[...m.querySelectorAll('.col *')].map((e)=>e.getBoundingClientRect().bottom)), zoom=+m.firstElementChild.style.zoom||1, bad=[];
 if(m.scrollHeight>m.clientHeight+1||low>innerHeight)bad.push('below the fold '+Math.round(low)); const mid=(b.top+b.bottom)/2; if(mid<h.top||mid>h.bottom)bad.push('not on the title row'); if(b.left<h.right||b.right>innerWidth||innerWidth-b.right>80)bad.push('not top right');
 return (bad.length?'FAIL '+bad.join('; '):'menu ok')+' '+innerWidth+'x'+innerHeight+' zoom '+zoom.toFixed(2); };
// bots, time warp and state warp, from the current game. Load eval/bot.js, eval/routes.js, eval/state.js and eval/telemetry.js first for the eval bots.
T.warp=(secs,draw)=>{ G.manual=true; const n=Math.round(secs*60); for(let i=0;i<n;i++){ tick(1/60,{}); if(draw&&i%8===0){ drawWorld(); HUD.draw(1/60);} } return {t:G.time,sec:G.player.sec.id,hp:G.player.hp}; };
T.save=()=>typeof State!=='undefined'?State.save():{level:G.level.id,x:G.player.x,z:G.player.z,yaw:G.player.yaw,hp:G.player.hp,armor:G.player.armor};
T.load=(snap)=>{ if(typeof State==='undefined') throw new Error('Load eval/state.js first'); G.manual=true; return State.load(snap); };
T.state=(spec)=>{ if(typeof State==='undefined') throw new Error('Load eval/state.js first'); G.manual=true; return State.apply(spec); };
T.bot=(name,o={})=>{ if(typeof Telemetry==='undefined') throw new Error('Load eval/bot.js, routes.js, state.js and telemetry.js first'); G.manual=true; Telemetry.open({id:G.level.id,diff:G.opts.difficulty,bot:name||'regular',keep:true,...o}); const secs=o.seconds??0; if(secs) Telemetry.warp(secs); return Telemetry.stats(); };
