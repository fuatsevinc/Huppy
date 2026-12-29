// Kamerayı açma ve açılmayınca nedenini söyleme. Tarayıcı bütün aksilikleri birkaç hata adıyla bildirir; oyuncu ise bulunduğu yerde ne yapacağını bilmek ister.
const WISH = { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
// Bu hatalarda yeniden denemek işe yaramaz: izin yok, kamera yok ya da kamera başka uygulamada.
const FINAL = ['NotAllowedError', 'SecurityError', 'NotFoundError', 'NotReadableError'];
export async function openCamera(md = navigator.mediaDevices) {
  if (!md?.getUserMedia) throw Object.assign(new Error('kamera yok'), { name: 'NoCameraApi' });
  try { return await md.getUserMedia({ video: WISH }); }
  catch (e) { if (FINAL.includes(e?.name)) throw e; return md.getUserMedia({ video: { facingMode: 'user' } }); }   // geçici aksilik ya da karşılanamayan ölçü: bir kez de yalın istekle
}
// Sayfanın açıldığı yer. home: ana ekrana eklenen simgeden, adres çubuğu yok. app: iPhone'da izin ayarının durduğu tarayıcı, uygulama içi pencerede boş.
export function place(nav = navigator, standalone = nav.standalone || matchMedia('(display-mode: standalone)').matches) {
  const ua = nav.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Mac/.test(nav.platform) && nav.maxTouchPoints > 1, other = ua.match(/(CriOS|FxiOS|EdgiOS)\//)?.[1];
  const app = !ios ? '' : standalone ? 'Safari' : other ? { CriOS: 'Chrome', FxiOS: 'Firefox', EdgiOS: 'Edge' }[other] : /Version\/.*Safari\//.test(ua) && !/Instagram|FBA[NV]|TikTok|musical_ly|GSA\//.test(ua) ? 'Safari' : '';
  return { ios, home: !!standalone, app };
}
export function whyClosed(e, at = place()) {
  const name = e?.name;
  if (name === 'NoCameraApi') return { text: ['camInside'] };
  if (name === 'NotFoundError') return { text: ['camNone'] };
  if (name === 'NotReadableError') return { text: ['camBusy'] };
  if (name !== 'NotAllowedError' && name !== 'SecurityError') return { text: ['camRetry'] };
  if (at.ios && !at.app) return { text: ['camInside'] };
  if (at.home) return { text: at.ios ? ['camHome', 'camPhone'] : ['camHome'], app: at.app };
  return { text: at.ios ? ['camFail', 'camPhone'] : ['camFail'], app: at.app };
}
export const camNote = ({ text, app = '' }, T, site) => text.map(k => T[k]).filter(Boolean).join(' ').replaceAll('{app}', app).replaceAll('{site}', site);
