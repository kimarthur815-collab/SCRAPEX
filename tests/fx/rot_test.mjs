// 폰 세로(390×844, 터치)에서 화면이 90° 돌아가는지 · 방향 버튼·시점 드래그가 돌린 화면 기준으로 맞는지 + 화면 사진
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', W=+(process.env.W||390), H=+(process.env.H||844);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const ctx=await browser.newContext({ viewport:{width:W,height:H}, isMobile:true, hasTouch:true, deviceScaleFactor:1 });
const page=await ctx.newPage(); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, out={}; C.hold=false; T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); T.render();
  out.tf=document.body.style.transform; const cv=T.renderer.domElement; out.cv=`${cv.style.width}×${cv.style.height}`; out.aspect=T.camera.aspect.toFixed(2);
  const pad=document.getElementById('pad'), b=pad.getBoundingClientRect(), cx=b.left+b.width/2, cy=b.top+b.height/2; out.pad=`화면 자리 (${cx.toFixed(0)},${cy.toFixed(0)})`;
  const ev=(t,x,y,el)=>(el||window).dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:7,pointerType:'touch',bubbles:true,cancelable:true}));
  const on=()=>['u','d','l','r'].filter(k=>pad.querySelector('.'+k).classList.contains('on')).join('');
  const res=[]; for(const [nm,dx,dy] of [['화면 오른쪽',50,0],['화면 아래',0,50],['화면 왼쪽',-50,0],['화면 위',0,-50]]){ ev('pointerdown',cx+dx,cy+dy,pad); res.push(`${nm}→${on()}`); ev('pointerup',cx+dx,cy+dy,pad); }
  out.padMap=res.join(' · ');
  const yaw0=C.yaw; ev('pointerdown',100,400,cv); ev('pointermove',100,460); ev('pointerup',100,460); out.drag=`화면에서 아래로 60px 끌기 → 시점 좌우 ${(C.yaw-yaw0).toFixed(3)}`;
  return out; });
console.log(JSON.stringify(r,null,1)); console.log('errors',errs.length); await browser.close();
