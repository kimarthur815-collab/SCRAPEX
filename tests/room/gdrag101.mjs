import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60; for(let i=0;i<20;i++) T.frame(dt);
T.GAME.prepAuto=false; T.startMatch('normal'); for(let i=0;i<40;i++) T.frame(dt);
const K=T.GEAR.bot.katana.g; K.updateMatrixWorld(true); const c=T.GEAR.cam; const W=innerWidth, H=innerHeight;
const sc=v=>{ v.project(c); return [(v.x+1)/2*W,(1-v.y)/2*H]; };
const mid=sc(K.localToWorld(new THREE.Vector3(0,0.3,0)));
console.log('screen',W,H,'blade mid px',mid.map(x=>x.toFixed(0)).join(','),'near?',T.gearNearSword(mid[0],mid[1]),'60px off?',T.gearNearSword(mid[0]+60,mid[1]+60),'corner?',T.gearNearSword(5,5));
