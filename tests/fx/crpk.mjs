// 다리 없이 베기 동작 그림: 옆·앞에서 프레임마다 + 칼끝·칼자루 자리 기록
//  DIR="x,y" (화면 기준 방향, 예: 0,1 = ↑) · CRAWL=1 이면 기어가다가 벰 · DUMMY=1 이면 앞에 연습 로봇
//  MOVES=파일.json 이면 KMOVE 열쇠를 바꿔 끼워 봄 (파일을 고치지 않고 시험) · OUT=그림 폴더 · EVERY=몇 프레임마다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/crpk', DIR=(process.env.DIR||'0,1').split(',').map(Number);
const CRAWL=process.env.CRAWL==='1', DUMMY=process.env.DUMMY==='1', EVERY=+(process.env.EVERY||2), MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null;
const CAMS=(process.env.CAMS||'side,front').split(','), LEFT=process.env.LEFT==='1', ONEARM=process.env.ONEARM==='1', CROUCH=process.env.CROUCH==='1';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:420,height:420} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=31; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(([d,cr])=>{ window.__DIST=d; window.__CROUCH=cr; document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'); },[+(process.env.DIST||0),CROUCH]);   // CROUCH=1: 다리를 자르지 않고 앉아서 벰
const res=await page.evaluate(({DIR,CRAWL,DUMMY,EVERY,MOVES,CAMS,LEFT,ONEARM})=>{ const T=window.__T, C=T.ctl, V=T.V, shots=[], log=[]; T.setRender(false);
  if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k];
  C.hold=true; T.setDummy(DUMMY); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60);
  const M=T.motion, R=T.robot, K=R.katana;
  if(window.__CROUCH){ C.crouch=true; for(let i=0;i<50;i++) T.frame(1/60); } else for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3,-0.22]){ if(M.legState(R.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); T.frame(1/60); }
  if(LEFT||ONEARM){ const S=LEFT?'R':'L'; for(const ly of [-0.12,-0.08,-0.16]){ if(!M.armsLive().includes(S)) break; T.slashNode('upperArm'+S,ly,[0,0,-1]); T.frame(1/60); } }
  for(let i=0;i<150;i++) T.frame(1/60);
  for(const b of T.physics.bodies){ const o=b.obj; if(o){ o.position.x+=40; b.asleep=true; } }
  const DIST=+(window.__DIST||0), Dm=T.dummy;
  if(DIST&&Dm){ for(let g=0;g<900;g++){ const Dp=Dm.motion.p; C.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); if(Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z)<=DIST+(CRAWL?0:0.03)) break; C.my=1; T.frame(1/60); }
    if(!CRAWL){ C.my=0; for(let i=0;i<60;i++){ const Dp=Dm.motion.p; C.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.frame(1/60); } } else C.my=0; }
  else if(CRAWL){ C.my=1; for(let i=0;i<50;i++) T.frame(1/60); }
  R.core.st=100;
  const snap=(nm)=>{ for(const cv of CAMS){ const b=M.p, cam=T.camera; let a, dist=2.6, hy=0.75, ly=0.55;
      if(cv==='side'){ a=M.yaw-Math.PI/2; } else if(cv==='close'){ a=M.yaw-Math.PI/2+0.5; dist=1.25; hy=0.95; ly=0.8; } else if(cv==='closeF'){ a=M.yaw-0.35; dist=1.25; hy=0.95; ly=0.8; } else if(cv==='front'){ a=M.yaw+0.55; dist=2.8; } else if(cv==='back'){ a=M.yaw+Math.PI+0.5; dist=2.8; hy=1.0; } else { a=M.yaw+Math.PI/2; }
      cam.position.set(b.x+Math.sin(a)*dist,hy,b.z+Math.cos(a)*dist); cam.fov=46; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(b.x+Math.sin(M.yaw)*0.35,ly,b.z+Math.cos(M.yaw)*0.35); cam.updateMatrixWorld(); T.render(); shots.push([nm+'_'+cv,T.renderer.domElement.toDataURL('image/jpeg',0.85)]); } };
  const loc=p=>{ const c=Math.cos(M.yaw), s=Math.sin(M.yaw), d=p.clone().sub(M.p); return [d.x*c-d.z*s, p.y, d.x*s+d.z*c].map(x=>+x.toFixed(2)); };
  snap('00_pre'); C.atkQ={x:DIR[0],y:DIR[1]}; let k=1, minTip=9, hit=[];
  for(let i=0;i<40;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; const A=M.atk;
    K.g.updateMatrixWorld(true); const tip=new V(0,0.72,0).applyMatrix4(K.g.matrixWorld), hilt=new V(0,0,0).applyMatrix4(K.g.matrixWorld); minTip=Math.min(minTip,tip.y);
    if(A&&A.bn&&!hit.includes('막힘')) hit.push('막힘');
    log.push(`f${i} ${A?(A.mv?Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===A.mv):'gen')+' '+A.ph:'-'} on${M.atkOn?1:0} 칼자루 ${JSON.stringify(loc(hilt))} 칼끝 ${JSON.stringify(loc(tip))}`);
    if(A&&i%EVERY===0) snap(String(k++).padStart(2,'0')+'_f'+i); if(!A&&i%6===0) snap(String(k++).padStart(2,'0')+'_e'+i); if(!A&&i>30) break; }
  return {shots,log,minTip,mode:M.mode,arms:M.armsLive().join(''),hit}; },{DIR,CRAWL,DUMMY,EVERY,MOVES,CAMS,LEFT,ONEARM});
for(const [n,u] of res.shots) fs.writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(u.split(',')[1],'base64'));
console.log(res.log.join('\n')); console.log('mode',res.mode,'arms',res.arms,'minTip',res.minTip.toFixed(3),'hit',res.hit.join(','),'shots',res.shots.length,'errors',errs.length); await browser.close();
