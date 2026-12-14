// 칼 쥔 팔(오른팔)이 몸통·머리·다리 속으로 들어가는지 (팔 꼭짓점 일부를 3방향 광선 홀짝으로)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const plan=JSON.parse(process.argv[2]||'[]'); const sides=process.argv[3]||'R';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:300,height:200} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(process.env.F||'robot.html')+'?test');
await page.waitForFunction(() => window.__T && window.__T.ready);
const res=await page.evaluate(([plan,sides])=>{ const SIDES=sides.split(''); const T=window.__T; T.setRender(false); T.setView('inspect'); T.ctl.hold=true; T.ctl.live=true; T.resetAll();
  const V=T.V, ray=new T.Raycaster(), dirs=[new V(0.5774,0.5774,0.5774),new V(-0.7,0.1,0.7).normalize(),new V(0.2,-0.95,-0.3).normalize()], out=[];
  const test=(label)=>{ const R=T.robot, N=R.nodes; T.scene.updateMatrixWorld(true);
    const arm=new Set(); for(const S of SIDES) N['upperArm'+S].traverse(o=>arm.add(o));
    const pts=[]; const v=new V();
    for(const k of SIDES.flatMap(S=>['forearm'+S,'hand'+S])) N[k].traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.position) return; const p=o.geometry.attributes.position, st=Math.max(1,Math.floor(p.count/40)); for(let i=0;i<p.count;i+=st) pts.push(v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).clone()); });
    const meshes=[]; R.root.traverse(o=>{ if(o.isMesh&&!arm.has(o)&&o.visible) meshes.push(o); });
    const saved=meshes.map(m=>m.material.side); meshes.forEach(m=>{ m.material.side=2; });
    let n=0, worst=null;
    for(const p of pts){ const odd=new Map(); for(const d of dirs){ ray.set(p,d); ray.far=2.5; const cnt=new Map(); for(const h of ray.intersectObjects(meshes,false)) cnt.set(h.object,(cnt.get(h.object)||0)+1); for(const [m,c] of cnt) if(c%2) odd.set(m,(odd.get(m)||0)+1); }
      for(const [m,c] of odd) if(c===3){ n++; if(!worst){ m.geometry.computeBoundingBox(); const bb=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); worst=(m.name||m.parent.name)+' pt'+p.toArray().map(v=>v.toFixed(2))+' bb'+bb.min.toArray().map(v=>v.toFixed(2))+'..'+bb.max.toArray().map(v=>v.toFixed(2))+' parentLive='+(m.parent&&m.parent.parent?m.parent.parent.name:'-'); } } }
    meshes.forEach((m,i)=>{ m.material.side=saved[i]; });
    return {label,n,worst,np:pts.length}; };
  for(const st of plan){ if(st.eval) eval(st.eval); if(st.ctl){ for(const k in st.ctl){ if(k==='jump') T.ctl.jumpQ=!!st.ctl.jump; else T.ctl[k]=st.ctl[k]; } }
    for(let f=0;f<st.frames;f++){ T.frame(1/60); if(st.every&&f%st.every===0){ const r=test(st.label+' f'+f+' '+(T.motion.draw?T.motion.draw.ph:'-')); if(r.n) out.push(r); } }
    if(!st.every) out.push(test(st.label+' '+(T.motion.draw?T.motion.draw.ph:'-'))); }
  return out; },[plan,sides]);
for(const r of res) console.log(r.label, r.n?('IN x'+r.n+'/'+r.np+' first: '+r.worst):'ok ('+r.np+' pts)');
await browser.close();
