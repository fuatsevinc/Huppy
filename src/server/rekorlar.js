// Rekorlara bakma sayfasının görünümü. Tarayıcıda kod çalıştırmaz. Kullanan: functions/istatistik/rekorlar.js
import { FACES } from '../data/rekor.js';
import { RECORDS } from '../i18n/rekorlar.js';
import { date, esc, num, shell } from './istatistik.js';

const button = (r, is, text) => `<form method="post">${['kim', 'oyun', 'surum', 'dokunma'].map(k => `<input type="hidden" name="${k}" value="${esc(r[k])}">`).join('')}<button name="is" value="${is}" class="no">${text}</button></form>`;
const row = (r, known) => `<li><p class="note">${known[r.oyun] ? `<a href="/tr/oyun/${esc(known[r.oyun].slug)}/">${esc(known[r.oyun].name)}</a>` : esc(r.oyun)} · ${esc(r.surum)} · ${r.dokunma ? 'kamerasız' : 'kamerayla'} · ${date(r.gun)}</p><p class="said"><b>${num(r.puan)}</b> puan, ${esc(RECORDS.tr.animals[FACES.indexOf(r.yuz)])} ${r.sayi}${r.ulke ? `, ${esc(r.ulke)}` : ''}</p><div class="acts">${button(r, 'puan', 'Bu puanı sil')}${button(r, 'oyuncu', 'Oyuncunun bütün puanlarını sil')}</div></li>`;
export const desk = (list, known) => shell(`<header><h1>Rekorlar</h1><nav><a href="/istatistik/">İstatistiklere dön</a></nav></header>
<section class="card help"><h2>Neye bakmalı</h2><p>Burada her oyunun ve sürümün dünya birincisi var, en yenisi üstte. Puan oyuncunun cihazından gelir, meraklı biri uydurma puan gönderebilir. Öbürlerinden çok yüksek, inanılmayacak bir puan görürsen sil, sıradaki oyuncu birinci olur. Silinen puan geri gelmez.</p></section>
<section class="card"><h2>Dünya birincileri (${list.length === 300 ? 'son 300' : list.length})</h2>${list.length ? `<ul class="said-list">${list.map(r => row(r, known)).join('')}</ul>` : '<p>Henüz rekor yok.</p>'}</section>`, 'Rekorlar');
