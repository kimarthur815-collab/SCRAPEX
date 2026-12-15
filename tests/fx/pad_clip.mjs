// 69: 강공격 내내 왼쪽 어깨 장갑(껍데기 꼭짓점)이 왼 위팔·아래팔·머리 속으로 들어가나 — 캡슐 거리로 잼 (음수 = 들어감, cm)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', HOLD=+(process.env.HOLD||1.6);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:300,height:200} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=4242; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({HOLD})=>{ const T=window.__T, C=T.ctl, THREE=T.THREE; T.setRender(false); C.hold=true; T.setDummy(false); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); const M=T.motion, R=M.r, N=R.nodes, P=(R.pads&&R.pads.L)||R.plates.find(p=>p.userData.name==='왼쪽 어깨 장갑');
  const hull=P.userData.hull||[]; const V=()=>new THREE.Vector3();
  const seg=(p,a,b)=>{ const ab=V().subVectors(b,a), t=Math.max(0,Math.min(1,V().subVectors(p,a).dot(ab)/ab.lengthSq())); return p.distanceTo(V().copy(a).addScaledVector(ab,t)); };
  const res={charge:{ua:9,fa:9,head:9}, strike:{ua:9,fa:9,head:9}}, hb=new THREE.Box3();
  const meas=(k)=>{ R.root.updateMatrixWorld(true); const sh=N.upperArmL.getWorldPosition(V()), el=N.forearmL.getWorldPosition(V()), wr=N.handL.getWorldPosition(V()), hd=N.head.getWorldPosition(V());
    for(const h of hull){ const w=h.clone().applyMatrix4(P.matrixWorld); res[k].ua=Math.min(res[k].ua, seg(w,V().lerpVectors(sh,el,0.35),el)-0.045); res[k].fa=Math.min(res[k].fa, seg(w,el,wr)-0.042); res[k].head=Math.min(res[k].head, w.distanceTo(hd.clone().add(V(0,0.1,0)))-0.11); } };
  C.chg=true; for(let i=0;i<Math.round(HOLD*60);i++){ T.frame(1/60); meas('charge'); }
  C.chg=false; C.chgRel=true; for(let i=0;i<90;i++){ T.frame(1/60); meas('strike'); }
  for(const k in res) for(const j in res[k]) res[k][j]=+(res[k][j]*100).toFixed(1);
  return {res, n:hull.length, padW:+(M.padW||0).toFixed(2)}; },{HOLD});
console.log(JSON.stringify(r)); console.log('errors',errs.length); await browser.close();
