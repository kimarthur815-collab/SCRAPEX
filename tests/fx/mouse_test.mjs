// 88 마우스: 좌클릭 짧게 = 약한 공격 · 좌클릭 꾹 = 강공격 모으기 → 떼면 강공격 · 우클릭 누르는 동안 막기 · 막은 채 좌클릭도 옴 · 끌면(잠금 안 될 때) 공격 취소하고 시점만 · 오른쪽 메뉴 안 뜸
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:800,height:450} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
let fails=0; const ok=(c,m)=>{ console.log((c?'✓ ':'✗ ')+m); if(!c) fails++; };
const run=n=>page.evaluate(n=>{ const T=window.__T; for(let i=0;i<n;i++) T.frame(1/60); },n);
const st=()=>page.evaluate(()=>{ const T=window.__T, M=T.motion; return {atk:M.atk?(M.atk.strong?'강공격':'약한 공격'):'없음', chg:!!T.ctl.chg, blk:!!T.ctl.blk, yaw:+T.ctl.yaw.toFixed(3)}; });
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.setDummy(true); T.startPractice(); }); await run(260);   // 칼 뽑을 때까지
await page.mouse.move(400,260);
// 좌클릭 짧게
await page.mouse.down(); await run(3); await page.mouse.up(); await run(2); let s=await st(); ok(s.atk==='약한 공격', `좌클릭 짧게 → ${s.atk}`); await run(90);
// 좌클릭 꾹 → 모으기 → 떼면 강공격
await page.mouse.down(); await run(50); let c=await st(); ok(c.chg, `좌클릭 꾹 누르고 있기 → 강공격 모으는 중 ${c.chg}`); await page.mouse.up(); await run(3); s=await st(); ok(s.atk==='강공격', `떼면 → ${s.atk}`); await run(150);
// 우클릭 누르는 동안 막기
await page.mouse.down({button:'right'}); await run(2); s=await st(); ok(s.blk, `우클릭 누르는 동안 → 막기 ${s.blk}`);
const menu=await page.evaluate(()=>{ const ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true}); document.querySelector('canvas').dispatchEvent(ev); return ev.defaultPrevented; }); ok(menu, `오른쪽 클릭 메뉴는 안 뜸 (${menu})`);
await page.mouse.down({button:'left'}); await run(2); c=await st(); await page.mouse.up({button:'left'}); await run(2); ok(c.blk, `막은 채 좌클릭 눌러도 막기 유지 · 오류 없음 (막기 ${c.blk})`);
await page.mouse.up({button:'right'}); await run(2); s=await st(); ok(!s.blk, `우클릭 떼면 → 막기 끝 ${!s.blk}`); await run(90);
// 끌기: 시점만 돌고 그 공격은 취소 (마우스 잠금이 안 되는 곳과 같은 길)
const y0=(await st()).yaw; await page.mouse.down(); for(let i=1;i<=6;i++){ await page.mouse.move(400+i*10,260); } await run(40); c=await st(); await page.mouse.up(); await run(3); s=await st();
ok(s.atk==='없음'&&!c.chg&&Math.abs(s.yaw-y0)>0.05, `좌클릭으로 끌면 → 시점만 돎 (${y0}→${s.yaw}) · 공격 ${s.atk} · 모으기 ${c.chg}`);
// H·K 키도 그대로
await page.keyboard.down('KeyH'); await run(3); await page.keyboard.up('KeyH'); await run(2); s=await st(); ok(s.atk==='약한 공격', `H 키도 그대로 → ${s.atk}`);
console.log('errors',errs.length,'fails',fails); await browser.close();
