import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:400,height:300} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, log=[]; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  const st=()=>`dummy=${T.dummy?T.dummy.motion.mode:'-'} bodies=${T.physics.bodies.length} wires=${T.wires.list.length} children=${T.scene.children.length}`;
  log.push('처음 '+st()); const d0=T.dummy;
  // 장갑 몇 개 + 왼다리 자르기 → 외다리 (안 쓰러짐)
  for(const [n,y] of [['thighL',-0.22],['thighL',-0.22],['thighR',-0.22],['thighR',-0.22],['thighL',-0.3],['thighR',-0.3]]){ log.push(n+' '+T.cutDummy(n,y,[0,0,1])); for(let i=0;i<30;i++) T.frame(1/60); log.push('  '+st()); if(T.dummy.motion.mode==='none') break; }
  for(let i=0;i<200;i++) T.frame(1/60); log.push('3초 뒤 '+st()+' 새 로봇='+(T.dummy!==d0));
  const d1=T.dummy; log.push('허리 '+T.cutDummy('spine',0.06,[0,0,1])+' '+T.cutDummy('spine',0.06,[0,0,1])); for(let i=0;i<30;i++) T.frame(1/60); log.push('허리 자름 '+st()+' base='+T.dummy.base.name);
  for(let i=0;i<200;i++) T.frame(1/60); log.push('3초 뒤 '+st()+' 새 로봇='+(T.dummy!==d1));
  const d2=T.dummy; T.cutDummy('upperArmR',-0.1,[0,0,1]); T.cutDummy('upperArmR',-0.1,[0,0,1]); for(let i=0;i<30;i++) T.frame(1/60); log.push('팔 자름 '+st());
  T.spawnDummy(); for(let i=0;i<5;i++) T.frame(1/60); log.push('R키 '+st()+' 새 로봇='+(T.dummy!==d2));
  for(let k=0;k<3;k++){ T.resetAll(); for(let i=0;i<20;i++) T.frame(1/60); log.push('처음 상태로 '+st()); }
  return log; });
console.log(r.join('\n')); console.log('errors',errs.length); await browser.close();
