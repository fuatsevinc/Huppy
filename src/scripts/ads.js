// Reklam ve çerez izni. Yayıncı kimliği yoksa ya da ziyaretçi kabul etmediyse Google'a hiçbir istek gitmez.
import { ADS } from '../config/site.js';

const KEY = 'reklam-izni';
let loading = null, ready = false, lastBreak = Date.now();   // site açılır açılmaz tam ekran reklam çıkmaz

export const adsConfigured = !!ADS.publisherId;
export function consent() { try { return localStorage.getItem(KEY); } catch { return null; } }
export function setConsent(v) {
  const before = consent();
  try { localStorage.setItem(KEY, v); } catch { /* seçim bu sayfayla sınırlı kalır */ }
  if (v === 'evet') loadAds();
  else if (before === 'evet') location.reload();   // yüklenmiş reklam kodunu kaldırmanın tek güvenli yolu
}

export function loadAds() {
  if (!adsConfigured || loading) return loading;
  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = 1;
  window.google_tag_for_age_treatment = ADS.ageTreatment;
  loading = new Promise(done => {
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADS.publisherId;
    if (import.meta.env.DEV) s.dataset.adbreakTest = 'on';
    s.onload = () => done(true); s.onerror = () => done(false);   // reklam engelleyici varsa site aynen çalışır
    document.head.append(s);
  });
  for (const box of document.querySelectorAll('[data-ad-slot-id]')) {
    if (!box.dataset.adSlotId) continue;
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle'; ins.style.display = 'block';
    Object.assign(ins.dataset, { adClient: ADS.publisherId, adSlot: box.dataset.adSlotId, adFormat: 'auto', fullWidthResponsive: 'true', tagForAgeTreatment: ADS.ageTreatment });
    box.append(ins); box.hidden = false; window.adsbygoogle.push({});
  }
  if (ADS.h5Games) window.adsbygoogle.push({ preloadAdBreaks: 'on', sound: 'on', onReady: () => { ready = true; } });
  return loading;
}

// İki oyun arasında tam ekran reklam. Reklam çıkmasa da her durumda sonuçlanır.
export function adBetweenGames({ pause, resume }) {
  if (import.meta.env.PUBLIC_REKLAM_ONIZLEME) return sampleBreak({ pause, resume });
  if (!ready || Date.now() - lastBreak < ADS.minGapSeconds * 1000) return Promise.resolve();
  return new Promise(done => {
    let started = false; const late = setTimeout(() => { if (!started) done(); }, 2500);
    window.adsbygoogle.push({
      type: 'next', name: 'oyun-arasi',
      beforeAd: () => { started = true; lastBreak = Date.now(); pause(); },
      afterAd: resume,
      adBreakDone: () => { clearTimeout(late); done(); },
    });
  });
}

// Yalnızca reklam yerleri önizlenirken: tam ekran reklamın çıkacağı anı örnek bir ekranla gösterir.
function sampleBreak({ pause, resume }) {
  pause();
  return new Promise(done => {
    const box = document.createElement('div'), text = document.createElement('p'), go = document.createElement('button');
    box.className = 'reklam-ornek'; text.textContent = 'Örnek: oyunlar arasındaki tam ekran reklam burada görünecek'; go.textContent = 'Devam et';
    go.onclick = () => { box.remove(); resume(); done(); };
    box.append(text, go); document.getElementById('cam').append(box); go.focus();
  });
}
