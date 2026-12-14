// 서서 벨 때 한 걸음: 몸이 얼마나 나가는지, 칼 든 쪽 발이 언제 떼고 디디는지, 뒷발 뒤꿈치·돌기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, log=[]; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.setDummy(false); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  const M=T.motion, F=M.feet, p0=M.p.clone(), fR0=F.R.pos.clone(), fL0=F.L.pos.clone();
  for(const dir of [[0,0],[0,1],[0,-1]]){ const pa=M.p.clone(); T.ctl.atkQ={x:dir[0],y:dir[1]}; let row=[];
    for(let f=0;f<60;f++){ T.frame(1/60); if(f%3===0) row.push(`${f}:p${((M.p.z-pa.z)*100).toFixed(0)} R${F.R.sw?'↑':'_'}${(F.R.pos.z*100).toFixed(0)} L${F.L.sw?'↑':'_'}${(F.L.pos.z*100).toFixed(0)} h${M.atkHeel.toFixed(2)} Lp${F.L.pitch.toFixed(2)} Ly${((F.L.atkYaw||0)*57.3).toFixed(0)}`); }
    log.push(JSON.stringify(dir)+' 몸 '+((M.p.z-pa.z)*100).toFixed(1)+'cm'); log.push('  '+row.join(' ')); }
  return log; });
console.log(r.join('\n')); await browser.close();
