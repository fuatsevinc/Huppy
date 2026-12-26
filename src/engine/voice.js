// Önceden hazırlanmış konuşma: bir dilin bütün sözleri tek dosyada, sitenin kendi sunucusundadır. Telefonun kendi okuma sesi kullanılmaz, çünkü her cihazda yoktur.
// Dosya: ilk dört bayt başlığın uzunluğu, sonra başlık [[söz, bayt, saniye], ...], sonra sözlerin mp3 parçaları. tools/ses/paketle.py üretir.
export function unpack(buffer) {
  const n = new DataView(buffer).getUint32(0, true), clips = new Map(); let at = 4 + n;
  for (const [text, bytes, time] of JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n)))) { clips.set(text, { at, bytes, time }); at += bytes; }
  return clips;
}
const STEP = .04;   // ağzın açıklığı bu aralıklarla ölçülür
const loudness = b => { const d = b.getChannelData(0), n = Math.round(b.sampleRate * STEP), out = []; for (let i = 0; i < d.length; i += n) { let s = 0; const end = Math.min(d.length, i + n); for (let k = i; k < end; k += 4) s += d[k] * d[k]; out.push(Math.sqrt(s / Math.ceil((end - i) / 4))); } const top = Math.max(.01, ...out); return out.map(v => Math.min(1, v / top * 1.15)); };

export class Voice {
  constructor(url) { this.url = url; this.now = null; this.turn = 0; this.load(); }
  // Oyun bu dosyayı beklemez. İnmezse sonraki sözde yeniden denenir.
  load() { return this.job ??= fetch(this.url).then(r => { if (!r.ok) throw new Error('ses ' + r.status); return r.arrayBuffer(); }).then(b => { this.clips = unpack(b); this.data = b; }).catch(e => { console.warn(e); setTimeout(() => { this.job = null; }, 4000); }); }
  // Sözü söyler ve kaç saniye süreceğini döndürür. Ses yoksa 0 döner, oyun kendi "bıdı bıdı" sesini çalar.
  say(text, sound) {
    this.hush(); if (!this.clips) { this.load(); return 0; } const c = this.clips.get(text); if (!c || sound?.ctx.state !== 'running') return 0;
    const turn = this.turn; this.decode(c, sound.ctx).then(b => { if (turn === this.turn) this.play(b, c, sound); }).catch(e => console.warn(e)); return c.time;
  }
  async decode(c, ctx) { return c.buffer ??= await ctx.decodeAudioData(this.data.slice(c.at, c.at + c.bytes)); }
  play(buffer, c, sound) { const { ctx } = sound, s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.5; s.buffer = buffer; s.connect(g).connect(sound.bus); s.start(); c.level ??= loudness(buffer); this.now = { s, g, c, ctx, at: ctx.currentTime }; sound.duck(buffer.duration, .3); }
  // Ağzın açıklığı, 0 ile 1 arası.
  level() { const o = this.now; return o ? o.c.level[(o.ctx.currentTime - o.at) / STEP | 0] || 0 : 0; }
  // Yarıda kesilen söz çıtlamasın diye çok kısa sürede kısılır.
  hush() { this.turn++; const o = this.now; this.now = null; if (!o) return; o.g.gain.setTargetAtTime(0, o.ctx.currentTime, .012); try { o.s.stop(o.ctx.currentTime + .06); } catch { /* söz zaten bitmiş */ } }
  sleep() { this.hush(); for (const c of this.clips?.values() || []) c.buffer = undefined; }
}
