// 짧게 달릴 때 두 발이 다 뜨는 구간 찾기: 프레임마다 두 발 바닥 높이를 적고, 둘 다 2cm 넘게 뜬 구간과 길이
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.argv[2]||'robot.html', seqs=JSON.parse(process.argv[3]);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const res=await page.evaluate((seqs)=>{ const T=window.__T, V=T.V, out=[];
  for(const [name,steps] of seqs){
    T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; if(T.setDummy) T.setDummy(false); T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
    const R=T.robot, N=R.nodes, M=T.motion; let f=0, both=0, runs=[], cur=null, rows=[];
    const sole=n=>Math.min(n.localToWorld(new V(0,-0.15,-0.085)).y, n.localToWorld(new V(0,-0.15,0.158)).y, n.localToWorld(new V(0,-0.15,0.03)).y);   // 발바닥 가장 낮은 곳 (뒤꿈치·볼·가운데) — 땅 = 0
    for(const [n,c] of steps){ Object.assign(T.ctl,c);
      for(let k=0;k<n;k++){ T.frame(1/60); T.scene.updateMatrixWorld(true); const yl=sole(N.footL), yr=sole(N.footR), air=yl>0.015&&yr>0.015;
        rows.push(`${f}:${M.gait[0]}${(M.runW).toFixed(1)} d${M.duty.toFixed(2)} p${M.runPh.toFixed(2)} L${(yl*100).toFixed(0)}${M.feet.L.sw?'s':''} R${(yr*100).toFixed(0)}${M.feet.R.sw?'s':''}${air?' ▲':''}`);
        if(air){ if(!cur) cur={f0:f}; cur.f1=f; } else if(cur){ runs.push(cur); cur=null; }
        f++; } }
    if(cur) runs.push(cur);
    out.push({name, runs:runs.map(r=>`${r.f0}-${r.f1}(${((r.f1-r.f0+1)/60).toFixed(3)}s)`), rows}); }
  return out; },seqs);
for(const r of res){ console.log('==',r.name,'두 발 다 뜬 구간:',r.runs.join(' ')||'없음'); if(process.env.ROWS) console.log(r.rows.join(' | ')); }
await browser.close();
