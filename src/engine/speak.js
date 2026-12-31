// Kelimeyi cihazın kendi sesiyle okur. Yalnızca cihazda duran sesler kullanılır (localService): bazı tarayıcıların
// internetten çalışan sesleri kelimeyi dışarı gönderirdi. Uygun ses yoksa sessiz kalır, oyun yazıyla sürer.
import { WILD } from './wild-animals.js';
const S = () => globalThis.speechSynthesis, CODE = { pt: 'pt-BR', en: 'en-US', de: 'de-DE' };
export function voiceFor(lang, voices = S()?.getVoices?.() || []) { const own = voices.filter(v => v.localService === true && v.lang?.toLowerCase().replace('_', '-').split('-')[0] === lang); return own.find(v => v.lang.replace('_', '-') === CODE[lang]) || own[0] || null; }
const silent = () => { try { return localStorage.getItem('ses') === 'kapali'; } catch { return false; } };
let turn = 0;
// Kelimeleri sırayla okur; on(i) i'inci kelime başlarken, on(-1) hepsi bitince çağrılır. Okuyamazsa false döner.
export function speak(words, lang, on = () => {}) {
  const s = S(), voice = s && !silent() && voiceFor(lang); hush(); if (!voice) return false; const mine = turn;
  words.forEach((w, i) => { const u = new SpeechSynthesisUtterance(w.toLocaleLowerCase(lang)); u.voice = voice; u.lang = voice.lang; u.rate = .8; u.onstart = () => { if (mine === turn) on(i); }; if (i === words.length - 1) u.onend = () => { if (mine === turn) on(-1); }; s.speak(u); }); return true;
}
export function hush() { turn++; try { S()?.cancel(); } catch { /* ses yok */ } }
// iPhone, ilk okumayı ancak bir dokunuşun içinde kabul eder; kelime okuyan oyunlarda ilk dokunuşta sessiz bir okuma yapılır.
if (S() && [...WILD, 'color', 'count', 'shapes', 'onset', 'syllables', 'lingo', 'periodic', 'eyes', 'homes', 'weather', 'chain', 'circuit', 'split', 'molecule', 'panes', 'iq'].includes(globalThis.document?.getElementById('cam')?.dataset.game)) document.addEventListener('click', () => { try { const voice = S().getVoices().find(v => v.localService === true); if (!voice) return; const u = new SpeechSynthesisUtterance(' '); u.voice = voice; u.volume = 0; S().speak(u); } catch { /* ses yok */ } }, { once: true, capture: true });
