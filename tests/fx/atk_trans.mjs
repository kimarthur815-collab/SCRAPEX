// 베기 동안 관절이 프레임마다 얼마나 도는지 (°/프레임) · 그 변화가 튀는지 (°/프레임²) — 팔꿈치가 툭 꺾이는 곳 찾기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const seq=JSON.parse(process.argv[2]), FILE=process.argv[3]||'robot.html', DUMP=process.argv[4]||'';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const res=await page.evaluate(([seq,DUMP])=>{ const T=window.__T, Q=T.camera.quaternion.constructor, J=['hips','spine','chest','upperArmL','forearmL','upperArmR','forearmR','handR','head'];
  T.setRender(false); T.setView('inspect'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0;
  for(let i=0;i<175;i++) T.frame(1/60);
  const out=[]; let prev=null, prevW=null;
  for(const [lab,c,atk,n] of seq){ Object.assign(T.ctl,c); if(atk) T.ctl.atkQ={x:atk[0],y:atk[1]};
    const S={lab,maxW:{},maxDW:{},at:{}};
    for(let f=0;f<n;f++){ T.frame(1/60); T.scene.updateMatrixWorld(true); const N=T.robot.nodes;
      const cur={}; for(const k of J) cur[k]=N[k].quaternion.clone();
      if(prev){ const w={}; for(const k in cur) w[k]=2*Math.acos(Math.min(1,Math.abs(cur[k].dot(prev[k]))))*57.3; if(DUMP&&lab===DUMP) (S.d||(S.d=[])).push(f+':'+w.upperArmR.toFixed(0)+'/'+w.forearmR.toFixed(0)+'/'+w.handR.toFixed(0));
        for(const k in w){ S.maxW[k]=Math.max(S.maxW[k]||0,w[k]); if(prevW){ const d=Math.abs(w[k]-prevW[k]); if(d>(S.maxDW[k]||0)){ S.maxDW[k]=d; S.at[k]=f; } } }
        prevW=w; }
      prev=cur; }
    out.push(S); }
  return out; },[seq,DUMP]);
for(const S of res){ console.log(S.lab.padEnd(14), Object.keys(S.maxW).map(k=>`${k}:${S.maxW[k].toFixed(1)}/${(S.maxDW[k]||0).toFixed(1)}@${S.at[k]??'-'}`).join(' ')); if(S.d) console.log('   위팔/아래팔/손목 °/프레임:',S.d.join(' ')); }
await browser.close();
