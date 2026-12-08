// Run: node tests/engine.test.js  — checks the generator logic, the hand-over link and the skill's CLI (no browser needed)
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const E = require('../src/engine.js');
const s = E.suggest('Nike');
const base = { brand: 'Nike', category: s.category, competitors: s.competitors.slice(0, 3), partners: s.partners.slice(0, 2),
  occasions: s.occasions.slice(0, 3), personas: s.personas.slice(0, 3), attributes: s.attributes, lines: s.lines, variants: s.variants,
  misconceptions: s.misconceptions, partnersAreRetailers: true, size: 200, occShare: 25, perShare: 20, cover: true, seed: 1 };

// simplified weighted model, 200 prompts
let r = E.generate(Object.assign({}, base, { mode: 'swm', weights: E.SIMPLIFIED_WEIGHTS }));
assert.strictEqual(r.prompts.length, 200, '200 prompts');
assert.strictEqual(r.cells, 92, '96 core cells minus 4 (partner = retailer × attribute → benefit)');
assert.strictEqual(r.covered, 92, 'every meaningful core cell covered');
assert(!r.prompts.some(p => p.brand === 'P' && p.subj === 'ABV'), 'no partner × attribute → benefit');
assert(!r.prompts.some(p => p.brand === 'P' && p.level === 'CO'), 'no partner prompt at company level');
const a = E.achieved(r.prompts);
for (const d of E.DIM_KEYS) for (const k in a[d]) {
  const got = 100 * a[d][k] / 200, want = 100 * r.target[d][k];
  assert(Math.abs(got - want) <= 6, `${d}:${k} ${got}% vs target ${want}%`);
}
// equal weighting
r = E.generate(Object.assign({}, base, { mode: 'equal', weights: E.equalWeights() }));
assert.strictEqual(r.prompts.length, 200);
// no competitors / partners → those values are dropped
r = E.generate(Object.assign({}, base, { mode: 'swm', weights: E.SIMPLIFIED_WEIGHTS, competitors: [], partners: [] }));
assert(r.prompts.every(p => p.brand === 'O'), 'only own-brand prompts without competitors and partners');
assert(r.notes.length >= 2, 'notes explain the dropped values');
// super simple
r = E.generate({ brand: 'Nike', category: 'running shoes', mode: 'simple' });
assert.strictEqual(r.prompts.length, 20);
assert(r.prompts.every(p => p.brand === 'O' && p.steer === 'open' && p.subj === 'JDG' && p.level === 'BR' && p.phase === 'CON'));
// CSV
assert(E.toCSV(r.prompts).startsWith('"#","Prompt"'));

// ---- wording found in a real skill run (Ankerkraut, spices) ----
const anker = { brand: 'Ankerkraut', category: 'spices', competitors: ['Just Spices', 'Ostmann', 'Kotányi'], partners: ['Rewe', 'Edeka'], partnersAreRetailers: true,
  occasions: ['a summer barbecue'], personas: ['a beginner cook', 'an expert griller'], attributes: ['additive-free seasoning'], lines: ['BBQ rub range'], variants: ['Magic Dust BBQ Rub'],
  misconceptions: ['Ankerkraut still belongs to Nestlé', 'Ankerkraut spice blends are mostly salt', 'Ankerkraut is made in China'],
  size: 200, occShare: 25, perShare: 20, cover: true, seed: 1, mode: 'swm', weights: E.SIMPLIFIED_WEIGHTS };
r = E.generate(anker);
assert.strictEqual(r.covered, 92);
assert(!r.prompts.some(p => /\ba (Ankerkraut|Ostmann|expert|additive)/.test(p.text)), 'no "a" before a vowel: ' + (r.prompts.find(p => /\ba (Ankerkraut|Ostmann|expert|additive)/.test(p.text)) || {}).text);
assert(r.prompts.some(p => /an Ankerkraut customer/.test(p.text)), '"an Ankerkraut customer"');
assert(!r.prompts.some(p => /\ban (unique|European|one-)/.test(p.text)), 'keeps "a unique", "a European"');
for (const m of anker.misconceptions) {
  const hit = r.prompts.filter(p => p.text.includes(m));
  assert(hit.length >= 1, 'misconception used: ' + m);
  assert(hit.every(p => p.brand === 'O' && p.steer === 'prem' && p.subj === 'HF' && p.level === 'BR' && !p.occasion), 'misconception prompts sit in own · premise · hard facts · brand, without occasion');
}
assert(!r.prompts.some(p => /Spices spice/i.test(p.text)), 'no "Just Spices spice range"');
r = E.generate(Object.assign({}, base, { mode: 'swm', weights: E.SIMPLIFIED_WEIGHTS }));
assert(r.prompts.some(p => /the (Adidas|New Balance|Asics|Hoka|On) running shoe range/.test(p.text)), 'competitor range uses the singular category');

// ---- proposals: sanitising and hand-over link ----
const dirty = { brand: '  Fred & Felia ', category: 'dog food.', competitors: ['Royal Canin', 'royal canin', 'Fred & Felia', '<b>Wolfsblut</b>', 42],
  partners: ['Fressnapf'], partnersAreRetailers: false, occasions: ['a sensitive stomach?'], personas: ['a first-time dog owner'],
  attributes: ['meat quality'], lines: [], variants: [], misconceptions: ['Fred & Felia is made in China'], sources: [{ url: 'https://x' }],
  extra: 'ignored' };
const clean = E.sanitizeProposals(dirty);
assert.strictEqual(clean.brand, 'Fred & Felia');
assert.strictEqual(clean.category, 'dog food', 'trailing punctuation removed');
assert.deepStrictEqual(clean.competitors, ['Royal Canin', 'b Wolfsblut /b'], 'deduped, own brand and non-strings removed, no markup');
assert.strictEqual(clean.occasions[0], 'a sensitive stomach');
assert.strictEqual(clean.partnersAreRetailers, false);
assert(!('extra' in clean) && !('sources' in clean));
assert.strictEqual(E.sanitizeProposals({ brand: 'X', competitors: Array.from({ length: 20 }, (_, i) => 'C' + i) }).competitors.length, 8, 'lists capped');
const url = E.shareURL(dirty);
assert(url.startsWith(E.TOOL_URL + '#p='), 'link points to the web tool');
assert(/^[A-Za-z0-9_-]+$/.test(url.split('#p=')[1]), 'link code is URL-safe');
assert.deepStrictEqual(E.decodeShare(url.slice(url.indexOf('#'))), clean, 'round trip keeps the sanitised proposals');
assert.deepStrictEqual(E.decodeShare('#p=' + E.encodeShare({ brand: 'Müller „Ü“ 🐕', category: 'Käse' })).brand, 'Müller „Ü“ 🐕', 'UTF-8 survives');
assert.strictEqual(E.decodeShare('#p=bm90LWpzb24'), null, 'garbage → null');
assert.strictEqual(E.decodeShare(''), null);
assert.strictEqual(E.decodeShare('#p=' + E.encodeShare({ category: 'no brand' })), null, 'no brand → null');

// ---- skill CLI: generate.js ----
const skill = path.join(__dirname, '../skills/brand-geo-prompt-generator');
const engineCopy = fs.readFileSync(path.join(skill, 'scripts/engine.js'), 'utf8');
assert(engineCopy.endsWith(fs.readFileSync(path.join(__dirname, '../src/engine.js'), 'utf8')), 'skill engine.js is up to date — run node build.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bgp-'));
fs.writeFileSync(path.join(tmp, 'proposals.json'), JSON.stringify(Object.assign({ brand: 'Nike' }, E.suggest('Nike'), { known: undefined })));
const outCsv = path.join(tmp, 'nike.csv');
const log = execFileSync(process.execPath, [path.join(skill, 'scripts/generate.js'), path.join(tmp, 'proposals.json'), '--out', outCsv], { encoding: 'utf8' });
const rows = fs.readFileSync(outCsv, 'utf8').trimEnd().split('\r\n');
assert.strictEqual(rows.length, 201, 'CSV has header + 200 rows');
assert(rows[0].startsWith('﻿"#","Prompt"'), 'CSV starts with BOM and header');
assert(/Core cells covered: 92 \/ 92/.test(log), 'summary reports coverage');
assert(/https:\/\/andrealpar\.com\/brand-geo-prompt-generator\/#p=/.test(log), 'summary contains the web tool link');
const simple = execFileSync(process.execPath, [path.join(skill, 'scripts/generate.js'), path.join(tmp, 'proposals.json'), '--out', outCsv, '--mode', 'simple'], { encoding: 'utf8' });
assert(/20 prompts/.test(simple));
fs.rmSync(tmp, { recursive: true, force: true });

// ---- skill files ----
const md = fs.readFileSync(path.join(skill, 'SKILL.md'), 'utf8');
const fm = /^---\n([\s\S]*?)\n---/.exec(md.replace(/\r\n/g, '\n'))[1];
const keys = fm.split('\n').filter(l => /^[a-z-]+:/.test(l)).map(l => l.split(':')[0]);
assert(keys.every(k => ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'].includes(k)), 'only frontmatter keys claude.ai accepts: ' + keys);
const desc = /^description: (.*)$/m.exec(fm)[1];
assert(desc.length <= 500, 'description ≤ 500 characters, the limit in ChatGPT Skills (' + desc.length + ')');
assert.strictEqual(/^name: (.*)$/m.exec(fm)[1], 'brand-geo-prompt-generator');
for (const ref of ['references/framework.md', 'references/research.md', 'scripts/generate.js']) assert(fs.existsSync(path.join(skill, ref)), ref + ' exists');
// ---- plugin manifests: ChatGPT / Codex (plugin.json) and Claude Code (marketplace) ----
const rj = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const pj = rj('plugin.json'), mk = rj('.claude-plugin/marketplace.json');
assert.strictEqual(pj.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert(/^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(pj.name) && pj.name.length <= 64, 'plugin name is kebab-case');
const allowed = ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions'];
assert(Object.keys(pj).every(k => allowed.includes(k)), 'only Agent Plugins 1.0.0 keys');
const ifc = pj.extensions['com.openai'].interface;
assert(ifc.displayName.length <= 30 && ifc.shortDescription.length <= 30 && ifc.longDescription.length <= 4000 && ifc.developerName.length <= 80, 'listing field limits');
assert(ifc.defaultPrompt.length <= 3 && ifc.defaultPrompt.every(p => p.length <= 128), 'starter prompts');
assert(pj.keywords.length <= 25);
for (const f of [ifc.logo, ifc.composerIcon]) assert(f.startsWith('./') && fs.existsSync(path.join(__dirname, '..', f)), 'icon exists: ' + f);
assert(!('apps' in pj.extensions['com.openai']) && !('hooks' in pj.extensions['com.openai']), 'no apps or hooks (not allowed in the public directory)');
const mp = mk.plugins.find(p => p.name === pj.name);
assert(mp && mp.version === pj.version, 'marketplace and plugin.json agree on name and version');
mp.skills.forEach(sk => assert(fs.existsSync(path.join(__dirname, '..', sk, 'SKILL.md')), 'marketplace skill path exists: ' + sk));
assert(/4b\. Without code execution/.test(md), 'skill explains the route without code execution');
// zips: every entry readable (unix 0644) and the plugin zip has plugin.json at its root
for (const [z, first] of [['dist/brand-geo-prompt-generator.zip', 'brand-geo-prompt-generator/'], ['dist/brand-geo-prompt-generator-plugin.zip', 'plugin.json']]) {
  const buf = fs.readFileSync(path.join(__dirname, '..', z));
  const cdOff = buf.readUInt32LE(buf.length - 6), count = buf.readUInt16LE(buf.length - 12);
  let o = cdOff; const names = [];
  for (let i = 0; i < count; i++) { assert.strictEqual(buf.readUInt32LE(o + 38) >>> 16, 0o100644, z + ': file mode 0644'); const nl = buf.readUInt16LE(o + 28); names.push(buf.toString('utf8', o + 46, o + 46 + nl)); o += 46 + nl; }
  assert(names[0].startsWith(first), z + ' starts with ' + first);
  assert(names.some(n => n.endsWith('SKILL.md')), z + ' contains SKILL.md');
}

// ---- built page: every inline script must parse (a broken UI script fails silently in the browser) ----
const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert(scripts.length >= 1, 'page has inline scripts');
scripts.forEach((src, i) => { try { new Function(src); } catch (e) { assert.fail('inline script ' + i + ' does not parse: ' + e.message); } });
assert(!/\/\*ENGINE\*\//.test(html), 'engine placeholder replaced');
assert(/importFromHash\(\)/.test(html), 'page imports research from #p=');

console.log('all engine tests passed');
