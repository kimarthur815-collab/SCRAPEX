import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:480} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('/home/claude/robot/robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<30;i++) T.frame(1/60);
  const D=T.dummy; for(const p of [...D.plates]) if(p.parent) p.parent.remove(p); D.root.updateMatrixWorld(true); const out=[];
  const fwd=new V(Math.sin(D.motion.yaw),0,Math.cos(D.motion.yaw)), side=new V(Math.cos(D.motion.yaw),0,-Math.sin(D.motion.yaw));
  for(const [nm,y] of [['thighL',-0.2],['forearmL',-0.1],['chest',0.06],['hips',0],['spine',0.03],['shinR',-0.2]]){
    const node=D.nodes[nm], c=new V(0,y,0).applyMatrix4(node.matrixWorld);
    const rc=new T.Raycaster(c.clone().addScaledVector(fwd,0.5), fwd.clone().negate()); const hs=rc.intersectObjects(D.hittables(),false); const h=hs[0]; if(!h){ out.push(nm+' miss'); continue; }
    const Nw=h.face.normal.clone().transformDirection(h.object.matrixWorld), t0=performance.now(); const ok=T.gash(h.object,h.point,side,fwd.clone().negate(),Nw);
    out.push(`${nm}: ${h.object.userData.kind} tris=${(h.object.geometry.index?h.object.geometry.index.count:h.object.geometry.attributes.position.count)/3} ${ok} ${(performance.now()-t0).toFixed(1)}ms`); }
  return out; });
console.log(r.join('\n')); await browser.close();
