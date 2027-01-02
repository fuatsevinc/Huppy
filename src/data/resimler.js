// Tarayıcının ekrana göre seçtiği resim boyları. Küçükleri src/pages/kucuk/ üretir.
export const SQUARE_SIZES = [240, 400], HERO_SIZES = [640, 1024];
const V = '?v=132';   // kapak değişince artır: tarayıcı eskisini saklamasın
export const wide = slug => `/kapaklar/${slug}.webp${V}`;
export const square = slug => ({ src: `/kapaklar/${slug}-kare.webp${V}`, srcset: [...SQUARE_SIZES.map(w => `/kucuk/${slug}-kare-${w}.webp${V} ${w}w`), `/kapaklar/${slug}-kare.webp${V} 640w`].join(', ') });
export const hero = { src: '/huppio/hero.webp', srcset: [...HERO_SIZES.map(w => `/kucuk/hero-${w}.webp ${w}w`), '/huppio/hero.webp 1536w'].join(', ') };
