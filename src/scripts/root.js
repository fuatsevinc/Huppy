// Sitenin kök adresi. Site bir alt klasörden sunulursa <html data-root> bunu değiştirir.
// data-dosya, klasör adresini açamayan yerlerde (önizleme) 'index.html' olur.
export const pageUrl = path => ROOT + path + (document.documentElement.dataset.dosya || '');
export const ROOT = new URL(document.documentElement.dataset.root || '/', location.href).href;
