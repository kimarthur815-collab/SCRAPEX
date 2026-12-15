import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:800,height:600} });
const errs=[]; page.on('pageerror', e => errs.push('pageerror '+e.message)); page.on('console', m => { if(m.type()==='error') errs.push(m.text().slice(0,200)); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });   // 87: 인게임 글꼴도 로컬에서
await page.goto('file://'+path.resolve(process.env.FILE||'robot.html'));
await page.waitForTimeout(10000);
await page.mouse.click(400,300);
await page.keyboard.press('KeyH'); await page.waitForTimeout(250);
await page.screenshot({path:'fx/live_atk1.jpg',type:'jpeg',quality:80});
await page.waitForTimeout(1200);
await page.keyboard.down('KeyD'); await page.waitForTimeout(300); await page.keyboard.press('KeyH'); await page.waitForTimeout(250);
await page.screenshot({path:'fx/live_atk2.jpg',type:'jpeg',quality:80});
await page.keyboard.up('KeyD'); await page.waitForTimeout(400);
for(let i=0;i<4;i++){ await page.keyboard.press('KeyH'); await page.waitForTimeout(120); }
await page.waitForTimeout(1500);
console.log('errors:',errs.length?errs:'none');
await browser.close();
