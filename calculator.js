// Arithmetic expressions, including percentages, are evaluated locally.
export function calculate(input) {
  let s = input.toLowerCase().trim()
    .replace(/^(calculate|calc|solve|hisaab|hisab)\s*[:=]?\s*/, '')
    .replace(/\s*(kitna( hai)?|kya hai|equals|=|बताओ|कितना( है)?)\s*\??$/, '')
    .replace(/\b(ka|of)\b/g, '*').replace(/×|x/g, '*').replace(/÷/g, '/')
    .replace(/\s+/g, '');
  if (!s || s.length > 160 || !/^[0-9.+\-*/()% ^]+$/.test(s) || !/[+\-*/%^]/.test(s)) return null;
  const tokens = s.match(/(?:\d+\.?\d*|\.\d+)|[()+\-*/%^]/g);
  if (!tokens || tokens.join('') !== s) return null;
  let i = 0;
  function atom() {
    let n;
    if (tokens[i] === '(') {
      i++; n = sum(); if (tokens[i++] !== ')') throw Error();
    } else {
      const t = tokens[i++]; if (!t || !/^(?:\d+\.?\d*|\.\d+)$/.test(t)) throw Error();
      n = Number(t);
    }
    while (tokens[i] === '%') { i++; n /= 100; }
    return n;
  }
  function power() {
    if (tokens[i] === '+') { i++; return power(); }
    if (tokens[i] === '-') { i++; return -power(); }
    let n = atom();
    if (tokens[i] === '^') { i++; n **= power(); }
    return n;
  }
  function product() {
    let n = power();
    while (tokens[i] === '*' || tokens[i] === '/') {
      const op = tokens[i++]; const b = power(); n = op === '*' ? n * b : n / b;
    }
    return n;
  }
  function sum() {
    let n = product();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const op = tokens[i++]; const b = product(); n = op === '+' ? n + b : n - b;
    }
    return n;
  }
  try {
    const result = sum();
    if (i !== tokens.length || !Number.isFinite(result)) return null;
    return String(Number(result.toPrecision(12)));
  } catch { return null; }
}
