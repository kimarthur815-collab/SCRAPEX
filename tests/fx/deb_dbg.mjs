// 잘린 다리 조각: 발이 조각 안에서 움직이나(누가 돌리나), 바닥에 묻히나
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startMatch('normal'); for(let i=0;i<200;i++) T.frame(1/60);
  const D=T.dummy; D.ai.update=function(){ const c=this.c; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; };
  const ft=D.nodes.footL, sh=D.nodes.shinL; T.cutDummy('shinL',0.15,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]); 
  const out=[]; let q0=null;
  for(let i=0;i<240;i++){ T.frame(1/60); if(!ft.userData.detached) continue; const rq=new T.THREE.Quaternion(); const fw=ft.getWorldQuaternion(new T.THREE.Quaternion()), pw=ft.parent.getWorldQuaternion(new T.THREE.Quaternion()); rq.copy(pw).invert().multiply(fw);
    if(!q0) q0=rq.clone(); const ang=2*Math.acos(Math.min(1,Math.abs(q0.dot(rq))));
    let mn=9; ft.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position; for(let k=0;k<p.count;k+=5){ const w=new V().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld); if(w.y<mn) mn=w.y; } });
    const b=T.physics.bodies.find(b=>{ let h=false; b.obj.traverse(o=>{ if(o===ft) h=true; }); return h; }); let pm=9; if(b) for(const q of b.pts){ const w=q.clone().applyQuaternion(b.obj.quaternion).add(b.obj.position); if(w.y<pm) pm=w.y; }
    if(i%20===0||mn<-0.03) out.push(`f${i} 발 안쪽 돌아감 ${(ang*57.3).toFixed(1)}° · 발 가장 낮은 곳 ${(mn*100).toFixed(1)}cm · 충돌점 가장 낮은 곳 ${b?(pm*100).toFixed(1):'-'}cm ${b&&b.asleep?'잠듦':''}`); }
  return out; });
console.log(r.slice(0,30).join('\n')); await browser.close();
