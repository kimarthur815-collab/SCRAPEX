import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:800,height:450} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const run=n=>page.evaluate(n=>{ const T=window.__T; T.setRender(true); for(let i=0;i<n;i++) T.frame(1/60); },n);
// 83: 1라운드 전 정비 화면 (전체) → 머리 고르기 → 열기
await page.evaluate(()=>{ const T=window.__T; T.CREDIT.n=150; T.GAME.prepAuto=false; T.startMatch('easy'); }); await run(60);
await page.screenshot({path:'/tmp/skill_prep.jpg',quality:85});
await page.evaluate(()=>window.__T.gearSelect('head')); await run(60);
await page.screenshot({path:'/tmp/skill_before.jpg',quality:85});
await page.click('#gpOpen'); await run(40); await page.screenshot({path:'/tmp/skill_after.jpg',quality:85});
await page.evaluate(()=>window.__T.GEAR.yaw=2.6); await run(60); await page.screenshot({path:'/tmp/skill_back.jpg',quality:85});
await browser.close();
