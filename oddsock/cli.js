#!/usr/bin/env node
// node cli.js recipe.sock [messy.txt] or node cli.js -e "wash; fold" [messy.txt]. No file means standard input.
const fs = require('fs'), engine = require('./oddsock.js')(), args = process.argv.slice(2);
if (!args.length) { console.error('Usage: node cli.js recipe.sock [messy.txt]\n       node cli.js -e "wash; fold; sort" [messy.txt]'); process.exit(2); }
try {
  const inline = args[0] === '-e', src = inline ? args[1].split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/).join('\n') : fs.readFileSync(args[0], 'utf8'), file = args[inline ? 2 : 1];
  const r = engine({ src, pile: fs.readFileSync(file || 0, 'utf8').replace(/\n$/, '') });
  for (const s of r.steps) console.error(`${s.l}: ${s.note}`);
  process.stdout.write(r.out + '\n');
} catch (e) { console.error(e.say || e.message); process.exitCode = 1; }
