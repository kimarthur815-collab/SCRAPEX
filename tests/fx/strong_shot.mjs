// 강공격 그림: HOLD초 모았다가 놓고, 모으는 동안과 벤 뒤를 몇 장씩 (CAMS: side,front,back,close) — OUT 폴더에 jpg
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', HOLD=+(process.env.HOLD||1.6), OUT=process.env.OUT||'/tmp/ss', CAMS=(process.env.CAMS||'side,front').split(','), AT=(process.env.AT||'0.3,0.8,1.6|0.1,0.3,0.45,0.55,0.7').split('|').map(x=>x.split(',').map(Number)), CROUCH=process.env.CROUCH==='1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:420,height:420} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=4242; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu,#bFull').forEach(e=>e.style.display='none'));
const r=await page.evaluate(({HOLD,CAMS,AT,CROUCH})=>{ const T=window.__T, C=T.ctl, shots=[]; T.setRender(false); C.hold=true; T.setDummy(false); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); const M=T.motion;
  if(CROUCH){ C.crouch=true; for(let i=0;i<40;i++) T.frame(1/60); }
  const snap=(nm)=>{ for(const cv of CAMS){ const b=M.p, cam=T.camera; let a, dist=2.7, hy=1.05, ly=0.95;
      if(cv==='side'){ a=M.yaw-Math.PI/2; } else if(cv==='front'){ a=M.yaw+0.55; } else if(cv==='back'){ a=M.yaw+Math.PI+0.6; } else if(cv==='close'){ a=M.yaw-Math.PI/2-0.6; dist=1.7; hy=1.3; ly=1.15; } else if(cv==='q'){ a=M.yaw+0.75; dist=2.3; hy=1.25; ly=1.05; } else if(cv==='qb'){ a=M.yaw+Math.PI-0.9; dist=2.3; hy=1.35; ly=1.1; } else { a=M.yaw+Math.PI/2; }
      cam.position.set(b.x+Math.sin(a)*dist,hy,b.z+Math.cos(a)*dist); cam.fov=50; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(b.x,ly,b.z); cam.updateMatrixWorld(); T.render(); shots.push([nm+'_'+cv,T.renderer.domElement.toDataURL('image/jpeg',0.85)]); } };
  let t=0; C.chg=true; for(const at of AT[0]){ while(t<at-1e-6){ T.frame(1/60); t+=1/60; } snap('c'+at.toFixed(2)); } while(t<HOLD-1e-6){ T.frame(1/60); t+=1/60; }
  C.chg=false; C.chgRel=true; t=0; for(const at of AT[1]){ while(t<at-1e-6){ T.frame(1/60); t+=1/60; } snap('s'+at.toFixed(2)); }
  return shots; },{HOLD,CAMS,AT,CROUCH});
fs.mkdirSync(OUT,{recursive:true}); for(const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT,f));
r.forEach(([n,u],i)=>fs.writeFileSync(path.join(OUT,String(i).padStart(2,'0')+'_'+n+'.jpg'),Buffer.from(u.split(',')[1],'base64'))); console.log('shots',r.length,'errors',errs.length); await browser.close();
