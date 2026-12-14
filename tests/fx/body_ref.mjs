// 가슴 기준 몸 부위 자리 (평소 서 있을 때): 어깨·머리·골반·허벅지·무릎·발
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  T.scene.updateMatrixWorld(true); const N=T.robot.nodes, ch=N.chest, L=o=>ch.worldToLocal(o.getWorldPosition(new V())).toArray().map(v=>+v.toFixed(3)), out={};
  for(const k of ['upperArmR','forearmR','handR','upperArmL','neck','head','hips','thighR','shinR','footR','thighL','shinL','footL']) if(N[k]) out[k]=L(N[k]);
  out.chestWorldY=+ch.getWorldPosition(new V()).y.toFixed(3); out.headTop=ch.worldToLocal(N.head.localToWorld(new V(0,0.25,0))).toArray().map(v=>+v.toFixed(3));
  return out; });
console.log(JSON.stringify(r));
await browser.close();
