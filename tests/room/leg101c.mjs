import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import(process.argv[3]||'./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
const r=T.robot, d=T.dummy; d.ai=null; d.motion.p.set(0,0,8.5);
r.motion.p.set(-6,0,-2); r.motion.ctl.yaw=Math.PI/2; r.motion.yaw=Math.PI/2; run(0.5);
for(const S of ['L','R']){ r.root.updateMatrixWorld(true); const th=r.legs[S].th; const m=th.children.find(c=>c.isMesh)||[...th.children].flatMap(c=>c.children).find(c=>c.isMesh);
  T.sliceAt(m,m.getWorldPosition(new THREE.Vector3()),new THREE.Vector3(0,0,1)); run(0.2); }
run(1.5); T.keys.add('KeyW'); run(1.5); T.scene.updateMatrixWorld(true);
const p=r.motion.p, y=r.motion.yaw, fx=Math.sin(y), fz=Math.cos(y); const cam=new THREE.PerspectiveCamera(55,640/420,0.05,40); cam.position.set(p.x-fx*2.2,1.5,p.z-fz*2.2); cam.lookAt(p.x+fx*1.2,0.2,p.z+fz*1.2); console.log('crawlW',r.motion.crawlW.toFixed(2),'yaw',y.toFixed(2)); renderScene(THREE,T.scene,cam,640,420,'/tmp/legcam'+(process.argv[2]||''),{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]});
