#!/usr/bin/env node
// node cli.js shop.lie [--as csv|json|sql] [--table orders] [--swear "50 orders"]
const fs = require('fs'), engine = require('./perjury.js')();
const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const as = opt('as'), want = opt('table'), more = opt('swear'), file = args[0];
if (!file) { console.error('Usage: node cli.js program.lie [--as csv|json|sql] [--table name|everything] [--swear "50 orders"]'); process.exit(2); }
try {
  const src = fs.readFileSync(file === '-' ? 0 : file, 'utf8') + (more ? `\n\nswear ${more}` : '');
  let r = engine({ src, format: as });
  if (want) { const t = r.tables.find(t => t.many === want || t.who === want); if (!t && want !== 'everything') throw { say: `There is no ${want} here.` }; r = { ...engine({ src, old: src, table: t ? t.who : '*', format: as }), say: r.say }; }
  console.error(r.say);
  if (r.text) process.stdout.write(r.text + '\n');
} catch (e) { console.error(e.say || e.message); process.exitCode = 1; }
