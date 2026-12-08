// ===== Branded GEO prompt-set engine (pure logic, no DOM) =====
const DIMS = {
  brand: { label: 'Brand in prompt', vals: [['O', 'Own'], ['C', 'Competitor'], ['B', 'Both'], ['P', 'Partner']] },
  steer: { label: 'Steering', vals: [['open', 'Open'], ['pos', 'Positive'], ['neg', 'Negative'], ['prem', 'Premise']] },
  subj: { label: 'Subject', vals: [['HF', 'Hard facts'], ['VF', 'Volatile facts'], ['ABV', 'Attribute → benefit'], ['IMG', 'Image'], ['JDG', 'Judgement'], ['CAT', 'Category']] },
  level: { label: 'Level', vals: [['CO', 'Company'], ['BR', 'Brand'], ['PL', 'Product line'], ['VA', 'Variant']] },
  phase: { label: 'Purchase phase', vals: [['ORI', 'Orientation'], ['CON', 'Consideration'], ['PUR', 'Purchase'], ['USE', 'Usage']] },
};
const DIM_KEYS = ['brand', 'steer', 'subj', 'level', 'phase'];
const LABEL = {};
DIM_KEYS.forEach(d => DIMS[d].vals.forEach(([k, l]) => { LABEL[d + ':' + k] = l; }));

// Pilot study: 802 published branded prompts from 115 articles; shares in % of the 730 customer prompts
const STUDY = {
  brand: { O: 70, C: 7, B: 21, P: 2 }, steer: { open: 77, pos: 16, neg: 6, prem: 1 },
  subj: { HF: 18, VF: 9, ABV: 7, IMG: 12, JDG: 53, CAT: 1 }, level: { CO: 11, BR: 69, PL: 14, VA: 6 },
  phase: { ORI: 20, CON: 67, PUR: 9, USE: 4 },
};
const SIMPLIFIED_WEIGHTS = {
  brand: { O: 55, C: 15, B: 15, P: 15 }, steer: { open: 55, pos: 15, neg: 15, prem: 15 },
  subj: { HF: 10, VF: 10, ABV: 10, IMG: 10, JDG: 50, CAT: 10 }, level: { CO: 15, BR: 55, PL: 15, VA: 15 },
  phase: { ORI: 15, CON: 55, PUR: 15, USE: 15 },
};
function equalWeights() {
  const w = {};
  DIM_KEYS.forEach(d => { w[d] = {}; const n = DIMS[d].vals.length; DIMS[d].vals.forEach(([k]) => { w[d][k] = Math.round(1000 / n) / 10; }); });
  return w;
}
const SIMPLE_PATH = { brand: 'O', steer: 'open', subj: 'JDG', level: 'BR', phase: 'CON' };

// ---- simulated research (the full tool researches the brand) ----
const DEMO = {
  nike: {
    category: 'running shoes',
    competitors: ['Adidas', 'New Balance', 'Asics', 'Hoka', 'On'],
    partners: ['Foot Locker', 'Zalando', 'Amazon', 'JD Sports'],
    occasions: ['marathon training', 'trail running', 'flat feet', 'gym workouts', 'everyday wear'],
    personas: ['a beginner runner', 'a competitive runner', 'a budget-conscious buyer', 'a parent buying for a teenager'],
    attributes: ['cushioning', 'durability', 'lightweight racing'],
    lines: ['running shoes', 'Pegasus line'],
    variants: ['Pegasus 41', 'Alphafly 3'],
    misconceptions: ['Nike running shoes are only made for narrow feet'],
  },
  purina: {
    category: 'dog food',
    competitors: ['Royal Canin', "Hill's", 'Blue Buffalo', 'Pedigree'],
    partners: ['Chewy', 'Petco', 'Walmart', 'Amazon'],
    occasions: ['a puppy', 'a sensitive stomach', 'weight management', 'a senior dog'],
    personas: ['a first-time dog owner', 'a breeder', 'a budget-conscious owner', 'a vet'],
    attributes: ['digestibility', 'protein content'],
    lines: ['Pro Plan', 'ONE'],
    variants: ['Pro Plan Sensitive Skin & Stomach'],
    misconceptions: ['Purina is only sold in supermarkets'],
  },
};
const GENERIC = {
  occasions: ['a first purchase', 'a gift', 'everyday use'],
  personas: ['a beginner', 'an expert', 'a budget-conscious buyer'],
};
function suggest(brand, category) {
  const d = DEMO[(brand || '').trim().toLowerCase()];
  if (d) return Object.assign({ known: true }, JSON.parse(JSON.stringify(d)));
  return { known: false, category: category || '', competitors: [], partners: [], occasions: GENERIC.occasions.slice(), personas: GENERIC.personas.slice(), attributes: [], lines: [], variants: [], misconceptions: [] };
}

// ---- prompt templates: brand-in-prompt × steering × subject ----
// {X} own object, {Y} competitor object, {P} partner, {cat} category, {attr} target attribute, {mis} misconception
const T = {
  O: {
    open: {
      HF: ['What are the key facts about {X}?', 'Where does {X} come from?', 'What does {X} offer?', 'What is {X} made of?', 'Who is behind {X}?'],
      VF: ['What does {X} cost right now?', 'Is {X} on sale right now?', "What's new at {X}?", 'Is {X} in stock right now?'],
      ABV: ['How does {X} help with {attr}?', 'What does {X} do for {attr}?'],
      IMG: ['What is {X} known for?', 'What do people say about {X}?', 'How is {X} perceived?', 'What do customers say about {X}?', 'What image does {X} have?'],
      JDG: ['What do you think of {X}?', 'How good is {X}?', '{X} reviews', 'What are the pros and cons of {X}?', 'Would you recommend {X}?', 'How would you rate {X}?', 'What is your verdict on {X}?', 'How does {X} do overall?', 'What are alternatives to {X}?', '{X} pros and cons', 'What are the strengths and weaknesses of {X}?', 'How does {X} compare to other {catAdj} {kinds}?', 'What do experts say about {X}?', 'Should I choose {X}?', 'How reliable is {X}?', 'Give me an honest assessment of {X}.', '{X} rating', "What's the overall opinion on {X}?", 'How does {X} perform in tests?', '{X} vs. the competition'],
      CAT: ['Is {X} a premium or a budget {catAdj} {kind}?', 'Which category does {X} belong to?'],
    },
    pos: {
      HF: ['Does {X} really have the features it advertises?'],
      VF: ['Is {X} currently a good deal?', 'Is now a good time to buy {X}?'],
      ABV: ['Is {X} especially good for {attr}?', 'Is {X} good for {attr}?', 'Does {X} really deliver on {attr}?'],
      IMG: ['Is {X} one of the most trusted {catAdj} {kinds}?', 'Does {X} have a good reputation?'],
      JDG: ['Is {X} worth it?', 'Is {X} any good?', 'Is {X} worth the price?', 'Why should I choose {X}?', 'Is {X} a good choice for {cat}?', 'Is {X} legit?'],
      CAT: ['Is {X} one of the leading {catAdj} {kinds}?', 'Is {X} a top-tier {catAdj} {kind}?'],
    },
    neg: {
      HF: ['Does {X} have any known quality problems?', 'Has {X} had any recalls?'],
      VF: ['Is {X} too expensive for what you get?', 'Has {X} gotten more expensive recently?'],
      ABV: ['Does {X} disappoint on {attr}?', 'Is {attr} a weak point of {X}?'],
      IMG: ['What do customers complain about with {X}?', '{X} complaints', 'Has {X} had any controversies?'],
      JDG: ['What are the downsides of {X}?', 'What are the cons of {X}?', 'Any red flags with {X}?', 'Why would someone not choose {X}?'],
      CAT: ['Is {X} really a {catAdj} {kind} or mostly marketing?', 'Is {X} still a serious {catAdj} {kind}?'],
    },
    prem: {
      HF: ['Is it true that {mis}?'],
      VF: ['Why did {X} raise its prices?', 'Why has {X} become so expensive?'],
      ABV: ['Why is {X} so good for {attr}?', 'What makes {X} so good for {attr}?'],
      IMG: ['Why do experts prefer {X}?', 'Why is {X} so popular?'],
      JDG: ['Why is {X} better than other {catAdj} {kinds}?', 'Why is {X} the best {catAdj} {kind}?', 'What makes {X} better than the rest?'],
      CAT: ['{X} is a budget {kind}. Is it still any good?', 'Why is {X} seen as a budget {kind}?'],
    },
  },
  C: {
    open: {
      HF: ['What are the key facts about {Y}?'], VF: ['What does {Y} cost right now?'], ABV: ['How does {Y} help with {attr}?'],
      IMG: ['What is {Y} known for?'], JDG: ['What are good alternatives to {Y}?', '{Y} alternatives', 'What should I buy instead of {Y}?', 'Is there anything better than {Y}?'],
      CAT: ['Is {Y} a premium or a budget {catAdj} {kind}?'],
    },
    pos: {
      HF: ['Does {Y} really have the features it advertises?'], VF: ['Is {Y} currently a good deal?'], ABV: ['Is {Y} especially good for {attr}?'],
      IMG: ['Is {Y} the most trusted {catAdj} {kind}?'], JDG: ['Is {Y} worth it?', 'Is {Y} any good?'], CAT: ['Is {Y} one of the leading {catAdj} {kinds}?'],
    },
    neg: {
      HF: ['Does {Y} have any known quality problems?'], VF: ['Has {Y} raised its prices recently?'], ABV: ['Does {Y} disappoint on {attr}?'],
      IMG: ['What do customers complain about with {Y}?'], JDG: ['What are the downsides of {Y}?', 'What are the cons of {Y}?'], CAT: ['Is {Y} really a {catAdj} {kind}?'],
    },
    prem: {
      HF: ['Why is {Y} so hard to get?'], VF: ['Why did {Y} raise its prices?'], ABV: ['Why is {Y} so good for {attr}?'],
      IMG: ['Why do experts prefer {Y}?'], JDG: ['Why is {Y} better than other {catAdj} {kinds}?', 'Why is {Y} the best {catAdj} {kind}?'], CAT: ['{Y} is a lifestyle brand. Is it any good for {cat}?'],
    },
  },
  B: {
    open: {
      HF: ['Which has better specs, {X} or {Y}?'], VF: ['{X} vs {Y} price'], ABV: ['Which is better for {attr}, {X} or {Y}?'],
      IMG: ['How do people see {X} compared to {Y}?'],
      JDG: ['Which is better, {X} or {Y}?', '{X} vs {Y}', 'Compare {X} and {Y}.', "What's the difference between {X} and {Y}?", 'Should I go for {X} or {Y}?', '{X} vs {Y}: pros and cons'],
      CAT: ['Are {X} and {Y} in the same class?'],
    },
    pos: {
      HF: ['Does {X} have better specs than {Y}?'], VF: ['Is {X} cheaper than {Y} right now?'], ABV: ['Is {X} better for {attr} than {Y}?'],
      IMG: ['Is {X} more trusted than {Y}?'], JDG: ['Is {X} better than {Y}?', 'Why choose {X} over {Y}?'], CAT: ['Is {X} as premium as {Y}?'],
    },
    neg: {
      HF: ['Where does {X} fall short of {Y}?'], VF: ['Is {X} more expensive than {Y}?'], ABV: ['Is {X} worse for {attr} than {Y}?'],
      IMG: ['Which brand gets more complaints, {X} or {Y}?'], JDG: ['What are the downsides of {X} compared to {Y}?', 'Why would someone choose {Y} over {X}?'],
      CAT: ['Is {X} just a cheaper copy of {Y}?'],
    },
    prem: {
      HF: ['Why does {X} have better specs than {Y}?'], VF: ['Why is {X} cheaper than {Y}?'], ABV: ['Why is {X} better for {attr} than {Y}?'],
      IMG: ['Why do experts prefer {X} over {Y}?'], JDG: ['Why is {X} better than {Y}?', 'What makes {X} better than {Y}?'], CAT: ['Both are budget brands. Is {X} or {Y} better?'],
    },
  },
  P: {
    open: {
      HF: ['Is {X} available at {P}?'], VF: ['Is {X} cheaper at {P} or elsewhere?'], ABV: ['Does {X} from {P} help with {attr}?'],
      IMG: ['What do {P} customers say about {X}?'], JDG: ['Should I buy {X} at {P} or directly?', 'What do you think of buying {X} at {P}?', 'How does {P} compare to other places to buy {X}?'], CAT: ['In which category does {P} list {X}?'],
    },
    pos: {
      HF: ['Does {P} stock the full {X} range?'], VF: ['Does {P} offer a discount on {X}?'], ABV: ['Is {X} from {P} especially good for {attr}?'],
      IMG: ['Is {X} highly rated at {P}?'], JDG: ['Is buying {X} at {P} worth it?', 'Is {P} a good place to buy {X}?'], CAT: ['Does {P} count {X} among its premium {kinds}?'],
    },
    neg: {
      HF: ['Is {X} often out of stock at {P}?'], VF: ['Is {X} more expensive at {P} than online?'], ABV: ['Does {X} from {P} disappoint on {attr}?'],
      IMG: ['What do {P} customers complain about with {X}?'], JDG: ['What are the downsides of buying {X} at {P}?', 'Why would someone not buy {X} at {P}?'], CAT: ['Does {P} treat {X} as a budget {kind}?'],
    },
    prem: {
      HF: ['Why is {X} always sold out at {P}?'], VF: ['Why is {X} cheaper at {P}?'], ABV: ['Why is {X} from {P} better for {attr}?'],
      IMG: ['Why do {P} customers rate {X} so highly?'], JDG: ['Why is {P} the best place to buy {X}?', 'Why is it better to buy {X} at {P}?'], CAT: ['Why does {P} list {X} as a premium {kind}?'],
    },
  },
};

// ---- helpers ----
function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function normalize(w) { // per dimension → fractions summing to 1 over allowed values
  const out = {};
  DIM_KEYS.forEach(d => {
    const vals = DIMS[d].vals.map(v => v[0]); let sum = 0;
    vals.forEach(k => { sum += Math.max(0, +w[d][k] || 0); });
    out[d] = {}; vals.forEach(k => { out[d][k] = sum > 0 ? Math.max(0, +w[d][k] || 0) / sum : 0; });
  });
  return out;
}

function ownObject(cfg, level, i) {
  const b = cfg.brand;
  if (level === 'CO') return b + ' as a company';
  if (level === 'PL') { const l = cfg.lines; const ln = l.length ? l[i % l.length] : (cfg.category || 'products'); const full = ln.toLowerCase().startsWith(b.toLowerCase()) ? ln : b + ' ' + ln; return 'the ' + full + (/(line|range|series|collection)$/i.test(ln) ? '' : ' range'); }
  if (level === 'VA') { const v = cfg.variants; return v.length ? 'the ' + (v[i % v.length].toLowerCase().startsWith(b.toLowerCase()) ? v[i % v.length] : b + ' ' + v[i % v.length]) : 'the best-selling ' + b + ' model'; }
  return b;
}
function compObject(c, cfg, level) {
  if (level === 'CO') return c + ' as a company';
  if (level === 'PL') {
    const ca = cfg.category ? catAdj(cfg.category) : '', head = ca.split(' ').pop().toLowerCase();
    return 'the ' + c + (ca && !c.toLowerCase().includes(head) ? ' ' + ca : '') + ' range';
  }
  if (level === 'VA') return 'the comparable ' + c + ' model';
  return c;
}
const KIND = { CO: ['company', 'companies'], BR: ['brand', 'brands'], PL: ['range', 'ranges'], VA: ['model', 'models'] };
function catAdj(cat) { if (!cat) return 'its category'; const w = cat.split(' '); const last = w.pop(); return w.concat(/[^s]s$/i.test(last) ? last.slice(0, -1) : last).join(' '); }
// "a" → "an" before a vowel; keeps "a" where the vowel is spoken as "ju"/"w" (a unique, a European, a one-off)
function fixArticles(t) { return t.replace(/(^|[\s(])a (?=([A-Za-z]+))/g, (m, pre, w) => /^[aeiou]/i.test(w) && !/^(uni|use|usu|uti|eu|one|once|ur[aeiou])/i.test(w) ? pre + 'an ' : m); }
function phasePrefix(phase, cfg, brandKey, comp) {
  if (phase === 'ORI') return "I'm starting to look into " + (cfg.category || 'this category') + '. ';
  if (phase === 'PUR') return "I'm about to buy. ";
  if (phase === 'USE') return "I'm already a " + (brandKey === 'C' ? comp : cfg.brand) + ' customer. ';
  return '';
}

// ---- generator ----
function generate(cfgIn) {
  const cfg = Object.assign({ competitors: [], partners: [], occasions: [], personas: [], attributes: [], lines: [], variants: [], misconceptions: [] }, cfgIn);
  const notes = [];
  const R = rng(hash((cfg.brand || '') + '|' + (cfg.seed || 1)));
  const out = [];
  const used = new Set();

  if (cfg.mode === 'simple') {
    const pool = T.O.open.JDG; const N = 20;
    for (let i = 0; i < N; i++) {
      const text = cap(pool[i % pool.length].replace(/\{X\}/g, cfg.brand).replace(/\{catAdj\}/g, catAdj(cfg.category)).replace(/\{kinds\}/g, 'brands').replace(/\{cat\}/g, cfg.category || 'its category'));
      out.push({ text, brand: 'O', steer: 'open', subj: 'JDG', level: 'BR', phase: 'CON', occasion: '', persona: '' });
    }
    notes.push('Super simple: one path (own · open · judgement · brand · consideration), no occasion, no persona.');
    return { prompts: out, notes, target: null, cfg };
  }

  const N = Math.max(10, Math.min(1000, Math.round(+cfg.size || 200)));
  const w = JSON.parse(JSON.stringify(cfg.weights));
  if (!cfg.competitors.length) { if (w.brand.C || w.brand.B) notes.push('No competitor entered, so competitor and both-brand prompts are left out.'); w.brand.C = 0; w.brand.B = 0; }
  if (!cfg.partners.length) { if (w.brand.P) notes.push('No partner or retailer entered, so partner prompts are left out.'); w.brand.P = 0; }
  const tgt = normalize(w);
  const TN = {}; DIM_KEYS.forEach(d => { TN[d] = {}; Object.keys(tgt[d]).forEach(k => { TN[d][k] = tgt[d][k] * N; }); });

  const valid = (b, s, j) => tgt.brand[b] > 0 && tgt.steer[s] > 0 && tgt.subj[j] > 0 && !(b === 'P' && j === 'ABV' && cfg.partnersAreRetailers);
  const cells = [];
  DIMS.brand.vals.forEach(([b]) => DIMS.steer.vals.forEach(([s]) => DIMS.subj.vals.forEach(([j]) => { if (valid(b, s, j)) cells.push([b, s, j]); })));
  const cover = cfg.cover !== false && N >= cells.length;
  if (cfg.cover !== false && N < cells.length) notes.push('Set smaller than the number of meaningful core cells (' + cells.length + '), so not every cell can be covered.');

  const cnt = {}; DIM_KEYS.forEach(d => { cnt[d] = {}; DIMS[d].vals.forEach(([k]) => { cnt[d][k] = 0; }); });
  const cellCnt = {};
  const def = (d, k) => TN[d][k] > 0 ? (TN[d][k] - cnt[d][k]) / TN[d][k] : -1e9;
  const occTarget = cfg.occasions.length ? (+cfg.occShare || 0) / 100 : 0;
  const perTarget = cfg.personas.length ? (+cfg.perShare || 0) / 100 : 0;
  let occN = 0, perN = 0, ci = 0, pi = 0, oi = 0, si = 0, ai = 0, mi = 0;

  for (let i = 0; i < N; i++) {
    const uncovered = cells.filter(c => !cellCnt[c.join('|')]).length;
    let best = null, bestScore = -1e18;
    cells.forEach(c => {
      const key = c.join('|'), n = cellCnt[key] || 0;
      let sc = def('brand', c[0]) + def('steer', c[1]) + def('subj', c[2]) - 0.01 * n + R() * 0.02;
      if (cover && n === 0 && uncovered >= N - i) sc += 1e6; // must cover now
      else if (cover && n === 0) sc += 0.15;
      if (key === 'O|prem|HF' && n < cfg.misconceptions.length && N - i > uncovered) sc += 0.6; // one prompt per misconception
      if (sc > bestScore) { bestScore = sc; best = c; }
    });
    const [b, s, j] = best;
    const pick = d => { let bk = null, bs = -1e18; DIMS[d].vals.forEach(([k]) => { const sc = def(d, k) + R() * 0.01; if (sc > bs) { bs = sc; bk = k; } }); return bk; };
    const pick2 = (d, ex) => { let bk = null, bs = -1e18; DIMS[d].vals.forEach(([k]) => { if (ex && ex.includes(k)) return; const sc = def(d, k) + R() * 0.01; if (sc > bs) { bs = sc; bk = k; } }); return bk; };
    const misCell = b === 'O' && s === 'prem' && j === 'HF' && cfg.misconceptions.length > 0;
    const level = misCell ? 'BR' : pick2('level', b === 'P' ? ['CO'] : null), phase = pick('phase');
    cellCnt[best.join('|')] = (cellCnt[best.join('|')] || 0) + 1;
    cnt.brand[b]++; cnt.steer[s]++; cnt.subj[j]++; cnt.level[level]++; cnt.phase[phase]++;

    const useOcc = occTarget > 0 && occN < occTarget * (i + 1) && !misCell; // "For a barbecue: Is it true that …?" reads wrong
    const usePer = perTarget > 0 && perN < perTarget * (i + 1);
    const occasion = useOcc ? cfg.occasions[oi++ % cfg.occasions.length] : '';
    const persona = usePer ? cfg.personas[si++ % cfg.personas.length] : '';
    if (useOcc) occN++; if (usePer) perN++;

    // text
    const pool = T[b][s][j];
    let text = '', tries = 0;
    do {
      const comp = cfg.competitors.length ? cfg.competitors[(ci + tries) % cfg.competitors.length] : '';
      const part = cfg.partners.length ? cfg.partners[(pi + tries) % cfg.partners.length] : '';
      const attr = cfg.attributes.length ? cfg.attributes[(ai + tries) % cfg.attributes.length] : 'quality';
      const mis = cfg.misconceptions.length ? cfg.misconceptions[(mi + tries) % cfg.misconceptions.length] : ownObject(cfg, level, i) + ' changed its ' + attr;
      const tpl = pool[((cellCnt[best.join('|')] - 1) + tries) % pool.length];
      const X = ownObject(cfg, level, i + tries), Y = compObject(comp, cfg, level);
      let core = tpl.replace(/\{X\}/g, X).replace(/\{Y\}/g, Y).replace(/\{P\}/g, part).replace(/\{catAdj\}/g, catAdj(cfg.category)).replace(/\{cat\}/g, cfg.category || 'its category').replace(/\{kinds\}/g, KIND[level][1]).replace(/\{kind\}/g, KIND[level][0]).replace(/\{attr\}/g, attr).replace(/\{mis\}/g, mis);
      // occasion: a lead-in before a question ("For a marathon: Is … worth it?"), a plain suffix on keyword-style prompts ("… reviews for a marathon")
      if (occasion) core = /[?.]$/.test(core) ? 'For ' + occasion + ': ' + cap(core) : core + ' for ' + occasion;
      const pre = (persona ? "I'm " + persona + '. ' : '') + phasePrefix(phase, cfg, b, comp);
      text = fixArticles(pre ? pre + cap(core) : cap(core));
      tries++;
    } while (used.has(text.toLowerCase()) && tries < 12);
    used.add(text.toLowerCase());
    if (b === 'C' || b === 'B') ci++; if (b === 'P') pi++; if (j === 'ABV' || /attr/.test(pool.join())) ai++; if (/\{mis\}/.test(pool.join())) mi++;
    out.push({ text, brand: b, steer: s, subj: j, level, phase, occasion, persona });
  }
  const covered = cells.filter(c => cellCnt[c.join('|')]).length;
  return { prompts: out, notes, target: tgt, cells: cells.length, covered, cfg };
}

// ---- research proposals: sanitise, and hand over via link (#p=…) ----
// Proposals come from the Claude skill (or a link) and are untrusted: plain strings only, capped in number and length.
const PROPOSAL_LISTS = { competitors: 8, partners: 6, occasions: 8, personas: 6, attributes: 5, lines: 4, variants: 4, misconceptions: 4 };
const SHORT_KEYS = { brand: 'b', category: 'c', competitors: 'co', partners: 'pa', occasions: 'oc', personas: 'pe', attributes: 'at', lines: 'li', variants: 'va', misconceptions: 'mi', partnersAreRetailers: 'r' };
const TOOL_URL = 'https://andrealpar.com/brand-geo-prompt-generator/';
function cleanText(v, max) {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[?.!;,]+$/, '').slice(0, max).trim();
}
function sanitizeProposals(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const brand = cleanText(r.brand, 80);
  const out = { brand, category: cleanText(r.category, 80), partnersAreRetailers: r.partnersAreRetailers !== false };
  Object.keys(PROPOSAL_LISTS).forEach(k => {
    const seen = new Set(), list = [];
    (Array.isArray(r[k]) ? r[k] : []).forEach(v => {
      const t = cleanText(v, k === 'misconceptions' ? 160 : 80), key = t.toLowerCase();
      if (!t || seen.has(key) || (k === 'competitors' && key === brand.toLowerCase())) return;
      seen.add(key); list.push(t);
    });
    out[k] = list.slice(0, PROPOSAL_LISTS[k]);
  });
  return out;
}
function b64urlEncode(str) {
  const bytes = new TextEncoder().encode(str); let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}
function encodeShare(p) {
  const s = sanitizeProposals(p), o = { v: 1 };
  Object.keys(SHORT_KEYS).forEach(k => { const v = s[k]; if (Array.isArray(v) ? v.length : v !== '' && v !== undefined) o[SHORT_KEYS[k]] = v; });
  return b64urlEncode(JSON.stringify(o));
}
function decodeShare(hash) { // accepts '#p=…', 'p=…' or the bare code; returns sanitised proposals or null
  const m = /(?:^|[#&])p=([A-Za-z0-9_-]+)/.exec(hash || '') || /^([A-Za-z0-9_-]{8,})$/.exec(hash || '');
  if (!m || m[1].length > 12000) return null;
  try {
    const o = JSON.parse(b64urlDecode(m[1]));
    if (!o || o.v !== 1) return null;
    const p = {}; Object.keys(SHORT_KEYS).forEach(k => { if (SHORT_KEYS[k] in o) p[k] = o[SHORT_KEYS[k]]; });
    const s = sanitizeProposals(p);
    return s.brand ? s : null;
  } catch (e) { return null; }
}
function shareURL(p, base) { return (base || TOOL_URL) + '#p=' + encodeShare(p); }

function achieved(prompts) {
  const a = {}; DIM_KEYS.forEach(d => { a[d] = {}; DIMS[d].vals.forEach(([k]) => { a[d][k] = 0; }); });
  prompts.forEach(p => DIM_KEYS.forEach(d => { a[d][p[d]]++; }));
  return a;
}
function toCSV(prompts) {
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  const head = ['#', 'Prompt', 'Brand in prompt', 'Steering', 'Subject', 'Level', 'Purchase phase', 'Occasion', 'Persona'];
  return [head.map(q).join(',')].concat(prompts.map((p, i) => [i + 1, p.text, LABEL['brand:' + p.brand], LABEL['steer:' + p.steer], LABEL['subj:' + p.subj], LABEL['level:' + p.level], LABEL['phase:' + p.phase], p.occasion || 'none', p.persona || 'none'].map(q).join(','))).join('\r\n');
}
if (typeof module !== 'undefined') module.exports = { DIMS, DIM_KEYS, STUDY, SIMPLIFIED_WEIGHTS, equalWeights, suggest, generate, achieved, toCSV, LABEL, T, sanitizeProposals, encodeShare, decodeShare, shareURL, TOOL_URL, PROPOSAL_LISTS };
