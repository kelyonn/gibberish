#!/usr/bin/env node
// node cli.js rules.petty data.csv [more.csv] [--json]. Exits with 1 when there is something to complain about.
const fs = require('fs'), engine = require('./petty.js')();
const args = process.argv.slice(2), json = args.includes('--json'), hub = !!process.env.GITHUB_ACTIONS, [rules, ...files] = args.filter(a => a !== '--json');
if (!files.length) { console.error('Usage: node cli.js rules.petty data.csv [more.csv] [--json]'); process.exit(2); }
const safe = s => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
let total = 0; const all = [];
try {
  const src = fs.readFileSync(rules, 'utf8');
  for (const f of files) {
    const r = engine({ src, data: fs.readFileSync(f, 'utf8') }); total += r.notes.length;
    for (const n of r.notes) {
      if (json) all.push({ file: f, row: n.row, line: n.line, column: r.cols[n.c] || null, problem: n.p, rule: n.r });
      else console.log(`${f}:${n.line}  ${n.p}.${n.jab ? ' ' + n.jab : ''}`);
      if (hub && !json) console.log(`::error file=${safe(f).replace(/,/g, '%2C')},line=${n.line},title=Petty::${safe(n.p)}`);
    }
  }
  if (json) console.log(JSON.stringify(all, null, 1)); else console.log(total ? `${total} ${total === 1 ? 'complaint' : 'complaints'}. No reason.` : 'Fine. It is all fine.');
  process.exitCode = total ? 1 : 0;
} catch (e) { console.error(e.say || e.message); process.exitCode = 2; }
