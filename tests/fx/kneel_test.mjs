// 코어 두동강 → 무릎 꿇고 주저앉음 확인 (AI 상대를 서 있는 채로 직접 가름)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:400} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const shots=[];
const r=await page.evaluate(()=>{ const T=window.__T, V=T.V, G=T.GAME; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('hard'); for(let i=0;i<200;i++) T.frame(1/60);
  const D=T.dummy; D.ai=null; const Ch=D.nodes.chest; D.root.updateMatrixWorld(true);
  // 코어 한가운데로 칼 지나간 면 (가로)
  const c=Ch.localToWorld(new V(0,0.118,0.01)), out=[];
  const hits=D.hittables(), rc=new T.Raycaster(c.clone().add(new V(0,0,0)).addScaledVector(new V(Math.sin(D.motion.yaw),0,Math.cos(D.motion.yaw)),0.5), new V(-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)));
  const h=rc.intersectObjects(hits,false).find(x=>x.object.userData.kind==='reactor')||rc.intersectObjects(hits,false)[0];
  out.push('맞은 것 '+(h?h.object.userData.kind:'없음'));
  T.cutDummy('chest',0.118,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]);
  out.push('코어 '+D.core.state+' 상태 '+G.state); window.__frames=[];
  return out; });
console.log(r.join('\n'));
for(const k of [0,10,25,45,70,100]){ const img=await page.evaluate((k)=>{ const T=window.__T, V=T.V, D=T.dummy, cam=T.camera; while((window.__fk||0)<k){ T.frame(1/60); window.__fk=(window.__fk||0)+1; }
    const p=D.motion.p, yw=D.motion.yaw+1.3; cam.position.set(p.x+Math.sin(yw)*2.4,1.2,p.z+Math.cos(yw)*2.4); cam.lookAt(p.x,0.8,p.z); cam.updateMatrixWorld(); T.render(); return T.renderer.domElement.toDataURL('image/jpeg',0.85); },k);
  shots.push(Buffer.from(img.split(',')[1],'base64')); }
shots.forEach((b,i)=>fs.writeFileSync(`/tmp/kn_${i}.jpg`,b));
const st=await page.evaluate(()=>{ const T=window.__T; return `코어 ${T.dummy.core.state} 상태 ${T.GAME.state} 결과 ${T.GAME.res} 점수 ${T.GAME.wins.join(':')} 골반 높이 ${T.dummy.nodes.hips.getWorldPosition(new T.V()).y.toFixed(2)}`; });
console.log(st, 'errors', errs.length); await browser.close();
