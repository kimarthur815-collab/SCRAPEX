import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const file=process.argv[2]||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(file)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const res=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.setView('inspect'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0;
  for(let i=0;i<170;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1,run:false}); for(let i=0;i<50;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1,run:true}); for(let i=0;i<60;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:0,run:false}); const out=[];
  for(let i=0;i<40;i++){ T.frame(1/60); T.scene.updateMatrixWorld(true); const N=T.robot.nodes; const sh=N.upperArmR.getWorldPosition(new T.V()), w=N.handR.getWorldPosition(new T.V());
    out.push([i, +T.motion.nw.toFixed(3), +(N.forearmR.rotation.x*57.3).toFixed(1), +sh.distanceTo(w).toFixed(4)]); }
  return out; });
for(const r of res) console.log(r.join('  '));
await browser.close();
