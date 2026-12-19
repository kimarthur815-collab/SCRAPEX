import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
let r=T.robot, d=T.dummy; d.ai=null; d.motion.ctl.mx=d.motion.ctl.my=0; T.partsDress(r,['grapple']);
const yaw=r.motion.yaw; d.motion.p.set(r.motion.p.x+Math.sin(yaw)*3.2,0,r.motion.p.z+Math.cos(yaw)*3.2); run(0.3);
T.partUse(r); const G=r.grap; console.log('dist',G.dist.toFixed(2),'from',G.from.toArray().map(v=>v.toFixed(2)));
for(let i=0;i<40;i++){ T.frame(dt); if(!r.grap) break; const c=d.nodes.chest.getWorldPosition(new THREE.Vector3()); if(i%3==0) console.log(i,G.ph,'s',G.s.toFixed(2),'blade-chest',G.blade.position.distanceTo(c).toFixed(2),'hit',G.hit); }
