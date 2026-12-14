import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE='/home/claude/robot/robot.html', DLY=+(process.env.DLY||-0.3);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(([dly,HOLD])=>{ const T=window.__T, V=T.V; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('hard'); for(let i=0;i<60*3.2;i++) T.frame(1/60); const M=T.motion, D=T.dummy;
  let blkAt=9e9; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.crouch=false; c.chg=false; c.blk=T.CLOCK.now>=blkAt; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); c.live=true; };
  D.motion.p.set(M.p.x,0,M.p.z+0.95); for(let i=0;i<40;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); }
  const n=Math.round(HOLD*60); blkAt=T.CLOCK.now+n/60+dly; T.ctl.chg=true; for(let i=0;i<n;i++) T.frame(1/60); T.ctl.chg=false; T.ctl.chgRel=true; const t0=T.CLOCK.now, out=[];
  const sc=(p1,q1,p2,q2)=>{ const d1=q1.clone().sub(p1), d2=q2.clone().sub(p2), r=p1.clone().sub(p2), a=d1.dot(d1), e=d2.dot(d2), f=d2.dot(r), c=d1.dot(r), b=d1.dot(d2), den=a*e-b*b; let s=den>1e-9?Math.min(1,Math.max(0,(b*f-c*e)/den)):0, t=(b*s+f)/e; if(t<0){ t=0; s=Math.min(1,Math.max(0,-c/a)); } else if(t>1){ t=1; s=Math.min(1,Math.max(0,(b-c)/a)); } return p1.clone().addScaledVector(d1,s).distanceTo(p2.clone().addScaledVector(d2,t)); };
  for(let i=0;i<40;i++){ T.frame(1/60); if(i<22&&i%3) continue; const K=D.katana; K.g.updateMatrixWorld(true); const gA=new V(0,-0.25,0).applyMatrix4(K.g.matrixWorld), gB=new V(0,0.95,0).applyMatrix4(K.g.matrixWorld);
    let dm=9; if(M.hitSegs) for(const g of M.hitSegs) dm=Math.min(dm,sc(g.a,g.b,gA,gB));
    const Ka=T.robot.katana; Ka.g.updateMatrixWorld(true); const tA=new V(0,0.95,0).applyMatrix4(Ka.g.matrixWorld), hA=new V(0,0,0).applyMatrix4(Ka.g.matrixWorld); out.push(`${(T.CLOCK.now-t0).toFixed(3)} 내칼 ${hA.toArray().map(v=>v.toFixed(2))}→${tA.toArray().map(v=>v.toFixed(2))} 막기W ${D.motion.blkW.toFixed(2)} 베기on ${M.atkOn?1:0} 조각 ${M.hitSegs?M.hitSegs.length:0} 칼사이 ${dm.toFixed(3)} 가드칼 ${gA.toArray().map(v=>v.toFixed(2))}→${gB.toArray().map(v=>v.toFixed(2))} bn ${M.atk&&M.atk.bn?1:0} 잘림 ${M.atk&&M.atk.cut?M.atk.cut.size:0}`); }
  return out.join('\n'); },[DLY,+(process.env.HOLD||1.6)]);
console.log(r); await browser.close();
