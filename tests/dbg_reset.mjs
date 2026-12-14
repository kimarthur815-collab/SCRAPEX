import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(process.env.FILE||'robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.resetAll(); for(let i=0;i<145;i++) T.frame(1/60);   // 팍 바로 뒤
  const n0=T.scene.children.length; T.resetAll(); for(let i=0;i<200;i++) T.frame(1/60); const n1=T.scene.children.length; T.resetAll(); for(let i=0;i<10;i++) T.frame(1/60); return {n0,n1,n2:T.scene.children.length, ph:T.motion.draw.ph}; });
console.log(JSON.stringify(r), 'errors:', errs.length?errs:'none');
await browser.close();
