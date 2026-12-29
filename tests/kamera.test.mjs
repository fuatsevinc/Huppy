import test from 'node:test';
import assert from 'node:assert/strict';
import { openCamera, whyClosed, camNote, place } from '../src/engine/kamera.js';
import tr from '../src/i18n/diller/tr.js';

const err = name => Object.assign(new Error(name), { name }), IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
const at = (ua, standalone = false) => place({ userAgent: ua, platform: '', maxTouchPoints: 5 }, standalone), say = (name, p) => camNote(whyClosed(err(name), p), tr.play, 'huppio.com');
const cam = (...replies) => { const asked = []; return { asked, getUserMedia: async c => { asked.push(c); const r = replies.shift(); if (r instanceof Error) throw r; return r; } }; };

test('kamera: geçici aksilikte bir kez yalın istekle yeniden denenir', async () => {
  const md = cam(err('AbortError'), 'görüntü'); assert.equal(await openCamera(md), 'görüntü'); assert.equal(md.asked.length, 2); assert.deepEqual(md.asked[1], { video: { facingMode: 'user' } });
  const bad = cam(err('AbortError'), err('AbortError')); await assert.rejects(openCamera(bad), { name: 'AbortError' }); assert.equal(bad.asked.length, 2);
});
test('kamera: izin yoksa ikinci kez sorulmaz', async () => {
  for (const n of ['NotAllowedError', 'NotFoundError', 'NotReadableError']) { const md = cam(err(n)); await assert.rejects(openCamera(md), { name: n }); assert.equal(md.asked.length, 1); }
  await assert.rejects(openCamera(null), { name: 'NoCameraApi' });
});
test('kamera: açılmayınca bulunulan yere göre ne yapılacağı yazar', () => {
  const home = say('NotAllowedError', at(IOS + 'Mobile/15E148', true)); assert.match(home, /kapatıp yeniden aç/); assert.match(home, /Ayarlar, Uygulamalar, Safari, Kamera/); assert.doesNotMatch(home, /adres çubuğu/);
  assert.match(say('NotAllowedError', at(IOS + 'Version/26.0 Mobile/15E148 Safari/604.1')), /adres çubuğundan.*Uygulamalar, Safari/);
  assert.match(say('NotAllowedError', at(IOS + 'CriOS/140.0 Mobile/15E148 Safari/604.1')), /Uygulamalar, Chrome/);
  assert.match(say('NotAllowedError', at(IOS + 'Mobile/15E148')), /Bu pencere.*huppio\.com/);
  assert.match(say('NotAllowedError', at(IOS + 'Version/26.0 Mobile/15E148 Safari/604.1 Instagram 400')), /Bu pencere/);
  const pc = say('NotAllowedError', at('Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537.36')); assert.equal(pc, tr.play.camFail);
  assert.equal(say('NotReadableError', at('')), tr.play.camBusy); assert.equal(say('AbortError', at('')), tr.play.camRetry);
});
