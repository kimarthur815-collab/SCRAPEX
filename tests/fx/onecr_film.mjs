// ㊷ 영상: 외다리 앉기 — 다리 하나 잘림 → 남은 다리로 쪼그려 앉기 → 앉아 콩콩 → 앉아 낮게 베기·막기·강공격 → 일어서기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'onecrfilm', FILE=process.env.FILE||'robot.html';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=2024; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none');
  const T=window.__T, V=T.V; T.setRender(false); window.F={cam:null};
  F.render=(ang)=>{ const M=T.motion, cam=T.camera, b=M.p, a=M.yaw+ang, cw=Math.min(1,Math.max(0,M.crW)), P=new V(b.x+Math.sin(a)*(3.0-0.3*cw),1.35-0.2*cw,b.z+Math.cos(a)*(3.0-0.3*cw)), L=new V(b.x+Math.sin(M.yaw)*0.3,0.98-0.26*cw,b.z+Math.cos(M.yaw)*0.3);
    if(!F.cam){ F.cam={p:P.clone(),l:L.clone()}; } F.cam.p.lerp(P,0.1); F.cam.l.lerp(L,0.1);
    cam.position.copy(F.cam.p); cam.fov=42; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(F.cam.l); cam.updateMatrixWorld(); T.render();
    return {s:T.renderer.domElement.toDataURL('image/jpeg',0.88),bn:null}; };
});
const plan=[]; const add=(n,dt,lab,ang,act)=>{ for(let i=0;i<n;i++) plan.push({dt,lab,ang,act:act?act(i):null}); };
const A=Math.PI*0.36;
add(1,0,'',A,()=>'setup');
add(34,2/60,'① 왼쪽 다리가 잘림 → 남은 다리 하나로 섬',A,i=>i===4?'cut':null);
add(40,2/60,'① 앉기: 남은 다리 하나로 쪼그려 앉음 (잘린 다리는 바닥에 안 닿게 듦)',A,i=>i===0?'crouch':null);
add(56,2/60,'② 앉은 채로 움직이면: 낮게 콩콩 (천천히)',A,i=>i===0?'fwd':(i===44?'stop':null));
add(34,2/60,'③ 앉아서 낮게 가로베기',A,i=>i===2?'atk':null);
add(34,2/60,'③ 앉아서 막기',A,i=>i===0?'blk':(i===30?'unblk':null));
add(36,2/60,'③ 앉아서 강공격: 모으고',A,i=>i===0?'chg':null);
add(36,2/60,'③ 앉아서 강공격: 놓으면 벰',A,i=>i===0?'rel':null);
add(36,2/60,'④ 앉기를 놓으면 다시 외다리로 섬',A,i=>i===8?'up':null);
const labels=[], banners=[]; let idx=0;
for(const p of plan){
  const r=await page.evaluate(({dt,act,ang})=>{ const T=window.__T, C=T.ctl;
    if(act==='setup'){ C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60); F.cam=null; return null; }
    const M=T.motion, R=T.robot;
    if(act==='cut'){ for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(R.legs.L)!=='ok') break; T.slashNode('thighL',ly,[0,0,-1]); T.frame(1/60); } }
    if(act==='crouch') C.crouch=true; if(act==='up') C.crouch=false;
    if(act==='fwd'){ C.my=1; C.mx=0.25; } if(act==='stop'){ C.my=0; C.mx=0; }
    if(act==='atk') C.atkQ={x:0,y:0};
    if(act==='blk') C.blk=true; if(act==='unblk') C.blk=false;
    if(act==='chg') C.chg=true; if(act==='rel'){ C.chg=false; C.chgRel=true; }
    const n=Math.max(1,Math.round(dt*240)); for(let k=0;k<n;k++){ T.frame(dt/n); if(C.atkQ&&M.atk) C.atkQ=null; }
    const o=F.render(ang); o.st=`${M.mode} crW ${M.crW.toFixed(2)}`; return o; },p);
  if(!r||!p.lab) continue;
  fs.writeFileSync(path.join(out,`${String(idx).padStart(4,'0')}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64'));
  labels.push(p.lab); banners.push(r.bn); idx++; if(idx%50===0) console.log('frame',idx,r.st);
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels)); fs.writeFileSync(path.join(out,'banners.json'),JSON.stringify(banners));
console.log('frames',idx,'errors',errs.length); await browser.close();
