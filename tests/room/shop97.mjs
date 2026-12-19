import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(0.2);
T.openShop(); T.SHOP.offer=['rocket','undead','blast']; T.OWN.pl.add('scrap'); T.SHOP.dirty=true; for(let i=0;i<30;i++) T.frame(dt); T.SHOP.pick=0; for(let i=0;i<30;i++) T.frame(dt);
const W=960,H=540, c=T.SHOP.cam; c.aspect=W/H; c.updateProjectionMatrix();
renderScene(THREE,T.SHOP.scene,c,W,H,'/tmp/shop97',{bg:[0.85,0.87,0.9],light:[-0.45,0.8,0.55]});
const c2=new THREE.PerspectiveCamera(30,W/H,0.02,20); c2.position.set(0.55,1.62,0.95); c2.lookAt(0.5,1.3,0.16); renderScene(THREE,T.SHOP.scene,c2,W,H,'/tmp/shop97c',{bg:[0.85,0.87,0.9],light:[-0.45,0.8,0.55]});
// robot with parts: back + front closeups
T.SHOP.on=false; const r=T.robot; T.partsDress(r,['recall','rocket','undead','overload','blast']); T.scene.updateMatrixWorld(true);
const p=r.motion.p, yaw=r.motion.yaw; const fw=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
const cb=new THREE.PerspectiveCamera(35,W/H,0.02,30); cb.position.copy(p).addScaledVector(fw,-1.3).add(new THREE.Vector3(0.5,1.6,0)); cb.lookAt(p.x,1.45,p.z);
renderScene(THREE,T.scene,cb,W,H,'/tmp/bot97b',{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]});
const cf=new THREE.PerspectiveCamera(35,W/H,0.02,30); cf.position.copy(p).addScaledVector(fw,1.2).add(new THREE.Vector3(-0.4,1.35,0)); cf.lookAt(p.x,1.3,p.z);
renderScene(THREE,T.scene,cf,W,H,'/tmp/bot97f',{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]});
