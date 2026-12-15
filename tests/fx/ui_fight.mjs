// 87 인게임 UI 모습: 라운드 시작 글 · 점수판 · 위 오른쪽 버튼 · 폰 버튼(누른 모습) · 승리 글+알림 · PC 키 안내 — TOUCH=1이면 폰, VW·VH 화면 크기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', TOUCH=!!process.env.TOUCH, VW=+(process.env.VW||(TOUCH?844:800)), VH=+(process.env.VH||(TOUCH?390:450)), TAG=process.env.TAG||(TOUCH?'p':'d');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const ctx=await browser.newContext({ viewport:{width:VW,height:VH}, hasTouch:TOUCH, isMobile:TOUCH }); const page=await ctx.newPage(); const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready); await page.evaluate(()=>document.fonts.ready);
const run=n=>page.evaluate(n=>{ const T=window.__T; T.setRender(true); for(let i=0;i<n;i++) T.frame(1/60); },n);
const shot=n=>page.screenshot({path:`/tmp/ui/f_${TAG}_${n}.png`});
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.startMatch('normal'); }); await run(50); await page.evaluate(()=>document.fonts.ready); await page.waitForTimeout(300); await run(2); await shot('1intro');
await page.evaluate(()=>{ const T=window.__T; for(let i=0;i<400&&T.GAME.state!=='fight';i++) T.frame(1/60); T.cutDummy('upperArmR',-0.1,[0,0,1]); T.dummy.core.split(); for(let i=0;i<70;i++) T.frame(1/60); }); await run(2); await page.waitForTimeout(400); await run(1); await shot('2ko');   // 알림이 나타날 시간
await page.evaluate(()=>{ const T=window.__T; for(let i=0;i<600&&T.GAME.state!=='fight';i++) T.frame(1/60); for(let i=0;i<60;i++) T.frame(1/60); for(const s of ['#bAtk','#pad i.u','#pad b.c']){ const e=document.querySelector(s); if(e) e.classList.add('on'); } }); await run(2); await shot('3press');
console.log('errors',errs.length,errs.slice(0,2)); await browser.close();
