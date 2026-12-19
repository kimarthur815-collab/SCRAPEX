import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60;
for(let i=0;i<30;i++) T.frame(dt); T.GAME.prepAuto=true; T.startMatch('normal'); for(let i=0;i<200;i++) T.frame(dt);
const r=T.robot, C=r.motion.ctl; T.dummy.ai=null; T.dummy.motion.p.set(0,0,8); C.live=true;
for(const [name,run] of [['walk',false],['run',true]]){
  r.motion.p.set(-6,0,0); C.yaw=Math.PI/2; r.motion.yaw=Math.PI/2; for(let i=0;i<30;i++) T.frame(dt);
  T.keys.add('KeyW'); T.RUN.on=run; if(globalThis.__T.RUN) ; let over=0, gap=0, slip=0, n=0, prev={}, p0=r.motion.p.clone();
  for(let i=0;i<150;i++){ T.frame(dt); for(const S of ['L','R']){ const Lg=r.legs[S]; if(Lg&&i>40&&!(r.motion.feet[S]||{}).sw&&!(r.motion.feet[S]||{}).air){ const hp=Lg.th.getWorldPosition(new THREE.Vector3()), ap=Lg.ac.getWorldPosition(new THREE.Vector3()), f2=r.motion.feet[S]; if(f2){ const want=f2.pos.clone().add(new THREE.Vector3(0,0.15,0)); over=Math.max(over,hp.distanceTo(want)/(Lg.l1+Lg.l2)); gap=Math.max(gap,ap.distanceTo(want)); } } const f=r.motion.feet[S]; if(!f||f.sw||f.air){ prev[S]=null; continue; } const w=f.pos.clone(); if(prev[S]){ slip+=w.distanceTo(prev[S]); n++; } prev[S]=w; } }
  console.log(name,'speed m/s',(r.motion.p.distanceTo(p0)/2.5).toFixed(2),'planted foot slip mm/frame',(slip/n*1000).toFixed(2), 'gait',r.motion.gait,'max reach',over.toFixed(2),'ankle miss cm',(gap*100).toFixed(1));
  T.keys.delete('KeyW'); T.RUN.on=false; for(let i=0;i<60;i++) T.frame(dt);
}
