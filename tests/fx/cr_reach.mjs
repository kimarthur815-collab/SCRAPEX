import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('/home/claude/robot/robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.setDummy(false); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); for(let i=0;i<100;i++) T.frame(1/60);
  const M=T.motion, K=T.robot.katana, out=[];
  for(const crawl of [0,1]){ T.ctl.my=crawl; for(let i=0;i<60;i++) T.frame(1/60); T.core.st=100; T.ctl.atkQ={x:0,y:0};
    for(let f=0;f<30;f++){ T.frame(1/60); if(f%3) continue; K.g.updateMatrixWorld(true); const c=Math.cos(M.yaw), s=Math.sin(M.yaw);
      const loc=p=>{ const d=p.clone().sub(M.p); return [d.x*c-d.z*s, p.y, d.x*s+d.z*c].map(x=>+x.toFixed(2)); };
      const hilt=new V(0,0,0).applyMatrix4(K.g.matrixWorld), tip=new V(0,0.72,0).applyMatrix4(K.g.matrixWorld), hand=T.robot.nodes.handR.getWorldPosition(new V()), sh=T.robot.nodes.upperArmR.getWorldPosition(new V());
      out.push(`${crawl?'기며':'앉아'} f${f} ${M.atk?M.atk.ph:'-'} on${M.atkOn?1:0} 칼자루 ${JSON.stringify(loc(hilt))} 칼끝 ${JSON.stringify(loc(tip))} 손 ${JSON.stringify(loc(hand))} 어깨 ${JSON.stringify(loc(sh))} 손-칼자루 ${hand.distanceTo(hilt).toFixed(3)}`); }
    T.ctl.my=0; for(let i=0;i<40;i++) T.frame(1/60); }
  return out; });
console.log(r.join('\n')); await browser.close();
