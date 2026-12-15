import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:300,height:200} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.setDummy(false); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); const M=T.motion, R=M.r, out=[];
  // 1) 모으는 중에 왼 위팔 자르기
  C.chg=true; for(let i=0;i<40;i++) T.frame(1/60); T.slashNode('upperArmL',-0.1,[1,0,0]); for(let i=0;i<60;i++) T.frame(1/60); C.chg=false; C.chgRel=true; for(let i=0;i<90;i++) T.frame(1/60);
  out.push('cut ok, pad parent '+(R.pads.L.parent?R.pads.L.parent.name:'none'));
  // 2) 새 로봇: 장갑 다 떼고 모으기
  T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); const M2=T.motion, R2=M2.r; if(T.stripAll) T.stripAll(); for(let i=0;i<60;i++) T.frame(1/60);
  C.chg=true; for(let i=0;i<100;i++) T.frame(1/60); C.chg=false; C.chgRel=true; for(let i=0;i<90;i++) T.frame(1/60);
  out.push('strip ok, stripAll '+(!!T.stripAll)+' pad parent '+(R2.pads.L.parent?R2.pads.L.parent.name||R2.pads.L.parent.type:'none'));
  return out; });
console.log(r.join(' | ')); console.log('errors',errs.length); await browser.close();
