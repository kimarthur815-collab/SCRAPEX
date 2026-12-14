// 앉기 시험: 앉기 → 앉아서 앞·옆·뒤로 걷기 → 앉아서 베기(연습 로봇 다리) → 앉은 채 점프 → 일어서기 — 골반 높이·속도·맞힌 것 + 옆 카메라 사진
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'/tmp/crouch', FILE=process.env.FILE||'robot.html'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:400} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); window.__log=[]; window.__n=0; });
const shot=async(nm,side=1)=>{ const img=await page.evaluate((side)=>{ const T=window.__T, M=T.motion, cam=T.camera, p=M.p, yw=M.yaw+side*Math.PI/2; cam.position.set(p.x+Math.sin(yw)*2.6,1.1,p.z+Math.cos(yw)*2.6); cam.lookAt(p.x,0.75,p.z); cam.updateMatrixWorld(); T.render(); return T.renderer.domElement.toDataURL('image/jpeg',0.85); },side); fs.writeFileSync(path.join(out,nm+'.jpg'),Buffer.from(img.split(',')[1],'base64')); };
const run=async(lab,n,set)=>page.evaluate(([lab,n,set])=>{ const T=window.__T, M=T.motion; Object.assign(T.ctl,set); let hmin=9,hmax=0, p0=M.p.clone();
  for(let i=0;i<n;i++){ T.frame(1/60); const h=T.robot.nodes.hips.getWorldPosition(new T.V()).y; hmin=Math.min(hmin,h); hmax=Math.max(hmax,h); }
  const d=M.p.distanceTo(p0); window.__log.push(`${lab}: 골반 ${hmin.toFixed(2)}~${hmax.toFixed(2)} 이동 ${(d/(n/60)).toFixed(2)}m/s 앉기 ${M.crW.toFixed(2)}`); },[lab,n,set]);
await shot('0_stand'); await run('앉기',40,{crouch:true}); await shot('1_crouch'); await shot('1b_crouch_front',2);
await run('앉아 앞으로',90,{crouch:true,my:1}); await shot('2_crouch_walk');
await run('앉아 옆으로',70,{crouch:true,my:0,mx:1}); await run('앉아 뒤로',70,{crouch:true,mx:0,my:-1}); await run('멈춤',30,{my:0,mx:0});
await run('서서 앞으로 (비교)',60,{crouch:false,my:1}); await run('멈춤',30,{my:0});
// 앉아서 베기: 연습 로봇 다리 (장갑 다 떼고)
const atk=await page.evaluate(()=>{ const T=window.__T, M=T.motion; T.spawnDummy(); const D=T.dummy; for(const p of [...D.plates]) if(p.parent) p.parent.remove(p);
  T.ctl.crouch=true; T.ctl.my=1; for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>0.95;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); } T.ctl.my=0; for(let i=0;i<20;i++) T.frame(1/60);
  const res=[]; for(const dir of [[0,0],[0,-1],[1,0]]){ T.core.st=100; T.ctl.atkQ={x:dir[0],y:dir[1]}; let A0=null, g=0;
    for(let i=0;i<40;i++){ T.frame(1/60); const A=M.atk||A0; if(M.atk) A0=M.atk; }
    const nk=Object.values(D.nodes).filter(n=>n.userData.nicks).map(n=>n.name).join(','); res.push(`${JSON.stringify(dir)} 동작 ${A0&&A0.mv?Object.entries(window.__T.KMOVE||{}).length:''} 칼자국 [${nk}] 잘림 ${A0&&A0.cut?[...A0.cut].map(n=>n.name).join(','):'-'}`); for(let i=0;i<20;i++) T.frame(1/60); }
  return res; }); console.log(atk.join('\n'));
await shot('3_after_low_slash');
await run('앉은 채 점프',70,{crouch:true,jumpQ:true}); await run('일어서기',50,{crouch:false}); await shot('4_stand_again');
console.log((await page.evaluate(()=>window.__log)).join('\n')); console.log('errors',errs.length); await browser.close();
