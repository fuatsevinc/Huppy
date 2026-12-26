// Aramada büyük küçük harf, aksan ve kana farkı sayılmaz: "kopuk" yazan "Köpük patlat"ı, "ぱずる" yazan "パズル"ı bulur.
export const fold = s => s.normalize('NFKD').replace(/[İIı]/g, 'i').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/ß/g, 'ss')
  .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/\s+/g, ' ').trim();
