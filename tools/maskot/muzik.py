# Tanıtım videosunun müziği ve sesleri. Hepsi burada hesaplanır; kayıt, örnek ses ya da hazır ezgi kullanılmaz.
# python3 muzik.py <oyun klasörü> <çıktı.wav>
import json, sys, wave
import numpy as np
OYUN, OUT = sys.argv[1:3]; SR = 48000; N = SR * 60; rng = np.random.default_rng(3); mus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32); duck = np.ones(N, np.float32)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR), dtype=np.float32) / SR
def put(bus, s, t, v=1., pan=0.):
    i = int(round(t * SR)); s = s[:max(0, N - i)]
    if i < 0 or not len(s): return
    bus[i:i + len(s), 0] += s * v * np.cos((pan + 1) * np.pi / 4) * 1.2; bus[i:i + len(s), 1] += s * v * np.sin((pan + 1) * np.pi / 4) * 1.2
def fade(s, a=.004, r=.02):
    n, m = int(a * SR), int(r * SR); s = s.copy(); s[:n] *= np.linspace(0, 1, n); s[-m:] *= np.linspace(1, 0, m); return s
def filt(s, lo=None, hi=None):
    F = np.fft.rfft(s); f = np.fft.rfftfreq(len(s), 1 / SR); g = np.ones_like(f)
    if lo: g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(F * g, len(s)).astype(np.float32)
noise = lambda d: rng.standard_normal(int(d * SR)).astype(np.float32)
memo = {}
def cached(f):
    def g(*a):
        k = (f.__name__, *a)
        if k not in memo: memo[k] = f(*a)
        return memo[k]
    return g
@cached
def marimba(m, d=.5): t = T(d); f = hz(m); return fade(np.sin(2*np.pi*f*t) * np.exp(-t*7) + .3*np.sin(2*np.pi*f*3.93*t) * np.exp(-t*22) + .08*np.sin(2*np.pi*f*9.6*t) * np.exp(-t*50))
@cached
def bell(m, d=1.6): t = T(d); f = hz(m); return fade(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k, a, q in [(1, .7, 3), (2, .35, 4), (3.01, .16, 7), (5.4, .1, 12)]))
@cached
def lead(m, d):
    t = T(d); f = hz(m); v = 1 + .004*np.sin(2*np.pi*5.5*t)*np.minimum(1, t*4); ph = 2*np.pi*f*np.cumsum(v)/SR; s = sum(np.sin(ph*k)/k*(.9 if k % 2 else .35) for k in range(1, 8)); return fade(filt(s, None, 3800) * (.55 + .45*np.exp(-t*6)), .008, .05)
@cached
def pad(ch, d):
    t = T(d); s = np.zeros_like(t)
    for m in ch:
        for c in (-.06, .05): s += sum(np.sin(2*np.pi*hz(m + c)*k*t + k)/k**1.4 for k in range(1, 6))
    return fade(filt(s, 150, 2400), .12, .25) / len(ch)
@cached
def bass(m, d): t = T(d); f = hz(m); return fade((np.sin(2*np.pi*f*t) + .5*np.sin(4*np.pi*f*t) + .22*np.sin(6*np.pi*f*t)) * (.45 + .55*np.exp(-t*7)), .005, .04)
@cached
def kick(): t = T(.32); return fade(np.sin(2*np.pi*(46*t + 118*(1 - np.exp(-t*34))/34)) * np.exp(-t*9.5), .001)
@cached
def clap(): t = T(.26); n = filt(noise(.26), 900, 6500); return fade(n * (np.exp(-t*20) + .7*np.exp(-np.abs(t - .012)*300)) * .55, .001)
@cached
def hat(o): t = T(.22 if o else .06); return fade(filt(noise(len(t)/SR), 7500) * np.exp(-t*(16 if o else 70)) * .5, .001, .01)
@cached
def crash(): t = T(2.2); return fade(filt(noise(2.2), 4000) * np.exp(-t*2.1) * .5, .002, .2)
def whoosh(d=.55, lo=350, hi=5200):
    t = T(d); k = t/d; o = np.zeros_like(t)
    for i in range(8): c = lo * (hi/lo) ** (i/7); o += filt(rng.standard_normal(len(t)).astype(np.float32), c*.8, c*1.25) * np.exp(-((k - (.12 + .1*i)) / .13) ** 2)
    return fade(o * .8, .02, .05)
def gliss(f0, f1, d, q=3): t = T(d); return fade(np.sin(2*np.pi*np.cumsum(f0 * (f1/f0) ** (t/d))/SR) * np.exp(-t*q), .004, .03)
def chirp(seed, n=4, base=78):   # robotun konuşması: kısa, kayan notalar
    r = np.random.default_rng(seed); o = np.zeros(int(SR * (n*.1 + .2)), np.float32)
    for i in range(n):
        d = .085 + .03*r.random(); t = T(d); f0 = hz(base + r.integers(-4, 9)); f1 = f0 * 2 ** (r.integers(-4, 7)/12); ph = 2*np.pi*np.cumsum(f0 + (f1 - f0) * (t/d))/SR; s = fade((np.sin(ph) + .28*np.sin(2*ph) + .16*np.sin(3*ph)) * (1 + .3*np.sin(2*np.pi*34*t)), .008, .02); j = int(i*.1*SR); o[j:j + len(s)] += s
    return o * .5

# ---- müzik: 120 vuruş, do majör, 30 ölçü
B = .5; CH = {'C': (60, 64, 67), 'G': (59, 62, 67), 'Am': (60, 64, 69), 'F': (60, 65, 69), 'Em': (59, 64, 67), 'Dm': (62, 65, 69)}; ROOT = {'C': 36, 'G': 43, 'Am': 45, 'F': 41, 'Em': 40, 'Dm': 38}
prog = ['C', 'F', 'C', 'F', 'G', 'G'] + ['C', 'G', 'Am', 'F'] * 5 + ['C', 'G', 'F', 'C']     # 30 ölçü
A1 = [(0, 76, 1), (1, 79, .5), (1.5, 76, .5), (2, 74, 1), (3, 72, .5), (3.5, 74, .5)], [(0, 74, 1), (1, 79, .5), (1.5, 74, .5), (2, 71, 1.5)], [(0, 72, 1), (1, 76, .5), (1.5, 72, .5), (2, 81, 1), (3, 79, .5), (3.5, 76, .5)], [(0, 77, 1), (1, 76, .5), (1.5, 74, .5), (2, 72, 1), (3, 74, 1)]
A2 = [(0, 79, .5), (.5, 79, .5), (1, 84, 1), (2, 83, .5), (2.5, 79, .5), (3, 76, 1)], [(0, 79, .5), (.5, 81, .5), (1, 83, 1), (2, 79, 1), (3, 74, 1)], [(0, 81, .5), (.5, 81, .5), (1, 84, 1), (2, 81, .5), (2.5, 79, .5), (3, 76, 1)], [(0, 77, .5), (.5, 79, .5), (1, 81, 1), (2, 79, 1), (3, 74, 1)]
for b in range(30):
    t0 = b*2.; c = prog[b]; ch = CH[c]; full = 6 <= b < 11 or 14 <= b < 22 or 24 <= b < 28; soft = b in (22, 23); drumsolo = 11 <= b < 14
    if b < 1:
        for i, m in enumerate((72, 67, 76, 67)): put(mus, bell(m), t0 + i*.5, .16, (-1)**i*.4)
        put(mus, pad(ch, 2.2), t0, .10); continue
    if b == 29: continue
    put(mus, pad(tuple(m for m in ch), 2.1), t0, .11 if full else .15)
    arp = [0, 1, 2, 1, 0, 2, 1, 2]
    if b >= 1 and not drumsolo:
        for i in range(8): put(mus, marimba(ch[arp[i]] + 12), t0 + i*.25, (.2 if full else .28) * (1 if i % 2 == 0 else .7), .35*(-1)**i)
    if b >= 3:
        for i, l in ((0, .45), (.75, .2), (1, .4), (1.5, .4)): put(mus, bass(ROOT[c] + (12 if i == 1.5 and full else 0), l), t0 + i, .42 if not drumsolo else .34)
    if full or b in (28,):
        for i in range(4): put(mus, kick(), t0 + i*.5, .75)
        for i in (1, 3): put(mus, clap(), t0 + i*.5, .5)
        for i in range(8): put(mus, hat(i % 2 == 1 and i in (3, 7)), t0 + i*.25, .34 if i % 2 else .2, .2)
    elif b in (3, 4) or soft:
        for i in range(8): put(mus, hat(False), t0 + i*.25, .26 if i % 2 else .14, .2)
        for i in (0, 2): put(mus, kick(), t0 + i*.5, .5)
    if b == 4:
        for i in range(8): put(mus, clap(), t0 + i*.25, .1 + .04*i)
    if b == 5:
        for i in range(4): put(mus, kick(), t0 + i*.5, .8)
        for i, m in enumerate((67, 71, 74, 79)): put(mus, lead(m, .4 if i < 3 else .6), t0 + i*.25, .2)
        for i in range(8): put(mus, clap(), t0 + 1 + i*.125, .12 + .05*i)
    if full or soft or b == 28:
        for o, m, d in (A2 if 14 <= b < 18 or 24 <= b < 28 else A1)[(b - 6) % 4 if b < 14 else (b - 14) % 4 if b < 22 else (b - 22) % 4 if b < 24 else (b - 24) % 4]:
            if soft: put(mus, bell(m + 12, 1.2), t0 + o*B, .15, .1)
            elif b < 28: put(mus, lead(m, d*B*.92), t0 + o*B, .155, -.08); put(mus, bell(m + 12, .9), t0 + o*B, .07, .25)
for t in (12, 28, 48, 55.5): put(mus, crash(), t, .32)
for i, m in enumerate((72, 76, 79, 84, 88)): put(mus, bell(m, 2.4), 57.75 + i*.0625, .2, -.4 + .2*i)
put(mus, pad((48, 60, 64, 67, 72), 2.), 58, .3); put(mus, bass(36, 1.6), 58, .5); put(mus, kick(), 58, .8); put(mus, crash(), 58, .28)

# ---- sesler
CUT = [0, 6, 10, 12, 18, 22, 28, 32, 36, 40, 44, 48, 50.5, 53, 55.5]
for c in CUT[1:]: put(fx, whoosh(), c - .28, .42)
put(fx, gliss(180, 1500, .5, 1), 1.9, .2); put(fx, bell(84), 2.35, .22); put(fx, bell(91), 2.5, .2)
def say(t, seed, n=4, base=78, v=.34): put(fx, chirp(seed, n, base), t, v, -.15); a, b = int((t - .03)*SR), int((t + n*.1 + .12)*SR); duck[a:b] = np.minimum(duck[a:b], .62)
say(2.65, 1, 2, 82); say(3.55, 2, 4, 79); say(6.2, 3, 5, 76); say(8.2, 4, 4, 80); say(10.1, 5, 5, 83); say(28.4, 6, 3); say(32.4, 7, 3); say(36.4, 8, 3); say(40.3, 9, 2, 84); say(44.3, 10, 5, 77); say(48.2, 11, 4, 82); say(53.3, 12, 5, 77); say(56, 13, 5, 82)
for i in range(10): put(fx, marimba(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i], .4), 50.62 + i*.085, .26, (-1)**(i + 1)*.5)
put(fx, gliss(300, 120, .22, 6), 6.8, .3)
for i in range(7): put(fx, marimba(79 + i*2, .25), 8.45 + i*.1, .16, .3)
put(fx, bell(88), 53.55, .2)
def pop(v): t = T(.13); return fade(np.sin(2*np.pi*np.cumsum(1500*np.exp(-t*38) + 260)/SR) * np.exp(-t*34) + filt(noise(.13), 1500) * np.exp(-t*80) * .7, .001)
def slc(v): t = T(.2); return fade(filt(noise(.2), 2500, 9000) * np.exp(-((t - .05)/.045)**2) + np.sin(2*np.pi*np.cumsum(420*np.exp(-t*12) + 120)/SR) * np.exp(-t*22) * .5, .002)
GAME = {'pop': (pop, .5), 'slice': (slc, .55), 'catch': (lambda v: np.concatenate([marimba(84, .07), marimba(88, .35)]), .32), 'star': (lambda v: np.concatenate([bell(m, .09) for m in (79, 84, 88)] + [bell(91, 1.)]), .26), 'level': (lambda v: np.concatenate([marimba(m, .08) for m in (76, 79)] + [marimba(84, .5)]), .3), 'tick': (lambda v: marimba(81, .12), .22), 'bounce': (lambda v: gliss(260, 520, .12, 12), .35)}
def dr(n):
    t = T(.5); tone = lambda a, b, q: np.sin(2*np.pi*np.cumsum(b + (a - b)*np.exp(-t*24))/SR) * np.exp(-t*q)
    return fade({'kick': tone(170, 46, 9) * 1.3, 'snare': tone(230, 170, 22) * .5 + filt(noise(.5), 1300) * np.exp(-t*17) * .6, 'tom2': tone(210, 105, 10), 'tom1': tone(260, 140, 11), 'floor': tone(150, 70, 8)}.get(n, filt(noise(.5), 6000) * np.exp(-t*12) * .5), .001)
kay = json.load(open(f'{OYUN}/kayma.json'))
for g, a, b in (('pop', 12, 18), ('slice', 18, 22), ('drums', 22, 28), ('keeper', 28, 32), ('seek', 32, 36), ('trace', 36, 40), ('slime', 40, 44)):
    for h in json.load(open(f'{OYUN}/{g}/ses.json')):
        t = a + h[0] - kay.get(g, 0)
        if not a <= t < b - .1: continue
        if g == 'drums': put(fx, dr(h[1]), t, .62, {'snare': -.4, 'tom2': .4}.get(h[1], 0))
        elif h[1] in GAME: f, v = GAME[h[1]]; put(fx, f(h[2] if len(h) > 2 else 1), t, v, rng.uniform(-.4, .4))
for i in range(14): put(fx, marimba(72 + [0, 2, 4, 7, 9][i % 5] + 12*(i // 5 % 2), .3), 36.3 + i*.21, .15, .3)
def squish(k): t = T(.24); f = np.where(t < .1, 420*k*np.exp(-t*15), 95*k*np.exp((t - .1)*10)); return fade(np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*9) + filt(noise(.24), 300, 1600) * np.exp(-((t - .1)/.05)**2) * .35, .006, .04)
for i in range(6): put(fx, squish(.7 + .15*(i % 3)), 40.6 + i*.5, .42, .2*(-1)**i)
for i in range(4): put(fx, marimba(81, .12), 44.5 + i*.45*2/2, .16, -.3)
# bateride kendi sesimiz öne çıksın; konuşurken müzik kısılsın
duck[int(22*SR):int(28*SR)] *= .8; k = int(.05*SR); duck = np.convolve(duck, np.ones(k)/k, 'same')
# küçük oda yankısı
def reverb(x, wet):
    n = int(1.1*SR); t = np.arange(n)/SR; o = np.zeros_like(x); L = 1
    while L < len(x) + n: L *= 2
    for c in (0, 1): ir = rng.standard_normal(n)*np.exp(-t*6.5); ir[:int(.012*SR)] = 0; ir /= np.sqrt((ir**2).sum()); o[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], L)*np.fft.rfft(ir, L), L)[:len(x)]
    return x + wet*o
mix = reverb(mus * duck[:, None], .16)*.8 + reverb(fx, .12); mix -= mix.mean(0); mix = np.tanh(mix * 1.15); mix *= .89 / np.abs(mix).max(); e = int(.5*SR); mix[-e:] *= np.linspace(1, 0, e)[:, None]
w = wave.open(OUT, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close(); print('tamam', np.sqrt((mix**2).mean()))
