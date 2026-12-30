// Oyuncu kartındaki resimlerin adresleri. Derlemede sayfaya yazılır, oyun motoru her sayfaya inmesin diye.
import { spriteUrl } from '../engine/games.js'; import { FACES } from '../scripts/oyuncu.js';
export const faceUrls = Object.fromEntries(FACES.map(f => [f, '/' + spriteUrl(f)]));
