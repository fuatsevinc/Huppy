# Sözleri maskotun çocuk robot sesiyle okur, her birini geri dinleyip en doğru okunanı seçer. Kurulum ve sıra: OKU.md
# Kullanım: python3 oku.py <sozler.json {dil: [söz]}> <çıktı> <parça> <kaç parça>
import sys,json,glob,os,re,hashlib,unicodedata,difflib,numpy as np,soundfile as sf,sherpa_onnx as s
from scipy.signal import resample_poly; from fractions import Fraction; SES=os.environ.get('SES_MODEL','/tmp/tts')
# Yeniden örnekleme sesi ve gırtlak boyunu birlikte küçültür: yetişkin sesi çocuk robot sesine döner.
def cocuk(x,sr,k=1.3):
    f=Fraction(1/k).limit_denominator(60); y=resample_poly(x,f.numerator,f.denominator).astype(np.float32)
    # hafif robot parıltısı: çok kısa gecikmeli ikinci kat
    d=int(.011*sr); z=y.copy(); z[d:]+=.16*y[:-d]
    i=np.flatnonzero(np.abs(z)>.012*np.abs(z).max()); z=z[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)]
    n=int(.008*sr); z[:n]*=np.linspace(0,1,n); z[-n*3:]*=np.linspace(1,0,n*3)
    return z/np.abs(z).max()*.9
src,out,a,m=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); os.makedirs(out,exist_ok=True)
d=glob.glob(SES+'/m/*/')[0]; w=glob.glob(SES+'/asr/*/')[0]
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'),num_threads=1)))
R={}
def asr(l):
    if l not in R: R.clear(); R[l]=s.OfflineRecognizer.from_whisper(encoder=w+'small-encoder.int8.onnx',decoder=w+'small-decoder.int8.onnx',tokens=w+'small-tokens.txt',language=l,task='transcribe',num_threads=1)
    return R[l]
def n(x): return re.sub(r'[\W_]+','',unicodedata.normalize('NFKC',x.replace('İ','i').lower()).replace('̇',''))
L=[(l,x) for l,v in json.load(open(src)).items() for x in v][a::m]
for l,x in L:
    k=l+'-'+hashlib.md5(x.encode()).hexdigest()[:10]
    if os.path.exists(f'{out}/{k}.json'): continue
    best=None
    for sp,st in ((.8,12),(.72,14),(.86,16),(.66,16)):
        g=s.GenerationConfig(); g.sid=1; g.speed=sp; g.num_steps=st; g.extra={'lang':l}
        r=t.generate(x,g); y=np.array(r.samples,dtype=np.float32)
        q=asr(l); z=q.create_stream(); z.accept_waveform(r.sample_rate,y); q.decode_stream(z); h=z.result.text
        v=difflib.SequenceMatcher(None,n(x),n(h)).ratio()
        if best is None or v>best[0]: best=(v,h,y,r.sample_rate)
        if v>=.93: break
    c=cocuk(best[2],best[3]); sf.write(f'{out}/{k}.wav',c,best[3]); json.dump({'l':l,'s':x,'v':round(best[0],2),'h':best[1],'d':round(len(c)/best[3],2)},open(f'{out}/{k}.json','w'),ensure_ascii=False)
