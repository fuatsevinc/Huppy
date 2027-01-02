// Video çekilirken oyuncuların takma adları yalnızca ekranda görünür, videoya girmez: video paylaşılabilir, başka çocukların adı içinde olmasın.
// Ekrandaki tuval (#out) kaydedildiği için adlar onun tam üstündeki ayrı bir tuvale, aynı yere ve aynı kalemle yazılır.
export const recording = () => !!globalThis.document?.querySelector?.('#cam.kayit');
let used = false; const sheet = () => globalThis.document?.getElementById('adlar');
// Her karenin başında.
export function wipeNames() { if (!used) return; used = false; const c = sheet(), h = c?.getContext('2d'); if (!h) return; h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, c.width, c.height); }
// Adın yazılacağı kalem: çekim yoksa oyunun kendi kalemi.
export function namePen(x) {
  if (!recording()) return x; const c = sheet(); if (!c) return null; if (c.width !== x.canvas.width || c.height !== x.canvas.height) { c.width = x.canvas.width; c.height = x.canvas.height; } used = true;
  const h = c.getContext('2d'); h.setTransform(x.getTransform()); for (const k of ['font', 'textAlign', 'textBaseline', 'lineJoin', 'lineWidth', 'strokeStyle', 'fillStyle', 'globalAlpha']) h[k] = x[k]; return h;
}
