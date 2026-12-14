// 강공격 다듬기 영상: ① 모으기(칼날 기운 + 코어 링) ② 다 모아 베기 (실제 빠르기) ③ 같은 베기 느리게 (궤적·잔상·번개) ④ AI 가드 뚫기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'st2film', FILE=process.env.FILE||'robot.html';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=4242; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none');
  const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); window.F={cam:null};
  F.setup=(ai)=>{ C.hold=true; if(ai){ T.startMatch('hard'); } else { T.startPractice(); T.setDummy(true); } Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
    for(let i=0;i<(ai?60*3.2:100);i++) T.frame(1/60);
    if(ai){ const D=T.dummy; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.blk=true; c.crouch=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); }; }
    C.my=1; for(let k=0;k<400;k++){ const d=Math.hypot(T.motion.p.x-T.dummy.motion.p.x,T.motion.p.z-T.dummy.motion.p.z); if(d<1.02) break; C.yaw=Math.atan2(T.dummy.motion.p.x-T.motion.p.x,T.dummy.motion.p.z-T.motion.p.z); T.frame(1/60); } C.my=0; for(let k=0;k<40;k++) T.frame(1/60); F.cam=null; };
  F.render=(view)=>{ const R=T.robot, M=R.motion, D=T.dummy, cam=T.camera, keep=cam.position.clone(), kq=cam.quaternion.clone(), kf=cam.fov; let P,L,fov=40;
    if(view==='near'){ const ch=R.nodes.chest.getWorldPosition(new V()), a=M.yaw+Math.PI*0.32; P=new V(ch.x+Math.sin(a)*1.55,ch.y+0.25,ch.z+Math.cos(a)*1.55); L=new V(ch.x,ch.y+0.28,ch.z); fov=42; if(D) D.root.visible=false; }
    else { const mid=M.p.clone().lerp(D?D.motion.p:M.p,0.5), dx=(D?D.motion.p.x:M.p.x+1)-M.p.x, dz=(D?D.motion.p.z:M.p.z)-M.p.z, l=Math.hypot(dx,dz)||1, sx=-dz/l, sz=dx/l; P=new V(mid.x+sx*2.9,1.25,mid.z+sz*2.9); L=new V(mid.x,0.95,mid.z); }
    if(!F.cam||F.cam.v!==view){ F.cam={p:P.clone(),l:L.clone(),v:view}; } F.cam.p.lerp(P,0.15); F.cam.l.lerp(L,0.15);
    cam.position.copy(F.cam.p); cam.fov=fov; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(F.cam.l); cam.updateMatrixWorld(); T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    if(D) D.root.visible=true; cam.position.copy(keep); cam.quaternion.copy(kq); cam.fov=kf; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); T.render(); const g=T.renderer.domElement.toDataURL('image/jpeg',0.88);
    return {s,g}; };
});
// 장면: [이름, 프레임 수, 한 프레임에 돌릴 시간, 설명, 보기]
const plan=[];
const add=(n,dt,lab,view,act)=>{ for(let i=0;i<n;i++) plan.push({dt,lab,view,act:act?act(i):null}); };
add(1,0,'','near',()=>'setup0');
add(52,2/60,'① 공격 키를 꾹: 칼을 등 뒤로 크게 젖히고 — 칼날에 파란 기운이 점점 차오름 (코어 링 금빛 게이지)','near',i=>i===0?'chg':null);
add(10,2/60,'① 다 모이면 칼날 위로 번개가 지직, 코어 링이 하얗게 깜빡','near');
add(40,2/60,'② 놓으면: 머리 위를 지나 크게 내려베고 왼쪽 뒤까지 끝까지 — 맞는 순간 멈칫 + 화면 흔들림','side',i=>i===0?'rel':null);
add(1,0,'','side',()=>'setup1');
add(30,2/60,'③ 같은 베기를 느리게: 굵고 긴 궤적 + 칼 잔상 + 맞은 자리 번개','side',i=>i===0?'chg':null);
add(40,0.5/60,'③ 같은 베기를 느리게: 굵고 긴 궤적 + 칼 잔상 + 맞은 자리 번개','side',i=>i===0?'chgFull':null);
add(1,0,'③ 같은 베기를 느리게: 굵고 긴 궤적 + 칼 잔상 + 맞은 자리 번개','side',()=>'rel');
add(64,0.5/60,'③ 같은 베기를 느리게: 굵고 긴 궤적 + 칼 잔상 + 맞은 자리 번개','side');
add(1,0,'','side',()=>'setup2');
add(58,2/60,'④ AI가 막아도: 다 모으면 가드째 뚫고 벰','side',i=>i===0?'chg':(i===50?'rel':null));
add(30,2/60,'④ AI가 막아도: 다 모으면 가드째 뚫고 벰','side');
const labels=[]; let idx=0;
for(const p of plan){
  const r=await page.evaluate(({dt,act,view})=>{ const T=window.__T, C=T.ctl;
    if(act==='setup0') { F.setup(false); return null; } if(act==='setup1'){ F.setup(false); return null; } if(act==='setup2'){ F.setup(true); return null; }
    if(act==='chg') C.chg=true; if(act==='rel'){ C.chg=false; C.chgRel=true; }
    if(act==='chgFull'){ for(let k=0;k<80;k++) T.frame(1/60); }
    const n=Math.max(1,Math.round(dt*240)); for(let k=0;k<n;k++){ C.yaw=Math.atan2(T.dummy.motion.p.x-T.motion.p.x,T.dummy.motion.p.z-T.motion.p.z); T.frame(dt/n); }
    return F.render(view); },p);
  if(!r||!p.lab) continue;
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.g.split(',')[1],'base64'));
  labels.push(p.lab); idx++; if(idx%40===0) console.log('frame',idx);
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels)); console.log('frames',idx,'errors',errs.length); await browser.close();
