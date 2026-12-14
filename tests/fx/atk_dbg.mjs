import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const dir=JSON.parse(process.argv[2]||'[0,0]'), frames=JSON.parse(process.argv[3]||'[7]');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(([dir,frames])=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  T.ctl.atkQ={x:dir[0],y:dir[1]}; let f=0; const out=[];
  for(const fr of frames){ while(f<fr){ T.frame(1/60); f++; } T.scene.updateMatrixWorld(true); const N=T.robot.nodes, ch=N.chest, L=p=>ch.worldToLocal(p).toArray().map(v=>+v.toFixed(3)), M=T.motion, K=T.robot.katana.g;
    out.push({f:fr, ph:M.atk&&M.atk.ph, tgt:M.atkH&&M.atkH.toArray().map(v=>+v.toFixed(3)), grip:L(K.localToWorld(new V(0,-0.078,0))), tip:L(K.localToWorld(new V(0,0.72,0))), wrist:L(N.handR.getWorldPosition(new V())), elbow:L(N.forearmR.getWorldPosition(new V())), head:L(N.head.getWorldPosition(new V())), headTop:L(N.head.localToWorld(new V(0,0.2,0))) }); }
  return out; },[dir,frames]);
for(const o of r) console.log(JSON.stringify(o));
await browser.close();
