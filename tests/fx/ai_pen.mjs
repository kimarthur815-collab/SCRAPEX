// AI끼리 싸우며 칼이 상대 몸에 박힌 순간마다 그때 상태: 누구 칼 · 몇 cm · 동작/단계 · 막힘 · 거리 · 막는 중 (5cm 넘는 것만, 같은 공격은 가장 깊은 것 하나)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', SEC=+(process.argv[2]||45), TH=+(process.env.TH||0.05);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'/home/claude/robot/fx/clip.js'});
const r=await page.evaluate(({SEC,TH})=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.aiPlayer('hard'); T.startMatch('hard');
  const name=mv=>mv?(Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===mv)||'?'):'gen', ev={}; let cs=null, sig=0, f=0;
  const held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k);
  for(let i=0;i<SEC*60;i++){ T.frame(1/60); f++; if(T.GAME.state!=='fight'||f%2) continue;
    const g=(()=>{ let n=0; for(const R of [T.robot,T.dummy]) R.root.traverse(o=>{ if(o.isMesh) n++; }); return n; })(); if(!cs||g!==sig){ cs=[CLIP.build(T.robot,'나'),CLIP.build(T.dummy,'AI')]; sig=g; }
    const res=CLIP.check(cs,{held}); for(const k in res.sword){ const o=res.sword[k]; if(o.d<TH) continue; const own=k.startsWith('나:')?T.robot:T.dummy; if(k.split('>')[1].startsWith(k.split(':')[0])) continue;   // 자기 몸은 빼고
      const M=own.motion, A=M.atk, key=(A?'a'+(A.t0).toFixed(2):'h'+Math.floor(f/30))+k.split(':')[0];
      const d=Math.hypot(T.robot.motion.p.x-T.dummy.motion.p.x,T.robot.motion.p.z-T.dummy.motion.p.z);
      const st=A?`${A.strong?"강공격":name(A.mv)} ${A.ph}${A.bn?" 막힘뒤+"+(T.CLOCK.now-A.bn.t).toFixed(2)+"s":""} el${M.atkEl(T.CLOCK.now).toFixed(2)}`:(M.blk.on?'막는 중':M.chg?'모으는 중':'쥔 자세');
      if(!ev[key]||ev[key].d<o.d) ev[key]={d:o.d, s:`${k.replace(/:/g,'')} ${(o.d*100).toFixed(1)}cm · ${st} · 거리 ${d.toFixed(2)}`}; } }
  return Object.values(ev).map(e=>e.s); },{SEC,TH});
const cnt={}; for(const s of r){ const k=s.split(' · ')[1].split(' el')[0].replace(/ (wind|strike|rec)/,' $1'); cnt[k]=(cnt[k]||0)+1; }
console.log('5cm 넘는 경우', r.length); console.log(JSON.stringify(cnt)); console.log(r.slice(0,40).join('\n')); await browser.close();
