# python3 tools/ses/al.py klasör...   Üretilen kayıtlardan denetimi geçenleri public/ses/ içine koyar, zayıfları listeler.
import json, os, re, shutil, sys, glob
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/ses'); taken = weak = 0; best = {}
for root in sys.argv[1:]:
    for f in glob.glob(root + '/**/*.jsonl', recursive=True):
        lang = os.path.basename(f).split('-')[0]
        for line in open(f):
            o = json.loads(line); src = f'{os.path.dirname(f)}/{lang}/{o["name"]}.mp3'; k = (lang, o['name'])
            if os.path.exists(src) and o['p'] > best.get(k, (0,))[0]: best[k] = (o['p'], src, o)
for (lang, name), (p, src, o) in sorted(best.items()):
    word = not re.search(r'[.!?。！？,:]', o['text']) and len(o['text']) < 24
    if p < (.6 if word else .85): weak += 1; print(lang, p, o['text'][:70], '->', o['heard'][:70]); continue
    os.makedirs(f'{D}/{lang}', exist_ok=True); shutil.copyfile(src, f'{D}/{lang}/{name}.mp3'); taken += 1
print('alındı', taken, 'zayıf', weak)
