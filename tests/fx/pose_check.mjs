// 메뉴 → 자세 만들기 (게임 안 창) → 게임으로
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.waitForTimeout(600); await page.screenshot({path:'/tmp/pose_menu.png'});
await page.click('#mMain button[data-go="pose"]');
const fr=await (await page.waitForSelector('#poseFr')).contentFrame();
await fr.waitForLoadState('load'); await page.waitForTimeout(6000);
const info=await fr.evaluate(()=>({title:document.title, btns:[...document.querySelectorAll('button')].slice(0,8).map(b=>b.textContent.trim()), canvas:!!document.querySelector('canvas')}));
console.log('자세 만들기 창:', JSON.stringify(info), '게임 멈춤', await page.evaluate(()=>{ return !document.getElementById('poseOv').hidden; }));
await page.screenshot({path:'/tmp/pose_open.png'});
await page.click('#poseX'); await page.waitForTimeout(300);
console.log('돌아옴: 메뉴', await page.evaluate(()=>!document.getElementById('menu').hidden), '창 닫힘', await page.evaluate(()=>document.getElementById('poseOv').hidden));
console.log('errors',errs.length,errs.slice(0,3)); await browser.close();
