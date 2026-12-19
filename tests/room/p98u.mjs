import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
let r=T.robot, d=T.dummy; d.ai=null; d.motion.ctl.mx=d.motion.ctl.my=0; T.partsDress(r,['undead']);
const yaw=r.motion.yaw; d.motion.p.set(r.motion.p.x+Math.sin(yaw)*2.0,0,r.motion.p.z+Math.cos(yaw)*2.0); run(0.3);
r.root.updateMatrixWorld(true); const m=[...r.nodes.upperArmL.children,...r.nodes.elbowL.children].find(c=>c.isMesh&&(c.userData.kind==='soft'||c.userData.kind==='frame'));
T.sliceAt(m,m.getWorldPosition(new THREE.Vector3()),new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)));
const ub=T.physics.bodies.find(b=>b.undead); console.log('undead piece',!!ub);
const n0=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
let leaps=0, prevFly=0; for(let i=0;i<60*8;i++){ T.frame(dt); if(i%60==0){ const bb=T.physics.bodies.find(b=>b.undead); if(bb) console.log('t',i/60,'y',bb.obj.position.y.toFixed(2),'next',(bb.undead.next-T.CLOCK.now).toFixed(2),'fly',bb.undead.fly.toFixed(2),'dist',Math.hypot(bb.obj.position.x-d.motion.p.x,bb.obj.position.z-d.motion.p.z).toFixed(2)); } const b=T.physics.bodies.find(b=>b.undead); if(b&&b.undead.fly>0&&prevFly<=0) leaps++; prevFly=b?b.undead.fly:0; }
const n1=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
console.log('8s: leaps',leaps,'foe plates',n0,'->',n1);
// cut the piece small
let b=T.physics.bodies.find(b=>b.undead); const c=b.obj.position.clone(); const out=T.cutDebris(b,c,new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
console.log('cut ->', out?out.length:null, 'undead now', T.physics.bodies.filter(b=>b.undead).length);
b=T.physics.bodies.find(b=>b.undead); if(b){ const out2=T.cutDebris(b,b.obj.position.clone(),new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0)); console.log('cut2 ->', out2?out2.length:null, 'undead now', T.physics.bodies.filter(b=>b.undead).length); }
b=T.physics.bodies.find(b=>b.undead); if(b){ r.core.split(null,null); run(0.2); console.log('after core split undead', T.physics.bodies.filter(b=>b.undead).length); }
