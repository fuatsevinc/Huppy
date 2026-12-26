# Hazır sözleri tek dosyada toplar: public/ses/taraftar/<dil>.bin. Biçimi src/engine/voice.js açar.
# Kullanım: python3 tools/ses/paketle.py <okunan sözlerin klasörü>   (klasörü tools/ses/oku.py üretir; ffmpeg gerekir)
import glob, json, os, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'ses', 'taraftar')
os.makedirs(out, exist_ok=True)
def mp3(f):
    # Bütün sözler aynı gürlükte duyulsun; tek kanal, 24 kHz, 40 kbit konuşmaya yeter ve telefona az veri iner.
    return subprocess.run(['ffmpeg', '-v', 'error', '-i', f[:-5] + '.wav', '-af', 'highpass=f=110,acompressor=threshold=-20dB:ratio=3:attack=4:release=90,loudnorm=I=-15:TP=-1.5:LRA=7', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], check=True, capture_output=True).stdout
langs = {}
files = sorted(glob.glob(src + '/*.json'))
with ThreadPoolExecutor(4) as pool:
    for f, data in zip(files, pool.map(mp3, files)):
        j = json.load(open(f)); langs.setdefault(j['l'], []).append((j['s'], data, j['d']))
for l, clips in langs.items():
    head = json.dumps([[s, len(d), t] for s, d, t in clips], ensure_ascii=False, separators=(',', ':')).encode()
    with open(f'{out}/{l}.bin', 'wb') as o: o.write(struct.pack('<I', len(head)) + head + b''.join(d for _, d, _ in clips))
    print(l, len(clips), 'söz', round(sum(t for *_, t in clips)), 'sn', os.path.getsize(f'{out}/{l}.bin') // 1024, 'KB')
