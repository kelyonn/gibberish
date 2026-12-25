#!/usr/bin/env node
// node cli.js perjury shop.lie    runs that language's own cli.js with the rest
const fs = require('fs'), path = require('path'), [id, ...rest] = process.argv.slice(2);
const all = fs.readdirSync(__dirname).filter(d => !/^[._]/.test(d) && fs.existsSync(path.join(__dirname, d, 'lang.json')));
if (!all.includes(id)) { console.error('Usage: node cli.js <language> ...\n\n' + all.map(d => `  ${d.padEnd(10)}${JSON.parse(fs.readFileSync(path.join(__dirname, d, 'lang.json'))).does}`).join('\n')); process.exit(id ? 2 : 0); }
const own = path.join(__dirname, id, 'cli.js');
if (!fs.existsSync(own)) { console.error(`${id} only lives in the browser for now.`); process.exit(2); }
process.argv.splice(2, process.argv.length, ...rest); require(own);
