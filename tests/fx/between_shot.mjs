// 86 라운드 사이 화면 모습: 상점('← 돌아가기' 없음) → 스킬트리('← 상점' + 안내 글 옆) — VW·VH로 화면 크기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', VW=+(process.env.VW||800), VH=+(process.env.VH||450), TAG=process.env.TAG||'';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:VW,height:VH} }); const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const run=n=>page.evaluate(n=>{ const T=window.__T; T.setRender(true); for(let i=0;i<n;i++) T.frame(1/60); },n);
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.GAME.prepAuto=false; T.startMatch('easy'); T.gearStart(); for(let i=0;i<400&&T.GAME.state!=='fight';i++) T.frame(1/60);
  T.cutDummy('upperArmR',-0.1,[0,0,1]); T.dummy.core.split(); for(let i=0;i<400&&T.GAME.state!=='prep';i++) T.frame(1/60); });
await run(40); await page.screenshot({path:`/tmp/btw${TAG}_shop.jpg`,quality:85});
await page.click('#shopNext'); await run(40); await page.screenshot({path:`/tmp/btw${TAG}_gear.jpg`,quality:85});
console.log('errors',errs.length); await browser.close();
