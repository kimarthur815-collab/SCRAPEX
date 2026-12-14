// AI 대전 시험: 내 로봇도 AI로 조종해 한 경기를 끝까지 (렌더 없이) — 라운드 결과·걸린 시간·벤 횟수·오류
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const D1=process.argv[2]||'normal', D2=process.argv[3]||'normal', LIM=+(process.argv[4]||150), FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(([D1,D2,LIM])=>{ const T=window.__T, G=T.GAME, log=[]; T.setRender(false); T.ctl.hold=true; T.ctl.live=true;
  T.aiPlayer(D1); T.startMatch(D2); let st=G.state, rd=G.round, t0=T.CLOCK.now, atk=[0,0], prevA=[null,null], hits=[0,0];
  for(let i=0;i<LIM*60;i++){ T.frame(1/60);
    const Rs=[T.robot,T.dummy]; Rs.forEach((Rb,k)=>{ if(!Rb) return; const A=Rb.motion.atk; if(A&&A!==prevA[k]){ atk[k]++; prevA[k]=A; } });
    if(G.state!==st||G.round!==rd){ log.push(`t${(T.CLOCK.now-t0).toFixed(1)} ${st}→${G.state} 라운드 ${G.round} 결과 ${G.res||'-'} 점수 ${G.wins.join(':')} 베기 ${atk.join('/')}`+(G.state==='ko'?` · 나 ${T.robot.motion.mode} 코어${T.robot.core.state} / AI ${T.dummy.motion.mode} 코어${T.dummy.core.state}`:'')); st=G.state; rd=G.round; atk=[0,0]; }
    if(G.state==='fight'&&i%600===0){ const a=T.robot, b=T.dummy, da=Math.hypot(a.motion.p.x-b.motion.p.x,a.motion.p.z-b.motion.p.z);
      const inf=Rb=>`${Rb.motion.mode} 칼${Rb.katana.dropped?'X':Rb.motion.draw.ph} 팔${Rb.motion.armsLive().join('')} st${Rb.core.st.toFixed(0)} 장갑${Rb.plates.filter(p=>p.parent&&p.userData.kind==='plate').length} 가슴${Rb.nodes.chest.userData.nicks||0} mx${Rb.motion.ctl.mx.toFixed(1)} my${Rb.motion.ctl.my.toFixed(1)}`;
      log.push(`  t${(T.CLOCK.now-t0).toFixed(0)} 거리 ${da.toFixed(2)} | 나 ${inf(a)} | AI ${inf(b)}`); }
    if(G.state==='over') break; }
  log.push(`끝 상태 ${G.state} 점수 ${G.wins.join(':')} 시간 ${(T.CLOCK.now-t0).toFixed(1)}s`); return log; },[D1,D2,LIM]);
console.log(r.join('\n')); console.log('errors',errs.length); await browser.close();
