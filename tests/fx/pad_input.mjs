// 폰: 방향 패드 가운데를 탭 → 앉기 / 다시 탭 → 일어서기 · 막기 버튼 꾹 · 공격 버튼 꾹(강공격) (시험 모드에서 시간만 직접 돌림)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const ctx=await browser.newContext({ viewport:{width:844,height:390}, isMobile:true, hasTouch:true }); const page=await ctx.newPage();
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=false; T.startPractice(); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); });
const run=s=>page.evaluate(s=>{ const T=window.__T; let A=null; for(let i=0;i<Math.round(s*60);i++){ T.frame(1/60); if(T.motion.atk) A=T.motion.atk; } const m=T.motion; const tag=document.querySelector('#pad b.c');
  return {앉기:+(m.crW||0).toFixed(2), 표시:!!tag&&getComputedStyle(tag).display!=='none'&&getComputedStyle(tag).visibility!=='hidden'&&+getComputedStyle(tag).opacity>0.5, 막기:!!(m.blk&&m.blk.on), 모음:+(m.chgC||0).toFixed(2), 공격:A?(A.strong?'강공격':'약한 공격'):'-'}; },s);
const ctr=async id=>page.evaluate(id=>{ const r=document.getElementById(id).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; },id);
const cdp=await ctx.newCDPSession(page);
const tp=async(id,down)=>{ const c=await ctr(id); await cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:c.x,y:c.y}]:[]}); };
await tp('pad',true); await tp('pad',false); console.log('패드 가운데 탭', JSON.stringify(await run(1)));
await tp('pad',true); await tp('pad',false); console.log('한 번 더 탭  ', JSON.stringify(await run(1)));
await tp('bBlk',true); console.log('막기 꾹      ', JSON.stringify(await run(0.5))); await tp('bBlk',false); console.log('막기 뗌      ', JSON.stringify(await run(0.5)));
await tp('bAtk',true); console.log('공격 꾹 1.2초', JSON.stringify(await run(1.2))); await tp('bAtk',false); console.log('공격 뗌      ', JSON.stringify(await run(0.3)));
console.log('errors',errs.length); await browser.close();
