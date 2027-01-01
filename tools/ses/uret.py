# Maskotun sesiyle cümle üretir ve ürettiğini dinleyip denetler. Kurulum ve kullanım: tools/ses/README.md
#   python uret.py sozler.json cikti/ [dil,dil] [pay/kaç]     oyun kayıtları (sozler.mjs çıktısından)
#   python uret.py --soyle tr "Merhaba, ben Huppio!" cikti.wav  tek cümle
# zonos3-server açık olmalı (varsayılan 127.0.0.1:1919). Whisper turbo klasörü: SES_ASR.
import sys, threading, os, re, io, json, time, base64, difflib, unicodedata, subprocess, urllib.request, urllib.error
import numpy as np, soundfile as sf, sherpa_onnx as so
from scipy.signal import resample_poly
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); URL = os.environ.get('SES_SUNUCU', 'http://127.0.0.1:1919'); ASR = os.environ.get('SES_ASR', '/tmp/tts/asr/sherpa-onnx-whisper-turbo')
VOICE = base64.b64encode(open(HERE + '/maskot-ses.npy', 'rb').read()).decode(); LIVELY = {'delivery.conversational': 2, 'mood.valence': 1.5}
EXCITED = {'delivery.conversational': 2, 'mood.valence': 2.8, 'mood.arousal': 2.8}; _mood = threading.local()   # sozler.mjs 'coskulu' dediyse: maç anlatır gibi, heyecanlı
TON = 1.1   # ses kimliği yetişkin sesidir; bu kadar inceltilip hızlanır, hız ayarı aynı oranda düşürülür
CODE = {'en': 'en_us', 'fr': 'fr_fr', 'pt': 'pt_br'}
# Tek kelime yalnız söyletilince model bazen uydurur: önce kısa bir cümle söyler, aradaki duraktan kesilir.
LEAD = {'tr': 'Dinle bakalım.', 'de': 'Hör mal zu.', 'en': 'Listen up.', 'fr': 'Écoute bien.', 'es': 'Escucha bien.', 'it': 'Ascolta bene.', 'nl': 'Luister goed.', 'pt': 'Escute bem.', 'vi': 'Nghe nhé.', 'ja': 'きいてね。'}
# Konuşma hızı (saniyede bayt), çocuğun rahat izleyeceği tempo. Hız verilmezse model bazen hiç konuşmadan bitiriyor.
PACE = {'tr': 16, 'de': 15.5, 'en': 14.5, 'fr': 16.5, 'es': 16, 'it': 16, 'nl': 15.5, 'pt': 16, 'vi': 19, 'ja': 23}
_rec = {}; _lock = threading.Lock()
def ear(lang):
  with _lock:
    if lang not in _rec: _rec[lang] = so.OfflineRecognizer.from_whisper(encoder=ASR + '/turbo-encoder.int8.onnx', decoder=ASR + '/turbo-decoder.int8.onnx', tokens=ASR + '/turbo-tokens.txt', language=lang, task='transcribe', num_threads=4)
    return _rec[lang]
def hear(x, sr, lang):
    z = resample_poly(x, 160, sr // 100).astype('float32'); s = ear(lang).create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(6400, 'float32'), z, np.zeros(12800, 'float32')])); ear(lang).decode_stream(s); return s.result.text
_kks = None
def flat(s, lang):
    global _kks
    s = re.sub(r'(\w)\1{2,}', r'\1', s)   # "Gooool" ile "Gol" aynı sözdür
    s = re.sub(r'\d+', lambda m: ' ' + words(int(m[0]), lang) + ' ', s)
    if lang == 'ja':
        import pykakasi; _kks = _kks or pykakasi.kakasi(); s = ''.join(p['hira'] for p in _kks.convert(s))
    if lang not in ('tr', 'vi', 'ja'): s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))   # yazıdaki aksan duyulmaz
    if lang in ('fr', 'de', 'en', 'nl'): s = re.sub('[Pp]h', 'f', s)   # yazılışı değil, okunuşu karşılaştırılır
    if lang == 'tr': s = s.replace('I', 'ı').replace('İ', 'i')
    return re.sub(r'[\W_]', '', unicodedata.normalize('NFC', s).lower())
def words(n, lang):
    if n > 10 ** 9 or (lang == 'vi' and n > 99): return ' '.join(words(int(c), lang) for c in str(n))   # dinleyicinin uydurduğu büyük sayı
    if lang == 'vi': d = 'không một hai ba bốn năm sáu bảy tám chín mười'.split(); return d[n] if n < 11 else 'mười ' + {5: 'lăm'}.get(n - 10, d[n - 10]) if n < 20 else d[n // 10] + ' mươi' + ('' if n % 10 == 0 else ' ' + {1: 'mốt', 5: 'lăm'}.get(n % 10, d[n % 10]))
    from num2words import num2words; return num2words(n, lang={'pt': 'pt_BR'}.get(lang, lang))
def match(text, heard, lang):
    a, b = flat(text, lang), flat(heard, lang); half = len(b) // 2
    if len(b) > 1.6 * len(a) and difflib.SequenceMatcher(None, b[:half], b[half:], autojunk=False).ratio() > .9: b = b[:half]   # dinleyici bazen aynı cümleyi iki kez yazar; fazla uzun kaydı score() ayrıca eler
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
def raw(text, lang, seed, pace=1):
    body = dict(text=text, language=CODE.get(lang, lang), stream=False, format='wav', seed=seed, speaker_embedding_base64=VOICE, speaker_mode='embedding', controls=getattr(_mood, 'now', LIVELY), condition_values={'speaking_rate': PACE[lang] * pace / TON, 'loudness': -19}, silence_prefill_frames=0 if seed % 3 == 0 else 3, max_tokens=60 + len(text) * (4 if lang == 'ja' else 2))
    for k in range(3):
        try: return sf.read(io.BytesIO(urllib.request.urlopen(urllib.request.Request(URL + '/v2/generate', json.dumps(body).encode(), {'Content-Type': 'application/json'}), timeout=300).read()), dtype='float32')
        except urllib.error.HTTPError as e: raise RuntimeError(e.read()[:300])
        except OSError: time.sleep(3)
    raise RuntimeError('sunucu yok')
def loud(x, sr): n = sr // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same'))[::n]; return e > max(e.max() * .025, 1e-4)
def tidy(x, sr, longest=.42):
    """Baştaki ve sondaki sessizliği atar, içerideki uzun duraklamaları kısaltır."""
    on = loud(x, sr); i = np.flatnonzero(on); n = sr // 100
    if len(i) < 12: return None
    x = x[max(0, i[0] - 8) * n:(i[-1] + 13) * n]; on = loud(x, sr); keep = np.ones(len(x), bool); c = 0
    for k, v in enumerate(list(on) + [True]):
        if not v: c += 1; continue
        if c / 100 > longest and k > c: extra = c - int(longest * 100); mid = k - c // 2; a = (mid - extra // 2) * n; keep[a:a + extra * n] = False
        c = 0
    x = x[:len(keep)][keep]; f = int(.008 * sr); x[:f] *= np.linspace(0, 1, f); x[-5 * f:] *= np.linspace(1, 0, 5 * f); r = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) if (np.abs(x) > .02).any() else .1
    x = x * (.14 / r); p = np.abs(x).max(); return x * (.95 / p) if p > .95 else x
def tails(x, sr):
    """Giriş cümlesinden sonraki kelimenin başlayabileceği yerler: en uzun üç iç durak."""
    on = loud(x, sr); i = np.flatnonzero(on); gaps = []; c = 0
    if len(i) < 20: return []
    for k in range(i[0], i[-1]):
        if on[k]:
            if c >= 7 and k - i[0] > 45 and i[-1] - k > 14: gaps.append((c, k))
            c = 0
        else: c += 1
    return [x[(k - min(c - 2, 12)) * (sr // 100):] for c, k in sorted(gaps, reverse=True)[:3]]
def is_word(t, lang): return not re.search(r'[.!?。！？,:]', t) and len(t.split()) < 4 and len(t) < (8 if lang == 'ja' else 24)
def takes(text, lang, seed, say=None):
    """Bir deneme: dinlenecek kesitler. Arada bir (kelimede her dördüncü, cümlede her üçüncü deneme) girişsiz söylenir."""
    word = is_word(text, lang) and not say; t = say or (words(int(text), lang) if text.isdigit() else text); t = re.sub(r'Huppio', {'tr': 'Huppiyo', 'ja': 'ハッピオ'}.get(lang, 'Huppio'), t); lead = seed % 4 if word else len(t) < 110 and seed % 3   # girişle söylenince ilk harf yutulmaz
    if word: t = t[0].upper() + t[1:] if lang != 'tr' or t[0] != 'i' else 'İ' + t[1:]
    end = '。' if lang == 'ja' else '.'; full = (LEAD[lang] + ' ' if lead else '') + (t if re.search(r'[.!?。！？…]$', t) else t + end)
    x, sr = raw(full, lang, seed, .85 if word else (1, .88, .78)[(seed - 1) % 3])   # tutmayan cümle biraz yavaşlatılır
    x = resample_poly(x, 100, round(100 * TON)).astype('float32'); cuts = [tidy(c, sr) for c in (tails(x, sr) if lead else [x])]
    return [c for c in cuts if c is not None and len(c) > .2 * sr], sr, t
def score(x, sr, t, lang, word):
    if x is None: return 0, ''
    h = hear(x, sr, lang); p = match(t, h, lang); n = max(3, len(flat(t, lang))) * (1.9 if lang == 'ja' else 1); d = len(x) / sr
    if word and d > .55 + n * .14 or not word and (d > 1.2 + n / 8 or d < n / 27): p *= .6   # uydurma ek ya da yutulan söz
    return p, h
def best(text, lang, say=None, tries=6, start=1):
    top = (-1, None, 0, ''); word = is_word(text, lang) and not say; good = .99 if word else .965
    for s in range(start, start + tries * (2 if word else 1)):
        try: cuts, sr, t = takes(text, lang, s, say)
        except RuntimeError as e: print(lang, text[:40], e, flush=True); continue   # tek cümle bütün işi durdurmasın
        for x in cuts:
            p, h = score(x, sr, t, lang, word)
            if p > top[0]: top = (p, x, sr, h)
            if p >= good: return top
    return top
def parted(text, lang, say=None, tries=6, start=1):
    """Tutmayan uzun yazıyı cümle cümle söyletip birleştirir. Puan en zayıf cümleninkidir."""
    top = best(text, lang, say, tries, start); parts = [q for q in re.split(r'(?<=[.!?])\s+|(?<=[。！？])', text) if q.strip()]
    if top[0] >= .9 or say or len(parts) < 2: return top
    got = [best(q, lang, None, tries + 3, start) for q in parts]; p = min(g[0] for g in got)
    if p <= top[0] or any(g[1] is None for g in got): return top
    sr = got[0][2]; rest = np.zeros(int(.3 * sr), 'float32'); return p, np.concatenate([y for g in got for y in (g[1], rest)][:-1]).astype('float32'), sr, ' '.join(g[3] for g in got)
def mp3(x, sr, path): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_xing', '1', path], input=x.astype('<f4').tobytes(), check=True)
def main():
    if sys.argv[1] == '--soyle': p, x, sr, h = best(sys.argv[3], sys.argv[2]); sf.write(sys.argv[4], x, sr); print(f'{p:.2f} {len(x)/sr:.1f} sn: {h}'); return
    data, out = json.load(open(sys.argv[1])), sys.argv[2]; langs = sys.argv[3].split(',') if len(sys.argv) > 3 else list(data); part, of = map(int, sys.argv[4].split('/')) if len(sys.argv) > 4 else (0, 1)
    for lang in langs:
        os.makedirs(f'{out}/{lang}', exist_ok=True); todo = [q for i, q in enumerate(data[lang]) if i % of == part and not os.path.exists(f'{out}/{lang}/{q["name"]}.mp3')]; note = open(f'{out}/{lang}-{part}.jsonl', 'a'); t0 = time.time()
        # Üretim ve dinleme birlikte sürer: üretilenler sırayla dinlenir, geçmeyen yeniden söyletilir.
        with ThreadPoolExecutor(int(os.environ.get('SES_IS', 3))) as pool:
            for k, (q, (p, x, sr, h)) in enumerate(zip(todo, pool.map(lambda q: setattr(_mood, 'now', EXCITED if q.get('coskulu') else LIVELY) or parted(q['text'], lang, q.get('say'), int(os.environ.get('SES_TUR', 6)), int(os.environ.get('SES_ILK', 1))), todo))):
                if x is not None: mp3(x, sr, f'{out}/{lang}/{q["name"]}.mp3'); sf.write(f'{out}/{lang}/{q["name"]}.wav', x, sr) if os.environ.get('SES_WAV') else None
                note.write(json.dumps(dict(name=q['name'], text=q['text'], p=round(p, 3), heard=h, dur=round(len(x) / sr, 2) if x is not None else 0), ensure_ascii=False) + '\n'); note.flush()
                if k % 20 == 19: print(lang, k + 1, '/', len(todo), round(time.time() - t0), 'sn', flush=True)
if __name__ == '__main__': main()
