import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
const W=960,H=540, r=T.robot, d=T.dummy; d.ai=null; d.motion.ctl.mx=d.motion.ctl.my=0; T.partsDress(r,['grapple','turbine','ghost']); run(0.2);
const p=r.motion.p, yaw=r.motion.yaw, fw=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)), side=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
const shot=(name,pos,look,fov=35)=>{ T.scene.updateMatrixWorld(true); const c=new THREE.PerspectiveCamera(fov,W/H,0.02,40); c.position.copy(pos); c.lookAt(look); renderScene(THREE,T.scene,c,W,H,'/tmp/'+name,{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]}); };
shot('b98f', p.clone().addScaledVector(fw,1.3).addScaledVector(side,-0.5).add(new THREE.Vector3(0,1.45,0)), new THREE.Vector3(p.x,1.35,p.z));
// grapple flight
d.motion.p.set(p.x+fw.x*3.2,0,p.z+fw.z*3.2); run(0.3); T.partUse(r); run(0.1);
shot('b98g', p.clone().addScaledVector(side,2.4).addScaledVector(fw,1.4).add(new THREE.Vector3(0,1.6,0)), p.clone().addScaledVector(fw,1.5).add(new THREE.Vector3(0,1.2,0)),45);
run(1.0); // ghost
T.partUse(r); run(0.05); r.motion.p.addScaledVector(side,1.2); run(0.3);
shot('b98h', p.clone().addScaledVector(fw,-2.2).add(new THREE.Vector3(0,1.7,0)), p.clone().addScaledVector(fw,0.5).add(new THREE.Vector3(0,1.1,0)),45);
