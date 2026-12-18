import './stub.mjs'; import {patch} from './canvas2d.mjs'; patch(document.createElement('canvas').constructor);
import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T; T.setRender(false); const dt=1/60; for(let i=0;i<20;i++) T.frame(dt);
T.GAME.prepAuto=false; T.startMatch('normal'); for(let i=0;i<20;i++) T.frame(dt);
console.log('state',T.GAME.state,'gear',T.GEAR.on);
T.gearSelect('head'); T.gearTab('skill'); T.gearTab('part'); T.gearTab('skill'); T.gearSelect(null); T.gearStart(); for(let i=0;i<30;i++) T.frame(dt);
console.log('after start',T.GAME.state,'OK');
