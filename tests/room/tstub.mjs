// 트리포 몸 파일을 디스크에서 읽게 (fetch · 텍스처)
import fs from 'fs';
const ROOT='/home/claude/scrapex/';
globalThis.fetch=async u=>{ const p=ROOT+u; const ok=fs.existsSync(p); const b=ok?fs.readFileSync(p):null;
  return {ok, status:ok?200:404, url:u, json:async()=>JSON.parse(b.toString()), arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}; };
const T=await import('/home/claude/robot/node_modules/three/build/three.module.js');
const rgba=new Uint8Array(fs.readFileSync('/home/claude/tprep/col2048.rgba'));
globalThis.window=globalThis.window||globalThis;
window.__tripoTex=async u=>u.includes('col')?new T.DataTexture(rgba,2048,2048):new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);
