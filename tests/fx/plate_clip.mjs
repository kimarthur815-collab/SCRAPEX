// 강철 보강 판이 다른 장갑판 속으로 들어가나 (볼록 판끼리, cm) — 여러 동작(서기·걷기·달리기·뒤로·옆으로·앉아 걷기·앉기·앉아 공격·방향별 공격·강공격·점프 공격) 내내 · SKILLS=head,body
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', SKILLS=(process.env.SKILLS||'head,body').split(',');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:300,height:200} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate((SKILLS)=>{ const T=window.__T, THREE=T.THREE, C=T.ctl; T.setRender(false); for(const k of SKILLS) T.SKILL[k]=1; C.hold=true; T.setDummy(true); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60);
  const R=T.robot, all=R.plates, mine=all.filter(p=>p.userData.reinforce), V=()=>new THREE.Vector3();
  const faces=new Map(); for(const p of all){ const g=p.geometry, pos=g.attributes.position, ix=g.index, F=[], a=V(), b=V(), c=V(); const n=ix?ix.count:pos.count;
    for(let i=0;i<n;i+=3){ const i0=ix?ix.getX(i):i, i1=ix?ix.getX(i+1):i+1, i2=ix?ix.getX(i+2):i+2; a.fromBufferAttribute(pos,i0); b.fromBufferAttribute(pos,i1); c.fromBufferAttribute(pos,i2); const nn=V().subVectors(b,a).cross(V().subVectors(c,a)); if(nn.lengthSq()<1e-14) continue; nn.normalize(); F.push([nn,nn.dot(a)]); } faces.set(p,F); }
  const worst={}, inv=new THREE.Matrix4(), q=V();
  const check=(tag)=>{ R.root.updateMatrixWorld(true); for(const p of mine){ if(p.userData.detached) continue; const pts=(p.userData.hull||[]).map(h=>h.clone().applyMatrix4(p.matrixWorld));
      for(const o of all){ if(o===p||o.userData.detached) continue; inv.copy(o.matrixWorld).invert(); let deep=0; for(const w of pts){ q.copy(w).applyMatrix4(inv); let mx=-1e9; for(const [n,d] of faces.get(o)){ const s=n.dot(q)-d; if(s>mx) mx=s; if(mx>0) break; } if(mx<0) deep=Math.max(deep,-mx); }
        if(deep>0.002){ const key=p.userData.name+' ↔ '+o.userData.name; if(!worst[key]||worst[key][0]<deep) worst[key]=[deep,tag]; } } } };
  const step=(n,tag)=>{ for(let i=0;i<n;i++){ T.frame(1/60); check(tag); } };
  step(60,'서기'); C.my=1; step(60,'걷기'); C.run=true; step(90,'달리기'); C.run=false; C.my=-1; step(60,'뒤로 걷기'); C.my=0; C.mx=1; step(50,'옆으로'); C.mx=-1; step(50,'옆으로'); C.mx=0;
  C.crouch=true; C.my=1; step(60,'앉아 걷기'); C.my=0; step(60,'앉기');
  for(const D of [{x:0,y:-1},{x:0,y:0},{x:0,y:1}]){ C.atkQ=D; step(50,'앉아 '+JSON.stringify(D)); } C.crouch=false; step(40,'일어섬');
  for(const D of [{x:0,y:0},{x:0,y:1},{x:0,y:-1},{x:1,y:0},{x:-1,y:0},{x:1,y:1},{x:-1,y:1},{x:1,y:-1},{x:-1,y:-1}]){ C.atkQ=D; step(48,'공격 '+JSON.stringify(D)); }
  C.chg=true; step(96,'강공격 모으기'); C.chg=false; C.chgRel=true; step(90,'강공격');
  C.crouch=true; step(30,'앉음'); C.chg=true; step(96,'앉아 강공격 모으기'); C.chg=false; C.chgRel=true; step(90,'앉아 강공격'); C.crouch=false; step(30,'');
  C.jumpQ=true; step(10,'점프'); C.atkQ={x:0,y:0}; step(60,'공중 공격');
  return {n:mine.length, worst:Object.entries(worst).map(([k,[d,t]])=>[k,+(d*100).toFixed(1),t]).sort((a,b)=>b[1]-a[1]).slice(0,12)}; },SKILLS);
console.log('보강 판', r.n, '개'); for(const w of r.worst) console.log(' ', w[0], w[1]+'cm', '('+w[2]+')'); if(!r.worst.length) console.log('  겹침 없음 (0.2cm 넘게 들어간 곳 없음)');
console.log('errors',errs.length); await browser.close();
