import json,struct,io,numpy as np
from PIL import Image
def load(path):
    b=open(path,'rb').read()
    L=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+L])
    o=20+L; BL=struct.unpack('<I',b[o:o+4])[0]; bin_=b[o+8:o+8+BL]
    CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}
    NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0); n=a['count']*NC[a['type']]
        dt=CT[a['componentType']]; stride=bv.get('byteStride')
        arr=np.frombuffer(bin_,dtype=dt,count=n,offset=off) if not stride else None
        return arr.reshape(a['count'],NC[a['type']]).astype(np.float64 if dt==np.float32 else np.int64)
    def img(i):
        im=j['images'][i]; bv=j['bufferViews'][im['bufferView']]
        return Image.open(io.BytesIO(bin_[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')
    return j,acc,img
