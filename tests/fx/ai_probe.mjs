// 'AI끼리 싸움' 장면을 그대로 되풀이하며 정한 프레임들의 상태를 찍음: node fx/ai_probe.mjs 1472,2134,2650
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', FR=(process.argv[2]||'').split(',').map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; window.__rs=v=>{ s=v; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate((FR)=>{ const T=window.__T, C=T.ctl, V=T.V, out=[]; T.setRender(false); window.__rs(12345); C.hold=true; T.aiPlayer('hard'); T.startMatch('hard');
  const name=mv=>mv?(Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===mv)||'?'):'-';
  for(let f=1;f<=Math.max(...FR);f++){ T.frame(1/60); if(!FR.includes(f)) continue;
    const st=R=>{ const M=R.motion, N=R.nodes, hy=S=>R.live(N['hand'+S])?N['hand'+S].getWorldPosition(new V()).y.toFixed(2):'x'; return `${M.mode} 코어${R.core.dead?'죽음':'on'} 칼${R.katana&&!R.katana.dropped?M.draw.ph:'놓침'} 팔${M.armsLive().join('')} 공격${M.atk?(M.atk.strong?'강':name(M.atk.mv))+(M.atk.bn?'막힘':''):'-'} 막기${M.blk.on?1:0} 손높이L${hy('L')} R${hy('R')}`; };
    out.push(`f${f} ${T.GAME.state} 거리${Math.hypot(T.robot.motion.p.x-T.dummy.motion.p.x,T.robot.motion.p.z-T.dummy.motion.p.z).toFixed(2)} | 나: ${st(T.robot)} | AI: ${st(T.dummy)}`); }
  return out; },FR);
console.log(r.join('\n')); await browser.close();
