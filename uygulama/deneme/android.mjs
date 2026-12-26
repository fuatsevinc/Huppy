// Sanal Android telefonda deneme: kurulu uygulama açılır, kamerasız ve kamerayla oynanır, video çekilip galeriye yazılır, geri tuşu denenir.
// Çalıştırma: açık bir emülatörde, derlenmiş deneme paketiyle "node uygulama/deneme/android.mjs paket.apk"
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { _android } = createRequire(new URL('../../package.json', import.meta.url))('playwright');
const PKG = 'com.huppio.app', SHOTS = 'ekranlar'; mkdirSync(SHOTS, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8 });
const shot = name => writeFileSync(`${SHOTS}/android-${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));
const wait = ms => new Promise(r => setTimeout(r, ms)), step = t => console.log('✓', t);

adb('install', '-r', process.argv[2]);
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable');   // bütün deneme internetsiz
for (const p of ['CAMERA', 'RECORD_AUDIO']) adb('shell', 'pm', 'grant', PKG, `android.permission.${p}`);
adb('shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`);
const [device] = await _android.devices(); device.setDefaultTimeout(120000);
const page = await (await device.webView({ pkg: PKG })).page(); page.setDefaultTimeout(120000);
// Oyunun birden çok sürümü varsa önce seçim ekranı gelir.
const begin = async () => { await wait(1500); await page.evaluate(() => { const b = document.querySelector('#modes button'); if (b?.offsetParent) b.click(); }); };
const errors = []; page.on('pageerror', e => errors.push(e.message));
try {
  await page.waitForURL('**/en/index.html'); await page.waitForSelector('.wall'); await wait(3000); shot('ana-sayfa');
  assert.equal(await page.evaluate(() => [...document.images].filter(i => i.complete && !i.naturalWidth).length), 0); step('ana sayfa internetsiz açıldı');

  await page.evaluate(() => { document.querySelector('[data-dil=tr]').click(); }); await page.waitForURL('**/tr/index.html');
  await page.evaluate(() => { document.querySelector('.wall a[href*="balon-patlat"]').click(); }); await page.waitForURL('**/balon-patlat/index.html'); await wait(1500); shot('oyun-sayfasi');
  await page.evaluate(() => document.getElementById('go2').click()); await page.waitForSelector('#cam:not([hidden])'); await begin();
  await wait(5000); shot('kamerasiz-oyun'); assert.equal(await page.evaluate(() => !!window.__app.touch), true); step('kamerasız oyun açıldı');

  await page.evaluate(() => document.getElementById('rec').click()); await wait(5000); await page.evaluate(() => document.getElementById('rec').click());
  await page.waitForSelector('#done:not([hidden])'); await page.evaluate(() => document.getElementById('save').click());
  await page.waitForFunction(() => document.getElementById('smsg').textContent.length > 0); const said = await page.textContent('#smsg'); await wait(1500); shot('video');
  const row = adb('shell', 'content', 'query', '--uri', 'content://media/external/video/media', '--projection', '_display_name:_size:is_pending:relative_path');
  assert.match(row, /_display_name=pop-.*_size=\d{5,}.*is_pending=0.*Movies\/Huppio/, `${said} | ${row}`); step('video galeriye yazıldı: ' + row.trim());

  await page.evaluate(() => { document.getElementById('adult').click(); const [a, b] = document.getElementById('gsum').textContent.match(/\d+/g); document.getElementById('gnum').value = a * b; document.getElementById('gate').requestSubmit(); });
  assert.equal(await page.evaluate(() => document.getElementById('share').hidden), false);
  await page.evaluate(() => document.getElementById('share').click()); await wait(4000); shot('paylas');
  const top = adb('shell', 'dumpsys', 'activity', 'activities').match(/(?:topResumedActivity|mResumedActivity).*/)?.[0] || ''; assert.match(top, /Chooser|Resolver/i, top); step('paylaşma ekranı açıldı');
  adb('shell', 'input', 'keyevent', 'BACK'); await wait(2000);

  // Paylaşma ekranı ya da klavye hâlâ açıksa ilk geri tuşu onu kapatır; bu yüzden video ekranı kapanana kadar en çok üç kez basılır.
  const open = () => page.evaluate(() => !document.getElementById('done').hidden); let backs = 0;
  while (await open() && backs < 3) { backs++; adb('shell', 'input', 'keyevent', 'BACK'); await wait(2500); if (await open()) console.log(`geri ${backs}: video ekranı açık`, adb('shell', 'dumpsys', 'window').match(/mCurrentFocus.*/)?.[0], adb('shell', 'dumpsys', 'input_method').match(/mInputShown=\w+/)?.[0]); }
  assert.equal(await open(), false, 'geri tuşu video ekranını kapatmadı');
  adb('shell', 'input', 'keyevent', 'BACK'); await page.waitForSelector('#cam', { state: 'hidden' }); step('geri tuşu videodan ve oyundan çıkardı');
  await page.evaluate(async () => { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }); await new Promise(r => setTimeout(r, 3000)); s.getTracks().forEach(t => t.stop()); }); step('kamera izni ve görüntüsü geldi');
  await page.evaluate(() => document.getElementById('go').click()); await page.waitForSelector('#cam:not([hidden])', { timeout: 240000 }); await page.waitForFunction(() => window.__app.hands && window.__app.W > 0); await begin();
  await wait(8000); shot('kamerali-oyun'); assert.equal(await page.evaluate(() => window.__app.trouble), false); step('kamera ve el takibi internetsiz çalıştı');
  adb('shell', 'input', 'keyevent', 'BACK'); await page.waitForSelector('#cam', { state: 'hidden' });
  adb('shell', 'input', 'keyevent', 'BACK'); await page.waitForURL('**/tr/index.html'); step('geri tuşu ana sayfaya döndü');

  adb('shell', 'am', 'force-stop', PKG); adb('shell', 'am', 'start', '-W', '-n', `${PKG}/.MainActivity`); await wait(3000);
  const again = await (await device.webView({ pkg: PKG })).page(); await again.waitForURL('**/tr/index.html', { timeout: 60000 }); step('seçilen dil yeniden açınca hatırlandı');
  assert.deepEqual(errors, []); console.log('Android denemesi geçti');
} catch (e) { shot('hata'); console.error(errors, adb('logcat', '-d', '-t', '300', '-s', 'Capacitor:*', 'Capacitor/Console:*', 'AndroidRuntime:*', 'chromium:*')); throw e; }
process.exit(0);
