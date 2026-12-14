// 걷기↔뛰기(나루토) 전환이 프레임마다 매끈한지: 관절 각속도(°/프레임)와 그 변화(°/프레임²)가 튀는 곳을 찾는다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const file=process.argv[2]||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(file)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const res=await page.evaluate(()=>{ const T=window.__T, Q=T.camera.quaternion.constructor, J=['spine','chest','upperArmL','forearmL','handL','upperArmR','forearmR','handR'];
  const all={};
  for(const off of [0,9,18,27]){
    T.setRender(false); T.setView('inspect'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0;
    for(let i=0;i<170;i++) T.frame(1/60);
    const seq=[['walk',{my:1,run:false},50+off],['walk→run',{my:1,run:true},60],['run→walk',{my:1,run:false},60],['walk→run(짧게)',{my:1,run:true},14],['→walk',{my:1,run:false},40],['run',{my:1,run:true},50],['run→stop',{my:0,run:false},50]];
    const rec=[]; let prev=null, prevW=null;
    for(const [lab,c,n] of seq){ Object.assign(T.ctl,c);
      for(let f=0;f<n;f++){ T.frame(1/60); T.scene.updateMatrixWorld(true); const N=T.robot.nodes, K=T.robot.katana.g;
        const cur={}; for(const k of J) cur[k]=N[k].quaternion.clone();
        cur.sword=N.chest.getWorldQuaternion(new Q()).invert().multiply(K.getWorldQuaternion(new Q()));   // 가슴 기준 칼 방향
        if(prev){ const w={}; for(const k in cur) w[k]=2*Math.acos(Math.min(1,Math.abs(cur[k].dot(prev[k]))))*57.3;
          const row={lab,nw:+T.motion.nw.toFixed(3),w}; if(prevW){ row.dw={}; for(const k in w) row.dw[k]=Math.abs(w[k]-prevW[k]); } rec.push(row); prevW=w; }
        prev=cur; } }
    const segs={};
    for(const r of rec){ if(!r.dw) continue; const s=segs[r.lab]||(segs[r.lab]={}); for(const k in r.w){ const o=s[k]||(s[k]={w:0,dw:0}); o.w=Math.max(o.w,r.w[k]); o.dw=Math.max(o.dw,r.dw[k]); } }
    all['offset'+off]=segs; }
  return all; });
// 요약: 구간별로 가장 빠른 관절 각속도와 가장 큰 각속도 변화
const keys=['spine','chest','upperArmL','forearmL','handL','upperArmR','forearmR','handR','sword'];
for(const off in res){ console.log('== '+off); for(const lab in res[off]){ const s=res[off][lab]; console.log((lab+'          ').slice(0,14), keys.map(k=>k+' '+s[k].w.toFixed(1)+'/'+s[k].dw.toFixed(1)).join('  ')); } }
fs.writeFileSync('fx/trans_'+path.basename(file,'.html')+'.json',JSON.stringify(res));
await browser.close();
