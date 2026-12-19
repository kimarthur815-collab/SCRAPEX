import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
for(const dist of [1.2,0.95,0.75]){
  run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
  const r=T.robot, d=T.dummy; d.ai=null; d.motion.ctl.mx=d.motion.ctl.my=0; T.partsDress(r,['overload']);
  const yaw=r.motion.yaw; d.motion.p.set(r.motion.p.x+Math.sin(yaw)*dist,0,r.motion.p.z+Math.cos(yaw)*dist); for(let i=0;i<3;i++) T.frame(dt);
  const cd=r.core.faceW(0,new THREE.Vector3()).distanceTo(d.core.faceW(0,new THREE.Vector3()));
  r.core.split(null,null); console.log('feet',dist,'core-core',cd.toFixed(2),'foe core dead',d.core.dead);
}
