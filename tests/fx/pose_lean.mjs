// 보내준 자세들의 몸 숙임(골반→목 선, 가슴 위쪽 축)을 게임 측정(dbg_lean)과 같은 방식으로 잰다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const txt=fs.readFileSync(process.argv[2],'utf8');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('pose.html')+'?test');
await page.waitForFunction(() => window.__E && window.__E.ready, null, {timeout:60000});
const res=await page.evaluate((txt)=>{ const E=window.__E, V=E.V, Q=E.camera.quaternion.constructor, Eu=Object.getPrototypeOf(E.camera.rotation).constructor;
  const D=JSON.parse(txt.slice(txt.indexOf('{'))); const q=a=>new Q().setFromEuler(new Eu(a[0]*Math.PI/180,a[1]*Math.PI/180,a[2]*Math.PI/180,'XYZ')).toArray();
  const J=['spine','chest','neck','head','upperArmL','forearmL','handL','upperArmR','forearmR','handR','thighL','shinL','footL','thighR','shinR','footR'];
  const out=[];
  for(const p of D.poses){ const o={sword:p.sword, dur:0.5, ease:'smooth', hips:{p:p['골반']['위치m'], q:q(p['골반']['회전'])}, j:{}}; for(const k of J) o.j[k]=q(p[k]);
    E.applyPose(o); E.scene.updateMatrixWorld(true); const N=E.NB, R=E.robot;
    const fwd=new V(0,0,1).transformDirection(R.root.matrixWorld); fwd.y=0; fwd.normalize();
    const hp=N.hips.getWorldPosition(new V()), nk=N.neck.getWorldPosition(new V()), d=nk.sub(hp).normalize();
    const cy=new V(0,1,0).transformDirection(N.chest.matrixWorld);
    const arm=S=>{ const s=N['upperArm'+S].getWorldPosition(new V()), w=N['hand'+S].getWorldPosition(new V()); const v=w.sub(s).normalize(); return +(Math.atan2(-v.dot(fwd),-v.y)*57.3).toFixed(1); };
    const hL=N.chest.worldToLocal(N.handL.getWorldPosition(new V())).toArray().map(v=>+v.toFixed(3)), eL=N.chest.worldToLocal(N.forearmL.getWorldPosition(new V())).toArray().map(v=>+v.toFixed(3));
    const sh=N.upperArmR.getWorldPosition(new V()), el=N.forearmR.getWorldPosition(new V()), hw=N.handR.getWorldPosition(new V()); const ax=hw.clone().sub(sh).normalize(); const off=el.clone().sub(sh); off.addScaledVector(ax,-off.dot(ax));
    const polR=N.chest.worldToLocal(sh.clone().add(off)).sub(N.chest.worldToLocal(sh.clone())).normalize().toArray().map(v=>+v.toFixed(3)); const reach=+(hw.distanceTo(sh)).toFixed(3), offLen=+off.length().toFixed(4);
    out.push({polR, reach, offLen, torso:+(Math.atan2(d.dot(fwd),d.y)*57.3).toFixed(1), chestY:+(Math.atan2(cy.dot(fwd),cy.y)*57.3).toFixed(1), armL:arm('L'), armR:arm('R'), handL_chest:hL, elbowL_chest:eL}); }
  return out; },txt);
res.forEach((r,i)=>console.log(i+1, JSON.stringify(r)));
await browser.close();
