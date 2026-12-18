import sys,json
from PIL import Image
for f in sys.argv[1:]:
    m=json.load(open(f+'.json')); Image.frombytes('RGB',(m['W'],m['H']),open(f+'.rgb','rb').read()).save(f+'.png')
