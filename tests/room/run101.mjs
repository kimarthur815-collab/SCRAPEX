import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60;
for(let i=0;i<30;i++) T.frame(dt); T.GAME.prepAuto=true; T.startMatch('normal'); for(let i=0;i<200;i++) T.frame(dt);
const r=T.robot, C=r.motion.ctl; T.dummy.ai=null; T.dummy.motion.p.set(0,0,8.5);
r.motion.p.set(-7,0,-3); C.yaw=Math.PI/2; r.motion.yaw=Math.PI/2; for(let i=0;i<30;i++) T.frame(dt);
T.keys.add('KeyW'); T.RUN.on=true; for(let i=0;i<70;i++) T.frame(dt);
const W=640,H=480, tag=process.argv[2]||'';
for(let k=0;k<4;k++){ for(let i=0;i<4;i++) T.frame(dt); T.scene.updateMatrixWorld(true); const p=r.motion.p;
  const c=new THREE.PerspectiveCamera(32,W/H,0.05,40); c.position.set(p.x+0.3,1.1,p.z+4.2); c.lookAt(p.x,0.95,p.z); renderScene(THREE,T.scene,c,W,H,'/tmp/run'+tag+k,{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]}); }
console.log('gait',r.motion.gait,'x',r.motion.p.x.toFixed(2));
