import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:400} });
page.on('pageerror', e => console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('/home/claude/robot/robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, G=T.GAME, V=T.V, out=[]; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('hard');
  for(let i=0;i<60*3.2;i++) T.frame(1/60);
  const D=T.dummy; D.ai.P={...D.ai.P, block:0, evade:0};
  const segD=(p1,q1,p2,q2)=>{ const d1=q1.clone().sub(p1), d2=q2.clone().sub(p2), r=p1.clone().sub(p2), a=d1.dot(d1), e=d2.dot(d2), f=d2.dot(r), c=d1.dot(r), b=d1.dot(d2), den=a*e-b*b; let s=den>1e-9?Math.min(1,Math.max(0,(b*f-c*e)/den)):0, t=(b*s+f)/e; if(t<0){t=0;s=Math.min(1,Math.max(0,-c/a));} else if(t>1){t=1;s=Math.min(1,Math.max(0,(b-c)/a));} return p1.clone().addScaledVector(d1,s).distanceTo(p2.clone().addScaledVector(d2,t)); };
  let prev=null, cur=null;
  for(let i=0;i<60*8&&G.state==='fight';i++){ const M=T.motion, Dp=D.motion.p; T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.ctl.blk=true;
    T.frame(1/60);
    const A=D.motion.atk; if(A&&A!==prev){ if(cur) out.push(cur.s()); prev=A; cur={min:9, n:0, first:null, id:A.mv?Object.keys(T.KATK).length&&A.D?JSON.stringify([A.D.x,A.D.y]):'?':'?', s(){ return `베기 ${this.id} 칼끼리 최소거리 ${this.min.toFixed(3)} 처음 닿음 ${this.first||'-'} 막기정도 ${M.blkW.toFixed(2)} 거리 ${Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z).toFixed(2)}`; }}; }
    if(cur&&D.motion.hitSegs){ const K=T.robot.katana; K.g.updateMatrixWorld(true); const gA=new V(0,-0.04,0).applyMatrix4(K.g.matrixWorld), gB=new V(0,0.72,0).applyMatrix4(K.g.matrixWorld);
      for(const g of D.motion.hitSegs){ cur.min=Math.min(cur.min,segD(g.a,g.b,gA,gB)); } }
    if(cur&&A&&A.bn&&!cur.first) cur.first=(T.CLOCK.now-A.t0).toFixed(2)+'s '+(D.motion.stun>T.CLOCK.now?'패리':'튕김'); }
  // 막는 자세: 칼자루·칼끝 (내 가슴 기준)
  const K=T.robot.katana, ch=T.robot.nodes.chest; K.g.updateMatrixWorld(true); const h=ch.worldToLocal(new V(0,0,0).applyMatrix4(K.g.matrixWorld)), tp=ch.worldToLocal(new V(0,0.72,0).applyMatrix4(K.g.matrixWorld));
  out.push(`막는 칼: 칼자루 ${h.toArray().map(x=>x.toFixed(2))} 칼끝 ${tp.toArray().map(x=>x.toFixed(2))} 쥔 손 ${JSON.stringify(T.motion.grip)}`);
  return out; });
console.log(r.join('\n')); await browser.close();
