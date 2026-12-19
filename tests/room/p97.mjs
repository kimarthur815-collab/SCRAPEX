import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
let r=T.robot, d=T.dummy; d.ai=null; T.partsDress(r,['rocket','undead']);
const yaw=r.motion.yaw; d.motion.p.set(r.motion.p.x+Math.sin(yaw)*1.6,0,r.motion.p.z+Math.cos(yaw)*1.6); run(0.3);
r.root.updateMatrixWorld(true); const ua=r.nodes.upperArmL; const m=[...ua.children,...r.nodes.elbowL.children].find(c=>c.isMesh&&(c.userData.kind==='soft'||c.userData.kind==='frame')); const P=m.getWorldPosition(new THREE.Vector3());
const n0=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length; const dp0=d.motion.p.clone();
T.sliceAt(m,P,new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)));
const rb=T.physics.bodies.find(b=>b.rocket); console.log('rocket body',!!rb,'elbow det',!!r.nodes.elbowL.userData.detached,'ua det',!!ua.userData.detached,'mesh kind',m.userData.kind,'bodies',T.physics.bodies.length, 'used',r._rocketUsed, [...r.parts]);
let minD=9; for(let i=0;i<90;i++){ T.frame(dt); if(rb&&rb.obj){ const c=d.nodes.chest.getWorldPosition(new THREE.Vector3()); minD=Math.min(minD,rb.obj.position.distanceTo(c)); } }
const n1=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
console.log('rocket: closest',minD.toFixed(2),'foe plates',n0,'->',n1,'foe moved',d.motion.p.distanceTo(dp0).toFixed(2));
// undead
console.log('core before',r.core.state); r.core.split(null,null); console.log('after split',r.core.state,'on',r.core.on);
run(1.5); console.log('1.5s',r.core.state,T.GAME.state); run(2.0); console.log('3.5s',r.core.state,T.GAME.state,T.GAME.res);
