#!/usr/bin/env node
// node cli.js week.dawdle ["gym as cron"] or --ics. With nothing else, prints the next 7 days.
const fs = require('fs'), engine = require('./dawdle.js')();
const args = process.argv.slice(2), ics = args.includes('--ics'), [file, ...ask] = args.filter(a => a !== '--ics');
if (!file) { console.error('Usage: node cli.js week.dawdle ["gym as cron"] [--ics]'); process.exit(2); }
try {
  const plan = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : file, n = new Date(), q = ics ? 'everything as calendar' : ask.join(' ') || (fs.existsSync(file) ? 'agenda' : '');
  const today = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const r = engine({ src: plan + '\n' + q, last: 1, today, home: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' });
  for (const [k, d] of Object.entries(r.pins)) console.error(`${k} counts from today. To pin it, add: from ${d}`);
  console.log(/^BEGIN/.test(r.text) ? r.text : r.say);
} catch (e) { console.error(e.say || e.message); process.exitCode = 1; }
