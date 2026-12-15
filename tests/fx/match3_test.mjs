// 85 AI 대전: 라운드를 3번 먼저 이겨야 경기 승리 (2번 이겨도 계속) · 위쪽 점 3개 · 크레딧도 새 경기면 0부터 · 메뉴 글
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:800,height:450} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
let fails=0; const ok=(c,m)=>{ console.log((c?'✓ ':'✗ ')+m); if(!c) fails++; };
const until=(cond,max)=>page.evaluate(({cond,max})=>{ const T=window.__T, f=new Function('T','return '+cond); for(let i=0;i<max;i++){ if(f(T)) return i; T.frame(1/60); } return -1; },{cond,max});
const st=()=>page.evaluate(()=>{ const T=window.__T, G=T.GAME; return {state:G.state, round:G.round, wins:G.wins.join(':'), n:T.CREDIT.n, pips:document.querySelectorAll('#hMe b').length, filled:document.querySelectorAll('#hMe b.w').length, over:!document.getElementById('over').hidden, oT:document.getElementById('oT').textContent}; });
ok(await page.evaluate(()=>document.querySelector('#mDiff .lab').textContent.includes('5판 3선승')), '메뉴 글: "'+await page.evaluate(()=>document.querySelector('#mDiff .lab').textContent)+'"');
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.CREDIT.n=500; T.startMatch('easy'); });
let s=await st(); ok(s.n===0&&s.pips===3, `새 경기: 크레딧 ${s.n} (500에서 0으로) · 위쪽 점 ${s.pips}개`);
for(let r=1;r<=3;r++){ await until("T.GAME.state==='fight'",900); await page.evaluate(()=>window.__T.dummy.core.split()); await until("T.GAME.state==='ko'",30); await until("T.GAME.state!=='ko'",400);
  s=await st(); ok(r<3?(s.state!=='over'&&!s.over&&s.filled===r):(s.state==='over'&&s.over&&s.oT==='최종 승리!'), `${r}라운드 이김 → ${s.wins} · 상태 ${s.state} · 채운 점 ${s.filled}${s.over?' · "'+s.oT+'"':''}`); }
// 지는 쪽도 3번: 새 경기에서 내 코어 세 번
await page.evaluate(()=>window.__T.startMatch('easy')); s=await st(); ok(s.wins==='0:0'&&s.n===0, `다시 → 점수 ${s.wins} · 크레딧 ${s.n}`);
for(let r=1;r<=3;r++){ await until("T.GAME.state==='fight'",900); await page.evaluate(()=>window.__T.robot.core.split()); await until("T.GAME.state==='ko'",30); await until("T.GAME.state!=='ko'",400); }
s=await st(); ok(s.state==='over'&&s.oT==='최종 패배'&&s.wins==='0:3', `세 번 지면 → ${s.wins} · "${s.oT}"`);
console.log('errors',errs.length,'fails',fails); await browser.close();
