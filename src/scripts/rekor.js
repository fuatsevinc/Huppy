// Rekor tablosuna katılan oyuncunun bu cihazdaki kaydı ve sunucuyla konuşma. Karşılığı: functions/api/rekor.js. Kurallar: docs/rekor.md
// Tabloya katılmadan cihaza hiçbir şey yazılmaz ve sunucuda puan saklanmaz.
import { FACES, HIGH, LOW, SECRET, face, number } from '../data/rekor.js';
import { counts } from './sayac.js';
import { players } from './oyuncu.js';

export const KEY = 'siralama';
// Uygulama internete bağlanmaz, geliştirme ve testlerde istek gönderilmez.
export const live = !import.meta.env?.PUBLIC_UYGULAMA && typeof location !== 'undefined' && counts(location.hostname);
const whole = k => k && typeof k === 'object' && SECRET.test(k.no) && face(k.yuz) && number(k.sayi) ? { no: k.no, yuz: k.yuz, sayi: k.sayi } : null;

export class Seats {
  constructor(store = () => localStorage, card = () => players.mine?.id || '') { this.store = store; this.card = card; }
  read() { try { const d = JSON.parse(this.store().getItem(KEY)); return Object.fromEntries(Object.entries(d && typeof d === 'object' && !Array.isArray(d) ? d : {}).map(([k, v]) => [k, whole(v)]).filter(([, v]) => v)); } catch { return {}; } }
  write(d) { try { if (Object.keys(d).length) this.store().setItem(KEY, JSON.stringify(d)); else this.store().removeItem(KEY); return true; } catch { return false; } }
  // Her oyuncu kartının yeri ayrıdır, kardeşlerin puanı karışmaz. Kart açmadan katılan, sonra kart açınca yerini korur.
  get mine() { const d = this.read(), id = this.card(); if (id && !d[id] && d['']) { d[id] = d['']; delete d['']; this.write(d); } return d[id] || null; }
  join(who) { const d = this.read(), seat = { no: [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''), ...who }; d[this.card()] = seat; return this.write(d) ? seat : null; }
  drop(id = this.card()) { const d = this.read(), was = d[id]; delete d[id]; this.write(d); return was || null; }
}
export const seats = new Seats();
export const anyone = () => ({ yuz: FACES[Math.random() * FACES.length | 0], sayi: LOW + (Math.random() * (HIGH - LOW + 1) | 0) });

async function post(body) { const r = await fetch('/api/rekor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), d = await r.json(); if (!r.ok) throw new Error(d.hata); return d; }
// q: { oyun, surum, dokunma, puan }. Katılan oyuncunun puanı yazılır, katılmayanınki yalnızca sırasını bulmak için kullanılır.
export const ask = q => post({ ...q, puan: Math.max(0, Math.floor(q.puan) || 0), ...seats.mine });
export async function leave(id) { const s = id === undefined ? seats.mine : seats.read()[id]; if (s) { await post({ sil: true, no: s.no }); seats.drop(id); } }
