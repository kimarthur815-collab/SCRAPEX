import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs'); await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
const r=T.robot, d=T.dummy; d.ai=null; d.motion.p.set(0,0,8.5);
r.motion.p.set(-6,0,-2); r.motion.ctl.yaw=Math.PI/2; r.motion.yaw=Math.PI/2; run(0.5);
for(const S of ['L','R']){ r.root.updateMatrixWorld(true); const th=r.legs[S].th; const m=th.children.find(c=>c.isMesh)||[...th.children].flatMap(c=>c.children).find(c=>c.isMesh);
  T.sliceAt(m,m.getWorldPosition(new THREE.Vector3()),new THREE.Vector3(0,0,1)); run(0.2); }
console.log('legMode',r.motion.legMode(),'mode',r.motion.mode);
run(1.5); T.keys.add('KeyW'); run(1.2);
const tag=process.argv[2]||'', W=560,H=420, K=r.katana.g; const v=new THREE.Vector3();
for(let k=0;k<4;k++){ run(0.13); T.scene.updateMatrixWorld(true); const p=r.motion.p;
  const kp=[[0,-0.25,0],[0,0.3,0],[0,0.8,0]].map(a=>K.localToWorld(v.set(...a)).clone());
  const ch=r.nodes.chest.getWorldPosition(new THREE.Vector3());
  console.log(k,'px',p.x.toFixed(2),p.z.toFixed(2),'v',r.motion.v.length().toFixed(2),'sword y',kp.map(q=>q.y.toFixed(2)).join(','),'tip-chest',kp[2].distanceTo(ch).toFixed(2),'hilt-chest',kp[0].distanceTo(ch).toFixed(2),'visible',K.visible,'parent',K.parent&&K.parent.name,'ph',r.motion.draw.ph,'dropped',r.katana.dropped);
  const views=[[0.4,1.0,3.6],[3.6,1.2,0.4]];
  views.forEach((o,j)=>{ const c=new THREE.PerspectiveCamera(32,W/H,0.05,40); c.position.set(p.x+o[0],o[1],p.z+o[2]); c.lookAt(p.x,0.45,p.z); renderScene(THREE,T.scene,c,W,H,'/tmp/leg'+tag+k+'v'+j,{bg:[0.33,0.37,0.41],light:[-0.45,0.8,0.55]}); }); }
