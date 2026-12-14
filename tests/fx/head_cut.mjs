import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.startPractice(); for(let i=0;i<200;i++) T.frame(1/60);
  for(const y of [0.14,0.1,0.06]){ T.slashNode('head',y,[0,1,0.3]); for(let i=0;i<20;i++) T.frame(1/60); } T.render(); return '머리 세 번 자름 · 조각 '+T.physics.bodies.length; });
console.log(r,'errors',errs.length,errs.slice(0,2)); await browser.close();
