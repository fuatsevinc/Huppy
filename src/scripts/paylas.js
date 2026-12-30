// Oyun sayfasındaki "Paylaş" düğmesi. Pencere açılınca tanıtım videosu kendi adresimizden iner; paylaşma ekranını ikinci dokunuş açar,
// çünkü tarayıcı bu ekrana ancak dokunuştan hemen sonra izin verir. Video ve bağlantı dışında hiçbir bilgi paylaşılmaz.
const $ = id => document.getElementById('paylas-' + id), box = $('pencere'), { film, ad, baslik, metin } = box.dataset, T = JSON.parse(box.dataset.yazi), video = $('film'), send = $('gonder'), save = $('indir');
const url = box.dataset.url.startsWith('/') ? location.origin + box.dataset.url : box.dataset.url, say = t => { $('durum').textContent = t; };
// iPhone'da video ile metin birlikte verilince biri kaybolabiliyor (WebKit hatası 251500): yalnızca video gider. Adres videonun sonunda yazar.
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
let clip = null, busy = false;
async function load() {
  if (!film || clip || busy) return; busy = true; say(T.wait);
  try {
    const r = await fetch(film); if (!r.ok || !/^video\//.test(r.headers.get('content-type') || '')) throw new Error('tanıtım videosu: ' + r.status);
    clip = new File([await r.blob()], ad, { type: 'video/mp4' }); video.src = URL.createObjectURL(clip); save.disabled = false; say('');
    if (navigator.canShare?.({ files: [clip] })) { send.hidden = false; $('adres').hidden = true; }
    if (box.open) video.play().catch(() => {});   // sesli oynatmaya izin yoksa oynat düğmesi durur
  } catch (e) { console.warn(e); video.hidden = true; save.hidden = true; say(T.fail); }
  busy = false;
}
async function sheet(data) { video?.pause(); try { await navigator.share(data); } catch (e) { if (e.name !== 'AbortError') { console.warn(e); copy(); } } }
async function copy() { try { await navigator.clipboard.writeText(url); say(T.linkDone); } catch (e) { console.warn(e); say(T.linkFail.replace('{url}', url)); } }
$('adres').hidden = !navigator.share;
document.getElementById('paylas').onclick = () => { say(''); box.showModal(); load(); if (clip) video.play().catch(() => {}); };
if (send) send.onclick = () => { const all = { files: [clip], title: baslik, text: `${metin} ${url}` }; sheet(!apple && navigator.canShare(all) ? all : { files: [clip] }); };
$('adres').onclick = () => sheet({ title: baslik, text: metin, url }); $('kopya').onclick = copy;
if (save) save.onclick = () => { const a = document.createElement('a'); a.href = video.src; a.download = ad; a.click(); say(T.saved); };
$('kapat').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => video?.pause();
