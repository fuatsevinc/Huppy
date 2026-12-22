// Dil yalnızca ziyaretçi kendisi seçince çereze yazılır (src/components/Languages.astro).
for (const a of document.querySelectorAll('[data-dil]')) a.addEventListener('click', () => { document.cookie = `dil=${a.dataset.dil};path=/;max-age=31536000;samesite=lax${location.protocol === 'https:' ? ';secure' : ''}`; });
const menu = document.querySelector('.diller');
document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
menu.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); e.stopPropagation(); } });
