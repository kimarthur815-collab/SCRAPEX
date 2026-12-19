import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60; for(let i=0;i<10;i++) T.frame(dt);
const r=T.robot; T.partsDress(r,['rocket','blast']); T.scene.updateMatrixWorld(true);
const p=r.motion.p, yaw=r.motion.yaw, fw=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)), side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
const W=960,H=540; const c=new THREE.PerspectiveCamera(30,W/H,0.02,30); c.position.copy(p).addScaledVector(side,1.1).addScaledVector(fw,0.6).add(new THREE.Vector3(0,1.5,0)); c.lookAt(p.x+side.x*0.2,1.4,p.z+side.z*0.2);
renderScene(THREE,T.scene,c,W,H,'/tmp/arm97',{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]});
