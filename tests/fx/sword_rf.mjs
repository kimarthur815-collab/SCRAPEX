// 84 칼등 강철 덧대: 정비 화면에서 열기 전·후 · 가까이 (옆·등·반대쪽) · 싸움 화면에서 쥔 칼 · 등에 맨 칼이 몸 장갑판에 박히나 (cm)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/srf';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:480} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
fs.mkdirSync(OUT,{recursive:true});
const shots=await page.evaluate(()=>{ const T=window.__T, G=T.GEAR, THREE=T.THREE, out=[], cv=document.querySelector('canvas');
  const snap=n=>{ T.renderGear(); out.push([n,cv.toDataURL('image/jpeg',0.88)]); };
  T.openShop(); T.openGear(); T.setRender(true); T.gearSelect('sword'); document.getElementById('gearPanel').style.visibility='hidden';
  for(let i=0;i<90;i++) T.frame(1/60); snap('gear_before');
  T.SP.n+=1; T.skillUnlock('sword',1); for(let i=0;i<20;i++) T.frame(1/60); snap('gear_after');
  const K=G.bot.katana.g, r0=K.rotation.y; K.updateMatrixWorld(true);
  for(const [n,ry,y] of [['near_side',0,0.28],['near_back',Math.PI/2,0.28],['near_other',Math.PI,0.28],['near_tail',0,0.55],['near_base',0.5,0.08]]){ K.rotation.y=r0+ry; K.updateMatrixWorld(true); const c=K.localToWorld(new THREE.Vector3(0,y,0));
    G.lookT.copy(c); G.look.copy(c); G.distT=G.dist=0.3; for(let i=0;i<4;i++) T.frame(1/60); snap(n); }
  K.rotation.y=r0; return out; });
for(const [n,u] of shots) fs.writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(u.split(',')[1],'base64'));
// 싸움 화면: 쥔 칼 · 등에 맨 칼 박힘
const r=await page.evaluate(()=>{ const T=window.__T, THREE=T.THREE, V=()=>new THREE.Vector3(), cv=document.querySelector('canvas'), out={};
  T.closeGear&&0; document.getElementById('gearX').click(); document.getElementById('shopX').click(); T.setRender(false); T.SKILL.sword=1; T.ctl.hold=true; T.startPractice();
  const R=T.robot, K=R.katana, band=K.rf&&K.rf[0];
  const faces=new Map(); for(const p of R.plates){ const g=p.geometry, pos=g.attributes.position, ix=g.index, F=[], a=V(), b=V(), c=V(); const n=ix?ix.count:pos.count;
    for(let i=0;i<n;i+=3){ const i0=ix?ix.getX(i):i, i1=ix?ix.getX(i+1):i+1, i2=ix?ix.getX(i+2):i+2; a.fromBufferAttribute(pos,i0); b.fromBufferAttribute(pos,i1); c.fromBufferAttribute(pos,i2); const nn=V().subVectors(b,a).cross(V().subVectors(c,a)); if(nn.lengthSq()<1e-14) continue; nn.normalize(); F.push([nn,nn.dot(a)]); } faces.set(p,F); }
  const deepOf=(mesh)=>{ const pos=mesh.geometry.attributes.position, w=V(), q=V(), inv=new THREE.Matrix4(); let worst=[0,'']; mesh.updateMatrixWorld(true);
    for(const o of R.plates){ inv.copy(o.matrixWorld).invert(); for(let i=0;i<pos.count;i+=3){ w.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld); q.copy(w).applyMatrix4(inv); let mx=-1e9; for(const [n,d] of faces.get(o)){ const s=n.dot(q)-d; if(s>mx) mx=s; if(mx>0) break; } if(mx<0&&-mx>worst[0]) worst=[-mx,o.userData.name]; } } return worst; };
  const dark=K.g.children.find(m=>m.material===T.MAT?.frameDark)||K.g.children[3];
  let wb=[0,''], wd=[0,'']; for(let f=0;f<40;f++){ T.frame(1/60); R.root.updateMatrixWorld(true); K.g.updateMatrixWorld(true); const a=deepOf(band); if(a[0]>wb[0]) wb=[a[0],a[1]+' @'+f]; }
  out.back={band:[+(wb[0]*100).toFixed(2),wb[1]]};
  for(let i=0;i<240;i++) T.frame(1/60);
  K.g.updateMatrixWorld(true); const mid=K.g.localToWorld(V().set(0,0.3,0)), side=V().set(1,0,0).transformDirection(K.g.matrixWorld), up=V().set(0,1,0).transformDirection(K.g.matrixWorld);
  T.setCam(mid.clone().addScaledVector(side,0.55).addScaledVector(up,0.05).toArray(), mid.toArray()); T.render(); out.held=cv.toDataURL('image/jpeg',0.88);
  T.setCam(mid.clone().addScaledVector(side,1.6).add(V(0,0.3,0)).toArray(), mid.toArray()); T.render(); out.held_far=cv.toDataURL('image/jpeg',0.88);
  return out; });
fs.writeFileSync(path.join(OUT,'held.jpg'),Buffer.from(r.held.split(',')[1],'base64')); fs.writeFileSync(path.join(OUT,'held_far.jpg'),Buffer.from(r.held_far.split(',')[1],'base64'));
console.log('등에 맨 칼 덧대 박힘(cm):', JSON.stringify(r.back), '| errors', errs.length); await browser.close();
