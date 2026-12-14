// 칼 떨어뜨리기·줍기 시험: ① 칼 쥔 손(오른팔)이 잘리면 떨어짐 → 재기불능 안 셈 → 칼로 걸어가 앉아서 왼손으로 주움 → 다시 벰
//   ② 강공격을 그냥 막으면 가드가 깨지며 칼을 놓침 ③ 칼자루에서 멀면 앉아도 안 주움 · 줍는 동안 손이 칼자루에 닿나 · 몸 겹침
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', SHOT=process.env.SHOT;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:420,height:420} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate((SHOT)=>{ const T=window.__T, C=T.ctl, V=T.V, out=[], shots=[]; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); for(let i=0;i<240;i++) T.frame(1/60); const M=T.motion, R=T.robot, K=()=>R.katana;
  const held=Rr=>Object.entries(Rr.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k); let cl=[window.CLIP.build(R,'나')], worst={}; const meas=()=>{ const q=window.CLIP.check(cl,{held}); for(const [k,v] of Object.entries(q.self||{})) if(!worst[k]||v.d>worst[k].d) worst[k]={d:v.d,ph:M.draw.ph+' 앉음'+M.crW.toFixed(2)+(M.draw.ph==='pick'?' u'+((T.CLOCK.now-M.draw.t0)/0.34).toFixed(2):M.draw.tGot!=null?' 쥔뒤'+(T.CLOCK.now-M.draw.tGot).toFixed(2):'')}; };
  const snap=(nm)=>{ if(!SHOT) return; for(const [cn,ao] of [['앞',0.9],['옆',-1.4]]){ const b=M.p, cam=T.camera, a=M.yaw+ao; cam.position.set(b.x+Math.sin(a)*2.2,1.3,b.z+Math.cos(a)*2.2); cam.lookAt(b.x,0.6,b.z); cam.updateMatrixWorld(); T.render(); shots.push([nm+'_'+cn,T.renderer.domElement.toDataURL('image/jpeg',0.85)]); } };
  const grip=()=>{ const g=K().g; g.updateMatrixWorld(true); return g.localToWorld(new V(0,0.0,0)); };
  // ① 오른팔(칼 쥔 손) 자르기
  T.slashNode('forearmR',0.05,[0,0,1]); for(let i=0;i<3;i++) T.frame(1/60);
  out.push(`① 오른팔 잘림 → 칼 떨어짐 ${K().dropped} · 재기불능 이유 "${T.downOf?T.downOf(R):'?'}" · 주울 수 있음 ${M.canPickUp()}`);
  for(let i=0;i<120;i++) T.frame(1/60); cl=[window.CLIP.build(R,'나')];
  const G=()=>{ const g=K().g; g.updateMatrixWorld(true); return g.localToWorld(new V(0,0.2,0)); };   // 칼자루 근처
  let g0=G(); out.push(`   칼이 멈춘 자리: 칼자루 (${g0.x.toFixed(2)},${g0.y.toFixed(2)},${g0.z.toFixed(2)}) · 나와 거리 ${Math.hypot(g0.x-M.p.x,g0.z-M.p.z).toFixed(2)}`);
  // 칼자루 쪽으로 걸어감 (앞에 두도록)
  for(let i=0;i<240;i++){ const g=G(), dx=g.x-M.p.x, dz=g.z-M.p.z, d=Math.hypot(dx,dz); C.yaw=Math.atan2(dx,dz); C.my=d>0.45?1:0; if(d<=0.45) break; T.frame(1/60); } C.my=0; for(let i=0;i<20;i++) T.frame(1/60);
  // ③ 먼 칼은 안 주움 (일부러 멀리서 앉아 보기는 생략) · 앉기
  let t0=T.CLOCK.now, started=null, got=null, minD=9; C.crouch=true; snap('0 앉기');
  for(let i=0;i<150;i++){ T.frame(1/60); if(i%2===0) meas(); const D=M.draw; if(D.ph==='pick'&&started===null){ started=T.CLOCK.now-t0; snap('1 손 뻗기 시작'); out.push(`   줍기 시작: 칼자루 쪽 돌림 ${(D.tw*57.3).toFixed(0)}° · 골반 옮김 x${D.sx.toFixed(2)} z${D.sz.toFixed(2)}`); }
    if(D.ph==='pick'){ const N=R.nodes, sg=D.S==='L'?1:-1, h=N['hand'+D.S].localToWorld(new V(-sg*T.KAT.palm,-T.KAT.fing,0)), gg=new V(), qq=new T.THREE.Quaternion(); M.gripFrame(D.S,T.KAT.gripR,gg,qq); minD=Math.min(minD,h.distanceTo(gg)); const sh=N['upperArm'+D.S].getWorldPosition(new V()); const hp=N.hips.getWorldPosition(new V()), nk=N.neck.getWorldPosition(new V()); worst._sh={d:0,ph:`골반 높이 ${hp.y.toFixed(2)} · 몸통 기울기 ${(Math.atan2(Math.hypot(nk.x-hp.x,nk.z-hp.z),nk.y-hp.y)*57.3).toFixed(0)}° · 어깨 높이 ${sh.y.toFixed(2)} · 칼자루 높이 ${gg.y.toFixed(2)} · 어깨~칼자루 ${sh.distanceTo(gg).toFixed(2)}`}; if(T.CLOCK.now-t0-started>0.12&&!snap.d1){ snap.d1=1; snap('2 뻗는 중'); } if(T.CLOCK.now-t0-started>0.3&&!snap.done){ snap.done=1; snap('3 쥐기 직전'); } }
    if(D.ph==='hand'&&started!==null&&got===null){ got=T.CLOCK.now-t0; } if(got!==null&&T.CLOCK.now-t0-got>0.15&&!snap.d3){ snap.d3=1; snap('4 들어 올리는 중'); } if(got!==null&&T.CLOCK.now-t0-got>0.45){ snap('5 들어 올림'); break; } }
  C.crouch=false; for(let i=0;i<40;i++) T.frame(1/60);
  out.push(`   앉고 ${started===null?'-':started.toFixed(2)}초에 손 뻗기 시작 · ${got===null?'-':got.toFixed(2)}초에 쥠 · 손~칼자루 가장 가까이 ${(minD*100).toFixed(0)}cm · 지금 쥔 손 ${M.mainHand} · 칼 단계 ${M.draw.ph}`);
  // 다시 벨 수 있나
  C.atkQ={x:0,y:0,basic:true}; let atk=false; for(let i=0;i<40;i++){ T.frame(1/60); if(M.atk) atk=true; } out.push(`   주운 뒤 베기 ${atk?'O':'X'}`);
  const shi=worst._sh; delete worst._sh; out.push('   '+(shi?shi.ph:''));
  const top=Object.entries(worst).sort((a,b)=>b[1].d-a[1].d).slice(0,4).map(([k,v])=>k.replace(/나:/g,'')+' '+(v.d*100).toFixed(1)+'('+v.ph+')').join(' · ');
  out.push(`   겹침 ${top}`);
  return {out,shots}; },SHOT);
console.log(r.out.join('\n')); if(SHOT){ fs.mkdirSync(SHOT,{recursive:true}); r.shots.forEach(([n,u],i)=>fs.writeFileSync(path.join(SHOT,i+'_'+n.replace(/ /g,'_')+'.jpg'),Buffer.from(u.split(',')[1],'base64'))); }
console.log('errors',errs.length); await browser.close();
