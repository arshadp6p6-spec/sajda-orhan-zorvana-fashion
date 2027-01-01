// Short, contextual answers for common Hinglish shopping questions.
export function dialogueAnswer(input, history = []) {
  const q = input.toLowerCase().replace(/[?!.,।]/g, ' ').replace(/\s+/g, ' ').trim();
  const workout = /work\s*out|w[ao]r[kq]\s*[oua]?a?u?t|warkuat|warku|exercise|kasrat|कसरत|व्यायाम|वर्कआउट/.test(q);
  if (workout && /app|bana|add|tracker|diary|दिन|बना|रोज|daily/.test(q)) {
    return 'Daily Workout Tracker taiyar hai. Ismein date, activity, duration aur notes add karke save kar sakte ho. Purani entries edit bhi kar sakte ho.';
  }
  const previous = history.filter(m => m.role === 'user').slice(-5)
    .map(m => m.content.toLowerCase()).join(' ');
  const clothing = /kap\s*r[ae]?|kapd|kapra|kapde|clothes|clothing|kurti|kurtiya|suit|कपड़|कपड|कुर्ती/.test(q);
  const online = /on\s*la?i?n|online|ऑनलाइन/.test(q);
  const selling = /sel+l?|bech|bechna|bechun|sale|saal|sell|बेच|सेल/.test(q);
  const priorClothing = /kap\s*r[ae]?|kapd|kapra|kapde|clothes|clothing|kurti|कपड़|कुर्ती/.test(previous);
  const priorSelling = /sel+l?|bech|sale|saal|बेच|सेल/.test(previous);
  if (/(ky|kya|kia) jawab|samajh nahi|samajh nhi|galat jawab|wrong answer|what are you saying/.test(q) && priorClothing) {
    return 'Maaf karo, pehle jawab saaf nahi tha. Tum online kapde bechna chahte ho. Kaunsa item bechoge, jaise kurti, suit ya saree?';
  }
  if (/kurti|kurtiya|कुर्ती/.test(q) && (priorClothing || priorSelling || online || selling || q === 'kurti')) {
    return 'Kurti online bechne ke liye pehle 3–5 designs chuno aur unki saaf photos, size chart, kapde ka fabric aur price likho. WhatsApp Business ya Instagram par catalogue banao. Order aane par stock aur delivery confirm karo. Price mein kharid, packing aur delivery ka kharch jodo. Tum kurti khud banate ho ya supplier se loge?';
  }
  if (clothing && (online || selling)) {
    return 'Online kapde bechne ke liye ek category chuno, jaise kurti ya suit. Supplier se price aur quality check karo. Photos aur size chart ke saath WhatsApp Business ya Instagram par catalogue banao. Order milne par stock, payment aur delivery confirm karo. Kaun se kapde bechna chahte ho?';
  }
  if (priorClothing && /^(price|kitna|kitne|rate|daam|dam|profit|munafa|margin|paise|cost)$/.test(q)) {
    return 'Kurti ka munafa nikalne ke liye selling price se kharid, packing aur delivery ka kharch ghatao. Misal ke liye ₹300 ki kurti ₹450 mein bechi aur ₹50 kharch hua, toh ₹100 bache. Apni kharid aur selling price batao.';
  }
  return null;
}
