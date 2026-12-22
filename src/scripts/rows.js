for (const band of document.querySelectorAll('.band')) {
  const list = band.querySelector('ul'), box = band.querySelector('.arrows'), [back, next] = box.children;
  const mark = () => { const room = list.scrollWidth - list.clientWidth; box.hidden = room < 8; back.disabled = list.scrollLeft < 8; next.disabled = list.scrollLeft > room - 8; };
  for (const b of [back, next]) b.onclick = () => list.scrollBy({ left: b.dataset.yon * list.clientWidth * .8, behavior: 'smooth' });
  list.addEventListener('scroll', mark, { passive: true }); new ResizeObserver(mark).observe(list);
}
