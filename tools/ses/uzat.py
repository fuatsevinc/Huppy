# Gol sesini uzatır: model "Gooool!" yazısını kısa söylüyor. Kısa söylenmiş "Gol!" kaydının ünlüsü, sesin tınısı bozulmadan uzatılır.
#   python uzat.py tr "Gol!" "Gooool!" cikti/      (zonos3-server açık olmalı; ek paketler: pyworld, "setuptools<80")
# Çıktı uret.py ile aynı biçimdedir, al.py ile public/ses/ içine alınır.
import sys, os, json, subprocess
import numpy as np, pyworld as pw, soundfile as sf
import uret as u
HERE = os.path.dirname(os.path.abspath(__file__)); LONG = 1.05   # uzatılmış kaydın süresi, saniye
def stretch(x, sr, total=LONG):
    """Ünlünün ortasını yavaşlatır, sesi biraz yükseltip indirir: tribün sevinci."""
    x = x.astype('float64'); f0, t = pw.harvest(x, sr, f0_floor=120, f0_ceil=650, frame_period=5); sp, ap = pw.cheaptrick(x, f0, t, sr), pw.d4c(x, f0, t, sr)
    e = sp.sum(1); v = np.flatnonzero((f0 > 0) & (e > e.max() * .12))
    if len(v) < 14: return None
    run = max(np.split(v, np.flatnonzero(np.diff(v) > 1) + 1), key=len); a, b = run[0] + int(len(run) * .3), run[0] + int(len(run) * .7)   # ilk ve son ünsüz olduğu gibi kalır
    if b - a < 5: return None
    add = int(total / .005) - len(f0)
    if add < 20: return x.astype('float32')
    n = b - a + add; at = np.concatenate([np.arange(a), a + (b - a) * np.linspace(0, 1, n), np.arange(b + 1, len(f0))]); i = np.clip(np.round(at).astype(int), 0, len(f0) - 1); k = at - np.floor(at); lo, hi = np.floor(at).astype(int), np.minimum(np.floor(at).astype(int) + 1, len(f0) - 1)
    F = f0[i].copy(); base = np.median(f0[a:b][f0[a:b] > 0]); q = np.linspace(0, 1, n); lift = 1 + .13 * np.sin(np.pi * np.minimum(1, q * 1.25)) + .012 * np.sin(2 * np.pi * 5.5 * q * n * .005) * np.minimum(1, q * 3)
    F[a:a + n] = np.interp(np.arange(n), [0, n * .12, n * .88, n - 1], [f0[a] or base, base, base, f0[min(b, len(f0) - 1)] or base]) * lift; w = k[:, None]
    return pw.synthesize(F, np.exp((1 - w) * np.log(sp[lo] + 1e-16) + w * np.log(sp[hi] + 1e-16)), (1 - w) * ap[lo] + w * ap[hi], sr, 5).astype('float32')
if __name__ == '__main__':
    lang, short, text, out = sys.argv[1:5]; u._mood.now = u.EXCITED; top = (0,)
    for seed in range(1, 40):
        cuts, sr, t = u.takes(short, lang, seed)
        for c in cuts:
            if not .25 < len(c) / sr < .9 or u.match(short, u.hear(c, sr, lang), lang) < .8: continue
            y = stretch(c, sr); y = None if y is None else u.tidy(y, sr)
            if y is None: continue
            h = u.hear(y, sr, lang); p = u.match(text, h, lang)
            if p > top[0]: top = (p, y, sr, h, seed)
        if top[0] >= .99 or seed > 16 and top[0] >= .85: break
    if len(top) < 2: sys.exit(f'{lang}: olmadı')
    p, y, sr, h, seed = top; name = subprocess.run(['node', '-e', "import(process.argv[1]).then(m => console.log(m.clipName(process.argv[2])))", HERE + '/../../src/engine/clips.js', text], capture_output=True, text=True, check=True).stdout.strip()
    os.makedirs(f'{out}/{lang}', exist_ok=True); u.mp3(y, sr, f'{out}/{lang}/{name}.mp3'); sf.write(f'{out}/{lang}-gol.wav', y, sr)
    with open(f'{out}/{lang}-gol.jsonl', 'w') as f: f.write(json.dumps(dict(name=name, text=text, p=round(p, 3), heard=h, dur=round(len(y) / sr, 2)), ensure_ascii=False) + '\n')
    print(lang, text, round(p, 2), h, round(len(y) / sr, 2), 'sn, deneme', seed)
