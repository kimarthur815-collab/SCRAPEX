import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
let r=T.robot, d=T.dummy; d.ai=null; T.partsDress(r,['blast','overload']);
const place=(dist)=>{ const yaw=r.motion.yaw; d.motion.p.set(r.motion.p.x+Math.sin(yaw)*dist,0,r.motion.p.z+Math.cos(yaw)*dist); run(0.3); };
place(1.0); const p0=d.motion.p.clone();
const pl=r.plates.find(p=>p.userData.kind==='plate'&&p.parent&&p.parent.name==='chest'); T.detachPlate(pl,null,null); run(0.5);
console.log('blast: foe moved', d.motion.p.distanceTo(p0).toFixed(2),'m  stun', (d.motion.stun-T.CLOCK.now).toFixed(2));
// overload far (1.4m): plates fly, no core
place(2.05); const n0=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
console.log('state',T.GAME.state,'dist',d.motion.p.distanceTo(r.core.faceW(0,new THREE.Vector3()).setY(0)).toFixed(2),'dead0',d.core.dead); r.core.split(null,null); console.log('dead right after',d.core.dead); run(0.1);
const n1=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
console.log('overload 1.4m: foe plates',n0,'->',n1,'foe core dead',d.core.dead);
run(5); console.log('res',T.GAME.res,'state',T.GAME.state);
