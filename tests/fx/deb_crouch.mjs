// 떨어진 조각 베기 시험 (앉아서 ↓): 앉아서 바닥의 조각을 내려찍어 벰 — MOVES=json 으로 KMOVE 바꿔 끼우기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', SHOT=process.env.SHOT, MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:480,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,3).join(' | ')); });
await page.addInitScript(()=>{ let s=4242; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
const r=await page.evaluate(({SHOT,MOVES})=>{ const T=window.__T, C=T.ctl, V=T.V, P=T.physics, out=[], shots=[]; T.setRender(false); if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k]; C.hold=true; T.setDummy(true); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<240;i++) T.frame(1/60);
  const M=T.motion, D=T.dummy, K=T.robot.katana;
  const big=()=>P.bodies.reduce((a,b)=>!a||b.shape.rad>a.shape.rad?b:a,null), meshN=b=>{ let n=0; b.obj.traverse(o=>{ if(o.isMesh) n++; }); return n; };
  T.cutDummy('upperArmL',-0.12,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]); for(let i=0;i<150;i++) T.frame(1/60);
  const snap=(nm)=>{ if(!SHOT) return; const cam=T.camera, b=M.p; cam.position.set(b.x+1.6,1.3,b.z+1.2); cam.fov=50; cam.updateProjectionMatrix(); cam.lookAt(b.x,0.6,b.z+0.6); cam.updateMatrixWorld(); T.render(); shots.push([nm,T.renderer.domElement.toDataURL('image/jpeg',0.85)]); };
  // 앉아서 ↓ : 바닥에 있는 가장 큰 조각을 앞에 두고 내려찍기
  C.crouch=true;
  C.yaw=Math.PI; for(let i=0;i<150;i++) T.frame(1/60);   // 연습 로봇 반대쪽을 봄 (칼이 연습 로봇에 막히지 않게)
  const nb0=P.bodies.length; T.cutDummy('forearmR',-0.05,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]); for(let i=0;i<120;i++) T.frame(1/60);   // 연습 로봇 오른 팔뚝(손 포함)을 잘라 바닥에
  const b=P.bodies.slice(nb0).sort((x,y)=>y.shape.rad-x.shape.rad)[0];
  // 먼저 한 번 ↓ 내려찍어 칼끝이 바닥에 닿는 자리를 잼
  let land=null; { T.core.st=100; C.atkQ={x:0,y:-1}; let lo=9; for(let i=0;i<50;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; if(M.atk&&M.atk.ph==='strike'){ K.g.updateMatrixWorld(true); const tp=new V(0,0.62,0).applyMatrix4(K.g.matrixWorld); if(tp.y<lo){ lo=tp.y; land=tp.clone(); } } } for(let i=0;i<30;i++) T.frame(1/60); }
  if(b&&land){ b.obj.position.set(land.x,0.07,land.z); b.v.set(0,0,0); b.w.set(0,0,0); b.asleep=false; for(let i=0;i<40;i++) T.frame(1/60);
    const n0=P.bodies.length, y0=b.obj.position.y; T.core.st=100; C.atkQ={x:0,y:-1}; let rh=0, dmin=9; const rc=new T.Raycaster();
    for(let i=0;i<50;i++){ if(P.bodies.includes(b)&&M.hitSegs){ b.obj.updateMatrixWorld(true); const ms=[]; b.obj.traverse(o=>{ if(o.isMesh) ms.push(o); }); for(const g of M.hitSegs){ const d=g.b.clone().sub(g.a), l=d.length(); rc.set(g.a,d.normalize()); rc.far=l; if(rc.intersectObjects(ms,false).length) rh++; dmin=Math.min(dmin,g.b.distanceTo(b.obj.position)); } }
      T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; }
    out.push(`   (칼날 선이 조각을 지난 횟수 ${rh}, 칼끝-조각 가운데 최소 ${dmin.toFixed(2)}m, 조각 높이 ${b.obj.position.y.toFixed(2)})`);
    out.push(`앉아서 ↓: 바닥 조각(높이 ${y0.toFixed(2)}, 크기 ${b.shape.rad.toFixed(3)}) → 조각 수 ${n0}→${P.bodies.length}${P.bodies.includes(b)?' (안 잘림)':''} · 칼끝 닿는 높이 ${land.y.toFixed(2)}`); snap('b1'); }
  let floor=0; for(const q of P.bodies){ q.obj.updateMatrixWorld(true); q.obj.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position, e=o.matrixWorld.elements; for(let i=0;i<p.count;i+=5){ const y=e[1]*p.getX(i)+e[5]*p.getY(i)+e[9]*p.getZ(i)+e[13]; if(y<floor) floor=y; } }); }
  out.push(`조각들이 바닥 아래로 들어간 깊이 최대 ${(-floor*100).toFixed(1)}cm · 전체 조각 ${P.bodies.length}`);
  return {out,shots}; },{SHOT,MOVES});
console.log(r.out.join('\n')); for(const [n,u] of r.shots) fs.writeFileSync(`/tmp/deb_${n}.jpg`,Buffer.from(u.split(',')[1],'base64')); console.log('errors',errs.length); await browser.close();
