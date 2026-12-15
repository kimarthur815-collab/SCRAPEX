// 75~ 스킬 (83부터 스킬 포인트): 라운드 전 정비 화면에서 부위 → '열기' → 정비 로봇·내 로봇에 강철 보강 판이 붙나 · 무게 그대로 · 3개 넘게는 못 엶 · 보강 판 위로 목 자르기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', PARTS=(process.env.PARTS||'head,body,armL').split(','), OTHER=process.env.OTHER||'armR';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:800,height:450} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const run=n=>page.evaluate(n=>{ const T=window.__T; T.setRender(true); for(let i=0;i<n;i++) T.frame(1/60); },n);
// 무게 기준: 스킬 없는 내 로봇
const w0=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.startPractice(); return {full:T.robot.wt.full, M:T.robot.wt.M, plates:T.robot.plates.length}; });
// AI 대전 시작 → 1라운드 전 정비 화면 (실제처럼)
await page.evaluate(()=>{ const T=window.__T; T.GAME.prepAuto=false; T.startMatch('easy'); }); await run(3);
for(const k of [...PARTS, OTHER]){ await page.evaluate(k=>window.__T.gearSelect(k),k); await run(30); await page.click('.gpTabs button[data-t="skill"]');
  const before=await page.evaluate(()=>({txt:document.getElementById('gpOpen').textContent, dis:document.getElementById('gpOpen').disabled, n:window.__T.GEAR.bot.plates.length, sp:window.__T.SP.n}));
  if(!before.dis) await page.click('#gpOpen'); await run(10);
  const after=await page.evaluate(k=>({txt:document.getElementById('gpOpen').textContent, lv:window.__T.SKILL[k], n:window.__T.GEAR.bot.plates.length, parts:window.__T.GEAR.parts[k].length, sp:window.__T.SP.n, badge:document.getElementById('gearSP').textContent}),k);
  console.log(k, 'button', before.txt, '→', after.txt, '| level', after.lv, '| gear plates', before.n, '→', after.n, '| part meshes', after.parts, '| 스킬 포인트', before.sp, '→', after.sp, after.badge); }
// 1라운드 시작: 내 로봇에 붙었나 · 무게 그대로
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); document.getElementById('gearGo').click(); for(let i=0;i<240;i++) T.frame(1/60);
  const R=T.robot, ex=R.plates.filter(p=>p.userData.reinforce); return {state:T.GAME.state, round:T.GAME.round, plates:R.plates.length, extra:ex.length, full:R.wt.full, M:R.wt.M}; });
console.log(`round ${r.round} ${r.state} | my robot plates`, w0.plates, '→', r.plates, '| added', r.extra, '| weight full', w0.full.toFixed(3), '→', r.full.toFixed(3), 'M', w0.M.toFixed(3), '→', r.M.toFixed(3));
// 보강 판 맞히기 · 목 자르기 (연습 — 연습은 마지막 경기 스킬 그대로)
const r2=await page.evaluate(()=>{ const T=window.__T; T.setDummy(true); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); const R=T.robot;
  T.slashNode('neck',0.05,[1,0,0],R); for(let i=0;i<120;i++) T.frame(1/60); return {ok:true, plates:R.plates.length}; }).catch(e=>({err:String(e)}));
console.log('neck cut', JSON.stringify(r2));
console.log('errors',errs.length); await browser.close();
