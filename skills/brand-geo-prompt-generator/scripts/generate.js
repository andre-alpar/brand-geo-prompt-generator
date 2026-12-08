#!/usr/bin/env node
// Branded Prompt Generator for Generative Engine Optimization (GEO): builds a branded prompt set from a research file.
// Usage: node generate.js <proposals.json> [--out prompts.csv] [--mode swm|equal|simple] [--size 200]
//                         [--occasion-share 25] [--persona-share 20] [--seed 1]
// Prints a summary (coverage, achieved vs. target share per dimension) and a link that opens the
// same proposals in the free web tool. Needs Node 16+; engine.js is the same engine the web tool runs.
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('./engine.js');

function args(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t.startsWith('--')) { a[t.slice(2)] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else a._.push(t);
  }
  return a;
}
function fail(msg) { console.error('Error: ' + msg); process.exit(1); }

const a = args(process.argv.slice(2));
if (!a._[0] || a.help) {
  console.log('Usage: node generate.js <proposals.json> [--out prompts.csv] [--mode swm|equal|simple] [--size 200] [--occasion-share 25] [--persona-share 20] [--seed 1]');
  process.exit(a._[0] ? 0 : 1);
}
let raw;
try { raw = JSON.parse(fs.readFileSync(a._[0], 'utf8')); } catch (e) { fail('cannot read ' + a._[0] + ': ' + e.message); }
const p = E.sanitizeProposals(raw);
if (!p.brand) fail('"brand" is missing in ' + a._[0]);

const mode = a.mode === 'bp' ? 'swm' : a.mode || 'swm';
if (!['swm', 'equal', 'simple'].includes(mode)) fail('--mode must be swm (simplified weighted model), equal or simple');
const cfg = Object.assign({}, p, {
  mode,
  weights: mode === 'equal' ? E.equalWeights() : E.SIMPLIFIED_WEIGHTS,
  size: +(a.size || 200),
  occShare: +(a['occasion-share'] ?? 25),
  perShare: +(a['persona-share'] ?? 20),
  cover: true,
  seed: +(a.seed || 1),
});
const r = E.generate(cfg);
const slug = p.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand';
const out = a.out || slug + '-branded-geo-prompts.csv';
fs.writeFileSync(out, '﻿' + E.toCSV(r.prompts), 'utf8'); // BOM so Excel reads UTF-8

const pct = (n, d) => Math.round(100 * n / d);
const lines = [];
lines.push('Prompt set for ' + p.brand + (p.category ? ' (' + p.category + ')' : '') + ': ' + r.prompts.length + ' prompts → ' + path.resolve(out));
if (r.cells) lines.push('Core cells covered: ' + r.covered + ' / ' + r.cells + (r.cells < 96 ? ' (of 96 in the core cube; the rest do not apply, see notes)' : ''));
if (r.cells && p.partners.length && p.partnersAreRetailers) r.notes.push('The partners are retailers, so the 4 cells "partner × attribute → benefit" are left out: a retailer does not change the product.');
const misUsed = p.misconceptions.filter(m => r.prompts.some(x => x.text.includes(m))).length;
if (p.misconceptions.length) lines.push('Misconceptions tested: ' + misUsed + ' of ' + p.misconceptions.length + ' (each as "Is it true that …?")');
if (r.target) {
  const got = E.achieved(r.prompts);
  E.DIM_KEYS.forEach(d => {
    const parts = E.DIMS[d].vals.map(([k, l]) => l + ' ' + pct(got[d][k], r.prompts.length) + '% (target ' + Math.round(100 * r.target[d][k]) + '%)');
    lines.push(E.DIMS[d].label + ': ' + parts.join(', '));
  });
  const occ = r.prompts.filter(x => x.occasion).length, per = r.prompts.filter(x => x.persona).length;
  lines.push('With an occasion: ' + occ + ' · with a persona: ' + per);
}
const dup = r.prompts.length - new Set(r.prompts.map(x => x.text.toLowerCase())).size;
if (dup) lines.push('Note: ' + dup + ' prompts repeat the wording of another prompt; more competitors, partners, lines or attributes give more variety.');
r.notes.forEach(n => lines.push('Note: ' + n));
lines.push('Open and adjust in the web tool: ' + E.shareURL(p));
console.log(lines.join('\n'));
