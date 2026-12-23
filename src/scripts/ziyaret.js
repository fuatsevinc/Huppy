// Her sayfada çalışır: bağlantıdan ilk gelişi sayar ve kaynağı sitedeki öteki sayfalara taşır.
import { send } from './sayac.js';
import { carry, visit } from './kaynak.js';

const first = visit.arrive(); if (first) send(first);
if (visit.from) for (const type of ['click', 'auxclick']) document.addEventListener(type, e => { const a = e.target.closest?.('a[href]'); if (a) a.href = carry(a.href); }, true);
