// 진짜 키 이벤트로 (시험 모드에서 시간만 직접 돌림): 앉기(Ctrl/C) · 막기(K) · 강공격(H 꾹) · 약한 공격(H 짧게)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=false; T.startPractice(); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); });
const run=s=>page.evaluate(s=>{ const T=window.__T; let A=null; for(let i=0;i<Math.round(s*60);i++){ T.frame(1/60); if(T.motion.atk) A=T.motion.atk; } const m=T.motion;
  return {앉기:+(m.crW||0).toFixed(2), 막기:!!(m.blk&&m.blk.on), 모음:+(m.chgC||0).toFixed(2), 공격:A?(A.strong?'강공격 '+(A.pow??0).toFixed(2):'약한 공격'):'-', 스태미나:Math.round(T.core.st), 칼:T.robot.katana?.state??T.robot.sword??'?'}; },s);
const show=async(t,s)=>console.log(t.padEnd(14), JSON.stringify(await run(s)));
await show('시작',0.1);
await page.keyboard.down('Control'); await show('Ctrl 누름 1초',1); await page.keyboard.up('Control'); await show('Ctrl 뗌 1초',1);
await page.keyboard.down('KeyC'); await show('C 누름 1초',1); await page.keyboard.up('KeyC'); await show('C 뗌 1초',1);
await page.keyboard.down('KeyK'); await show('K 누름 0.5초',0.5); await page.keyboard.up('KeyK'); await show('K 뗌 0.5초',0.5);
await page.keyboard.down('KeyH'); await show('H 꾹 1초',1); await page.keyboard.up('KeyH'); await show('H 뗌 0.3초',0.3); await show('2.5초 뒤',2.5);
await page.keyboard.down('KeyH'); await run(0.05); await page.keyboard.up('KeyH'); await show('H 짧게',0.3);
await page.keyboard.down('Control'); await run(0.8); await page.keyboard.down('KeyH'); await run(0.05); await page.keyboard.up('KeyH'); await show('Ctrl+H 짧게',0.3); await page.keyboard.up('Control'); await run(1);
console.log('errors',errs.length); await browser.close();
