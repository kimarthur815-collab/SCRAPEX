import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:300,height:200} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate((process_sk)=>{ const T=window.__T, THREE=T.THREE, C=T.ctl; T.setRender(false); for(const k of (process_sk||['armR'])) T.SKILL[k]=1; C.hold=true; T.setDummy(true); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60);
  const R=T.robot, A=R.plates.find(p=>p.userData.name==='오른쪽 위팔 안쪽 보강판'), B=R.plates.find(p=>p.userData.name==='오른쪽 아래팔 안쪽 보강판'), N=R.nodes;
  const fc=p=>{ const g=p.geometry, pos=g.attributes.position, ix=g.index, F=[], a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(); const cnt=ix?ix.count:pos.count, gi=k=>ix?ix.getX(k):k; for(let i=0;i<cnt;i+=3){ a.fromBufferAttribute(pos,gi(i)); b.fromBufferAttribute(pos,gi(i+1)); c.fromBufferAttribute(pos,gi(i+2)); const n=new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a)); if(n.lengthSq()<1e-14) continue; n.normalize(); F.push([n,n.dot(a)]); } return F; };
  const FA=fc(A), FB=fc(B); let best={d:0};
  const test=(tag,i)=>{ R.root.updateMatrixWorld(true); for(const [P,Q,FQ,dir] of [[B,A,FA,'아래팔점→위팔판'],[A,B,FB,'위팔점→아래팔판']]){ const inv=new THREE.Matrix4().copy(Q.matrixWorld).invert();
    for(const h of P.userData.hull){ const w=h.clone().applyMatrix4(P.matrixWorld), q=w.clone().applyMatrix4(inv); let mx=-1e9; for(const [n,d] of FQ){ mx=Math.max(mx,n.dot(q)-d); } if(mx<0&&-mx>best.d){ best.dir=dir; const ul=N.upperArmR.worldToLocal(w.clone()); best={d:-mx, tag, i, ua:ul.toArray().map(v=>+v.toFixed(3)), fa:N.forearmR.rotation.toArray().slice(0,3).map(v=>+v.toFixed(2)), ec:N.elbowR.rotation.toArray().slice(0,3).map(v=>+v.toFixed(2)), dir:best.dir}; } } } };
  for(let i=0;i<60;i++){ T.frame(1/60); test('서기',i); } C.my=1; for(let i=0;i<60;i++){ T.frame(1/60); test('걷기',i); } C.my=0; C.crouch=true; for(let i=0;i<60;i++){ T.frame(1/60); test('앉기',i); } C.atkQ={x:0,y:-1}; for(let i=0;i<50;i++){ T.frame(1/60); test('CLD',i); }
  return best; }, (process.env.SKILLS||'armR').split(','));
console.log(JSON.stringify(r)); await browser.close();
