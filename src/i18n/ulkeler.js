// Ziyaretçiye hangi dilde açılacağına karar verir. functions/ içindeki sunucu kodu ve testler kullanır.
// Dil eklerken: kodu LANGS listesine yaz, src/i18n/diller/ içine metin dosyasını koy, index.js içindeki tabloya ekle. Ülke tablosuna dokunma.
export const LANGS = ['tr', 'de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'vi', 'ja'];
export const FALLBACK = 'en';

// Ülkelerin resmi dilleri. İlk sıradaki en yaygın olandır. Henüz çevrilmemiş diller de yazılıdır, dil eklenince ülkesi kendiliğinden o dile geçer.
const TABLE = `
AD ca|AE ar|AF fa ps|AG en|AI en|AL sq|AM hy|AO pt|AR es|AS en sm|AT de|AU en|AW nl pap|AX sv|AZ az|BA bs hr sr|BB en|BD bn|BE nl fr de|BF mos fr|BG bg|BH ar|BI rn fr en
BJ fr|BL fr|BM en|BN ms|BO es|BQ nl|BR pt|BS en|BT dz|BW en tn|BY be ru|BZ en|CA en fr|CC en|CD fr|CF fr sg|CG fr|CH de fr it rm|CI fr|CK en|CL es|CM fr en|CN zh|CO es|CR es|CU es|CV pt|CW nl pap en|CX en|CY el tr|CZ cs
DE de|DJ fr ar|DK da|DM en|DO es|DZ ar|EC es|EE et|EG ar|EH ar|ER ti ar en|ES es|ET am|FI fi sv|FJ en|FK en|FM en|FO fo da|FR fr|GA fr|GB en|GD en|GE ka|GF fr|GG en|GH en|GI en|GL kl|GM en|GN fr|GP fr|GQ es fr pt|GR el|GT es|GU en|GW pt|GY en
HK zh en|HN es|HR hr|HT ht fr|HU hu|ID id|IE en ga|IL he|IM en|IN hi en|IO en|IQ ar ku|IR fa|IS is|IT it|JE en|JM en|JO ar|JP ja|KE sw en|KG ky ru|KH km|KI en|KM ar fr|KN en|KP ko|KR ko|KW ar|KY en|KZ kk ru
LA lo|LB ar|LC en|LI de|LK si ta|LR en|LS st en|LT lt|LU fr de lb|LV lv|LY ar|MA ar|MC fr|MD ro|ME cnr sr|MF fr|MG mg fr|MH mh en|MK mk sq|ML bm fr|MM my|MN mn|MO zh pt|MP en|MQ fr|MR ar|MS en|MT mt en|MU en fr|MV dv|MW en|MX es|MY ms|MZ pt
NA en|NC fr|NE ha fr|NF en|NG en|NI es|NL nl|NO no|NP ne|NR en|NU en|NZ en mi|OM ar|PA es|PE es|PF fr|PG en|PH tl en|PK ur en|PL pl|PM fr|PN en|PR es en|PS ar|PT pt|PW en|PY es gn|QA ar|RE fr|RO ro|RS sr|RU ru|RW rw en fr
SA ar|SB en|SC en fr|SD ar en|SE sv|SG en zh ms ta|SH en|SI sl|SJ no|SK sk|SL en|SM it|SN fr|SO so ar|SR nl|SS en|ST pt|SV es|SX nl en|SY ar|SZ en|TC en|TD fr ar|TG fr|TH th|TJ tg|TK en|TL pt tet|TM tk|TN ar|TO to en|TR tr|TT en|TV en|TW zh|TZ sw en
UA uk|UG en sw|US en|UY es|UZ uz|VA it|VC en|VE es|VG en|VI en|VN vi|VU bi en fr|WF fr|WS sm en|XK sq sr|YE ar|YT fr|ZA en zu xh af|ZM en|ZW en sn nd`;
export const COUNTRIES = new Map(TABLE.trim().split(/[|\n]/).map(r => { const [c, ...l] = r.split(' '); return [c, l]; }));

// "de-CH,de;q=0.9,fr;q=0.8" -> ['de', 'fr'], tercih sırasıyla.
const wanted = header => (header || '').split(',').map((p, i) => { const [tag, ...o] = p.trim().split(';'), q = o.find(x => x.trim().startsWith('q=')); return { l: tag.toLowerCase().split('-')[0], q: q ? +q.split('=')[1] || 0 : 1, i }; }).filter(x => x.q > 0).sort((a, b) => b.q - a.q || a.i - b.i).map(x => x.l);

// 1. Elle seçilen dil. 2. Ülkenin resmi dili; birden çoksa tarayıcının tercih ettiği, yoksa en yaygını. 3. Çevrilmemişse İngilizce.
// Ülke bilinmiyorsa (VPN, Tor) tarayıcının diline bakılır.
export function pickLang({ chosen, country, accept } = {}) {
  if (LANGS.includes(chosen)) return chosen;
  const browser = wanted(accept), official = COUNTRIES.get(country);
  if (!official) return browser.find(l => LANGS.includes(l)) || FALLBACK;
  const match = official.length > 1 && browser.find(l => official.includes(l) && LANGS.includes(l));
  return match || (LANGS.includes(official[0]) ? official[0] : FALLBACK);
}
