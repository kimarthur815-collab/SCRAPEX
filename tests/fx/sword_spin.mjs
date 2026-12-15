// 84 정비 화면: 칼을 고르고 끌면 칼만 세로축으로 돎 (로봇 돌림판은 그대로) · 칼 안 고르면 로봇이 돎 · 돌린 칼 모습
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/sspin';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:800,height:450} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
fs.mkdirSync(OUT,{recursive:true}); let fails=0; const ok=(c,m)=>{ console.log((c?'✓ ':'✗ ')+m); if(!c) fails++; };
const run=n=>page.evaluate(n=>{ const T=window.__T; T.setRender(true); for(let i=0;i<n;i++) T.frame(1/60); },n);
const st=()=>page.evaluate(()=>{ const G=window.__T.GEAR; return {yaw:+G.yaw.toFixed(3), sw:+G.swYaw.toFixed(3), rot:+G.bot.katana.g.rotation.y.toFixed(3), sel:G.sel}; });
const drag=async(dx)=>{ await page.mouse.move(300,260); await page.mouse.down(); for(let i=1;i<=10;i++){ await page.mouse.move(300+dx*i/10,262); } await page.mouse.up(); await run(5); };
await page.evaluate(()=>{ const T=window.__T; T.SP.n+=1; T.openShop(); T.openGear(); T.skillUnlock('sword',1); }); await run(30);
let a=await st(); await drag(120); let b=await st(); ok(b.yaw!==a.yaw&&b.sw===a.sw, `안 고르고 끌면 로봇 돌림판만 돎: 돌림판 ${a.yaw}→${b.yaw} · 칼 ${a.sw}→${b.sw}`);
await page.evaluate(()=>window.__T.gearSelect('sword')); await run(60); await page.screenshot({path:OUT+'/spin_0.jpg',quality:85});
a=await st(); await drag(175); b=await st(); ok(b.sw>a.sw&&b.yaw===a.yaw&&Math.abs(b.rot-(Math.PI/2+b.sw))<1e-3&&b.sel==='sword', `칼 고르고 끌면 칼만 돎: 칼 ${a.sw}→${b.sw} (회전 ${b.rot}) · 돌림판 그대로 ${b.yaw} · 끈 뒤에도 칼 골라져 있음`);
await page.screenshot({path:OUT+'/spin_1.jpg',quality:85});
await drag(175); await page.screenshot({path:OUT+'/spin_2.jpg',quality:85}); b=await st(); console.log('두 번 끈 뒤 칼', b.sw);
await page.evaluate(()=>window.__T.gearSelect('head')); await run(40); a=await st(); await drag(80); b=await st(); ok(b.yaw!==a.yaw&&b.sw===a.sw, `머리 고르고 끌면 로봇이 돎: 돌림판 ${a.yaw}→${b.yaw} · 칼 그대로 ${b.sw}`);
console.log('errors',errs.length,'fails',fails); await browser.close();
