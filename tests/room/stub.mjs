// 브라우저 없이 게임 모듈을 돌리기 위한 최소 가짜 DOM
const noop=()=>{};
const P=()=>new Proxy(function(){},{get:(t,k)=>{ if(k===Symbol.toPrimitive) return ()=>0; if(k==='then') return undefined; if(k in t) return t[k]; return P(); }, apply:()=>P(), construct:()=>P(), set:()=>true});
function ctx2d(c){ return new Proxy({canvas:c},{get:(t,k)=>{ if(k in t) return t[k]; if(k==='createImageData'||k==='getImageData') return (w,h)=>({width:w.width||w,height:h||w.height,data:new Uint8ClampedArray((w.width||w)*(h||w.height)*4)}); if(k==='measureText') return ()=>({width:10}); if(k.startsWith('create')) return ()=>({addColorStop:noop}); return noop; }, set:(t,k,v)=>{t[k]=v;return true;}}); }
class El{ constructor(tag='div'){ this.tagName=tag.toUpperCase(); this.style={setProperty:noop}; this.classList={add:noop,remove:noop,toggle:noop,contains:()=>false}; this.dataset={}; this.children=[]; this.width=300; this.height=150; this.textContent=''; this.innerHTML=''; this.value='0'; }
  getContext(k){ return k==='2d'?ctx2d(this):null; } addEventListener(){} removeEventListener(){} appendChild(c){this.children.push(c);return c;} append(){} prepend(){} remove(){} insertBefore(){} setAttribute(){} getAttribute(){return null;} removeAttribute(){} querySelector(){return new El();} querySelectorAll(){return [];} getBoundingClientRect(){return {left:0,top:0,width:800,height:600,right:800,bottom:600};} focus(){} blur(){} click(){} setPointerCapture(){} releasePointerCapture(){} requestPointerLock(){} toDataURL(){return '';} closest(){return null;} contains(){return false;} animate(){return {finished:Promise.resolve()};} get clientWidth(){return 800;} get clientHeight(){return 600;} get offsetWidth(){return 800;} get offsetHeight(){return 600;} }
const body=new El('body'), docEl=new El('html');
globalThis.window=globalThis; globalThis.self=globalThis;
globalThis.document={ body, documentElement:docEl, head:new El('head'), getElementById:()=>new El(), createElement:t=>new El(t), createElementNS:(n,t)=>new El(t), querySelector:()=>new El(), querySelectorAll:()=>[], addEventListener:noop, removeEventListener:noop, fonts:{ready:Promise.resolve(),load:()=>Promise.resolve(),add:noop}, hidden:false, pointerLockElement:null, exitPointerLock:noop, fullscreenEnabled:false, visibilityState:'visible' };
globalThis.addEventListener=noop; globalThis.removeEventListener=noop;
globalThis.matchMedia=()=>({matches:false,addEventListener:noop,addListener:noop});
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'node',maxTouchPoints:0,vibrate:noop},configurable:true});
globalThis.localStorage={getItem:()=>null,setItem:noop,removeItem:noop};
globalThis.innerWidth=800; globalThis.innerHeight=600; globalThis.devicePixelRatio=1;
globalThis.requestAnimationFrame=()=>0; globalThis.cancelAnimationFrame=noop;
globalThis.location={search:'?test',href:'file:///x',hash:''};
globalThis.history={replaceState:noop};
globalThis.screen={orientation:{lock:()=>Promise.reject(),addEventListener:noop}};
globalThis.Image=class{ set src(v){} addEventListener(){} };
globalThis.ResizeObserver=class{observe(){}};
globalThis.visualViewport={addEventListener:noop,width:800,height:600};
globalThis.getComputedStyle=()=>({getPropertyValue:()=>'0'});
globalThis.FontFace=class{ load(){return Promise.resolve(this);} };
export const STUBP=P;
