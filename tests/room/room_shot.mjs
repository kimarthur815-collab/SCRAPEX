import './stub.mjs'; import {patch} from './canvas2d.mjs';
patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs');
await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false);
const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.5); T.startMatch('normal'); run(0.5); if(T.GAME.state==='prep') T.gearStart(); run(2.0);
{ const room=T.scene.getObjectByName('room'); for(const m of room.children) if(m.isMesh&&m.geometry.type==='ShapeGeometry'){ const g=new THREE.PlaneGeometry(20,20,48,48); const uv=g.attributes.uv, P=g.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,P.getX(i),P.getY(i)); m.geometry=g; } }   // 시험 그림용: 큰 삼각형을 잘게 (소프트 렌더러가 카메라 뒤로 걸친 삼각형을 버려서)
const W=+process.env.W||960, H=+process.env.H||540, fogC=[0.33,0.37,0.41];
const shots={ play:[[0,1.55,-3.3],[0,1.0,2.0]], wide:[[-7.5,3.2,-7.5],[2,1,3]], back:[[0,1.6,4.5],[0,1.6,-10]], side:[[-3,1.6,0],[10,1.8,0]], low:[[1.2,0.5,-1.8],[-1,0.6,4]] };
const only=process.argv[2]?process.argv[2].split(','):Object.keys(shots);
for(const nm of only){ const [p,t]=shots[nm]; const cam=new THREE.PerspectiveCamera(nm==='wide'?58:42,W/H,0.05,80); cam.position.set(...p); cam.lookAt(...t);
  const n=renderScene(THREE,T.scene,cam,W,H,'/tmp/room_'+nm,{bg:fogC,fog:[16,60],fogC,light:[-0.45,0.8,0.55]}); console.log(nm,n); }
