#!/usr/bin/env node
// node make.js            finds every folder with a lang.json and writes shelf.js, which the front page reads
// node make.js new snarky  starts a new language from _template
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, ...p);
const NEED = ['name', 'does', 'line', 'color', 'ink', 'in', 'out'];
function shelf() {
  const langs = fs.readdirSync(__dirname, { withFileTypes: true }).filter(d => d.isDirectory() && !/^[._]/.test(d.name) && fs.existsSync(at(d.name, 'lang.json'))).map(d => {
    const l = JSON.parse(fs.readFileSync(at(d.name, 'lang.json'), 'utf8')), miss = NEED.filter(k => !l[k]);
    if (miss.length) throw new Error(`${d.name}/lang.json needs: ${miss.join(', ')}`);
    for (const f of ['index.html', 'front.svg']) if (!fs.existsSync(at(d.name, f))) throw new Error(`${d.name} needs ${f}`);
    return { id: d.name, ...l };
  }).sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.id.localeCompare(b.id));
  return `// Written by make.js. Change a lang.json instead.\nconst SITE = ${JSON.stringify(JSON.parse(fs.readFileSync(at('site.json'), 'utf8')))};\nconst SHELF = ${JSON.stringify(langs, null, 1)};\n`;
}
function start(id) {
  if (!/^[a-z][a-z0-9-]*$/.test(id || '')) throw new Error('Give it a lowercase name: node make.js new snarky');
  if (fs.existsSync(at(id))) throw new Error(`There is already a ${id}.`);
  const Name = id[0].toUpperCase() + id.slice(1); fs.cpSync(at('_template'), at(id), { recursive: true });
  for (const f of fs.readdirSync(at(id))) { const t = fs.readFileSync(at(id, f), 'utf8').replaceAll('__Name__', Name).replaceAll('__id__', id).replaceAll('__ID__', id.toUpperCase().replace(/-/g, '_')); fs.rmSync(at(id, f)); fs.writeFileSync(at(id, f.replace('__id__', id)), t); }
  console.log(`${id}/ is ready. Teach it something in ${id}/${id}.js, then dress it up in ${id}/lang.json, index.html and front.svg.`);
}
if (require.main === module) { try { if (process.argv[2] === 'new') start(process.argv[3]); fs.writeFileSync(at('shelf.js'), shelf()); console.log(`${(shelf().match(/"id"/g) || []).length} languages on the street.`); } catch (e) { console.error(e.message); process.exitCode = 1; } }
module.exports = { shelf };
