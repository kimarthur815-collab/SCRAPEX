import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, V=T.V, log=[]; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1}); for(let i=0;i<110;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<20;i++) T.frame(1/60);
  const M=T.motion; const dirs=[[0,0],[0,-1],[0,1],[0,0],[0,-1],[0,1],[0,0]];
  for(let k=0;k<dirs.length;k++){ T.core.st=100; const Dp=T.dummy.motion.p; if(Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z)>0.7){ Object.assign(T.ctl,{my:1}); for(let i=0;i<40;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<10;i++) T.frame(1/60); } T.ctl.atkQ={x:dirs[k][0],y:dirs[k][1]}; const rows=[];
    for(let f=0;f<45;f++){ T.frame(1/60); const A=M.atk, segs=M.hitSegs;
      if(k>=4&&segs&&segs.length){ const D=T.dummy, list=D.hittables(), rc=new T.Raycaster(); let n=0, near=9;
        const mats=new Set(); list.forEach(o=>mats.add(o.material)); const keep=[...mats].map(m=>[m,m.side]); keep.forEach(([m])=>m.side=2);
        for(const g of segs){ const d=g.b.clone().sub(g.a), len=d.length(); rc.set(g.a,d.normalize()); rc.far=len; n+=rc.intersectObjects(list,false).length;
          const c=D.nodes.chest.getWorldPosition(new V()); near=Math.min(near, g.a.distanceTo(c), g.b.distanceTo(c)); }
        keep.forEach(([m,s])=>m.side=s);
        rows.push(`f${f} segs${segs.length} hits${n} near${near.toFixed(2)} bn${A&&A.bn?1:0}`); } }
    const D=T.dummy; log.push(`swing ${k} 거리 ${Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z).toFixed(2)} 내yaw ${(M.yaw*57.3).toFixed(0)} 연습yaw ${(D.motion.yaw*57.3).toFixed(0)} 방향 ${(Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z)*57.3).toFixed(0)} 공격 ${M.atk?'진행':'끝'} 쉬는끝 ${(M.atkCD-T.CLOCK.now).toFixed(2)} ` + rows.join(' | ')); }
  return log; });
console.log(r.join('\n')); await browser.close();
