# Şehir ve köyler: ad, yer, ülke, bölge. Çıktı <klasör>/yerler.parquet. Kullanım: python3 tools/dunya/yerler.py <klasör>
import sys, unicodedata, numpy as np, pyarrow as pa, pyarrow.parquet as pq, duckdb
from unidecode import unidecode
D = sys.argv[1]; c = duckdb.connect()
R = c.execute(f"""select names.primary, names.common['en'], coalesce(names.common['ja-Latn'],names.common['zh-Latn-pinyin'],names.common['ko-Latn'],names.common['sr-Latn'],names.common['uk-Latn'],names.common['ar-Latn']), class, country, region, coalesce(population,0), coalesce(cartography.prominence,0), (bbox.xmin+bbox.xmax)/2, (bbox.ymin+bbox.ymax)/2
  from '{D}/div.parquet' where subtype='locality' and class in ('city','town','village') and names.primary is not null""").fetchall()
regs = dict(c.execute(f"select region, any_value(coalesce(case when regexp_matches(names.primary,'^[\\x00-\\x{{24F}}\\x{{1E00}}-\\x{{1EFF}}’ʻ‘–]+$') then names.primary end, names.common['en'], names.primary)) from '{D}/div.parquet' where subtype='region' and region is not null group by 1").fetchall())
def script(s):   # adın yazısı: ilk harfine bakılır
    for ch in s:
        if ch.isalpha(): return unicodedata.name(ch, '?').split()[0]
    return 'LATIN'
def tidy(s): return ' '.join(s.replace('\t', ' ').replace('\n', ' ').split())
out = []; GOOD = {'CYRILLIC', 'GREEK', 'HANGUL', 'GEORGIAN', 'ARMENIAN'}
for n, en, lat, cl, co, rg, pop, pr, x, y in R:
    n = tidy(n); s = script(n); ask = 1; name = n
    if s != 'LATIN':
        alt = next((tidy(v) for v in (en, lat) if v and script(v) == 'LATIN' and any(ch.isalpha() for ch in v)), None)
        if alt: name = alt
        elif s in GOOD or s == 'CJK' and co in ('CN', 'TW', 'HK', 'MO'): name = ' '.join(unidecode(n.split(' / ')[0]).replace("'", '').split()); name = (''.join(name.split()).capitalize() if s == 'CJK' else name.title())
        else: ask = 0
    for sep in (' / ', ';', ' - '):   # iki dilli adların ilki
        if sep in name and len(name) > 22: name = name.split(sep)[0].strip()
    if len(name) > 34 or len(name) < 2 or any(ch.isdigit() for ch in name): ask = 0
    if not name: continue
    out.append((name[:48], {'city': 0, 'town': 1, 'village': 2}[cl], ask, co or '', regs.get(rg, ''), int(pop), int(pr), x, y))
cols = list(zip(*out)); T = pa.table({k: v for k, v in zip(['name', 'kind', 'ask', 'country', 'region', 'pop', 'pr', 'x', 'y'], cols)}); pq.write_table(T, f'{D}/yerler.parquet')
q = lambda s: print(*c.execute(s).fetchall(), sep='\n', end='\n\n'); P = f"'{D}/yerler.parquet'"
q(f"select count(*),sum(ask),count(distinct country),count(distinct country) filter (ask=1) from {P}"); q(f"select country,count(*),sum(ask) from {P} group by 1 having sum(ask)<count(*)*.5 order by 2 desc limit 12"); q(f"select name,country,region from {P} where ask=1 using sample 25"); q(f"select country,count(*) from {P} where ask=1 group by 1 order by 2 limit 12")
