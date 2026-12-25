// Dawdle: say when, get dates, cron and a calendar file. engine({src, today, last}) -> {say, dates, text}
const DAWDLE = function () {
  const oops = m => { throw { say: m }; };
  const DAY = 864e5, DN = 'sunday monday tuesday wednesday thursday friday saturday'.split(' '), MN = 'january february march april may june july august september october november december'.split(' ');
  const iso = t => new Date(t).toISOString().slice(0, 10), wd = t => new Date(t).getUTCDay(), dom = t => new Date(t).getUTCDate(), mon = t => new Date(t).getUTCMonth(), yr = t => new Date(t).getUTCFullYear();
  const mlen = t => new Date(Date.UTC(yr(t), mon(t) + 1, 0)).getUTCDate();
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const nice = t => `${DN[wd(t)][0].toUpperCase()}${DN[wd(t)].slice(1, 3)} ${dom(t)} ${MN[mon(t)][0].toUpperCase()}${MN[mon(t)].slice(1, 3)} ${yr(t)}`;
  const clock = h => h === null ? '' : ` at ${h / 60 | 0}:${String(h % 60).padStart(2, '0')}`;
  const p2 = n => String(n).padStart(2, '0');
  const ORD = { first: 1, second: 2, third: 3, fourth: 4, last: -1, '1st': 1, '2nd': 2, '3rd': 3, '4th': 4 };
  const day = w => { const i = DN.findIndex(d => w.length > 2 && d.startsWith(w.toLowerCase().replace(/s$/, ''))); return i; };
  const month = w => MN.findIndex(d => w.length > 2 && d.startsWith(w.toLowerCase()));

  function when(s, C) { // one date
    s = s.trim().toLowerCase(); let m; const T = C.today;
    if (s === 'today') return T; if (s === 'tomorrow') return T + DAY;
    if (m = s.match(/^(\d{4})-(\d\d?)-(\d\d?)$/)) return Date.UTC(+m[1], m[2] - 1, +m[3]);
    if (m = s.match(/^(\d\d?)(?:st|nd|rd|th)? ([a-z]+)(?: (\d{4}))?$/) || (m = s.match(/^([a-z]+) (\d\d?)(?:st|nd|rd|th)?(?:,? (\d{4}))?$/)) && month(m[1]) >= 0 && [0, m[2], m[1], m[3]]) { const k = month(m[2]); if (k >= 0) { let y = m[3] ? +m[3] : yr(T), t = Date.UTC(y, k, +m[1]); if (dom(t) !== +m[1]) oops(`${m[1]} ${m[2]} does not exist. I would have loved a day off.`); if (!m[3] && t < T) t = Date.UTC(y + 1, k, +m[1]); return t; } }
    if (m = s.match(/^in (\d+) (day|week)s?$/)) return T + DAY * +m[1] * (m[2] === 'week' ? 7 : 1);
    if (m = s.match(/^(\d+) (day|week|working day)s? (before|after|from) (.+)$/)) { let t = when(m[4] === 'now' ? 'today' : m[4], C), n = +m[1], g = m[3] === 'before' ? -1 : 1; if (m[2] !== 'working day') return t + g * DAY * n * (m[2] === 'week' ? 7 : 1); while (n > 0) { t += g * DAY; if (wd(t) % 6 && !C.off.has(iso(t))) n--; } return t; }
    if (m = s.match(/^(?:next |this )?([a-z]+)$/)) { const d = day(m[1]); if (d >= 0) return T + DAY * (((d - wd(T) + 7) % 7) || 7); }
    const e = C.ev.get(s); if (e) { const n = next(e, T, 1, C); return n.length ? n[0] : e.once ?? oops(`${s} never happens again. Bliss.`); }
    return null;
  }
  const need = (s, C) => when(s, C) ?? oops(`"${s}" is not a day I recognise, and I have avoided most of them.`);

  function rule(txt, C) {
    let s = txt.trim(), m; const r = { txt: s, at: null, from: null, until: null, not: new Set() };
    if (m = s.match(/^(.*) for (\d+(?:\.\d+)?) ?(minutes?|mins?|hours?)(?=$|,? (?:but )?not on| until)(.*)$/i)) { r.len = Math.round(+m[2] * (/^h/i.test(m[3]) ? 60 : 1)); s = m[1] + m[4]; }
    if (m = s.match(/^(.*?),? (?:but )?not on (.+)$/i)) { s = m[1]; m[2].split(/, ?| and /).forEach(x => r.not.add(iso(need(x, C)))); }
    for (let more = true; more;) { // at, from and until, in any order
      more = false;
      if (m = s.match(/^(.*) at (\d\d?)(?:[:.](\d\d))? ?(am|pm)?$/i)) { let h = +m[2]; if (m[4]) h = h % 12 + (/pm/i.test(m[4]) ? 12 : 0); if (h > 23 || +(m[3] || 0) > 59) oops('That is not a time. I checked my watch, then went back to sleep.'); r.at = h * 60 + +(m[3] || 0); }
      else if (m = s.match(/^(.*) until ((?:(?! from | at ).)+)$/i)) r.until = need(m[2], C);
      else if (!/^\d+ /.test(s) && (m = s.match(/^(.*) from ((?:(?! until | at ).)+)$/i))) r.from = need(m[2], C);
      if (m) { s = m[1]; more = true; }
    }
    s = s.toLowerCase(); let start = r.from ?? C.today;
    if (/^every day$/.test(s)) r.wk = [0, 1, 2, 3, 4, 5, 6];
    else if (m = s.match(/^every year on (.+)$/) || s.match(/^every (\d\d?(?:st|nd|rd|th)? [a-z]+)$/) && month(s.split(' ')[2]) >= 0 && s.match(/^every (.+)$/)) { const t = /^29 feb/.test(m[1]) ? Date.UTC(2028, 1, 29) : need(m[1], C); r.yr = [mon(t), dom(t)]; }
    else if (/^every weekday$/.test(s)) r.wk = [1, 2, 3, 4, 5];
    else if (/^every weekend$/.test(s)) r.wk = [0, 6];
    else if (m = s.match(/^every (\d+) (day|week)s?$/)) { r.step = +m[1] * (m[2] === 'week' ? 7 : 1); r.base = start; if (r.from === null) r.pin = iso(start); if (!r.step) oops('Every zero days is just panic.'); }
    else if (m = s.match(/^every (other )?([a-z, ]+)$/)) { r.wk = m[2].split(/,? and |, ?/).map(day); if (r.wk.includes(-1)) oops(`"${m[2]}" is not a weekday. Nice try.`); if (m[1]) { r.other = true; r.base = start; while (wd(r.base) !== r.wk[0]) r.base += DAY; if (r.from === null) r.pin = iso(r.base); } }
    else if (m = s.match(/^on the ([\w, ]+?) (?:of|every|each|in)(?: (?:every|each))? month$/)) {
      let q; if ((q = m[1].match(/^((?:\w+(?:, | and |, and ))+\w+) ([a-z]+)$/)) && day(q[2]) >= 0) { r.nths = q[1].split(/,? and |, /).map(x => ORD[x] ?? oops(`The ${x} what?`)); r.wk = [day(q[2])]; }
      else if (q = m[1].match(/^(\w+) ([a-z]+)$/)) { if (!(q[1] in ORD)) oops(`The ${q[1]} what?`); if (q[2] === 'day' && q[1] === 'last') r.md = [-1]; else if (/^(weekday|working)$/.test(q[2]) && q[1] === 'last') r.lastwork = true; else { r.nths = [ORD[q[1]]]; r.wk = [day(q[2])]; if (r.wk[0] < 0) oops(`"${q[2]}" is not a day of the week.`); } }
      else r.md = m[1].split(/,? and |, ?/).map(x => parseInt(x)); if (r.md && r.md.some(x => !(x === -1 || x > 0 && x < 32))) oops('Months have 1 to 31. I have counted them, waiting.');
    } else { r.once = need(s, C); }
    return r;
  }
  const hit = (r, t, C) => {
    if (r.once !== undefined) return t === r.once;
    if (r.from !== null && t < r.from || r.until !== null && t > r.until || r.not.has(iso(t)) || C.off.has(iso(t))) return false;
    if (r.step) return t >= r.base && (t - r.base) / DAY % r.step === 0;
    if (r.yr) return mon(t) === r.yr[0] && dom(t) === r.yr[1];
    if (r.md) return r.md.includes(dom(t)) || r.md.includes(-1) && dom(t) === mlen(t);
    if (r.lastwork) { let x = Date.UTC(yr(t), mon(t) + 1, 0); while (wd(x) % 6 === 0) x -= DAY; return t === x; }
    if (!r.wk.includes(wd(t))) return false;
    if (r.nths) return r.nths.some(n => n > 0 ? Math.ceil(dom(t) / 7) === n : dom(t) + 7 > mlen(t));
    if (r.other) return t >= r.base && Math.floor((t - r.base) / DAY / 7) % 2 === 0;
    return true;
  };
  function next(r, from, n, C) { const o = []; if (r.once !== undefined) return r.once >= from ? [r.once] : []; for (let t = from, i = 0; o.length < n && i < 12000; t += DAY, i++) if (hit(r, t, C)) o.push(t); return o; }

  function cron(r) {
    const at = r.at ?? 540, head = `${at % 60} ${at / 60 | 0}`, no = w => oops(`Cron cannot say "${w}". It only knows clocks and boxes. Try: ${r.name} as calendar`);
    if (r.not.size || r.until !== null) no(r.not.size ? 'not on' : 'until'); if (r.from !== null && !r.step && !r.other) no('from');
    if (r.once !== undefined) return `${head} ${dom(r.once)} ${mon(r.once) + 1} *`;
    if (r.other) no('every other'); if (r.nths) no('the ' + r.nths.map(n => n < 0 ? 'last' : ord(n)).join(' and ') + ' ' + DN[r.wk[0]]); if (r.yr) return `${head} ${r.yr[1]} ${r.yr[0] + 1} *`; if (r.lastwork) no('last weekday'); if (r.step) { if (r.step === 1) return `${head} * * *`; no(`every ${r.step} days`); }
    if (r.md) { if (r.md.includes(-1)) no('the last day'); return `${head} ${r.md.join(',')} * *`; }
    const w = [...r.wk].sort(); return `${head} * * ${w.length === 7 ? '*' : w.join() === '1,2,3,4,5' ? '1-5' : w.join(',')}`;
  }
  function ics(list, C) {
    const B = 'SU MO TU WE TH FR SA'.split(' '), z = t => iso(t).replace(/-/g, ''), o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dawdle//EN'];
    for (const r of list) {
      const s = next(r, C.today, 1, C)[0]; if (s === undefined) continue; const stamp = t => r.at === null ? `;VALUE=DATE:${z(t)}` : `:${z(t)}T${p2(r.at / 60 | 0)}${p2(r.at % 60)}00`;
      o.push('BEGIN:VEVENT', `UID:${r.name.replace(/\W+/g, '-')}-${z(s)}@dawdle`, `DTSTAMP:${z(C.today)}T000000Z`, `SUMMARY:${r.name}`, `DTSTART${stamp(s)}`); if (r.len && r.at !== null) o.push(`DURATION:PT${r.len}M`);
      if (r.once === undefined) {
        let q = r.step ? `FREQ=DAILY;INTERVAL=${r.step}` : r.md ? `FREQ=MONTHLY;BYMONTHDAY=${r.md.join(',')}` : r.lastwork ? 'FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1' : r.nths ? `FREQ=MONTHLY;BYDAY=${r.nths.map(n => n + B[r.wk[0]]).join(',')}` : r.yr ? `FREQ=YEARLY;BYMONTH=${r.yr[0] + 1};BYMONTHDAY=${r.yr[1]}` : `FREQ=WEEKLY${r.other ? ';INTERVAL=2;WKST=' + B[r.wk[0]] : ''};BYDAY=${r.wk.map(d => B[d]).join(',')}`;
        if (r.until !== null) q += `;UNTIL=${z(r.until)}${r.at === null ? '' : 'T235959'}`; o.push('RRULE:' + q);
        for (const x of new Set([...r.not, ...C.off])) { const t = +new Date(x); if (t >= s && hit({ ...r, not: new Set() }, t, { ...C, off: new Set() })) o.push(`EXDATE${stamp(t)}`); }
      }
      o.push('END:VEVENT');
    }
    return [...o, 'END:VCALENDAR'].join('\r\n');
  }
  // clocks in other places, using the browser's own time zone tables
  const zone = q => { const w = q.trim().toLowerCase(); if (/^(utc|gmt)$/.test(w)) return 'UTC'; const A = { india: 'Asia/Kolkata', bengaluru: 'Asia/Kolkata', bangalore: 'Asia/Kolkata', mumbai: 'Asia/Kolkata', delhi: 'Asia/Kolkata', 'san francisco': 'America/Los_Angeles', seattle: 'America/Los_Angeles', california: 'America/Los_Angeles', boston: 'America/New_York', washington: 'America/New_York', beijing: 'Asia/Shanghai', japan: 'Asia/Tokyo', germany: 'Europe/Berlin', uk: 'Europe/London', france: 'Europe/Paris' }; if (A[w]) return A[w]; const k = w.replace(/ /g, '_'), l = Intl.supportedValuesOf('timeZone'); return l.find(z => z.toLowerCase() === k) || l.find(z => z.toLowerCase().split('/').pop() === k) || oops(`I do not know what time it is in ${q}. Try a big city.`); };
  const shift = (t, z) => { const f = new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }), o = {}; for (const p of f.formatToParts(t)) o[p.type] = +p.value; return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute); };
  const utcOf = (wall, z) => { let u = wall; for (let i = 0; i < 3; i++) u += wall - shift(u, z); return u; };
  const there = (d, at, from, to) => { const w = shift(utcOf(d + at * 6e4, from), to), a = Math.floor(w / DAY) * DAY; return { d: a, at: (w - a) / 6e4 }; };
  const steady = (z, y) => new Set([0, 2, 4, 6, 8, 10].map(k => { const t = Date.UTC(y, k, 1); return shift(t, z) - t; })).size === 1;

  // cron, read back out loud
  function read(c) {
    const f = c.trim().split(/\s+/); if (f.length !== 5) oops('Cron wants five things, separated by spaces. It is needy like that.');
    const LIM = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]], nm = [null, null, null, MN, DN];
    const S = f.map((x, i) => { const [lo, hi] = LIM[i], o = new Set(); for (const q of x.split(',')) { const m = q.match(/^(\*|[a-z\d]+)(?:-([a-z\d]+))?(?:\/(\d+))?$/i); if (!m) oops(`I cannot read "${q}".`); const v = w => { if (/^\d+$/.test(w)) return +w; const k = nm[i] ? nm[i].findIndex(n => n.startsWith(w.toLowerCase())) : -1; if (k < 0) oops(`"${w}" means nothing there.`); return k + (i === 3 ? 1 : 0); }; let a = m[1] === '*' ? lo : v(m[1]), b = m[1] === '*' ? (i === 4 ? 6 : hi) : m[2] ? v(m[2]) : m[3] ? hi : a; const st = +(m[3] || 1); if (a < lo || b > hi || a > b || !st) oops(`"${q}" is out of range.`); for (let k = a; k <= b; k += st) o.add(i === 4 ? k % 7 : k); } return o; });
    const L = (a, g = x => x) => { a = [...a].map(g); return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0]; }, cap = d => d[0].toUpperCase() + d.slice(1);
    const [mi, h, d, mo, w] = S; let t;
    const hs = [...h].sort((a, b) => a - b), run = hs.length > 1 && hs.at(-1) - hs[0] === hs.length - 1;
    if (/^\*\/\d+$/.test(f[0]) && f[1] === '*') t = `every ${f[0].slice(2)} minutes`; else if (/^\*\/\d+$/.test(f[0]) && (run || hs.length === 1)) t = `every ${f[0].slice(2)} minutes from ${hs[0]}:00 to ${hs.at(-1)}:59`; else if (f[0] === '*' && f[1] === '*') t = 'every single minute'; else if (f[1] === '*') t = `at ${L(mi)} minutes past every hour`; else if (mi.size * h.size <= 6) t = 'at ' + L([...h].flatMap(x => [...mi].map(y => `${x}:${p2(y)}`))); else t = `at ${f[0] === '*' ? 'every minute' : `minute ${L(mi)}`} of hours ${L(h)}`;
    const wk = [...w].sort(), W = f[4] === '*' ? '' : wk.join() === '1,2,3,4,5' ? 'on weekdays' : 'on ' + L(wk, x => cap(DN[x])), D = f[2] === '*' ? '' : `on the ${L(d, ord)}`;
    t += ' ' + (D && W ? `${D}, and also ${W}` : D || W || (/every/.test(t) ? '' : 'every day')) + (f[3] === '*' ? '' : ` in ${L(mo, x => cap(MN[x - 1]))}`);
    const day = x => mo.has(mon(x) + 1) && (f[2] === '*' ? w.has(wd(x)) : f[4] === '*' ? d.has(dom(x)) : d.has(dom(x)) || w.has(wd(x)));
    return { t: t.trim(), day, at: [...h].sort((a, b) => a - b)[0] * 60 + [...mi].sort((a, b) => a - b)[0] };
  }

  return function ({ src, today, last, home = 'UTC', budget }) {
    const C = { today: +new Date(today), ev: new Map(), off: new Set() }, say = []; let dates = [], text = '', label = '', at = null;
    const L = src.split('\n').map(x => x.replace(/\s+# .*$|^#.*$/, '').trim()).filter(Boolean), quiet = L.length - last;
    const find = n => C.ev.get(n.toLowerCase()) || oops(C.ev.size ? `I have no "${n}". I have ${[...C.ev.keys()].join(', ')}, and that is already a lot.` : `I have no "${n}". I have nothing on at all, actually.`);
    let near = home;
    const show = (r, n) => { dates = next(r, C.today, n, C).map(iso); label = r.name; at = r.at; };
    L.forEach((l, i) => {
      const loud = i >= quiet; let m;
      if (m = l.match(/^i am in (.+)$/i)) { near = zone(m[1]); if (loud) say.push(`Noted. All times are ${near} time.`); return; }
      if (m = l.match(/^agenda(?: (\d+)(?: days?)?)?$/i)) { if (loud) { const n = Math.min(+(m[1] || 7), 366), o = []; for (let k = 0; k < n; k++) { const t = C.today + k * DAY, h = [...C.ev.values()].filter(r => hit(r, t, C)).sort((a, b) => (a.at ?? -1) - (b.at ?? -1)); if (h.length) { o.push(nice(t) + '\n' + h.map(r => `  ${r.at === null ? 'all day' : `${r.at / 60 | 0}:${p2(r.at % 60)}`.padStart(5)}  ${r.name}`).join('\n')); dates.push(iso(t)); } } dates = dates.slice(0, 6); label = 'next up'; say.push(o.length ? o.join('\n') : `Nothing for ${n} days. I could cry with joy.`); } return; }
      if (m = l.match(/^show (.+?)(?: (\d+))? in (.+)$/i)) { if (loud) { const r = find(m[1]), z = zone(m[3]); if (r.at === null) oops(`${r.name} has no time, so it is the same lazy day everywhere.`); const ds = next(r, C.today, Math.min(+(m[2] || 6), 60), C); say.push(`${near} on the left, ${z} on the right.\n` + ds.map(d => { const x = there(d, r.at, near, z); return `${nice(d)}${clock(r.at)}  is  ${nice(x.d)}${clock(x.at)}`; }).join('\n')); show(r, 6); } return; }
      if (m = l.match(/^(.+) as cron in utc$/i)) { if (loud) { const r = find(m[1]), y = yr(C.today), d = next(r, C.today, 1, C)[0]; if (d === undefined) oops('It never runs again. No cron needed.'); const x = there(d, r.at ?? 540, near, 'UTC'), k = Math.round((x.d - d) / DAY), q = { ...r, at: x.at }; if (k && (r.md || r.yr)) oops('In UTC that lands on a different day of the month, and cron cannot follow. Pick another hour.'); if (k && r.wk) q.wk = r.wk.map(w => (w + k + 7) % 7); if (r.once !== undefined) q.once = x.d; text = cron(q); say.push(`${text}\nThat is for a server on UTC, while you are on ${near}.${steady(near, y) ? '' : ' Your clocks change twice a year and cron will not notice.'}`); show(r, 6); } return; }
      if (m = l.match(/^skip (.+)$/i)) { m[1].split(/, ?| and /).forEach(x => C.off.add(iso(need(x, C)))); if (loud) say.push(`Crossed out: ${m[1]}. Best news all day.`); return; }
      if (m = l.match(/^(?:what is |what's )?((?:[\d*\/,a-z-]+\s+){4}[\d*\/,a-z-]+)$/i) && /^[\d*]/.test(l.replace(/^what(?: is|'s) /i, ''))) { m = l.replace(/^what(?: is|'s) /i, ''); if (loud) { const c = read(m); say.push(`That runs ${c.t}.`); dates = []; for (let t = C.today, k = 0; dates.length < 6 && k < 4000; t += DAY, k++) if (c.day(t)) dates.push(iso(t)); if (!dates.length) say.push('Which is to say, never. Respect.'); label = m; at = c.at; } return; }
      if (m = l.match(/^show (.+?)(?: (\d+)(?: times)?)?$/i)) { const r = find(m[1]); if (loud) { show(r, Math.min(+(m[2] || 6), 60)); say.push(dates.length ? dates.map(d => nice(+new Date(d)) + clock(r.at)).join('\n') : 'Never again. Lovely.'); } return; }
      if (m = l.match(/^days until (.+)$/i)) { if (loud) { const t = need(m[1], C), n = Math.round((t - C.today) / DAY); say.push(n > 0 ? `${n} ${n === 1 ? 'day' : 'days'}, ${nice(t)}. ${n > 30 ? 'Ages. Go back to bed.' : n > 7 ? 'Plenty of time, you will say, until there is not.' : 'Oh no.'}` : n ? `That was ${-n} days ago. We got away with it.` : 'It is today. Act natural.'); dates = [iso(t)]; label = m[1]; at = C.ev.get(m[1].toLowerCase())?.at ?? null; } return; }
      if (m = l.match(/^(.+) as (cron|calendar)$/i)) { if (loud) { const all = /^everything$/i.test(m[1]), rs = all ? [...C.ev.values()] : [find(m[1])]; if (!rs.length) oops('There is nothing on. Do not ruin it.'); if (/cron/i.test(m[2])) { text = rs.map(r => { try { return cron(r) + (all ? `   # ${r.name}` : ''); } catch (e) { if (!all) throw e; return `# ${r.name}: cron cannot say this one`; } }).join('\n'); say.push(text + (rs.some(r => r.at === null) ? '\nNo time given, so I said 9 in the morning. Sorry.' : '') + (C.off.size ? '\nCron cannot skip days. The calendar file can.' : '')); } else { text = ics(rs, C); say.push(`A calendar file with ${rs.length === 1 ? 'one thing' : rs.length + ' things'} in it. Copy it, save it as something.ics, and open it in any calendar.`); } if (rs.length) show(rs[0], 6); } return; }
      if (/^dawdle$/i.test(l)) { for (let k = 0; ; k++) if (budget && k > budget) throw { budget: true }; }
      if (m = l.match(/^forget (.+)$/i)) { find(m[1]); C.ev.delete(m[1].toLowerCase()); if (loud) say.push('Forgotten. My best skill.'); return; }
      if (m = l.match(/^(.+?) is (.+)$/i)) { const r = rule(m[2], C); r.name = m[1].trim(); C.ev.set(r.name.toLowerCase(), r); if (loud) { show(r, 6); say.push(dates.length ? `Fine. ${r.once !== undefined ? 'It is' : 'Next one is'} ${nice(+new Date(dates[0]))}${clock(r.at)}.${r.pin ? ' I am counting from there.' : ''}` : 'That is already over. My favourite kind.'); } return; }
      oops(`"${l}" is too much for me. Try: gym is every monday at 7am`);
    });
    const Y = yr(C.today), year = {}; for (const r of C.ev.values()) for (let t = Date.UTC(Y, mon(C.today), 1), e = Date.UTC(Y + 1, mon(C.today), 1); t < e; t += DAY) if (t >= C.today && hit(r, t, C)) (year[iso(t)] ||= []).push(r.name);
    return { say: say.join('\n'), dates, text, label, at, year, pins: Object.fromEntries([...C.ev.values()].filter(r => r.pin).map(r => [r.name.toLowerCase(), r.pin])), ev: [...C.ev.values()].map(r => [r.name, r.txt]) };
  };
};
if (typeof module !== 'undefined') module.exports = DAWDLE;
