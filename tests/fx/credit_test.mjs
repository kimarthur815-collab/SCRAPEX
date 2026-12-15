// 82 크레딧: AI 대전에서만 — 상대 부위 자름 +10 · 내 부위 잘림 −5 (라운드 끝에 한꺼번에) · 지면 +80 · 이기면 +30 · 연습은 0 · 83부터 스킬은 크레딧 안 씀 · 85부터 크레딧도 새 경기면 0부터, 저장 안 함
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const ctx=await browser.newContext({ viewport:{width:800,height:450} }); const page=await ctx.newPage(); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
let fails=0; const ok=(c,msg)=>{ console.log((c?'✓ ':'✗ ')+msg); if(!c) fails++; };
const st=()=>page.evaluate(()=>{ const T=window.__T, C=T.CREDIT; return {n:C.n, cuts:C.cuts, hurts:C.hurts, state:T.GAME.state, round:T.GAME.round, res:T.GAME.res, wins:T.GAME.wins.join(':'), toast:document.getElementById('toast').textContent, save:localStorage.getItem('scrapex.save')}; });
const until=(cond,max)=>page.evaluate(({cond,max})=>{ const T=window.__T, f=new Function('T','return '+cond); for(let i=0;i<max;i++){ if(f(T)) return i; T.frame(1/60); } return -1; },{cond,max});
let s=await st(); ok(s.n===0&&s.save===null, `처음: ${s.n} 크레딧 · 저장 없음`);
// 1라운드: 상대 팔 자름 · 내 팔 잘림 → 이김
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.startMatch('easy'); });
await until("T.GAME.state==='fight'",400);
const c1=await page.evaluate(()=>{ const T=window.__T, D=T.dummy; return [T.cutDummy('upperArmR',-0.1,[0,0,1]), T.slashNode('upperArmL',-0.12,[1,0,0])]; });
s=await st(); ok(s.cuts===1&&s.hurts===1&&s.n===0, `싸우는 중: 자름 ${s.cuts} · 잘림 ${s.hurts} · 아직 ${s.n} 크레딧 (${c1})`);
await page.evaluate(()=>window.__T.dummy.core.split()); await until("T.GAME.state==='ko'",30); await until("false",3);
s=await st(); ok(s.res==='win'&&s.n===35, `1라운드 승리 → ${s.n} 크레딧 (30+10−5) · 알림 "${s.toast}"`);
ok(s.save===null, `저장 안 함 (85부터 크레딧도 경기마다 처음부터): ${s.save}`);
// 2라운드: 바로 짐 → +80
await until("T.GAME.state==='fight'&&T.GAME.round===2",900);
s=await st(); ok(s.cuts===0&&s.hurts===0, `2라운드 시작: 셈 초기화 (자름 ${s.cuts} · 잘림 ${s.hurts})`);
await page.evaluate(()=>window.__T.robot.core.split()); await until("T.GAME.state==='ko'",30); await until("false",3);
s=await st(); ok(s.res==='lose'&&s.n===115, `2라운드 패배 → ${s.n} 크레딧 (+80) · 알림 "${s.toast}" · ${s.wins}`);
// 한 라운드 끝에 두 번 안 받기
await until("false",120); s=await st(); ok(s.n===115, `끝난 라운드에서 더 안 받음: ${s.n}`);
// 새 경기 1라운드도 받나
await page.evaluate(()=>{ const T=window.__T; T.startMatch('easy'); }); await until("T.GAME.state==='fight'",400);
await page.evaluate(()=>window.__T.dummy.core.split()); await until("T.GAME.state==='ko'",30); await until("false",3);
s=await st(); ok(s.n===30, `새 경기 → 0부터, 1라운드 승리 → ${s.n} (+30)`);
// 연습: 잘라도 0
await page.evaluate(()=>{ const T=window.__T; T.setDummy(true); T.startPractice(); for(let i=0;i<60;i++) T.frame(1/60); T.cutDummy('upperArmR',-0.1,[0,0,1]); T.slashNode('upperArmL',-0.12,[1,0,0]); for(let i=0;i<30;i++) T.frame(1/60); });
s=await st(); ok(s.n===30&&s.cuts===0&&s.hurts===0, `연습에서 자르고 잘려도 그대로: ${s.n}`);
// 83: 스킬은 크레딧을 안 씀 (스킬 포인트로)
const u=await page.evaluate(()=>{ const T=window.__T; const sp0=T.SP.n; T.SP.n=0; const a=T.skillUnlock('head',1), n0=T.CREDIT.n; T.SP.n=1; const b=T.skillUnlock('head',1); return [a, b, n0, T.CREDIT.n, T.SKILL.head, sp0]; });
ok(u[5]===3, `새 경기 1라운드 전에 받은 스킬 포인트: ${u[5]} (새 경기면 0부터 + 3)`);
ok(u[0]===false&&u[1]===true&&u[2]===30&&u[3]===30&&u[4]===1, `스킬 포인트 없으면 못 엶 → 1개 주면 엶 · 크레딧은 그대로 ${u[3]}`);
// 다시 열기: 크레딧만 그대로 (스킬은 경기마다 처음부터라 저장 안 함)
await page.reload(); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T; return {n:T.CREDIT.n, head:T.SKILL.head, sp:T.SP.n, plates:T.robot.plates.filter(p=>p.userData.reinforce).length}; });
ok(r.n===0&&r.head===0&&r.sp===0&&r.plates===0, `다시 열면: ${r.n} 크레딧 · 머리 스킬 ${r.head} · 스킬 포인트 ${r.sp} · 보강 판 ${r.plates}개`);
console.log('errors',errs.length,'fails',fails); await browser.close();
