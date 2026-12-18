import './stub.mjs'; import {patch} from './canvas2d.mjs';
patch(document.createElement('canvas').constructor);
import './tstub.mjs'; const {renderScene}=await import('./raster2.mjs');
await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false);
const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.3); T.startMatch('normal'); run(0.3);
T.openGear(); const G=T.GEAR; console.log('state',T.GAME?.state, 'gear on',G.on);
const W=+process.env.W||844, H=+process.env.H||390;
for(const [nm,sel] of [['all',null],['head','head']]){
  T.gearSelect(sel); for(let i=0;i<120;i++) T.gearStep(dt);
  const c=G.cam; c.aspect=W/H; c.setViewOffset(W,H,W*G.off,0,W,H); c.updateProjectionMatrix();
  const n=renderScene(THREE,G.scene,c,W,H,'/tmp/gear_'+nm,{bg:[0.02,0.06,0.11],light:[-0.45,0.8,0.55]}); console.log(nm,n); }
