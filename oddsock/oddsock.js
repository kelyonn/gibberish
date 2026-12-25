// Oddsock: messy text in, clean text out. engine({src, pile}) -> {say, out, steps}
const ODDSOCK = function () {
  const oops = m => { throw { say: m }; };
  const s_ = (n, w) => `${n} ${n === 1 ? w : w + 's'}`;
  const key = l => l.toLowerCase().replace(/\s+/g, ' ').trim();
  const str = x => { const m = x.match(/^"(.*)"$/); return (m ? m[1] : x).replace(/\\t/g, '\t').replace(/\\n/g, '\n'); };
  const PICK = {
    email: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, link: /https?:\/\/[^\s<>"')\]]+|www\.[^\s<>"')\]]+/g, number: /-?\d[\d,]*(?:\.\d+)?/g,
    hashtag: /#[\p{L}\p{N}_]+/gu, handle: /(?<![\w.])@\w+/g, phone: /\+?\d[\d ()-]{7,}\d/g, date: null
  };
  const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const DATE = /\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b|\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d\d)\b|\b(\d{1,2})(?:st|nd|rd|th)?[ -]+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?[ -]+(\d{4})\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})\b/gi;
  const iron = (l, us) => l.replace(DATE, (all, y, m, d, a, b, c, d2, mo, y2, mo3, d3, y3) => {
    let Y, M, D; if (y) [Y, M, D] = [+y, +m, +d]; else if (a) { [D, M, Y] = us ? [+b, +a, +c] : [+a, +b, +c]; if (M > 12 && D <= 12) [D, M] = [M, D]; if (Y < 100) Y += Y < 50 ? 2000 : 1900; } else if (mo) [Y, M, D] = [+y2, MON.indexOf(mo.toLowerCase()) + 1, +d2]; else [Y, M, D] = [+y3, MON.indexOf(mo3.toLowerCase()) + 1, +d3];
    const t = new Date(Date.UTC(Y, M - 1, D)); return t.getUTCMonth() === M - 1 && t.getUTCDate() === D ? t.toISOString().slice(0, 10) : all;
  });
  const wash = l => l.normalize('NFC').replace(/[\u200b-\u200d\ufeff\u00ad]/g, '').replace(/[\u00a0\u2000-\u200a\u202f\t ]+/g, ' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').trim();
  const title = l => l.toLowerCase().replace(/(^|[\s"'(-])(\p{L})/gu, (a, b, c) => b + c.toUpperCase());
  const cut = l => { const o = ['']; let q = false; for (const c of l) if (c === '"') q = !q; else if (c === ',' && !q) o.push(''); else o[o.length - 1] += c; return o; }; // commas, minding quotes
  const pat = (x, f) => { try { return new RegExp(str(x), f); } catch { oops(`${x} is not a pattern I can wear.`); } };
  const cq = v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;

  // each step: [pattern, what it does, what it mutters]
  const STEPS = [
    [/^wash$/, () => p => p.map(wash).filter(Boolean), 'Stains, double spaces and empty lines are out.'],
    [/^pick (email|link|number|hashtag|handle|phone)s?$/, m => p => p.flatMap(l => l.match(PICK[m[1]]) || []).map(x => m[1] === 'link' ? x.replace(/[.,;:!?]+$/, '') : x), 'Went through every pocket.'],
    [/^fold(?: (?:the )?duplicates)?$/, () => p => { const s = new Set(); return p.filter(l => { const k = key(l); return s.has(k) ? false : s.add(k); }); }, 'Matching ones folded together.'],
    [/^shrink$/, () => p => p.map(l => l.toLowerCase()), 'Should have read the label. All lowercase now.'],
    [/^stretch$/, () => p => p.map(l => l.toUpperCase()), 'All capitals. It looked calmer before.'],
    [/^starch$/, () => p => p.map(title), 'Crisp. Every Word Stands Up Straight.'],
    [/^iron (american )?dates( the long way)?$/, m => p => p.map(l => { const o = iron(l, m[1]); return m[2] ? o.replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, (a, y, k, d) => `${+d} ${MON[k - 1][0].toUpperCase()}${MON[k - 1].slice(1)} ${y}`) : o; }), m => m[1] ? 'Dates pressed flat, month first.' : 'Dates pressed flat. I read 03/04 as 3 April.'],
    [/^bleach (emoji|punctuation|numbers|tags|accents)$/, m => p => p.map(l => m[1] === 'emoji' ? l.replace(/[\p{Extended_Pictographic}\u{1f3fb}-\u{1f3ff}\ufe0f\u200d]/gu, '') : m[1] === 'punctuation' ? l.replace(/[^\p{L}\p{N}\s]/gu, '') : m[1] === 'numbers' ? l.replace(/\d+/g, '') : m[1] === 'tags' ? l.replace(/<[^>]*>/g, '') : l.normalize('NFD').replace(/\p{M}/gu, '')).map(l => l.replace(/ {2,}/g, ' ').trim()), 'Gone. My eyes are watering.'],
    [/^(keep|toss) (?:lines )?with (.+)$/, m => p => { const x = str(m[2]).toLowerCase(); return p.filter(l => l.toLowerCase().includes(x) === (m[1] === 'keep')); }, 'Sorted into two baskets. One went out of the window.'],
    [/^(keep|toss) (?:lines )?(over|under) (\d+) letters$/, m => p => p.filter(l => (m[2] === 'over' ? [...l].length > +m[3] : [...l].length < +m[3]) === (m[1] === 'keep')), 'Measured each one. With a tape.'],
    [/^split on (.+)$/, m => p => p.flatMap(l => l.split(str(m[1]))).map(l => l.trim()), 'Came apart at the seams, on purpose.'],
    [/^take columns? ([\d, and]+?)(?: by (.+))?$/, m => p => { const want = m[1].match(/\d+/g); return p.map(l => { const c = m[2] ? l.split(str(m[2])) : l.includes('\t') ? l.split('\t') : cut(l); return want.map(n => (c[n - 1] ?? '').trim()).join(', '); }); }, 'One pile out of many.'],
    [/^swap pattern (".*?") for (".*")$/, m => p => { const x = pat(m[1], 'gu'); return p.map(l => l.replace(x, str(m[2]))); }, 'Buttons replaced, by shape.'],
    [/^swap (".*?"|\S+) for (".*"|\S+)$/, m => p => p.map(l => l.split(str(m[1])).join(str(m[2]))), 'Buttons replaced.'],
    [/^(keep|toss) (?:lines )?matching (".*")$/, m => p => { const x = pat(m[2], 'iu'); return p.filter(l => x.test(l) === (m[1] === 'keep')); }, 'Held each one up to the light.'],
    [/^trim to (\d+) letters$/, m => p => p.map(l => { const c = [...l]; return c.length > +m[1] ? c.slice(0, Math.max(0, m[1] - 1)).join('').trimEnd() + '…' : l; }), 'Took the legs up a little.'],
    [/^sort( by length| by number)?( backwards)?$/, m => p => { const n = l => parseFloat((l.replace(/,/g, '').match(/-?\d+(\.\d+)?/) || ['Infinity'])[0]); const q = [...p].sort(m[1] === ' by length' ? (a, b) => a.length - b.length : m[1] ? (a, b) => n(a) - n(b) || 0 : (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true })); return m[2] ? q.reverse() : q; }, 'Everything in its drawer.'],
    [/^shuffle$/, () => p => { let s = 7; const q = [...p]; for (let i = q.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [q[i], q[j]] = [q[j], q[i]]; } return q; }, 'Why would anyone want this.'],
    [/^weigh$/, () => p => { const c = new Map(); for (const l of p) { const k = key(l), x = c.get(k) || [0, l]; x[0]++; c.set(k, x); } return [...c.values()].sort((a, b) => b[0] - a[0]).map(x => `${x[0]}\t${x[1]}`); }, 'Counted how often each one turns up.'],
    [/^number$/, () => p => p.map((l, i) => `${i + 1}. ${l}`), 'Name tags sewn in.'],
    [/^turn inside out$/, () => p => [...p].reverse(), 'Last one is first now.'],
    [/^hem with (".*?"|\S+)(?: and (".*"|\S+))?$/, m => p => p.map(l => str(m[1]) + l + (m[2] ? str(m[2]) : '')), 'Neat edges on every line.'],
    [/^hang as (json|csv|quotes|bullets|one line)$/, m => p => m[1] === 'json' ? JSON.stringify(p, null, 2).split('\n') : m[1] === 'csv' ? p.map(cq) : m[1] === 'quotes' ? [`(${p.map(l => `'${l.replace(/'/g, "''")}'`).join(', ')})`] : m[1] === 'bullets' ? p.map(l => '- ' + l) : [p.join(', ')], 'On the line, facing the sun.']
  ];
  function parse(l) {
    const t = l.trim(); let m;
    if (m = t.match(/^spin until dry:? (.+)$/i)) { const f = parse(m[1]); return { f: (p, tick) => { let a = p.join('\n'), n = 0; for (;;) { tick(); p = f.f(p, tick); const b = p.join('\n'); if (b.length > 4e6) oops('The drum is full. That swap makes the pile bigger every turn.'); if (a === b) return p; a = b; n++; } }, say: 'Went round until nothing changed.' }; }
    if (/^spin forever$/i.test(t)) return { f: (p, tick) => { for (let i = 0; ; i++) tick(p.push(p.shift())); }, say: '' };
    for (const [re, mk, say] of STEPS) if (m = t.match(new RegExp(re.source, 'i'))) { m = m.map((x, i) => i && x && !/"/.test(x) && !/^(keep|toss) .*(with|matching)|^swap|^split|^take|^hem/i.test(t) ? x.toLowerCase() : x); if (/^(keep|toss)/i.test(t)) m[1] = m[1].toLowerCase(); return { f: mk(m), say: typeof say === 'function' ? say(m) : say }; }
    oops(`"${t}" is not on my dial. Type help for the ones that are.`);
  }
  return function ({ src, pile, budget }) {
    let left = budget || Infinity; const tick = () => { if (--left < 0) throw { budget: true }; };
    let p = pile.split(/\r?\n/); const steps = [];
    for (const raw of src.split('\n')) { const l = raw.replace(/\s+# .*$|^#.*$/, '').trim(); if (!l) continue; const s = parse(l), a = p.length, before = p; p = s.f(p, tick); let same = 0; if (a === p.length) for (let i = 0; i < a; i++) same += p[i] === before[i]; const n = a - same;
      steps.push({ l, a, b: p.length, say: s.say, note: a !== p.length ? `${s_(a, 'line')} in, ${p.length} out.` : n ? `${s_(n, 'line')} changed.` : 'Nothing to do. It was already clean.' }); }
    return { out: p.join('\n'), n: p.length, steps };
  };
};
if (typeof module !== 'undefined') module.exports = ODDSOCK;
