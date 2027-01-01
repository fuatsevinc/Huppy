// Maskotun sesi. Cümleler önceden kaydedilir (tools/ses/), public/ses/<dil>/ içinden çalınır: her cihazda ve her dilde aynı ses duyulur.
// Kaydı olmayan yazıyı cihazın kendi sesi okur. Yalnızca cihazda duran sesler kullanılır (localService): bazı tarayıcıların
// internetten çalışan sesleri kelimeyi dışarı gönderirdi. O da yoksa sessiz kalır, oyun yazıyla sürer.
import { WILD } from './wild-animals.js';
import { clipPath, SPOKEN } from './clips.js';
const S = () => globalThis.speechSynthesis, CODE = { pt: 'pt-BR', en: 'en-US', de: 'de-DE' }, GAP = .16, LOUD = 1.7;
export function voiceFor(lang, voices = S()?.getVoices?.() || []) { const own = voices.filter(v => v.localService === true && v.lang?.toLowerCase().replace('_', '-').split('-')[0] === lang); return own.find(v => v.lang.replace('_', '-') === CODE[lang]) || own[0] || null; }
const silent = () => { try { return localStorage.getItem('ses') === 'kapali'; } catch { return false; } };
let turn = 0, sound = null, root = '/', playing = null; const kept = new Map();
// Oyuncu ekranı sesi açınca çağırır: maskot oyunun ses kanalından konuşur, böylece ses düğmesine uyar ve videoya da girer.
export function giveVoice(s, home = '/') { sound = s; root = home; }
export const canSpeak = lang => !!sound && SPOKEN.includes(lang) || !!voiceFor(lang);
// Kaydı indirip çözer; yoksa null. Son kırk kayıt bellekte kalır, aynı kelime yeniden inmez.
function clip(text, lang) {
  const path = clipPath(text, lang); if (kept.has(path)) return kept.get(path); const got = fetch(root + path).then(r => r.ok && !/html/.test(r.headers.get('content-type') || '') ? r.arrayBuffer() : null).then(b => b && new Promise((ok, no) => sound.ctx.decodeAudioData(b, ok, no))).catch(() => null);
  kept.set(path, got); got.then(b => { if (!b) kept.delete(path); }); if (kept.size > 40) kept.delete(kept.keys().next().value); return got;
}
// Birazdan gerekecek cümleleri önceden indirir: söz tam zamanında başlasın.
export function warm(words, lang) { if (sound && !silent() && SPOKEN.includes(lang)) for (const w of words) clip(w, lang); }
// Kaydı çalar, bitince döner. Konuşurken müzik biraz kısılır.
function play(b, mine) {
  return new Promise(done => { const c = sound.ctx, s = c.createBufferSource(), g = c.createGain(); g.gain.value = LOUD; s.buffer = b; s.connect(g).connect(sound.bus); s.onended = () => { g.disconnect(); if (playing === s) playing = null; done(); }; playing = s; duck(.4); s.start(); if (mine !== turn) s.stop(); });
}
const duck = v => { try { sound?.bed?.duck.gain.setTargetAtTime(v, sound.ctx.currentTime, .12); } catch { /* müzik yok */ } };
const wait = s => new Promise(r => setTimeout(r, s * 1000));
function device(text, lang, mine) {
  const s = S(), voice = s && voiceFor(lang); if (!voice) return Promise.resolve(); return new Promise(done => { const u = new SpeechSynthesisUtterance(text.toLocaleLowerCase(lang)); u.voice = voice; u.lang = voice.lang; u.rate = .95; u.onend = u.onerror = () => done(); if (mine === turn) s.speak(u); else done(); });
}
async function run(words, lang, on, mine) {
  const list = words.map(w => sound && SPOKEN.includes(lang) ? clip(w, lang) : null);
  for (let i = 0; i < words.length; i++) { const b = await list[i]; if (mine !== turn) return; on(i); if (b) await play(b, mine); else await device(words[i], lang, mine); if (mine !== turn) return; if (i < words.length - 1) await wait(GAP); if (mine !== turn) return; }
  duck(1); on(-1);
}
// Kelimeleri sırayla okur; on(i) i'inci kelime başlarken, on(-1) hepsi bitince çağrılır. Okuyamazsa false döner.
export function speak(words, lang, on = () => {}) { hush(); if (silent() || !canSpeak(lang)) return false; run(words, lang, on, turn).catch(e => { console.warn(e); on(-1); }); return true; }
export function hush() { turn++; try { playing?.stop(); } catch { /* bitmiş */ } playing = null; duck(1); try { S()?.cancel(); } catch { /* ses yok */ } }
// iPhone, cihaz sesinin ilk okumasını ancak bir dokunuşun içinde kabul eder; kelime okuyan oyunlarda ilk dokunuşta sessiz bir okuma yapılır.
if (S() && [...WILD, 'color', 'count', 'shapes', 'onset', 'syllables', 'lingo', 'periodic', 'eyes', 'homes', 'weather', 'chain', 'circuit', 'split', 'molecule', 'panes', 'iq', 'yarn'].includes(globalThis.document?.getElementById('cam')?.dataset.game)) document.addEventListener('click', () => { try { const voice = S().getVoices().find(v => v.localService === true); if (!voice) return; const u = new SpeechSynthesisUtterance(' '); u.voice = voice; u.volume = 0; S().speak(u); } catch { /* ses yok */ } }, { once: true, capture: true });
