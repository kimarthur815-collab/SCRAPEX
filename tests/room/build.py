# index.html의 모듈 스크립트를 node에서 돌릴 수 있게 뽑음: three 경로 바꾸고, 렌더러·PMREM·컴포저는 가짜로, 끝에 안쪽 이름들을 globalThis.G로 내보냄
import re,sys
src=open(sys.argv[1],encoding='utf-8').read()
m=[m for m in re.finditer(r'<script([^>]*)>(.*?)</script>',src,re.S) if 'module' in m.group(1)][0]
js=m.group(2)
T='/home/claude/robot/node_modules/three'
js=js.replace("from 'three';",f"from '{T}/build/three.module.js';")
js=re.sub(r"from 'three/addons/([^']+)'",lambda mm:f"from '{T}/examples/jsm/{mm.group(1)}'",js)
js="import {STUBP} from '/home/claude/harness/stub.mjs';\n"+js
js=js.replace("new THREE.WebGLRenderer(","STUBP(")
js=js.replace("new THREE.PMREMGenerator(renderer)","STUBP()")
js=re.sub(r"new (EffectComposer|RenderPass|UnrealBloomPass|OutputPass)\(","STUBP(",js)
exports=sys.argv[3].split(',') if len(sys.argv)>3 else []
js+="\n;globalThis.G={"+",".join(f"{e}:(typeof {e}!=='undefined'?{e}:undefined)" for e in exports)+"};\n"
open(sys.argv[2],'w',encoding='utf-8').write(js)
