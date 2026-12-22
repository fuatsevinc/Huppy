// Sitenin kök adresi. Site bir alt klasörden sunulursa <html data-root> bunu değiştirir.
export const ROOT = new URL(document.documentElement.dataset.root || '/', location.href).href;
