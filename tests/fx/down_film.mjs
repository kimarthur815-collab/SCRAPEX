// ㊶ 영상: ① 다리 없이 팔 하나 → 칼 쥔 채 제자리 (돌아서 베기는 됨)  ② AI 두 팔 잘림 → 재기불능 3·2·1 → 승리
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'downfilm', FILE=process.env.FILE||'robot.html';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none');
  const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); window.F={cam:null};
  F.render=(view)=>{ const R=T.robot, M=R.motion, D=T.dummy, cam=T.camera; let P,L,fov=40;
    if(view==='low'){ const b=M.p, a=M.yaw+Math.PI*0.42; P=new V(b.x+Math.sin(a)*2.6,1.1,b.z+Math.cos(a)*2.6); L=new V(b.x+Math.sin(M.yaw)*0.45,0.6,b.z+Math.cos(M.yaw)*0.45); fov=42; }
    else { const mid=M.p.clone().lerp(D.motion.p,0.5), dx=D.motion.p.x-M.p.x, dz=D.motion.p.z-M.p.z, l=Math.hypot(dx,dz)||1, sx=-dz/l, sz=dx/l; P=new V(mid.x+sx*3.6,1.35,mid.z+sz*3.6); L=new V(mid.x,0.8,mid.z); }
    if(!F.cam||F.cam.v!==view){ F.cam={p:P.clone(),l:L.clone(),v:view}; } F.cam.p.lerp(P,0.12); F.cam.l.lerp(L,0.12);
    cam.position.copy(F.cam.p); cam.fov=fov; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(F.cam.l); cam.updateMatrixWorld(); T.render();
    const b=document.getElementById('banner'), sm=b.querySelector('small');
    const bn=b.classList.contains('show')?{t:(b.childNodes[0]&&b.childNodes[0].nodeType===3?b.childNodes[0].textContent:''),sub:sm?sm.textContent:'',col:b.style.color||'#fff'}:null;
    return {s:T.renderer.domElement.toDataURL('image/jpeg',0.88),bn}; };
});
const plan=[]; const add=(n,dt,lab,view,act)=>{ for(let i=0;i<n;i++) plan.push({dt,lab,view,act:act?act(i):null}); };
add(1,0,'','low',()=>'setupA');
add(14,2/60,'① 다리가 다 잘린 상태: 오른손은 칼, 왼손은 기는 데 씀','low');
add(34,2/60,'① 여기서 왼팔까지 잘려도: 칼을 놓지 않고 오른손에 그대로 쥠','low',i=>i===4?'cutL':null);
add(40,2/60,'① 대신 기어가지 못함: 앞으로 눌러도 제자리','low',i=>i===0?'fwd':(i===39?'stop':null));
add(30,2/60,'① 제자리에서 천천히 돌아서','low',i=>i===0?'turn':null);
add(40,2/60,'① 베기는 됨 (왼쪽 → 오른쪽 가로베기)','low',i=>i===0?'atk':null);
add(1,0,'','side',()=>'setupB');
add(12,2/60,'② AI 대전: AI의 두 팔이 다 잘리면','side',i=>i===6?'cutAI':null);
add(92,2/60,'② 재기불능 → 3·2·1 세고','side');
add(60,2/60,'② 3초가 지나면 승리 (둘 다 재기불능이면 무승부)','side');
const labels=[], banners=[]; let idx=0;
for(const p of plan){
  const r=await page.evaluate(({dt,act,view})=>{ const T=window.__T, C=T.ctl, M=T.motion;
    if(act==='setupA'){ C.hold=true; T.startPractice(); T.setDummy(true); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
      for(let i=0;i<100;i++) T.frame(1/60);
      for(const S of ['L','R']) for(const ly of [-0.25,-0.18,-0.3,-0.22,-0.27]){ if(M.legState(T.robot.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); for(let i=0;i<3;i++) T.frame(1/60); }
      F.leg=M.legMode();
      for(let i=0;i<150;i++) T.frame(1/60); F.p0=M.p.clone(); F.cam=null; return null; }
    if(act==='setupB'){ T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.3;i++) T.frame(1/60);
      T.dummy.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; c.crouch=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
      for(let i=0;i<30;i++) T.frame(1/60); F.cam=null; return null; }
    if(act==='cutL'){ for(const ly of [-0.12,-0.08,-0.16]){ if(!M.armsLive().includes('L')) break; T.slashNode('upperArmL',ly,[0,0,-1]); T.frame(1/60); } F.arms=M.armsLive().join(''); }
    if(act==='fwd') C.my=1; if(act==='stop') C.my=0;
    if(act==='turn') C.yaw=0.9;
    if(act==='atk') C.atkQ={x:1,y:0};
    if(act==='cutAI'){ F.cr=[T.cutDummy('upperArmR',-0.12,[0,0,-1]),T.cutDummy('upperArmL',-0.12,[0,0,-1])]; }
    const n=Math.max(1,Math.round(dt*240)); for(let k=0;k<n;k++){ T.frame(dt/n); if(C.atkQ&&M.atk) C.atkQ=null; }
    const o=F.render(view); o.mv=F.p0?F.p0.distanceTo(M.p):0; o.cr=[F.cr,F.leg,F.arms,M.mode,T.robot.katana.dropped]; return o; },p);
  if(!r||!p.lab) continue;
  fs.writeFileSync(path.join(out,`${String(idx).padStart(4,'0')}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64'));
  labels.push(p.lab); banners.push(r.bn); idx++; if(idx%50===0) console.log('frame',idx,'moved',r.mv.toFixed(3),r.cr||'');
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels)); fs.writeFileSync(path.join(out,'banners.json'),JSON.stringify(banners));
console.log('frames',idx,'errors',errs.length); await browser.close();
