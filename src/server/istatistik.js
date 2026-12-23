// İstatistik sayfasının görünümü. Tarayıcıda kod çalıştırmaz, seçimler bağlantıdır. Kullanan: functions/istatistik/index.js
import { DEVICES, ENOUGH } from './sayac.js';

export const PERIODS = [[1, 'Bugün'], [7, '7 gün'], [28, '28 gün'], [90, '90 gün'], [0, 'Tümü']];
const LABEL = { telefon: 'Telefon', bilgisayar: 'Bilgisayar', televizyon: 'Televizyon', tablet: 'Tablet' };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), num = n => Math.round(n).toLocaleString('tr-TR'), pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const time = s => s < 60 ? `${Math.round(s)} sn` : s < 3600 ? `${Math.floor(s / 60)} dk ${Math.round(s % 60)} sn` : `${num(s / 3600)} sa ${Math.floor(s % 3600 / 60)} dk`;
const date = d => new Date(d + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// Satırları bir alana göre toplar: { tur, saniye, dokunma, telefon, bilgisayar, televizyon, tablet }
export function sum(rows, key) {
  const out = new Map();
  for (const r of rows) { const k = key ? r[key] : ''; if (!out.has(k)) out.set(k, { tur: 0, saniye: 0, dokunma: 0, ...Object.fromEntries(DEVICES.map(d => [d, 0])) }); const o = out.get(k); o.tur += r.tur; o.saniye += r.saniye; o[r.cihaz] += r.tur; if (r.dokunma) o.dokunma += r.tur; }
  return out;
}
// Grafikte her gün bir sütun; uzun dönemde haftalar toplanır ki sütunlar okunur kalsın.
export function columns(rows, days, today) {
  const by = sum(rows, 'gun'), first = days ? null : [...by.keys()].sort()[0] || today, at = n => { const d = new Date(today + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const n = days || Math.round((new Date(today) - new Date(first)) / 864e5) + 1, step = n > 35 ? 7 : 1, out = [];
  for (let end = 0; end < n; end += step) { const o = { to: at(end), from: at(Math.min(n, end + step) - 1), tur: 0 }; for (const d of DEVICES) o[d] = 0; for (let i = end; i < Math.min(n, end + step); i++) { const v = by.get(at(i)); if (v) for (const k of ['tur', ...DEVICES]) o[k] += v[k]; } out.unshift(o); }
  return { step, list: out };
}
const stack = (o, total) => DEVICES.filter(d => o[d]).map(d => `<i class="${d}" style="flex:${o[d]}" title="${LABEL[d]}: ${num(o[d])} (%${pct(o[d], total)})"></i>`).join('');

export function page({ rows, before, days, sort, known, today }) {
  const all = sum(rows).get('') || sum([{ tur: 0, saniye: 0, cihaz: 'telefon' }]).get(''), old = sum(before, 'oyun'), oldAll = sum(before).get('');
  const by = [...sum(rows, 'oyun')].map(([id, o]) => ({ id, name: known[id]?.name || id, ...o })), key = DEVICES.includes(sort) ? sort : sort === 'sure' ? 'saniye' : 'tur';
  by.sort((a, b) => b[key] - a[key] || b.tur - a.tur); const top = by[0]?.[key] || 1, idle = Object.entries(known).filter(([id]) => !by.some(g => g.id === id)).map(([, g]) => g.name);
  const link = (gun, s) => `?gun=${gun}&amp;sirala=${s}`, chart = columns(rows, days, today), high = Math.max(1, ...chart.list.map(c => c.tur));
  const change = (now, was) => !days || !before.length ? '' : !was ? '<b class="new">yeni</b>' : (p => `<span class="${p < 0 ? 'down' : 'up'}">${p < 0 ? '▼' : '▲'} %${num(Math.abs(p))}</span>`)((now - was) / was * 100);
  const head = (s, t) => `<th scope="col"${key === (s === 'hepsi' ? 'tur' : s === 'sure' ? 'saniye' : s) ? ' aria-sort="descending"' : ''}><a href="${link(days, s)}">${t}</a></th>`, period = PERIODS.find(p => p[0] === days)[1];
  return shell(`<header><h1>Oyun istatistikleri</h1><nav aria-label="Dönem">${PERIODS.map(([n, t]) => `<a href="${link(n, esc(sort))}"${n === days ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>
${!all.tur ? '<section class="card"><h2>Bu dönemde sayılan oyun yok</h2><p>Birisi bir oyunu en az 5 saniye oynayınca burada görünür.</p></section>' : `
<section class="tiles"><div class="card"><span>Oynanan tur</span><strong>${num(all.tur)}</strong>${oldAll ? `<small>${change(all.tur, oldAll.tur)} önceki döneme göre</small>` : ''}</div><div class="card"><span>Toplam süre</span><strong>${time(all.saniye)}</strong></div><div class="card"><span>Tur başına süre</span><strong>${time(all.saniye / all.tur)}</strong></div><div class="card"><span>Kamerasız oynanan</span><strong>%${pct(all.dokunma, all.tur)}</strong></div></section>
<section class="card"><h2>Hangi cihazla oynanıyor</h2><div class="split">${stack(all, all.tur)}</div><ul class="legend">${DEVICES.map(d => `<li><i class="${d}"></i>${LABEL[d]} <b>${num(all[d])}</b> <span>%${pct(all[d], all.tur)}</span></li>`).join('')}</ul></section>
${chart.list.length > 1 ? `<section class="card"><h2>${chart.step === 7 ? 'Hafta hafta' : 'Gün gün'} oynanan tur</h2><p class="note">En yüksek: ${num(high)}</p><div class="chart" role="img" aria-label="Oynanan turların zamana göre grafiği">${chart.list.map(c => `<div class="col"><div class="bar" style="height:${c.tur / high * 100}%">${stack(c, c.tur)}</div><div class="tip"><b>${c.from === c.to ? date(c.to) : `${date(c.from)} – ${date(c.to)}`}</b><br>${num(c.tur)} tur${DEVICES.filter(d => c[d]).map(d => `<br><i class="${d}"></i>${LABEL[d]} ${num(c[d])}`).join('')}</div></div>`).join('')}</div><div class="ends"><span>${date(chart.list[0].from)}</span><span>${date(today)}</span></div></section>` : ''}
<section class="card"><h2>Oyunlar, en popülerden başlayarak</h2><p class="note">Sıralamak için başlığa bas. Örneğin Televizyon başlığı, televizyonda en çok oynananları öne alır.</p><div class="scroll"><table><thead><tr><th scope="col">#</th><th scope="col">Oyun</th>${head('hepsi', 'Tur')}<th scope="col" class="wide">Cihazlar</th>${DEVICES.map(d => head(d, LABEL[d])).join('')}${head('sure', 'Toplam süre')}<th scope="col">Tur başına</th>${days && before.length ? '<th scope="col">Değişim</th>' : ''}</tr></thead><tbody>${by.map((g, i) => `<tr><td>${i + 1}</td><th scope="row">${esc(g.name)}</th><td><b>${num(g.tur)}</b></td><td class="wide"><div class="split" style="width:${Math.max(2, (key === 'saniye' ? g.saniye : key === 'tur' ? g.tur : g[key]) / top * 100)}%">${stack(key === 'tur' || key === 'saniye' ? g : { [key]: g[key] }, g.tur)}</div></td>${DEVICES.map(d => `<td>${num(g[d])}</td>`).join('')}<td>${time(g.saniye)}</td><td>${g.tur ? time(g.saniye / g.tur) : ''}</td>${days && before.length ? `<td>${change(g.tur, old.get(g.id)?.tur)}</td>` : ''}</tr>`).join('')}</tbody></table></div></section>`}
${idle.length && all.tur ? `<section class="card"><h2>Bu dönemde hiç oynanmayanlar</h2><p>${idle.map(esc).join(', ')}</p></section>` : ''}
<section class="card help"><h2>Sayılar ne anlatıyor</h2><p>En az 5 saniye süren her oyun bir tur sayılır, “Tekrar oyna” yeni turdur. Süre yalnızca gerçekten oynanan zamandır. Kişi sayısı tutulmaz, çünkü ziyaretçiler tanınmaz.</p><p>Televizyon: televizyonun kendi tarayıcısı, oyun konsolu ya da televizyon sayfasını açan bilgisayar. Televizyona kabloyla bağlı bilgisayarda normal oyun sayfası açılırsa bilgisayar sayılır. iPad’lerin çoğu kendini bilgisayar olarak tanıtır.</p><p>Son 28 günde toplam ${ENOUGH.total} tur olunca ana sayfada en az ${ENOUGH.game} kez oynanan oyunlar popülerlik sırasıyla öne geçer. Sıra, siteye her yeni yayında yenilenir.</p></section>`, `Oyun istatistikleri, ${period}`);
}
export const note = (title, text) => shell(`<section class="card"><h1>${title}</h1><p>${text}</p></section>`, title);

const shell = (body, title) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Huppio</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>
:root{color-scheme:light dark;--bg:#f4f2fa;--card:#fff;--ink:#191919;--soft:#666;--line:#e5e1f0;--telefon:#257de0;--bilgisayar:#f47230;--televizyon:#00b894;--tablet:#f2a600;--up:#006c10;--down:#b3261e}
@media(prefers-color-scheme:dark){:root{--bg:#0f0d15;--card:#191919;--ink:#efefef;--soft:#a5a5a5;--line:#333;--telefon:#338ced;--bilgisayar:#e76624;--televizyon:#00a888;--tablet:#d28e05;--up:#4cc963;--down:#ff8a80}}
*{box-sizing:border-box}body{margin:0 auto;max-width:1180px;padding:20px 16px 48px;background:var(--bg);color:var(--ink);font:16px/1.45 system-ui,sans-serif;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
h1{font-size:26px;margin:0}h2{font-size:18px;margin:0 0 10px}p{margin:0 0 8px;max-width:75ch}header{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}
nav{display:flex;flex-wrap:wrap;gap:6px}nav a{padding:10px 14px;border-radius:20px;background:var(--card);color:inherit;text-decoration:none;border:1px solid var(--line)}nav [aria-current]{background:var(--ink);color:var(--bg);font-weight:600}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}.tiles span,.tiles small,.note,.help p{color:var(--soft)}.tiles>div>span{display:block}.tiles strong{display:block;font-size:28px;line-height:1.25}.note{font-size:14px}
.split{display:flex;gap:2px;height:14px}.split i{min-width:2px}.split i:first-child{border-radius:4px 0 0 4px}.split i:last-child{border-radius:0 4px 4px 0}.split i:only-child{border-radius:4px}
i.telefon{background:var(--telefon)}i.bilgisayar{background:var(--bilgisayar)}i.televizyon{background:var(--televizyon)}i.tablet{background:var(--tablet)}
.legend{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 22px}.legend i,.tip i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:7px}.legend span{color:var(--soft)}
.chart{display:flex;gap:2px;height:170px;border-bottom:1px solid var(--line)}.col{flex:1;position:relative;display:flex;align-items:flex-end;justify-content:center}.col:hover{background:var(--line)}.bar{display:flex;flex-direction:column-reverse;gap:2px;width:100%;max-width:24px}.bar i{min-height:1px}.bar i:last-child{border-radius:4px 4px 0 0}
.tip{display:none;position:absolute;bottom:calc(100% - 60px);left:50%;transform:translateX(-50%);z-index:2;background:var(--ink);color:var(--bg);padding:8px 12px;border-radius:8px;font-size:14px;white-space:nowrap;pointer-events:none}.col:hover .tip{display:block}.col:nth-child(-n+4) .tip{left:0;transform:none}.col:nth-last-child(-n+4) .tip{left:auto;right:0;transform:none}.ends{display:flex;justify-content:space-between;color:var(--soft);font-size:14px;margin-top:6px}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:9px 10px;text-align:right;white-space:nowrap;border-top:1px solid var(--line)}thead th{border:0;font-size:14px;font-weight:500;color:var(--soft)}thead a{color:inherit}[aria-sort] a{color:var(--ink);font-weight:700}tbody th,thead th:nth-child(2){text-align:left;font-weight:600}td:first-child{color:var(--soft)}.wide{width:26%;min-width:140px;text-align:left}
.up{color:var(--up)}.down{color:var(--down)}.new{font-weight:600}a:focus-visible{outline:3px solid var(--telefon);outline-offset:2px}
</style></head><body>${body}</body></html>`;
