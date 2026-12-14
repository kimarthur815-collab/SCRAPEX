// 전체화면: ① PC 버튼으로 켜고 끄기 ② 폰(터치, 세로)에서 처음 누를 때 자동으로 켜지는지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const route=async page=>{ await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); }); };
const errs=[];
{ const page=await browser.newPage({ viewport:{width:900,height:500} }); page.on('pageerror', e => errs.push(e.message)); await route(page);
  await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
  const vis=await page.evaluate(()=>{ const b=document.getElementById('bFull'); return getComputedStyle(b).display!=='none'&&b.offsetParent!==null; });
  await page.evaluate(()=>{ document.getElementById('menu').hidden=true; }); await page.click('#bFull'); await page.waitForTimeout(400);
  const on=await page.evaluate(()=>[!!document.fullscreenElement, document.getElementById('bFull').classList.contains('on')]);
  await page.click('#bFull'); await page.waitForTimeout(400); const off=await page.evaluate(()=>!!document.fullscreenElement);
  console.log(`① PC: 버튼 보임 ${vis} · 누르면 전체화면 ${on[0]} (버튼 켜짐 표시 ${on[1]}) · 다시 누르면 꺼짐 ${!off}`); await page.close(); }
{ const ctx=await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true }); const page=await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); await route(page);
  await page.goto('file://'+FILE); await page.waitForTimeout(2500);
  const before=await page.evaluate(()=>!!document.fullscreenElement); await page.touchscreen.tap(200,300); await page.waitForTimeout(600);
  const after=await page.evaluate(()=>[!!document.fullscreenElement, screen.orientation&&screen.orientation.type]);
  console.log(`② 폰: 누르기 전 ${before} → 처음 누른 뒤 전체화면 ${after[0]} · 화면 방향 ${after[1]}`); await ctx.close(); }
console.log('errors',errs.length, errs.slice(0,2).join(' | ')); await browser.close();
