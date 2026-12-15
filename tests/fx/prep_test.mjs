// 83 스킬 포인트: AI 대전 라운드 전마다 정비 화면 (+3, 그 경기 안에서 모아 둠) → 열고 '○라운드 시작' · 비기면 같은 라운드 다시 (+3) · 새 경기면 스킬·포인트 처음부터 · 경기 밖에선 못 엶
// 86: 첫 라운드 전엔 스킬트리만 ('← 상점' 없음) · 라운드가 끝나면 상점 ('← 돌아가기' 없음) → '다음 →' → 스킬트리 ('← 상점'으로 돌아갈 수 있음, 포인트는 한 번만) → 시작하면 게임이 안 멈춤
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:800,height:450} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
let fails=0; const ok=(c,msg)=>{ console.log((c?'✓ ':'✗ ')+msg); if(!c) fails++; };
const run=n=>page.evaluate(n=>{ const T=window.__T; for(let i=0;i<n;i++) T.frame(1/60); },n);
const until=(cond,max)=>page.evaluate(({cond,max})=>{ const T=window.__T, f=new Function('T','return '+cond); for(let i=0;i<max;i++){ if(f(T)) return i; T.frame(1/60); } return -1; },{cond,max});
const st=()=>page.evaluate(()=>{ const T=window.__T, G=T.GEAR, go=document.getElementById('gearGo'), gx=document.getElementById('gearX');
  return {state:T.GAME.state, round:T.GAME.round, sp:T.SP.n, gear:G.on, shop:T.SHOP.on, shopBack:getComputedStyle(document.getElementById('shopX')).display!=='none', prep:document.getElementById('gearOv').classList.contains('prep'), go:getComputedStyle(go).display!=='none'?go.textContent:'(숨김)', back:getComputedStyle(gx).display!=='none',
    badge:document.getElementById('gearSP').textContent, toast:document.getElementById('toast').textContent, skill:Object.entries(T.SKILL).filter(([k,v])=>v).map(([k])=>k).join(','),
    gearPlates:G.bot?G.bot.plates.filter(p=>p.userData.reinforce).length:0, myPlates:T.robot.plates.filter(p=>p.userData.reinforce).length, parts:G.parts?Object.fromEntries(Object.entries(G.parts).map(([k,v])=>[k,v.length])):null}; });
const unlock=async k=>{ await page.evaluate(k=>window.__T.gearSelect(k),k); await run(5); await page.click('.gpTabs button[data-t="skill"]'); const b=await page.evaluate(()=>({t:document.getElementById('gpOpen').textContent, d:document.getElementById('gpOpen').disabled}));
  if(!b.d) await page.click('#gpOpen'); await page.evaluate(()=>window.__T.gearSelect(null)); return b.t; };
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.GAME.prepAuto=false; T.startMatch('easy'); }); await run(3);
let s=await st(); const parts0=s.parts;
ok(s.state==='prep'&&s.gear&&s.prep&&s.sp===3&&s.go==='1라운드 시작 →'&&!s.back&&s.badge==='3 스킬 포인트', `경기 시작 → 1라운드 전 정비 화면: 스킬 포인트 ${s.sp} · 버튼 "${s.go}" · '← 상점' ${s.back?'보임':'숨김'} · 알림 "${s.toast}"`);
const t1=await unlock('head'); s=await st(); ok(s.sp===2&&s.skill==='head'&&s.gearPlates===4, `머리 열기 ("${t1}") → 스킬 포인트 ${s.sp} · 정비 로봇 보강 판 ${s.gearPlates}`);
await page.click('#gearGo'); s=await st(); ok(s.state==='intro'&&s.round===1&&!s.gear&&s.myPlates===4, `'1라운드 시작' → ${s.state} ${s.round}라운드 · 정비 화면 닫힘 · 내 로봇 보강 판 ${s.myPlates}`);
await until("T.GAME.state==='fight'",400); await page.evaluate(()=>window.__T.dummy.core.split()); await until("T.GAME.state==='prep'",400);
s=await st(); ok(s.state==='prep'&&s.shop&&!s.gear&&!s.shopBack, `1라운드 끝 → 상점 먼저: 상점 ${s.shop?'열림':'닫힘'} · '← 돌아가기' ${s.shopBack?'보임':'숨김'}`);
await page.click('#shopNext'); await run(3); s=await st();
ok(s.gear&&!s.shop&&s.sp===5&&s.go==='2라운드 시작 →'&&s.back&&s.toast.startsWith('스킬 포인트 +3'), `상점 '다음 →' → 스킬트리: 스킬 포인트 ${s.sp} (남은 2 + 3) · "${s.go}" · '← 상점' ${s.back?'보임':'숨김'} · 알림 "${s.toast}"`);
await page.click('#gearX'); await run(3); s=await st(); ok(s.shop&&!s.gear&&!s.shopBack, `스킬트리 '← 상점' → 상점으로 돌아감 (메뉴로는 못 나감)`);
await page.click('#shopNext'); await run(3); s=await st(); ok(s.gear&&s.sp===5, `다시 '다음 →' → 스킬트리 · 스킬 포인트 그대로 ${s.sp}`);
const t2=[await unlock('body'), await unlock('armL')]; s=await st(); ok(s.sp===3&&s.skill==='head,body,armL'&&s.gearPlates===12, `몸통·왼팔 열기 → 스킬 포인트 ${s.sp} · 연 스킬 ${s.skill} · 정비 로봇 보강 판 ${s.gearPlates}`);
await page.click('#gearGo'); await until("T.GAME.state==='fight'",400); s=await st(); ok(s.round===2&&s.myPlates===12, `2라운드: 내 로봇 보강 판 ${s.myPlates}`);
// 비김 → 같은 라운드 다시, 그 전에도 +3
await page.evaluate(()=>{ const T=window.__T; T.dummy.core.split(); T.robot.core.split(); }); await until("T.GAME.state==='prep'",400);
s=await st(); ok(s.shop&&!s.gear, `비김 → 상점`); await page.click('#shopNext'); await run(3); s=await st();
ok(s.gear&&s.sp===6&&s.go==='2라운드 시작 →', `→ 스킬트리: 스킬 포인트 ${s.sp} · "${s.go}"`);
// 새 경기: 스킬·포인트 처음부터, 정비 로봇 판도 뗌
await page.evaluate(()=>window.__T.startMatch('easy')); await run(3); s=await st();
const same=JSON.stringify(s.parts)===JSON.stringify(parts0);
ok(s.skill===''&&s.sp===3&&s.gearPlates===0&&same&&s.go==='1라운드 시작 →'&&s.gear&&!s.shop&&!s.back, `새 경기 → 연 스킬 "${s.skill}" · 스킬 포인트 ${s.sp} · 정비 로봇 보강 판 ${s.gearPlates} · 부위 목록 처음과 같음 ${same}`);
await page.click('#gearGo'); await until("T.GAME.state==='fight'",400); s=await st(); ok(s.myPlates===0, `새 경기 1라운드: 내 로봇 보강 판 ${s.myPlates}`);
// 경기 밖 (연습 → 상점 → 정비): 시작 버튼 없음 · '← 상점' 있음 · 못 엶
await page.evaluate(()=>{ const T=window.__T; T.startPractice(); T.openShop(); T.openGear(); T.gearSelect('head'); }); await run(3); await page.click('.gpTabs button[data-t="skill"]');
const o=await page.evaluate(()=>({t:document.getElementById('gpOpen').textContent, d:document.getElementById('gpOpen').disabled})); s=await st();
ok(!s.prep&&s.go==='(숨김)'&&s.back&&o.d&&o.t==='AI 대전 라운드 전에 열어요', `경기 밖 정비 화면: 시작 버튼 ${s.go} · '← 상점' ${s.back?'보임':'숨김'} · 버튼 "${o.t}" ${o.d?'잠김':'눌림'}`);
console.log('errors',errs.length,'fails',fails); await browser.close();
