import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
console.log(await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.setDummy(true); T.startPractice(); for(let i=0;i<60;i++) T.frame(1/60);
  const D=T.dummy, V=T.V; D.root.updateMatrixWorld(true); const c=D.motion.p, out=[];
  for(const [k,n] of Object.entries(D.nodes)){ const p=n.getWorldPosition(new V()); out.push(`${k}:${n.name}@(${(p.x-c.x).toFixed(2)},${p.y.toFixed(2)},${(p.z-c.z).toFixed(2)})`); }
  const hs=D.hittables(), kinds={}; for(const o of hs){ let p=o; while(p&&!p.name) p=p.parent; const key=(o.userData.kind||'?')+':'+(p?p.name:'?'); kinds[key]=(kinds[key]||0)+1; }
  return out.join(' ')+'\n'+JSON.stringify(kinds)+'\nyaw '+D.motion.yaw.toFixed(2); }));
await browser.close();
