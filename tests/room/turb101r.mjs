import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(0.2); T.OWN.pl.add('turbine'); T.resetAll(); for(let i=0;i<600&&T.GAME.state!=='fight';i++) T.frame(dt);
const r=T.robot, d=T.dummy, C=globalThis.G.CTL; d.ai=null; d.motion.p.set(0,0,8.5); C.live=true;
r.motion.p.set(-3,0,-2); C.yaw=0; r.motion.yaw=0; run(0.6); C.yaw=2.3; run(0.8); T.scene.updateMatrixWorld(true);
const p=r.motion.p, c=new THREE.PerspectiveCamera(34,640/480,0.05,40); c.position.set(p.x+0.8,2.2,p.z+3.8); c.lookAt(p.x,0.85,p.z);
renderScene(THREE,T.scene,c,640,480,'/tmp/turb101',{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]}); console.log('yaw',r.motion.yaw.toFixed(2));
