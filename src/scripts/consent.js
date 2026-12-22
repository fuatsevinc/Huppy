import { adsConfigured, consent, setConsent, loadAds } from './ads.js';

const box = document.getElementById('izin');
if (box) {
  const show = v => { box.hidden = !v; };
  if (adsConfigured && consent() === 'evet') loadAds();
  if (!consent()) show(true);
  for (const b of box.querySelectorAll('button')) b.onclick = () => { setConsent(b.value); show(false); };
  for (const b of document.querySelectorAll('[data-izin-ac]')) b.onclick = () => { show(true); box.querySelector('button').focus(); };
}
