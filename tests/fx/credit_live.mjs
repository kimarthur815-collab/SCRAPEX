// 82 크레딧: 실제 화면 흐름 (시험 모드 아님) — 저장된 크레딧을 불러와 상점·정비 화면 오른쪽 위에 보이나 · 3D가 그려지나
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', SAVE=process.env.SAVE||'{"credit":150}';   // 83부터 스킬은 저장 안 함 (경기마다 처음부터)
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const VW=+(process.env.VW||800), VH=+(process.env.VH||450), TAG=process.env.TAG||'';
const page=await browser.newPage({ viewport:{width:VW,height:VH} }); const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.addInitScript(s=>{ if(!sessionStorage.getItem('seeded')){ localStorage.setItem('scrapex.save',s); sessionStorage.setItem('seeded','1'); } }, SAVE);
await page.goto('file://'+FILE); await page.waitForTimeout(2500);
await page.click('#mMain button[data-go="shop"]'); await page.waitForTimeout(1500); await page.screenshot({path:'/tmp/live_shop'+TAG+'.jpg',quality:80});
const shop=await page.evaluate(()=>document.getElementById('shopCred').textContent);
await page.click('#shopNext'); await page.waitForTimeout(1800); await page.screenshot({path:'/tmp/live_gear'+TAG+'.jpg',quality:80});
const gear=await page.evaluate(()=>document.getElementById('gearCred').textContent);
if(process.env.TAP){ const [x,y]=process.env.TAP.split(',').map(Number); await page.mouse.click(x,y); await page.waitForTimeout(1800); await page.screenshot({path:'/tmp/live_sel'+TAG+'.jpg',quality:80}); }
console.log('shop badge:', shop, '| gear badge:', gear, '| saved:', await page.evaluate(()=>localStorage.getItem('scrapex.save')), '| errors', errs.length, errs.slice(0,2));
await browser.close();
