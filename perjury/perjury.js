// Perjury: you describe a thing, it lies about it. engine({src, format}) -> {say, table, text}
const PERJURY = function () {
  const list = t => t.trim().split(/\s*,\s*/);
  const W = {
    first: list('Aarav, Meera, Rohan, Ananya, Vikram, Priya, Kabir, Diya, Arjun, Ishita, Nikhil, Tara, Farhan, Zoya, Dev, Leela, Ravi, Asha, Karthik, Sneha, Imran, Kavya, Manoj, Pooja, Sanjay, Lakshmi, Harish, Nisha, Yusuf, Divya, Omar, Sara, Mateo, Lucia, Hiro, Yuki, Ingrid, Lars, Amara, Kofi, Chloe, Hugo, Elif, Emre, Nadia, Pavel, Grace, Finn, Maya, Samuel, Noor, Theo, Ada, Bruno, Celine, Dario, Esther, Felix, Greta, Hana, Ivan, Jonas, Keiko, Liam, Mira, Nils, Olga, Paulo, Quinn, Rosa, Stefan, Thandi, Umar, Vera, Wanda, Ximena, Yara, Zane, Aisha, Bilal, Carmen, Dmitri, Eva, Freya, Gustavo, Helena, Isabel, Javier, Kwame, Lina, Marta, Naomi, Oscar, Petra, Rafael, Selma, Tomas, Ursula, Viktor, Wen, Anika, Benoit, Claudia, Dolores, Ebba, Fatima, George, Huda, Ines, Jin, Khadija, Luca, Mei, Nora, Otto, Pilar, Rania, Soren, Tuan, Willa'),
    last: list('Rao, Iyer, Sharma, Menon, Khan, Patel, Reddy, Das, Bose, Gupta, Nair, Shetty, Fernandes, Kaur, Pillai, Joshi, Verma, Hegde, Mehta, Chandra, Bhat, Kulkarni, Mishra, Sinha, Costa, Silva, Tanaka, Sato, Berg, Lind, Mensah, Okafor, Dubois, Laurent, Yilmaz, Demir, Novak, Petrov, Murphy, Walsh, Clarke, Haddad, Aziz, Moreau, Rossi, Weber, Klein, Adeyemi, Almeida, Andersen, Baker, Banda, Becker, Bianchi, Boateng, Castillo, Chen, Cohen, Cruz, Dahl, Diallo, Eriksen, Farouk, Fischer, Flores, Fontaine, Garcia, Greene, Hansen, Hassan, Hoffman, Horvat, Ito, Ivanova, Jansen, Kamau, Kim, Kovac, Kowalski, Larsen, Lopez, Mahmoud, Marino, Martins, Mbeki, Mori, Nakamura, Ndiaye, Nguyen, Nilsson, Oliveira, Ortiz, Osei, Park, Pereira, Popescu, Quist, Ramirez, Ricci, Romero, Saleh, Santos, Schmidt, Shah, Singh, Sokolov, Suzuki, Svensson, Tran, Turner, Usman, Vargas, Visser, Vogel, Watanabe, Wolff, Yamada, Young, Zhang, Zimmer'),
    city: list('Bengaluru, Mysuru, Mumbai, Pune, Chennai, Hyderabad, Kochi, Jaipur, Kolkata, Delhi, Visakhapatnam, Ahmedabad, Lucknow, Indore, Coimbatore, Goa, Lisbon, Osaka, Accra, Oslo, Lyon, Izmir, Nairobi, Lima, Quito, Bogota, Montreal, Austin, Denver, Leeds, Glasgow, Cork, Ghent, Utrecht, Bremen, Graz, Turin, Seville, Porto, Gdansk, Brno, Riga, Tartu, Tampere, Malmo, Aarhus, Bergen, Tunis, Dakar, Lagos, Kampala, Durban, Hanoi, Cebu, Penang, Busan, Sapporo, Perth, Hobart, Auckland'),
    country: list('India, Portugal, Japan, Ghana, Norway, France, Turkey, Brazil, Ireland, Germany, Kenya, Peru, Ecuador, Canada, Belgium, Austria, Italy, Spain, Poland, Latvia, Estonia, Finland, Sweden, Denmark, Tunisia, Senegal, Nigeria, Uganda, South Africa, Vietnam, Malaysia, South Korea, Australia, New Zealand, Mexico, Chile'),
    street: list('Elm Street, Station Road, Temple Lane, Canal View, Hill Road, Market Street, Garden Lane, Lake Road, Mill Street, Church Road, Harbour Way, Orchard Close, Old Post Road, Tannery Lane, Museum Street, Railway Colony'),
    job: list('Night clerk, Data analyst, Beekeeper, Tram driver, Product manager, Pastry chef, Notary, Welder, Backend engineer, Ghostwriter, Nurse, Electrician, Librarian, Accountant, Florist, Geologist, Barista, Site inspector, Translator, Piano tuner, Sales lead, Plumber, Teacher, Locksmith, Archivist, Support engineer, Tailor, Judge, Lighthouse keeper, Intern'),
    company: list('Plausible Ltd, Definitely Real Co, Harmless Holdings, Northwind Pickles, Oakfield Freight, Paper Lantern Labs, Sunday Motors, Quiet Harbour Foods, Second Opinion Media, Tall Order Coffee, Blue Kettle Works, Fine Print Partners, Loose Change Bank, Almost Audio, Third Drawer Design, Moonlit Plumbing, Good Enough Glass, Left Shoe Logistics, Honest Mistake Software, Pigeon Post'),
    product: list('Desk lamp, Steel bottle, Rain jacket, Wireless mouse, Notebook, Mango pickle, Bluetooth speaker, Running shoes, Cast iron pan, Umbrella, Phone case, Board game, Yoga mat, Ceramic mug, Backpack, Alarm clock, Cricket bat, Table fan, Extension cord, Travel pillow, Filter coffee kit, Garden gloves, Wall hook, Bicycle bell'),
    colour: list('red, orange, yellow, green, teal, blue, violet, black, white, grey, pink, brown'),
    weekday: list('Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday'),
    month: list('January, February, March, April, May, June, July, August, September, October, November, December'),
    word: list('lantern, pickle, orbit, velvet, harbour, gravel, mango, thunder, biscuit, copper, willow, pepper, saddle, marble, ribbon, walnut, anchor, puddle, lemon, cactus, trumpet, blanket, comet, ladder'),
    excuse: 'I was asleep.|The dog did it.|My phone died.|I have never been to that shop.|It was like that when I arrived.|I thought it was a rehearsal.|The train was late.|That is my twin.|I pressed the wrong button.|My cousin has the receipt.|It was dark.|I assumed it was a gift.|The website told me to.|I was in a different city.|I do not own a hat.|Nobody told me it was Tuesday.'.split('|'),
    review: 'It arrived. I will give it that.|Better than my last three.|My mother likes it more than me.|Does what it says. Loudly.|Five stars, four of them for the box.|I would buy it again, sadly.|Smaller than my hopes.|Works fine once you stop reading the manual.|My neighbour bought one too. We do not discuss it.|Exactly as pictured, which was the problem.|Good. Next question.|It survived my children.'.split('|'),
    sentence: 'The meeting was moved to a smaller room.|Nobody could find the second key.|All the lights were already on.|She returned the book without a word.|The lift stopped between two floors.|He counted the chairs twice.|It rained only on our side of the street.|The parcel was heavier than it looked.|They agreed to try again on Monday.|The kettle had been boiling for an hour.'.split('|')
  };
  const ODDS = { usually: 70, often: 40, sometimes: 20, rarely: 5, 'hardly ever': 1 };
  const oops = m => { throw { say: m }; };
  let left = Infinity;
  const tick = () => { if (--left < 0) throw { budget: true }; };
  const seeded = s => { let h = 1779033703; for (const c of s) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const ODD = { person: 'people', child: 'children', man: 'men', woman: 'women', mouse: 'mice', goose: 'geese', staff: 'staff', sheep: 'sheep' };
  const one = w => Object.keys(ODD).find(k => ODD[k] === w.toLowerCase()) || w.replace(/ies$/, 'y').replace(/(ss|sh|ch|x)es$/, '$1').replace(/([^s])s$/, '$1').toLowerCase();
  const many = w => ODD[w] || (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|sh|ch|x)$/.test(w) ? w + 'es' : w + 's');
  const iso = d => new Date(d).toISOString().slice(0, 10), DAY = 864e5;
  const places = s => (s.split('.')[1] || '').length;
  const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const round = (n, d) => +n.toFixed(d);

  // a small calculator for "works out as price * qty"
  function maths(s) {
    const t = s.match(/\d+\.?\d*|[a-z_]\w*|[-+*/()]/gi) || []; let i = 0;
    const atom = () => { const x = t[i++]; if (x === '(') { const v = sum(); if (t[i++] !== ')') oops('A bracket never closed. Suspicious.'); return v; } if (x === '-') { const v = atom(); return r => -v(r); } if (x === undefined) oops('That sum stops halfway.'); if (/^\d/.test(x)) return () => +x; return r => x in r ? +r[x] : oops(`Nobody has mentioned "${x}" yet. Put it higher up.`); };
    const mul = () => { let a = atom(); while (t[i] === '*' || t[i] === '/') { const o = t[i++], b = atom(), l = a; a = o === '*' ? r => l(r) * b(r) : r => l(r) / b(r); } return a; };
    const sum = () => { let a = mul(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], b = mul(), l = a; a = o === '+' ? r => l(r) + b(r) : r => l(r) - b(r); } return a; };
    const f = sum(); if (i < t.length) oops(`I lost the thread at "${t[i]}".`); return f;
  }

  const lit = s => { s = s.trim(); const q = s.match(/^"(.*)"$/); return q ? q[1] : s !== '' && !isNaN(s) ? +s : s; };
  const get = (r, k) => k in r ? r[k] : oops(`Nobody has mentioned "${k}" yet. Put it higher up.`);

  // turns the words after a field name into a function that makes one lie
  function lie(spec, world, meta) {
    let m; const s = spec.trim();
    if (!s) oops('You named a field and then said nothing. That is your right to silence, not a value.');
    if (m = s.match(/^(.*) never (over|under) (-?[\d.]+)$/i)) { const f = lie(m[1], world, meta), n = +m[3], over = m[2] === 'over'; return (r, g, i, w) => over ? Math.min(f(r, g, i, w), n) : Math.max(f(r, g, i, w), n); }
    if (m = s.match(/^(.*?),? never the same twice$/i)) { const f = lie(m[1], world, meta), seen = new Set(); meta.unique = true; return (r, g, i) => { for (let k = 0; k < 2000; k++) { const v = f(r, g, i); if (v === null || !seen.has(v)) { seen.add(v); return v; } } oops(`I ran out of different lies after ${seen.size}. Give me more room.`); }; }
    if (m = s.match(/^an? earlier (\w+)'s (\w+)$/i)) { meta.link = [m[1].toLowerCase(), m[2]]; meta.self = true; return (r, g, i, rows) => rows.length ? rows[g() * rows.length | 0][m[2]] : null; }
    if (m = s.match(/^(?:each|every) (\w+)'s (\w+),? in turn$/i)) { const t = m[1].toLowerCase(), k = m[2]; meta.link = [t, k]; return (r, g, i) => { const p = world(t), x = p[i % p.length]; return k in x ? x[k] : oops(`${an(t)} has no ${k}. I checked.`); }; }
    if (m = s.match(/^nothing (\d+)% of the time,? otherwise (.*)$/i)) { const f = lie(m[2], world, meta); return (r, g, i, w) => { const v = f(r, g, i, w); return g() * 100 < +m[1] ? null : v; }; }
    if (m = s.match(/^if (\w+) (?:is )?(over|under|is|not) ("[^"]*"|\S+) then (.*?),? otherwise (.*)$/i) || s.match(/^if (\w+) ()(is) ("[^"]*"|\S+) then (.*?),? otherwise (.*)$/i)) {
      const a = m.slice(1).filter(x => x !== ''), [k, op, v0, yes, no] = a, v = lit(v0), y = lie(yes, world, meta), n = lie(no, world, meta);
      return (r, g, i, w) => { const x = get(r, k), hit = op === 'over' ? x > v : op === 'under' ? x < v : op === 'not' ? x !== v : String(x) === String(v); return (hit ? y : n)(r, g, i, w); };
    }
    if (m = s.match(/^counts from (\d+)$/i)) { meta.unique = true; return (r, g, i) => +m[1] + i; }
    if (m = s.match(/^(?:their )?(\w+) at "([^"]+)"$/i)) { meta.unique = true; const seen = new Map(); return r => { const b = String(get(r, m[1])).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, ''), n = (seen.get(b) || 0) + 1; seen.set(b, n); return `${b}${n > 1 ? n : ''}@${m[2]}`; }; }
    if (m = s.match(/^some (\w+)'s (\w+)$/i)) { const t = m[1].toLowerCase(), k = m[2]; meta.link = [t, k]; return (r, g) => { const p = world(t); const x = p[g() * p.length | 0]; return k in x ? x[k] : oops(`A ${t} has no ${k}. I checked.`); }; }
    if (m = s.match(/^(\d{4}-\d\d-\d\d) to (\d{4}-\d\d-\d\d)$/)) { const a = +new Date(m[1]), n = (new Date(m[2]) - a) / DAY + 1; if (!(n > 0)) oops('Those dates run backwards.'); return (r, g) => iso(a + DAY * (g() * n | 0)); }
    if (m = s.match(/^some(?:time|day) in (\d{4})$/i)) { const a = Date.UTC(+m[1], 0, 1), n = (Date.UTC(+m[1] + 1, 0, 1) - a) / DAY; return (r, g) => iso(a + DAY * (g() * n | 0)); }
    if (m = s.match(/^up to (\d+) days after (?:their |the )?(\w+)$/i)) return (r, g) => { const d = get(r, m[2]); return d && iso(+new Date(d) + DAY * (1 + (g() * +m[1] | 0))); };
    if (m = s.match(/^(-?[\d.]+) to (-?[\d.]+)$/)) { const d = Math.max(places(m[1]), places(m[2])), a = +m[1], b = +m[2]; if (b < a) oops(`${a} to ${b}? Smallest first.`); return d ? (r, g) => round(a + g() * (b - a), d) : (r, g) => a + Math.floor(g() * (b - a + 1)); }
    if (m = s.match(/^about (-?[\d.]+)(?: give or take ([\d.]+))?$/i)) { const c = +m[1], w = m[2] ? +m[2] : Math.abs(c) / 5, d = Math.max(places(m[1]), places(m[2] || '')); return (r, g) => round(c + w * Math.sqrt(-2 * Math.log(1 - g())) * Math.cos(6.2831853 * g()), d); }
    if (m = s.match(/^true (\d+)% of the time$/i)) return (r, g) => g() * 100 < +m[1];
    if (m = s.match(/^looks like "([^"]+)"$/i)) return (r, g) => m[1].replace(/[#?]/g, c => c === '#' ? g() * 10 | 0 : 'ABCDEFGHJKLMNPQRSTUVWXYZ'[g() * 24 | 0]);
    if (m = s.match(/^works out as (.+)$/i)) { const f = maths(m[1]); return r => round(f(r), 2); }
    if (m = s.match(/^one of (.+)$/i)) { const l = (m[1].match(/"[^"]*"|[^,]+/g) || []).map(lit).filter(x => x !== ''); return (r, g) => l[g() * l.length | 0]; }
    if (m = [...s.matchAll(/("[^"]*"|[\w.]+) (usually|often|sometimes|rarely|hardly ever|\d+%)(?:,|$)/gi)], m.length) { const l = m.map(x => [lit(x[1]), ODDS[x[2].toLowerCase()] ?? parseInt(x[2])]), t = l.reduce((a, b) => a + b[1], 0); return (r, g) => { let x = g() * t; for (const [v, w] of l) if ((x -= w) < 0) return v; return l[0][0]; }; }
    if (/^nothing$/i.test(s)) return () => null;
    if (/^(an? )?(full )?name$/i.test(s)) return (r, g) => pick(W.first, g) + ' ' + pick(W.last, g);
    if (m = s.match(/^(?:an? )?(first|last) name$/i)) return (r, g) => pick(W[m[1].toLowerCase()], g);
    if (m = s.match(/^(?:an? )?(city|country|job|company|product|colou?r|weekday|month|word|sentence|excuse|review)$/i)) { const l = W[m[1].toLowerCase().replace('color', 'colour')]; return (r, g) => pick(l, g); }
    if (/^(an? )?uuid$/i.test(s)) { meta.unique = true; const h = g => (g() * 16 | 0).toString(16); return (r, g) => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => c === 'x' ? h(g) : '89ab'[g() * 4 | 0]); }
    if (/^(an? )?ip( address)?$/i.test(s)) return (r, g) => `203.0.113.${1 + (g() * 254 | 0)}`; // a range kept for examples, so it never points at anyone
    if (/^(an? )?time$/i.test(s)) return (r, g) => { const t = g() * 1440 | 0; return `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
    if (/^(an? )?website$/i.test(s)) return (r, g) => `https://${pick(W.word, g)}-${pick(W.word, g)}.example`;
    if (/^(an? )?(address|street)$/i.test(s)) return (r, g) => `${1 + (g() * 200 | 0)} ${pick(W.street, g)}`;
    if (m = s.match(/^their (\w+)$/i)) return r => get(r, m[1]);
    if (/^("[^"]*"|-?[\d.]+)$/.test(s)) { const v = lit(s); if (/\{\w+\}/.test(v)) return r => v.replace(/\{(\w+)\}/g, (a, k) => cell(get(r, k))); return () => v; }
    oops(`I can lie about most things, but not "${s}". Type help for what I know.`);
  }

  function read(src) {
    const things = new Map(), acts = []; let seed = 'innocent', cur = null;
    src.split('\n').forEach(raw => {
      const l = raw.replace(/#(?=\s|$)(?![^"]*"(?:[^"]*"[^"]*")*[^"]*$).*$/, '').trim(); let m;
      if (!l) { cur = null; return; }
      if (m = l.match(/^alibi (.+)$/i)) { seed = m[1].trim(); acts.push({ do: 'alibi' }); cur = null; }
      else if (m = l.match(/^an? (\w+) (?:is|has):?$/i)) { cur = { name: m[1].toLowerCase(), fields: [] }; things.set(cur.name, cur); acts.push({ do: 'meet', who: cur.name }); }
      else if (m = l.match(/^swear (?:in )?([\d,_]+|an?) (\w+)(?: as (\w+))?$/i)) { acts.push({ do: 'swear', n: /^a/i.test(m[1]) ? 1 : +m[1].replace(/\D/g, ''), who: one(m[2]), as: m[3] }); cur = null; }
      else if (m = l.match(/^swear everything(?: as (\w+))?$/i)) { acts.push({ do: 'all', as: m[1] }); cur = null; }
      else if (m = l.match(/^cross-?examine (\w+)$/i)) { acts.push({ do: 'cross', who: one(m[1]) }); cur = null; }
      else if (/^confess$/i.test(l)) { acts.push({ do: 'confess' }); cur = null; }
      else if (m = l.match(/^keep lying about (\w+)$/i)) { acts.push({ do: 'forever', who: one(m[1]) }); cur = null; }
      else if (cur && (m = l.match(/^(\w+)\s+(.+)$/))) cur.fields.push([m[1], m[2]]);
      else oops(cur ? `"${l}" needs a name and then a lie, like: age 18 to 24` : `"${l}" is not something I can be charged with. Type help.`);
    });
    return { things, acts, seed };
  }

  const pick = (l, g) => l[g() * l.length | 0];
  const cell = v => v === null || v === undefined ? '' : String(v);
  const csv = (c, rows) => [c.join(','), ...rows.map(r => c.map(k => { const v = cell(r[k]); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(','))].join('\n');
  const sqlv = v => v === null ? 'NULL' : typeof v === 'number' ? v : typeof v === 'boolean' ? String(v).toUpperCase() : `'${String(v).replace(/'/g, "''")}'`;
  const type = v => typeof v === 'number' ? Number.isInteger(v) ? 'INTEGER' : 'NUMERIC' : typeof v === 'boolean' ? 'BOOLEAN' : /^\d{4}-\d\d-\d\d$/.test(v) ? 'DATE' : 'TEXT';
  const RES = /^(when|order|group|select|from|where|table|to|by|end|case|then|else|user|index|check|default|limit|desc|asc|primary|references|values|key|on|as|in|is|not|null|and|or|join|set|all|any|column|create|with|using|unique|union)$/i;
  const qi = k => RES.test(k) ? `"${k}"` : k;
  function sql(t, rows, meta) {
    const c = t.fields.map(f => f[0]), n = qi(many(t.name));
    const cols = c.map((k, i) => { const vs = rows.map(r => r[k]).filter(v => v !== null).slice(0, 200), ty = vs.length ? vs.map(type).reduce((a, b) => a === b ? a : /INT|NUM/.test(a) && /INT|NUM/.test(b) ? 'NUMERIC' : 'TEXT') : 'TEXT', l = meta[i].link; return `  ${qi(k)} ${ty}${i === 0 && meta[i].unique ? ' PRIMARY KEY' : meta[i].unique ? ' UNIQUE' : ''}${l ? ` REFERENCES ${qi(many(l[0]))}(${qi(l[1])})` : ''}`; });
    let o = `CREATE TABLE ${n} (\n${cols.join(',\n')}\n);\n`;
    for (let i = 0; i < rows.length; i += 500) o += `INSERT INTO ${n} (${c.map(qi).join(', ')}) VALUES\n${rows.slice(i, i + 500).map(r => `  (${c.map(k => sqlv(r[k])).join(', ')})`).join(',\n')};\n`;
    return o;
  }

  // msg: src the whole program, old what was there before (only news gets talked about),
  // table and format choose what comes back as text
  return function ({ src, old, table, format, budget }) {
    left = budget || Infinity;
    const p = read(src), count = {}, made = new Map(), busy = new Set(), say = [], invented = new Set();
    const find = w => p.things.get(w) || oops(p.things.size ? `I have never met ${an(w)}. I know: ${[...p.things.keys()].join(', ')}.` : `Who is ${w}? Introduce them first:\n${an(w)} is\n  name  a full name`);
    for (const a of p.acts) if (a.do === 'swear') count[a.who] = a.n;
    function make(w, n, on) {
      const t = find(w); if (!t.fields.length) oops(`${an(w)} is what, exactly? Give it at least one field.`);
      if (busy.has(w)) oops(`${w} depends on ${w}. Even I need a first lie. Try: an earlier ${w}'s id`); busy.add(w);
      const g = seeded(p.seed + '/' + w), meta = t.fields.map(() => ({})), fs = t.fields.map((f, i) => [f[0], lie(f[1], world, meta[i])]), rows = [];
      for (let i = 0; i < n; i++) { tick(); const r = {}; for (const [k, f] of fs) r[k] = f(r, g, i, rows); if (on && i % 1e5 === 0) rows.length = 0; rows.push(r); }
      busy.delete(w); return { rows, meta, t };
    }
    function group(w) { if (!made.has(w)) { if (!(w in count)) { count[w] = 20; invented.add(w); } made.set(w, make(w, count[w])); } return made.get(w); } // parents land in the map first, so SQL comes out in the right order
    function world(w) { return group(w).rows; }
    const ms = f => { const t = Date.now(); f(); const d = Date.now() - t; return `It took ${d < 1 ? 'under 1' : d} ms.`; };
    const also = () => { for (const v of invented) say.push(`I also had to invent 20 ${many(v)}, so the story adds up.`); invented.clear(); };
    const ok = as => { as = (as || 'csv').toLowerCase(); return /^(csv|json|sql)$/.test(as) ? as : oops(`I speak csv, json and sql. Not ${as}.`); };
    let show = null, as = null;
    for (const a of p.acts.slice(old === undefined ? 0 : read(old).acts.length)) {
      if (a.do === 'alibi') say.push(`Alibi noted: ${p.seed}. Same alibi, same lies, every time.`);
      if (a.do === 'meet') { const t = find(a.who); t.fields.forEach(f => lie(f[1], () => [{}], {})); say.push(t.fields.length ? `I have never met ${an(a.who)}, but I can describe one in ${t.fields.length} details.` : `Go on. What is ${an(a.who)} like?`); }
      if (a.do === 'confess') say.push(`Fine. My alibi is ${p.seed}.\n` + [...p.things.values()].map(t => `${t.name}: ${t.fields.map(f => f[0]).join(', ')}`).join('\n') + '\nNone of these people exist.');
      if (a.do === 'forever') make(a.who, Infinity, true);
      if (a.do === 'swear') {
        if (a.n > 2e5) oops('200,000 is my limit. After that my face starts to twitch.');
        if (!a.n) oops('Zero witnesses. So, silence.');
        ok(a.as); const t = ms(() => group(a.who)); show = a.who; as = a.as;
        say.push(`${a.n.toLocaleString('en')} ${a.n === 1 ? a.who : many(a.who)} sworn in. ${t} ${a.n === 1 ? 'They do not exist.' : 'Not one of them exists.'}`); also();
      }
      if (a.do === 'all') { if (!p.things.size) oops('Everything? You have not told me about anything yet.'); ok(a.as); const t = ms(() => { for (const w of p.things.keys()) group(w); }); invented.clear(); show = '*'; as = a.as || 'sql'; say.push(`Everything, sworn in at once: ${[...made.values()].map(d => `${d.rows.length.toLocaleString('en')} ${many(d.t.name)}`).join(', ')}. ${t}`); }
      if (a.do === 'cross') {
        const d = group(a.who), out = [];
        d.t.fields.forEach((f, i) => {
          if (d.meta[i].link) { const [w, k] = d.meta[i].link, real = new Set(world(w).map(r => r[k])), n = d.rows.filter(r => r[f[0]] === null || real.has(r[f[0]])).length; out.push(`${f[0]}: ${n} of ${d.rows.length} point at a real fake ${w}.`); }
          if (d.meta[i].unique) out.push(`${f[0]}: ${new Set(d.rows.map(r => r[f[0]])).size} different ones out of ${d.rows.length}.`);
        });
        also(); say.push(out.length ? out.join('\n') + '\nThe story holds.' : 'Nothing here can be checked. Exactly how I like it.');
      }
    }
    show = table || show; let text = '', kind = null;
    if (show) {
      for (const a of p.acts) if (a.do === 'swear') group(a.who); else if (a.do === 'all') for (const w of p.things.keys()) group(w);
      kind = ok(format || as); if (show === '*' && kind === 'csv') kind = 'sql';
      const all = [...made.values()], cols = d => d.t.fields.map(f => f[0]);
      if (show === '*') text = kind === 'sql' ? all.map(d => sql(d.t, d.rows, d.meta)).join('\n') : JSON.stringify(Object.fromEntries(all.map(d => [many(d.t.name), d.rows])), null, 1);
      else { const d = group(show); text = kind === 'csv' ? csv(cols(d), d.rows) : kind === 'json' ? JSON.stringify(d.rows, null, 1) : sql(d.t, d.rows, d.meta); }
    }
    const tables = [...made.values()].map(d => { const c = d.t.fields.map(f => f[0]); return { who: d.t.name, many: many(d.t.name), n: d.rows.length, cols: c, rows: d.rows.slice(0, 40).map(r => c.map(k => cell(r[k]))) }; });
    return { say: say.join('\n'), tables, show, as: kind, text };
  };
};
if (typeof module !== 'undefined') module.exports = PERJURY;
