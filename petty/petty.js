// Petty: rules in, complaints out. engine({src, data, today}) -> {notes, rules, cols, rows, bad}
const PETTY = function () {
  const oops = m => { throw { say: m }; };
  function table(t) {
    const rows = [], at = []; let r = [''], q = false, ln = 1, from = 1; const s = t.replace(/\r/g, '').trim(), sep = s.split('\n')[0].includes('\t') ? '\t' : ',';
    if (s[0] === '[' || s[0] === '{') { let j; try { j = JSON.parse(s); } catch { oops('That JSON does not even open. I had other plans today, you know.'); } j = Array.isArray(j) ? j : [j]; const c = [...new Set(j.flatMap(o => Object.keys(o || {})))]; return { cols: c, at: j.map(() => 1), rows: j.map(o => c.map(k => o?.[k] == null ? '' : typeof o[k] === 'object' ? JSON.stringify(o[k]) : String(o[k]))) }; }
    for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '\n') ln++; if (q) { if (c === '"') { if (s[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else q = false; } else r[r.length - 1] += c; } else if (c === '"' && r[r.length - 1] === '') q = true; else if (c === sep) r.push(''); else if (c === '\n') { rows.push(r); at.push(from); from = ln; r = ['']; } else r[r.length - 1] += c; }
    rows.push(r); at.push(from); const cols = rows.shift().map(x => x.trim()); at.shift(); return { cols, at, rows: rows.map(x => cols.map((_, i) => (x[i] ?? '').trim())) };
  }
  const isDate = v => { const m = v.match(/^(\d{4})-(\d\d)-(\d\d)$/); if (!m) return false; const d = new Date(Date.UTC(m[1], m[2] - 1, m[3])); return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; };
  const KIND = {
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v), link: v => /^https?:\/\/\S+\.\S+$/.test(v), number: v => v !== '' && !isNaN(v), 'whole number': v => /^-?\d+$/.test(v), date: isDate, phone: v => /^\+?[\d ()-]{8,}$/.test(v) && v.replace(/\D/g, '').length >= 8, 'yes or no': v => /^(yes|no|true|false)$/i.test(v)
  };
  const JAB = {
    email: ['Bold of you to call that an email.', 'I will just guess the rest, shall I?', 'Lovely word. Not an email.'],
    blank: ['Left blank. Like my weekend plans, because of you.', 'Nothing here. Noted.', 'You had one box to fill.'],
    twin: ['Two of them. Because one was clearly not enough.', 'Seen this one before. We all have.'],
    range: ['Really.', 'I am sure you had your reasons.', 'Read that again, slowly.'],
    list: ['Creative. Not on the list, though.', 'We agreed on the list. I was there.'],
    sum: ['I did the maths. Someone had to.', 'Close. That is not a compliment.'],
    date: ['A date from a calendar only you own.', 'That day does not exist. Neither does my patience.'],
    kind: ['That is not what that is.', 'We talked about this.'],
    order: ['It ended before it began. Same.', 'Time only goes one way in this kitchen.'],
    long: ['It was a box, not a diary.', 'Shorter. Please. For all of us.']
  };
  function maths(s, col) { // safe little calculator, no eval
    const t = s.match(/\d+\.?\d*|[a-z_]\w*|[-+*/()]/gi) || []; let i = 0;
    const atom = () => { const x = t[i++]; if (x === '(') { const v = sum(); i++; return v; } if (x === undefined) oops('That sum stops halfway. Typical.'); if (/^\d/.test(x)) return () => +x; const c = col(x); return r => r[c] === '' ? NaN : +r[c]; };
    const mul = () => { let a = atom(); while (t[i] === '*' || t[i] === '/') { const o = t[i++], b = atom(), l = a; a = o === '*' ? r => l(r) * b(r) : r => l(r) / b(r); } return a; };
    const sum = () => { let a = mul(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], b = mul(), l = a; a = o === '+' ? r => l(r) + b(r) : r => l(r) - b(r); } return a; };
    return sum();
  }
  const words = s => (s.match(/"[^"]*"|[^,\s]+(?: [^,\s"]+)*/g) || []).map(x => x.replace(/^"|"$/g, '').replace(/^or "?/, '')).filter(x => x && x !== 'or');
  // returns test(row, i) -> null when fine, or {c: column, k: which jab, p: plain words}
  function rule(l, T, today) {
    const col = n => { const i = T.cols.findIndex(c => c.toLowerCase() === n.toLowerCase()); return i < 0 ? oops(`There is no "${n}" here. There is ${T.cols.join(', ')}. I can read, you know.`) : i; };
    let m;
    if (m = l.match(/^if (\w+) is (not )?("[^"]*"|\w+) then (.+)$/i)) { const c = col(m[1]), v = m[3].replace(/"/g, '').toLowerCase(), not = !!m[2], f = rule(m[4], T, today); return (r, i) => ((v === 'blank' ? r[c] === '' : r[c].toLowerCase() === v) !== not ? f(r, i) : null); }
    if (m = l.match(/^(?:every(?:one|body| row)? |\w+ )?needs an? (\w+)$/i) || l.match(/^(\w+) is not blank$/i)) { const c = col(m[1]); return r => r[c] === '' ? { c, k: 'blank', p: `${T.cols[c]} is blank` } : null; }
    if (m = l.match(/^(\w+) is blank$/i)) { const c = col(m[1]); return r => r[c] !== '' ? { c, k: 'range', p: `${T.cols[c]} should be blank, not "${r[c]}"` } : null; }
    if (m = l.match(/^(?:every )?(\w+) (?:looks|should look|is) (?:like )?(?:an? )?(email|link|number|whole number|date|phone|yes or no)$/i)) { const c = col(m[1]), k = m[2].toLowerCase(); return r => r[c] === '' || KIND[k](r[c]) ? null : { c, k: k === 'email' || k === 'date' ? k : 'kind', p: `"${r[c]}" is not ${k === 'email' ? 'an' : 'a'} ${k}` }; }
    if (m = l.match(/^(\w+) is between (\S+) and (\S+)$/i)) { const c = col(m[1]), a = m[2], b = m[3], d = isDate(a); return r => r[c] === '' ? null : (d ? r[c] >= a && r[c] <= b : +r[c] >= +a && +r[c] <= +b) ? null : { c, k: 'range', p: `${T.cols[c]} is ${r[c]}, not between ${a} and ${b}` }; }
    if (m = l.match(/^(\w+) is (over|under|at least|at most) (-?[\d.]+)$/i)) { const c = col(m[1]), n = +m[3], o = m[2].toLowerCase(), t = { over: v => v > n, under: v => v < n, 'at least': v => v >= n, 'at most': v => v <= n }[o]; return r => r[c] === '' || t(+r[c]) ? null : { c, k: 'range', p: `${T.cols[c]} is ${r[c]}, not ${o} ${n}` }; }
    if (m = l.match(/^(\w+) is (?:at most|under) (\d+) letters$/i)) { const c = col(m[1]); return r => r[c].length <= +m[2] ? null : { c, k: 'long', p: `${T.cols[c]} is ${r[c].length} letters long` }; }
    if (m = l.match(/^(\w+) is (?:one of )?(".*)$/i) || l.match(/^(\w+) is one of (.+)$/i)) { const c = col(m[1]), v = words(m[2]), low = v.map(x => x.toLowerCase()); return r => r[c] === '' || low.includes(r[c].toLowerCase()) ? null : { c, k: 'list', p: `"${r[c]}" is not one of ${v.join(', ')}` }; }
    if (m = l.match(/^no two(?: rows)? share an? (\w+)$/i)) { const c = col(m[1]), seen = new Map(); return (r, i) => { const k = r[c].toLowerCase(); if (!k) return null; if (seen.has(k)) return { c, k: 'twin', p: `${T.cols[c]} "${r[c]}" is already on row ${seen.get(k) + 1}` }; seen.set(k, i); return null; }; }
    if (m = l.match(/^(\w+) (?:is|comes) (after|before) (\w+)$/i)) { const a = col(m[1]), b = col(m[3]), af = m[2].toLowerCase() === 'after'; return r => !r[a] || !r[b] || (af ? r[a] >= r[b] : r[a] <= r[b]) ? null : { c: a, k: 'order', p: `${T.cols[a]} ${r[a]} is not ${m[2]} ${T.cols[b]} ${r[b]}` }; }
    if (m = l.match(/^(\w+) (?:equals|should equal|is) ([\w.]+ ?[-+*/].*)$/i)) { const c = col(m[1]), f = maths(m[2], col); return r => { const w = f(r); return r[c] === '' || isNaN(w) || Math.abs(+r[c] - w) < .006 ? null : { c, k: 'sum', p: `${T.cols[c]} is ${r[c]}, should be ${+w.toFixed(2)}` }; }; }
    if (m = l.match(/^(\w+) matches (".*")$/i)) { const c = col(m[1]); let x; try { x = new RegExp(m[2].slice(1, -1), 'u'); } catch { oops('That pattern is broken. I did not touch it.'); } return r => r[c] === '' || x.test(r[c]) ? null : { c, k: 'kind', p: `${T.cols[c]} "${r[c]}" does not match ${m[2]}` }; }
    if (m = l.match(/^(\w+) (starts|ends) with "(.*)"$/i)) { const c = col(m[1]), st = /starts/i.test(m[2]); return r => r[c] === '' || (st ? r[c].startsWith(m[3]) : r[c].endsWith(m[3])) ? null : { c, k: 'kind', p: `${T.cols[c]} "${r[c]}" does not ${st ? 'start' : 'end'} with "${m[3]}"` }; }
    if (m = l.match(/^(\w+) is in the (past|future)$/i)) { const c = col(m[1]), past = /past/i.test(m[2]); return r => !isDate(r[c]) || (past ? r[c] < today : r[c] > today) ? null : { c, k: 'date', p: `${T.cols[c]} ${r[c]} is not in the ${m[2]}` }; }
    if (m = l.match(/^(\w+) is (lowercase|uppercase)$/i)) { const c = col(m[1]), f = /^l/i.test(m[2]) ? 'toLowerCase' : 'toUpperCase'; return r => r[c] === r[c][f]() ? null : { c, k: 'kind', p: `${T.cols[c]} "${r[c]}" is not ${m[2]}` }; }
    if (m = l.match(/^there (?:is|are) at (least|most) (\d+) rows?$/i)) { const n = T.rows.length, bad = m[1] === 'least' ? n < +m[2] : n > +m[2]; return Object.assign(() => null, { whole: bad ? `there ${n === 1 ? 'is' : 'are'} ${n} rows, not at ${m[1]} ${m[2]}` : '' }); }
    oops(`"${l}" is not a rule. It is barely a sentence. Type help.`);
  }
  return function ({ src, data, today = new Date().toISOString().slice(0, 10), budget }) {
    const T = table(data), notes = [], rules = [], skip = new Set(), used = {}; let nice = false;
    const L = src.split('\n').map(x => x.replace(/\s+# .*$|^#.*$/, '').trim()).filter(Boolean);
    for (const l of L) { let m; if (/^be nice$/i.test(l)) nice = true; else if (/^be petty$/i.test(l)) nice = false; else if (m = l.match(/^let row (\d+) go$/i)) skip.add(+m[1] - 1); else if (/^sulk$/i.test(l)) { for (let i = 0; ; i++) if (budget && i > budget) throw { budget: true }; } else rules.push({ l, f: rule(l, T, today), n: 0 }); }
    for (const R of rules) if (R.f.whole) { R.n++; notes.push({ row: 0, line: 1, c: -1, p: R.f.whole, jab: nice ? '' : 'I counted. Then I counted again.', r: R.l }); }
    for (const R of rules) T.rows.forEach((r, i) => { if (skip.has(i)) return; const x = R.f(r, i); if (x) { R.n++; const j = JAB[x.k]; used[x.k] = (used[x.k] ?? -1) + 1; notes.push({ row: i + 1, line: T.at[i], c: x.c, p: x.p, jab: nice ? '' : j[used[x.k] % j.length], r: R.l }); } });
    notes.sort((a, b) => a.row - b.row);
    return { notes, rules: rules.map(r => ({ l: r.l, n: r.n })), cols: T.cols, rows: T.rows, nice, skip: skip.size };
  };
};
if (typeof module !== 'undefined') module.exports = PETTY;
