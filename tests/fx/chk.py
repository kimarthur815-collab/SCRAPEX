# 게임 파일의 <script> 덩어리를 뽑아 node --check 로 문법 확인 (모듈은 .mjs로)
import re, subprocess, sys
src=open(sys.argv[1] if len(sys.argv)>1 else '/home/claude/robot/robot.html',encoding='utf-8').read()
ok=True
for i,m in enumerate(re.finditer(r'<script([^>]*)>(.*?)</script>',src,re.S)):
    attrs,body=m.group(1),m.group(2)
    if 'importmap' in attrs or not body.strip(): continue
    ext='.mjs' if 'module' in attrs else '.js'; fn=f'/tmp/chk_{i}{ext}'; open(fn,'w',encoding='utf-8').write(body)
    r=subprocess.run(['node','--check',fn],capture_output=True,text=True)
    print(f'script {i} {attrs.strip() or "(plain)"} {len(body)}자:', 'OK' if r.returncode==0 else 'ERROR\n'+r.stderr[:1500]); ok=ok and r.returncode==0
sys.exit(0 if ok else 1)
