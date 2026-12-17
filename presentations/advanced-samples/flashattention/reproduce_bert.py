#!/usr/bin/env python3
from pathlib import Path
import hashlib, json, math, re, struct, sys
import numpy as np
P=Path(sys.argv[1]); dest=Path(sys.argv[2])
b=(P/'model.safetensors').read_bytes()
assert hashlib.sha256(b).hexdigest()=='7fb69ad9f6866d8983183c930e33828f326470bf6ad8bbb2ad4ed957a92e9414'
n=struct.unpack('<Q',b[:8])[0]
hd=json.loads(b[8:8+n]); voc={k:i for i,k in enumerate((P/'vocab.txt').read_text().splitlines())}
def W(k):
 t=hd['bert.'+k]; a,c=t['data_offsets']; assert t['dtype']=='F32'
 return np.frombuffer(b,dtype='<f4',count=(c-a)//4,offset=8+n+a).reshape(t['shape']).astype(np.float64)
def tok(text):
 r=['[CLS]']
 for word in re.findall(r"\w+|[^\w\s]",text.lower()):
  suff=''
  while word:
   p=next((word[:i] for i in range(len(word),0,-1) if suff+word[:i] in voc),None)
   assert p,word
   r.append(suff+p); word=word[len(p):]; suff='##'
 return r+['[SEP]']
def trace(sentence,query,head):
 tokens=tok(sentence); ids=[voc[t] for t in tokens]; j=tokens.index(query)
 h=W('embeddings.word_embeddings.weight')[ids]+W('embeddings.position_embeddings.weight')[:len(tokens)]+W('embeddings.token_type_embeddings.weight')[0]
 c=h-h.mean(-1,keepdims=True); h=c/np.sqrt((c*c).mean(-1,keepdims=True)+1e-12)
 h=h*W('embeddings.LayerNorm.weight')+W('embeddings.LayerNorm.bias')
 def vec(w):
  k='encoder.layer.0.attention.self.'+w
  return (np.einsum('ij,kj->ik',h,W(k+'.weight'))+W(k+'.bias'))[:,64*head:64*(head+1)]
 q,k,v=map(vec,['query','key','value'])
 s=np.einsum('ij,kj->ik',q,k)/8
 p=np.exp(s-s.max(-1,keepdims=True)); p/=p.sum(-1,keepdims=True)
 o=np.einsum('j,jk->k',p[j],v); assert np.isfinite(o).all()
 return dict(tokens=tokens,sentence=sentence,ids=ids,query=query,queryIndex=j,head=head,scores=s.tolist(),probabilities=p.tolist(),values=v.tolist(),output=o.tolist())
r=[trace('The telescope found no planet at the center of the bright ring. A narrow shadow moved across the detector as the mirror turned.','shadow',0),trace('The train crossed the river before dawn while rain blurred the lights on the platform. After sunrise the same bridge was empty.','bridge',1)]
dest.write_text('globalThis.BertTrace = '+json.dumps(r,separators=(',',':'),allow_nan=False)+';\n')
for a in r: print(a['query'],len(a['tokens']),a['output'][1])

