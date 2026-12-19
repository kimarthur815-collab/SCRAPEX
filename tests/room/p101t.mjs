import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T; T.setRender(false); const dt=1/60;
for(let i=0;i<12;i++) T.frame(dt); T.GAME.prepAuto=true; T.startMatch('hard'); for(let i=0;i<12;i++) T.frame(dt);
T.OWN.pl.add('turbine'); T.resetAll(); for(let i=0;i<600&&T.GAME.state!=='fight';i++) T.frame(dt); console.log('state',T.GAME.state);
const r=T.robot, m=r.motion, C=globalThis.G.CTL; C.live=true; console.log('has',[...r.parts], 'CTL', !!C, C&&C.live);
const y0=m.yaw; const Q=new T.THREE.Quaternion(), E=new T.THREE.Euler();
function chestYaw(){ r.nodes.chest.getWorldQuaternion(Q); E.setFromQuaternion(Q,'YXZ'); return E.y; }
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
for(const add of [1.0,2.0,3.0]){ C.yaw=y0+add; for(let i=0;i<60;i++) T.frame(dt);
  console.log('aim +'+add,'body yaw moved',wrap(m.yaw-y0).toFixed(2),'chest vs aim',wrap(chestYaw()-C.yaw).toFixed(2)); }
T.keys.add('KeyW'); for(let i=0;i<90;i++) T.frame(dt); T.keys.delete('KeyW');
console.log('after walk 1.5s body vs aim',wrap(m.yaw-C.yaw).toFixed(2),'chest vs aim',wrap(chestYaw()-C.yaw).toFixed(2));
console.log('mode',T.GAME.mode,'state',T.GAME.state,'aimYaw-yaw',wrap(m.aimYaw-m.yaw).toFixed(2),'spine y',r.nodes.spine.rotation.y.toFixed(2),'twist', m.twist&&m.twist.v);
C.yaw=m.yaw+2.5; for(let i=0;i<40;i++) T.frame(dt);
console.log('aim+2.5 → aimYaw-yaw',wrap(m.aimYaw-m.yaw).toFixed(2),'spine y',r.nodes.spine.rotation.y.toFixed(2),'chest vs aim',wrap(chestYaw()-C.yaw).toFixed(2));
