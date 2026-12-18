import './stub.mjs'; import './tstub.mjs';
await import('./game.mjs');
const T=globalThis.__T, ROOM=globalThis.G.ROOM; T.setRender(false);
const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(1); T.startMatch('hard'); run(0.5); if(T.GAME.state==='prep') T.gearStart(); T.aiPlayer('hard');
let worst=-9, bw=-9; for(let k=0;k<40*60;k++){ T.frame(dt); for(const R of [T.robot,T.dummy]) if(R) worst=Math.max(worst,ROOM.out(R.motion.p)); }
console.log('robot max out', worst.toFixed(3), 'pos', T.robot.motion.p.x.toFixed(2), T.robot.motion.p.z.toFixed(2));
T.robot.motion.p.set(30,0,30); T.frame(dt); console.log('after teleport', T.robot.motion.p.x.toFixed(2), T.robot.motion.p.z.toFixed(2), ROOM.out(T.robot.motion.p).toFixed(3));
