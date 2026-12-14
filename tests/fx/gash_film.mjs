// 칼자국 영상: 연습 로봇에 칼이 박힐 때 생기는 길게 찢긴 자국 (달아올랐다 식음, 전선이 삐져나옴)
// 앞쪽 비스듬한 가까운 카메라로 베는 장면 → 베기를 멈추고 마지막 칼자국 쪽으로 다가가 식는 모습
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'gfilm', total=+(process.argv[3]||600), every=+(process.argv[4]||2), side=+(process.argv[5]||1); fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate((side)=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1}); for(let i=0;i<100;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<15;i++) T.frame(1/60);
  window.__k=0; window.__cam=null; window.__side=side; window.__last=null; window.__seen=new Set(); window.__gl=[]; window.__stop=null; window.__close=null; },side);
const DIRS=[[0,1],[0,0],[0,-1],[0,1],[0,0],[0,1],[0,-1],[0,0]];
let idx=0;
for(let f=0; f<total; f+=every){
  const r=await page.evaluate(([f,every,DIRS,total])=>{ const T=window.__T, V=T.V, M=T.motion;
    for(let i=0;i<every;i++){ const g=f+i, D=T.dummy;
      if(D){ const Dp=D.motion.p, dd=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.ctl.my=dd>0.85&&D.motion.mode!=='none'?1:0; }
      const nG=window.__seen.size;
      if(window.__stop===null&&(nG>=4||g>total-250)) window.__stop=g;   // 칼자국 3개면 베기를 멈추고 다가가 봄
      if(window.__stop===null&&g%40===0&&T.ctl.my===0){ const d=DIRS[(window.__k++)%DIRS.length]; T.core.st=Math.max(T.core.st,40); T.ctl.atkQ={x:d[0],y:d[1]}; }
      T.frame(1/60);
      if(D) D.root.traverse(o=>{ if(o.userData&&o.userData.ownMat&&!window.__seen.has(o.uuid)){ window.__seen.add(o.uuid); window.__last=o; window.__gl.push(o); } }); }
    const D=T.dummy, cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov;
    // 앞쪽 비스듬히 (연습 로봇 가슴을 봄) → 멈춘 뒤엔 마지막 칼자국 가까이
    let P=null, L=null;
    if(D){ const Dp=D.motion.p, yw=D.motion.yaw+window.__side*0.95, c=new V(Dp.x,1.18,Dp.z);
      P=new V(Dp.x+Math.sin(yw)*2.1,1.5,Dp.z+Math.cos(yw)*2.1); L=c.clone().setY(1.05);
      if(window.__stop!==null&&!window.__close){ // 가장 잘 보이는 칼자국 고르기: 칼자국 앞쪽에서 가리는 게 없는 자리
        const list=[...window.__gl].reverse(), hits=[...D.hittables(),...T.robot.hittables()], rc=new T.Raycaster();
        outer: for(const G of list){ if(!G.parent) continue; G.updateMatrixWorld(true); const gc=G.userData.c.clone().applyMatrix4(G.matrixWorld), gn=G.userData.n.clone().transformDirection(G.matrixWorld);
          for(const ay of [0,0.35,-0.35,0.7,-0.7]) for(const up of [0.08,0.3,-0.15]){ const dir=gn.clone().applyAxisAngle(new V(0,1,0),ay).add(new V(0,up,0)).normalize(), cp=gc.clone().addScaledVector(dir,0.27);
            rc.set(cp,gc.clone().sub(cp).normalize()); rc.far=0.27-0.012; if(rc.intersectObjects(hits,false).length) continue;
            window.__close={G,dir,ay,up}; break outer; } } }
      const Cl=window.__close; if(Cl&&Cl.G.parent){ const G=Cl.G; G.updateMatrixWorld(true); const gc=G.userData.c.clone().applyMatrix4(G.matrixWorld), gn=G.userData.n.clone().transformDirection(G.matrixWorld);
        const dir=gn.applyAxisAngle(new V(0,1,0),Cl.ay).add(new V(0,Cl.up,0)).normalize();
        const u=Math.min(1,(f-window.__stop)/90), e=u*u*(3-2*u); P.lerp(gc.clone().addScaledVector(dir,0.27),e); L.lerp(gc,e); } }
    if(!window.__cam&&P) window.__cam={p:P.clone(),l:L.clone()}; if(P){ window.__cam.p.lerp(P,0.12); window.__cam.l.lerp(L,0.12); }
    const C=window.__cam; cam.position.copy(C.p); cam.fov=42; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(C.l); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const g=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    const A=M.atk; return {s,g,st:`f${f} ${A?(A.bn?'막힘':A.cut?'잘림':A.ph):'-'} 칼자국 ${window.__seen.size} stop ${window.__stop}`}; },[f,every,DIRS,total]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  if(f%60===0) console.log(r.st); idx++;
}
console.log('frames',idx,'errors',errs.length); await browser.close();
