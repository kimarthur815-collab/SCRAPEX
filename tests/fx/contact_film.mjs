// 로봇끼리 닿기 영상: 걸어가 붙기 → 밀기 → 둘 다 밀기 → AI가 밀기 (옆 카메라 + 게임 화면)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'ctfilm', every=+(process.argv[3]||2), FILE=process.env.FILE||'robot.html', ONLYF=process.env.ONLYF?process.env.ONLYF.split(',').map(Number):null;
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none');
  const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
  for(let i=0;i<60*3.2;i++) T.frame(1/60);
  const D=T.dummy; window.AI={mx:0,my:0}; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=AI.mx; c.my=AI.my; c.atkQ=null; c.blk=false; c.crouch=false; c.chg=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
  window.CS=[CLIP.build(T.robot,'나'),CLIP.build(D,'AI')]; window.S={cam:null}; });
const SC=[[0,150,'걸어가서 붙기 — 이제 몸이 닿을 때까지 (가까우면 칼을 몸 쪽으로 세움)'],[150,330,'계속 걸으면 상대를 천천히 밀고 감'],[330,420,'둘 다 밀면 둘 다 멈춤'],[420,540,'상대가 밀면 내가 밀려남'],[540,620,'멈춤']];
const labels=[]; let idx=0, worst={};
for(let f=0; f<620; f+=every){
  if(ONLYF&&!ONLYF.some(x=>Math.abs(x-f)<every)) { await page.evaluate(([f,ev])=>{ const T=window.__T; for(let k=0;k<ev;k++){ const g=f+k; const C=T.ctl; if(g<330){ C.my=1; AI.my=0; } else if(g<420){ C.my=1; AI.my=1; } else if(g<540){ C.my=0; AI.my=1; } else { C.my=0; AI.my=0; } C.yaw=Math.atan2(T.dummy.motion.p.x-T.motion.p.x,T.dummy.motion.p.z-T.motion.p.z); T.frame(1/60); } },[f,every]); continue; }
  const sc=SC.find(s=>f>=s[0]&&f<s[1]);
  const r=await page.evaluate(([f,ev])=>{ const T=window.__T, V=T.V;
    for(let k=0;k<ev;k++){ const g=f+k; const C=T.ctl; if(g<330){ C.my=1; AI.my=0; } else if(g<420){ C.my=1; AI.my=1; } else if(g<540){ C.my=0; AI.my=1; } else { C.my=0; AI.my=0; } C.yaw=Math.atan2(T.dummy.motion.p.x-T.motion.p.x,T.dummy.motion.p.z-T.motion.p.z); T.frame(1/60); }
    const chk=CLIP.check(CS,{min:0.003}); const rob=Object.entries(chk.robot).sort((a,b)=>b[1].d-a[1].d)[0];
    const R=T.robot, D=T.dummy, M=R.motion, cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov;
    const mid=M.p.clone().lerp(D.motion.p,0.5), dx=D.motion.p.x-M.p.x, dz=D.motion.p.z-M.p.z, l=Math.hypot(dx,dz)||1, sx=-dz/l, sz=dx/l;
    const P=new V(mid.x+sx*2.3,1.15,mid.z+sz*2.3), L=new V(mid.x,0.85,mid.z);
    if(!S.cam){ S.cam={p:P.clone(),l:L.clone()}; } S.cam.p.lerp(P,0.1); S.cam.l.lerp(L,0.1);
    cam.position.copy(S.cam.p); cam.fov=40; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(S.cam.l); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const gimg=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    return {s,g:gimg,d:Math.hypot(dx,dz),rob:rob?[rob[0],rob[1].d]:null}; },[f,every]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  labels.push(sc[2]+`  (중심 거리 ${r.d.toFixed(2)}m)`); if(r.rob){ const k=sc[2].slice(0,8); if(!worst[k]||r.rob[1]>worst[k][1]) worst[k]=[r.rob[0],r.rob[1],idx]; }
  if(f%60===0) console.log(f, r.d.toFixed(3), r.rob?r.rob[0]+' '+(r.rob[1]*100).toFixed(1)+'cm':'-'); idx++;
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels)); console.log(JSON.stringify(worst)); console.log('frames',idx,'errors',errs.length); await browser.close();
