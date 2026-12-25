import { loadSprites, sprite } from '../engine/games.js';
import { ROOT } from './root.js';
import { paint, scenes } from './scenes.js';

// Tek zamanlayıcı, yalnızca ekrandaki kartlar. Görsel yüklenmezse mevcut kapak kalır.
const media = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = document.querySelector('#motion');
const visible = new Set(), pending = new Map(), cards = new Map();
let enabled = !media.matches, raf = 0, last = 0;

function assets(names) {
  return Promise.all(names.map(name => {
    if (!pending.has(name)) pending.set(name,loadSprites(ROOT,[name]));
    return pending.get(name);
  }));
}

async function prepare(card) {
  const names = scenes[card.id][2].split(' ').filter(Boolean);
  await assets(names);
  if(names.some(name => !(sprite(name) instanceof HTMLImageElement))) return;
  card.ready = true;
  schedule();
}

function schedule() {
  if (!raf && enabled && !document.hidden && visible.size) raf = requestAnimationFrame(frame);
}

function frame(now) {
  raf = 0;
  if (!enabled || document.hidden || !visible.size) return;
  if (now-last >= 1000/25) {
    const dt = Math.min(.09,(now-last)/1000);
    last = now;
    for(const card of visible) {
      if (!card.ready || (card.small && !card.target && !card.focus)) continue;   // küçük karede ancak seçilince görünür
      const {canvas,ctx} = card;
      card.time += dt * (card.target || card.focus ? 1.22 : 1);
      const k = canvas.width/100;
      ctx.setTransform(k,0,0,k,0,0);
      paint(ctx,card.id,card.time,card.target);
      card.canvas.classList.add('hazir');
    }
  }
  schedule();
}

function start(card) {
  if (!card.loading) card.loading = prepare(card);
  schedule();
}

const resize = new ResizeObserver(entries => {
  for (const {target, contentRect} of entries) {
    const card = cards.get(target);
    const size = Math.min(480,Math.round(contentRect.width*Math.min(2,devicePixelRatio)));
    if (size && card.canvas.width!==size) card.canvas.width=card.canvas.height=size;
  }
});
const observer = new IntersectionObserver(entries => {
  for(const entry of entries) {
    const card = cards.get(entry.target);
    if(entry.isIntersecting) {
      visible.add(card);
      if(enabled) start(card);
    } else visible.delete(card);
  }
});
let index=0;
for (const img of document.querySelectorAll('img[data-game]')) {
  const id=img.dataset.game;
  if(!scenes[id]) continue;
  const canvas=document.createElement('canvas');
  canvas.dataset.scene=id;
  canvas.setAttribute('aria-hidden','true');
  canvas.width=canvas.height=240;
  const ctx=canvas.getContext('2d');
  if(!ctx) continue;
  img.after(canvas);
  const card={id,canvas,ctx,time:++index*.37,small:!!img.closest('.wall')};
  const link=img.closest('a');
  link.addEventListener('pointermove',e=>{
    if(!enabled || e.pointerType==='touch') return;
    const rect=img.getBoundingClientRect();
    const clamp=n=>Math.min(80,Math.max(20,n*100));
    card.target={x:clamp((e.clientX-rect.left)/rect.width),y:clamp((e.clientY-rect.top)/rect.height)};
  });
  link.addEventListener('pointerleave',()=>card.target=null);
  link.addEventListener('focus',()=>card.focus=true);
  link.addEventListener('blur',()=>card.focus=false);
  cards.set(img,card);
  resize.observe(img);
  observer.observe(img);
}

function setMotion(value) {
  enabled=value;
  toggle.textContent=enabled?toggle.dataset.stop:toggle.dataset.start;
  document.documentElement.classList.toggle('still',!enabled);
  window.dispatchEvent(new CustomEvent('huppio-motion',{detail:enabled}));
  if(enabled) visible.forEach(start);
}
document.addEventListener('visibilitychange',schedule);
media.addEventListener('change',()=>setMotion(!media.matches));
toggle.hidden=false;
toggle.addEventListener('click',()=>setMotion(!enabled));
setMotion(enabled);
