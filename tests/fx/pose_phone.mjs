// 폰 화면에서 자세 만들기 창: "← 게임으로" 버튼이 다른 버튼과 겹치지 않는지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'] });
for(const [w,h,nm] of [[844,390,'land'],[390,844,'port']]){
const ctx=await browser.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:1, isMobile:true, hasTouch:true });
const page = await ctx.newPage(); const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.waitForTimeout(500); await page.tap('#mMain button[data-go="pose"]');
const fr=await (await page.waitForSelector('#poseFr')).contentFrame(); await fr.waitForLoadState('load'); await page.waitForTimeout(6000);
const x=await page.evaluate(()=>document.getElementById('poseX').getBoundingClientRect().toJSON());
const boxes=await fr.evaluate(()=>[...document.querySelectorAll('#top, #top *, button')].filter(e=>e.offsetParent!==null).map(e=>{ const r=e.getBoundingClientRect(); return {t:(e.id||e.textContent||'').trim().slice(0,12), x:r.x,y:r.y,w:r.width,h:r.height}; }));
const hit=boxes.filter(b=>b.w>0&&b.h>0&&b.x<x.x+x.width&&b.x+b.w>x.x&&b.y<x.y+x.height&&b.y+b.h>x.y);
console.log(nm, '게임으로 버튼', JSON.stringify({x:Math.round(x.x),y:Math.round(x.y),w:Math.round(x.width),h:Math.round(x.height)}), '겹침:', hit.map(b=>b.t+'@'+Math.round(b.x)+','+Math.round(b.y)).join(' | ')||'없음', 'errors', errs.length);
await page.screenshot({path:`/tmp/pose_${nm}.png`}); await ctx.close(); }
await browser.close();
