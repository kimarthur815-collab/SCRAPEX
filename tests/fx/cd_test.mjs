// 쿨타임·스테미나 시험: H를 여러 번 눌러 언제 베기가 시작되는지, 스테미나가 어떻게 줄고 차는지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  const log=[], M=()=>T.motion, C=()=>T.core; let f=0, t0=T.CLOCK.now, lastAtk=null;
  const press=[0,5,10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,170,180];   // 3초 동안 6프레임(0.1초)마다 계속 누름… 아래에서 바꿈
  const presses=new Set(); for(let k=0;k<=70;k++) presses.add(k*6);   // 0.1초마다 H (3.6초)
  for(f=0; f<560; f++){ if(presses.has(f)) T.ctl.atkQ={x:0,y:0}; T.frame(1/60);
    const A=M().atk; if(A&&A!==lastAtk){ log.push(`베기 시작 t=${(T.CLOCK.now-t0).toFixed(2)} 횟수=${M().atkN} 스테미나=${C().st.toFixed(0)}`); }
    lastAtk=A;
    if(presses.has(f-1)&&!M().atk&&T.robot.rx.U.uWarn.value>0.5) log.push(`  ⚠ 못 벰 t=${(T.CLOCK.now-t0).toFixed(2)} 스테미나=${C().st.toFixed(1)}`);
    if(f%30===0) log.push(`  t=${(T.CLOCK.now-t0).toFixed(2)} 스테미나=${C().st.toFixed(1)} 경고=${T.robot.rx.U.uWarn.value.toFixed(2)} 코어=${C().state}`); }
  return log; });
console.log(r.join('\n')); await browser.close();
