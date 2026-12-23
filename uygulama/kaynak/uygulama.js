// Uygulamanın her sayfasına eklenen küçük köprü. Site kodu uygulamada olduğunu buradaki window.huppioApp ile anlar.
// Telefon tarafı: android/…/HuppioPlugin.java ve ios/…/HuppioPlugin.swift.
(() => {
  const cap = window.Capacitor; if (!cap?.isNativePlatform?.()) return;
  const call = (method, options = {}) => cap.nativePromise('Huppio', method, options);

  // Video büyük olabilir; köprüden parça parça geçer. 3'ün katı olan parçaların base64 hali uç uca eklenebilir.
  const PART = 3 * 256 * 1024;
  const base64 = blob => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => fail(r.error); r.readAsDataURL(blob); });
  async function send(file) {
    for (let at = 0; at < file.size; at += PART) await call('write', { name: file.name, data: await base64(file.slice(at, at + PART)), first: at === 0 });
  }
  window.huppioApp = {
    async save(file) { await send(file); await call('save', { name: file.name, type: file.type }); },
    // Android geri tuşu. Oyun açıksa oyundan çıkılır; işlenmediyse false döner, uygulama önceki sayfaya gider.
    back() {
      const box = document.getElementById('cam'); if (!box || box.hidden) return false;
      const done = document.getElementById('done'); (done && !done.hidden ? document.getElementById('again') : document.getElementById('exit')).click(); return true;
    },
  };
  // Android'in gömülü tarayıcısında dosya paylaşma yok; sistemin paylaşma ekranı telefon tarafında açılır. iOS'ta tarayıcınınki çalışır.
  if (cap.getPlatform() === 'android') {
    navigator.canShare = d => !!d?.files?.length;
    navigator.share = async ({ files: [file] }) => { await send(file); await call('share', { name: file.name, type: file.type }); };
  }
  addEventListener('DOMContentLoaded', () => {
    for (const a of document.querySelectorAll('[data-dil]')) a.addEventListener('click', () => localStorage.setItem('dil', a.dataset.dil));
    // Çentik ve sistem çubuklarının arkasındaki renk: sayfada sarı, oyunda koyu.
    let dark = null; const paint = () => { const now = document.body.classList.contains('oyunda'); if (now !== dark) call('frame', { dark: dark = now }).catch(() => {}); };
    paint(); new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  });
})();
