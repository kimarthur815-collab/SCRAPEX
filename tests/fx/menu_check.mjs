// 실제 화면(시험 모드 아님)에서 메뉴 → 연습 → 메뉴 → AI 대전(쉬움) 눌러 보기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); }); page.on('console', m => { if(m.type()==='error') errs.push(m.text().slice(0,200)); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });   // 87: 인게임 글꼴도 로컬에서
await page.goto('file://'+path.resolve(FILE)); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.waitForTimeout(800);
const vis=async s=>page.evaluate(s=>{ const e=document.querySelector(s); return e&&!e.hidden&&getComputedStyle(e).display!=='none'; },s);
console.log('처음: 메뉴', await vis('#menu'), 'HUD', await vis('#hud'));
await page.click('#mMain button[data-go="practice"]'); await page.waitForTimeout(1500);
const c1=await page.evaluate(()=>window.__T.CLOCK.now); await page.waitForTimeout(1500); const c2=await page.evaluate(()=>window.__T.CLOCK.now);
console.log('연습: 메뉴', await vis('#menu'), '시간 흐름', (c2-c1).toFixed(2), '모드', await page.evaluate(()=>window.__T.GAME.mode), '연습로봇', await page.evaluate(()=>!!window.__T.dummy&&!window.__T.dummy.foe));
await page.click('#bMenu'); await page.waitForTimeout(300); console.log('메뉴 다시', await vis('#menu'));
await page.click('#mMain button[data-go="ai"]'); await page.waitForTimeout(200); console.log('난이도 화면', await vis('#mDiff'), '메인 숨김', !(await vis('#mMain')));
await page.click('#mDiff button[data-d="easy"]'); await page.waitForTimeout(4000);
console.log('AI: 메뉴', await vis('#menu'), 'HUD', await vis('#hud'), await page.evaluate(()=>{ const T=window.__T; return `상태 ${T.GAME.state} 라운드 ${T.GAME.round} AI ${!!T.dummy&&T.dummy.foe} 칼 ${T.dummy&&T.dummy.motion.draw.ph} 색 #${T.dummy.armorMat.color.getHexString()}`; }));
await page.screenshot({path:'/tmp/menu_ai.png'});
console.log('errors', errs.length, errs.slice(0,3)); await browser.close();
