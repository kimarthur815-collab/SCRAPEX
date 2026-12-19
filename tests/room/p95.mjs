import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(0.2);
T.partsDress(T.robot,['recall','scrap']); T.partsDress(T.dummy,['scrap']);
const r=T.robot, d=T.dummy; console.log('state',T.GAME.state,'pl parts',[...r.parts],'vis',r.partVis.length,'ai parts',[...d.parts]);
d.ai=null;   // AI 멈춤
// knock 3 plates off my robot
const pls=r.plates.filter(p=>p.userData.kind==='plate'&&p.parent).slice(0,3);
const keep=r; pls.forEach(p=>T.detachPlate(p,null,null)); console.log('lost',r.lost.length,'bodies',T.physics.bodies.length);
run(2.5); console.log('after settle: flying',T.PFLY.length,'attached plates',r.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length,'lost',r.lost.length);
// walk to each plate
for(const b of T.physics.bodies.slice()){ if(b.obj.userData.k0!=='plate') continue; r.motion.p.x=b.obj.position.x; r.motion.p.z=b.obj.position.z; run(0.6); }
console.log('after walk: lost',r.lost.length,'flying',T.PFLY.length,'plate bodies',T.physics.bodies.filter(b=>b.obj.userData.k0==='plate').length);
// dummy plate -> scrap onto me
const dp=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent).slice(0,2);
const tmp=T.robot; 
dp.forEach(p=>{ T.detachPlate(p,null,null); });   // note: home.r = global robot (me) when not hitOn
const mine=r.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).slice(5,7); mine.forEach(p=>T.detachPlate(p,null,null));
for(let i=T.physics.bodies.length-1;i>=0;i--){ const b=T.physics.bodies[i]; if(mine.includes(b.obj)){ T.scene.remove(b.obj); T.physics.bodies.splice(i,1); } }
run(2.0); console.log('my lost',r.lost.length,'foreign plate bodies',T.physics.bodies.filter(b=>b.obj.userData.k0==='plate').length);
for(const b of T.physics.bodies.slice()){ if(b.obj.userData.k0!=='plate') continue; r.motion.p.x=b.obj.position.x; r.motion.p.z=b.obj.position.z; run(0.7); }
const att=r.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene);
console.log('after scrap: my lost',r.lost.length,'attached',att.length,'colors',[...new Set(att.map(p=>p.material.color?.getHexString()))]);
// fight still ok
