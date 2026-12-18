import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, ROOM=globalThis.G.ROOM; T.setRender(false);
const dt=1/60; for(let i=0;i<30;i++) T.frame(dt);
T.setView&&T.setView('play'); T.ctl.yaw=0; T.robot.motion.p.set(0,0,-9.3); for(let i=0;i<60;i++) T.frame(dt);
const cam=T.camera||globalThis.G.camera; console.log('robot', T.robot.motion.p.toArray().map(v=>v.toFixed(2)), 'cam', cam?cam.position.toArray().map(v=>v.toFixed(2)):'none', cam?ROOM.out(cam.position).toFixed(2):'');
