// 실제 페이지(시험 모드 아님)에서 진짜 키·터치로: 앉기(Ctrl/C) · 막기(K) · 강공격(H 꾹) · 약한 공격(H 짧게) · 폰 패드 가운데 앉기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'] });
const errs=[]; const route=async page=>{ page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); }); };
// PC
{ const page=await browser.newPage({ viewport:{width:960,height:540} }); await route(page);
  await page.goto('file://'+path.resolve(FILE)); await page.waitForFunction(() => window.__T && window.__T.ready); await page.waitForTimeout(400);
  await page.click('#mMain button[data-go="practice"]'); await page.waitForTimeout(1500);
  const M=()=>page.evaluate(()=>{ const m=window.__T.motion; return {cr:+(m.crW||0).toFixed(2), blk:!!(m.blk&&m.blk.on), bw:+(m.blkW?m.blkW.x??m.blkW.v??0:0).toFixed?.(2), chg:+(m.chgC||0).toFixed(2), atk:m.atk?(m.atk.strong?'강':'약')+':'+(m.atk.id||''):'-', st:Math.round(window.__T.core.st)}; });
  await page.keyboard.down('Control'); await page.waitForTimeout(900); console.log('Ctrl 누름', JSON.stringify(await M())); await page.keyboard.up('Control'); await page.waitForTimeout(900); console.log('Ctrl 뗌', JSON.stringify(await M()));
  await page.keyboard.down('KeyC'); await page.waitForTimeout(900); console.log('C 누름', JSON.stringify(await M())); await page.keyboard.up('KeyC'); await page.waitForTimeout(900);
  await page.keyboard.down('KeyK'); await page.waitForTimeout(500); console.log('K 누름', JSON.stringify(await M())); await page.keyboard.up('KeyK'); await page.waitForTimeout(600); console.log('K 뗌', JSON.stringify(await M()));
  await page.keyboard.down('KeyH'); await page.waitForTimeout(1100); console.log('H 1.1초 꾹', JSON.stringify(await M())); await page.keyboard.up('KeyH'); await page.waitForTimeout(120); console.log('H 뗌', JSON.stringify(await M()));
  await page.waitForTimeout(2500); await page.keyboard.down('KeyH'); await page.waitForTimeout(60); await page.keyboard.up('KeyH'); await page.waitForTimeout(100); console.log('H 짧게', JSON.stringify(await M()));
  await page.close(); }
// 폰 (터치)
{ const ctx=await browser.newContext({ viewport:{width:844,height:390}, isMobile:true, hasTouch:true }); const page=await ctx.newPage(); await route(page);
  await page.goto('file://'+path.resolve(FILE)); await page.waitForFunction(() => window.__T && window.__T.ready); await page.waitForTimeout(400);
  await page.tap('#mMain button[data-go="practice"]'); await page.waitForTimeout(1500);
  const pad=await page.evaluate(()=>{ const r=document.getElementById('pad').getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; });
  await page.touchscreen.tap(pad.x,pad.y); await page.waitForTimeout(900);
  const a=await page.evaluate(()=>({cr:+(window.__T.motion.crW||0).toFixed(2), tag:!!document.querySelector('#pad b.c')&&getComputedStyle(document.querySelector('#pad b.c')).display!=='none'}));
  await page.touchscreen.tap(pad.x,pad.y); await page.waitForTimeout(900);
  const b=await page.evaluate(()=>({cr:+(window.__T.motion.crW||0).toFixed(2)}));
  console.log('폰 패드 가운데 한 번', JSON.stringify(a), '두 번', JSON.stringify(b));
  await page.screenshot({path:'/tmp/phone_play.png'}); await ctx.close(); }
console.log('errors',errs.length); await browser.close();
