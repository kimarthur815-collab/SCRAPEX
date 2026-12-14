// ㊹~ 영상: 다리 없을 때 방향별 기술 — 설정 파일(JSON)의 장면대로 찍는다
//  node fx/crdir_film.mjs 설정.json 출력폴더
//  장면 종류: solo(혼자, 앉아서 벰) · crawl(기어가다 벰) · ai(서 있는 AI 앞으로 기어가서 여러 번 벰)
//  각 장면: dir [x,y] · lab(글자) · speed(1 = 그대로, 0.25 = 4배 느리게) · cam(side/front/low)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const CFG=JSON.parse(fs.readFileSync(process.argv[2],'utf8')), out=process.argv[3]||'/tmp/crfilm', FILE=process.env.FILE||'/home/claude/robot/robot.html';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate((evn)=>{ window.__EVN=evn; document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none');
  const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); window.F={cam:null};
  F.legless=()=>{ const M=T.motion; for(const S of ['L','R']) for(const ly of [-0.25,-0.18,-0.3,-0.22,-0.27]){ if(M.legState(T.robot.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); for(let i=0;i<3;i++) T.frame(1/60); } };
  F.clear=()=>{ for(const b of T.physics.bodies){ const o=b.obj; if(o){ o.position.x+=60; b.asleep=true; } } };   // 잘려 나간 내 다리 조각은 화면 밖으로
  F.render=(view)=>{ const R=T.robot, M=R.motion, D=T.dummy, cam=T.camera; let P,L,fov=40;
    if(view==='front'){ const b=M.p, a=M.yaw+0.62; P=new V(b.x+Math.sin(a)*2.3,0.95,b.z+Math.cos(a)*2.3); L=new V(b.x+Math.sin(M.yaw)*0.35,0.62,b.z+Math.cos(M.yaw)*0.35); fov=44; }
    else if(view==='side'){ const b=M.p, a=M.yaw-Math.PI/2+0.25; P=new V(b.x+Math.sin(a)*2.5,0.9,b.z+Math.cos(a)*2.5); L=new V(b.x+Math.sin(M.yaw)*0.45,0.62,b.z+Math.cos(M.yaw)*0.45); fov=44; }
    else { const mid=M.p.clone().lerp(D.motion.p,0.5), dx=D.motion.p.x-M.p.x, dz=D.motion.p.z-M.p.z, l=Math.hypot(dx,dz)||1, sx=-dz/l, sz=dx/l; P=new V(mid.x+sx*3.3-dx/l*0.4,1.15,mid.z+sz*3.3-dz/l*0.4); L=new V(mid.x,0.84,mid.z); fov=44; }
    if(!F.cam||F.cam.v!==view){ F.cam={p:P.clone(),l:L.clone(),v:view}; } F.cam.p.lerp(P,0.15); F.cam.l.lerp(L,0.15);
    cam.position.copy(F.cam.p); cam.fov=fov; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(F.cam.l); cam.updateMatrixWorld(); T.render();
    return T.renderer.domElement.toDataURL('image/jpeg',0.88); };
  F.ev=()=>{ const D=T.dummy; if(!D) return ''; let pl=0, nk=0, nn=[]; D.root.traverse(o=>{ if(o.userData&&o.userData.nicks){ nk+=o.userData.nicks; nn.push(o.name+o.userData.nicks); } }); if(window.__EVN) nk=nn.join('+')||0; for(const o of D.hittables()) if(o.userData.kind==='plate') pl++; return `장갑${pl} 칼자국${nk} 다리${D.motion.legMode()}`; };
},!!process.env.EVN);
// 장면 → 프레임 계획 (한 프레임 = 영상 1/30초, 게임 시계는 speed×2/60초)
const plan=[]; const add=(n,dt,lab,view,act)=>{ for(let i=0;i<n;i++) plan.push({dt,lab,view,act:act?act(i):null}); };
for(const sc of CFG.scenes){ const sp=sc.speed||1, dt=2/60*sp, view=sc.cam||(sc.type==='ai'?'ai':'front');
  if(sc.type==='solo'){ add(1,0,'',view,()=>({k:'setupSolo'})); add(sc.pre||24,2/60,sc.lab,view); add(Math.round((sc.win||0.8)/dt),dt,sc.lab,view,i=>i===0?{k:'atk',d:sc.dir}:null); add(sc.post||12,2/60,sc.lab,view); }
  else if(sc.type==='crawl'){ add(1,0,'',view,()=>({k:'setupSolo'})); add(10,2/60,sc.lab,view,i=>i===0?{k:'fwd'}:null); add(Math.round(0.9/dt),dt,sc.lab,view,i=>i===0?{k:'atk',d:sc.dir}:null); add(14,2/60,sc.lab,view,i=>i===8?{k:'stop'}:null); }
  else if(sc.type==='ai'){ add(1,0,'','ai',()=>({k:'setupAI'})); add(Math.round(1.4/(2/60)),2/60,sc.lab0,'ai',i=>i===0?{k:'approach',dist:sc.dist||0.9}:null);
    for(const [j,lab] of sc.labs.entries()){ const dj=sc.dirs?sc.dirs[j]:sc.dir; add(Math.round((sc.gap||1.0)/dt),dt,lab,'ai',i=>i===0?{k:'atk',d:dj}:null); }
    add(Math.round((sc.tail||1.2)/(2/60)),2/60,sc.labT||sc.labs[sc.labs.length-1],'ai'); } }
const labels=[], banners=[]; let idx=0;
for(const p of plan){
  const r=await page.evaluate(({dt,act,view})=>{ const T=window.__T, C=T.ctl, M=T.motion;
    if(act&&act.k==='setupSolo'){ C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
      for(let i=0;i<120;i++) T.frame(1/60); F.legless(); for(let i=0;i<150;i++) T.frame(1/60); F.clear(); T.robot.core.st=100; F.cam=null; return null; }
    if(act&&act.k==='setupAI'){ C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.3;i++) T.frame(1/60);
      T.dummy.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; c.crouch=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };   // AI는 가만히 서서 나를 봄
      { const D=T.dummy, M=T.motion; for(let g=0;g<900;g++){ const Dp=D.motion.p, d=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); C.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); if(d<(window.__AIW||1.35)) break; C.my=1; T.frame(1/60); } C.my=0; for(let i=0;i<40;i++) T.frame(1/60); }   // (안 찍음) 서서 AI 가까이 걸어간 뒤 다리를 자름
      F.legless(); for(let i=0;i<150;i++) T.frame(1/60); F.clear(); T.robot.core.st=100; F.cam=null; F.ap=null; return null; }
    if(act&&act.k==='approach') F.ap=act.dist;
    if(act&&act.k==='fwd') C.my=1; if(act&&act.k==='stop') C.my=0;
    if(act&&act.k==='atk'){ C.atkQ={x:act.d[0],y:act.d[1]}; T.robot.core.st=Math.max(T.robot.core.st,60); }
    const n=Math.max(1,Math.round(dt*240)); for(let k=0;k<n;k++){ const D=T.dummy;
      if(F.ap&&D){ const Dp=D.motion.p, d=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); C.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); C.my=d>F.ap?1:0; }
      T.frame(dt/n); if(C.atkQ&&M.atk) C.atkQ=null; }
    const s=F.render(view); const Dd=T.dummy; return {s, ev:F.ev()+(Dd?' 거리'+Math.hypot(M.p.x-Dd.motion.p.x,M.p.z-Dd.motion.p.z).toFixed(2):'')+' '+M.mode+' '+T.GAME.state, mv:M.atk&&M.atk.mv?Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===M.atk.mv):'-'}; },p);
  if(!r||!p.lab) continue;
  fs.writeFileSync(path.join(out,`${String(idx).padStart(4,'0')}_s.jpg`),Buffer.from(r.s.split(',')[1],'base64'));
  labels.push(p.lab); banners.push(null); (globalThis.EVS||(globalThis.EVS=[])).push(r.mv+' '+r.ev); idx++; if(idx%(+process.env.LOGN||30)===0) console.log('frame',idx,r.mv,r.ev);
}
fs.writeFileSync(path.join(out,'labels.json'),JSON.stringify(labels)); fs.writeFileSync(path.join(out,'events.json'),JSON.stringify(globalThis.EVS||[])); fs.writeFileSync(path.join(out,'banners.json'),JSON.stringify(banners));
console.log('frames',idx,'errors',errs.length); await browser.close();
