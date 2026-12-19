// Checks data.js for mistakes. Run: node tests/validate.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), ctx);
const D = ctx.window.LF;
let errors = 0;
const err = m => { errors++; console.log('ERROR', m); };
const iso = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00'));
const url = u => /^https:\/\/[^\s"'<>]+$/.test(u);
const states = new Set(D.states.map(s => s[0]));
if (D.states.length !== 51) err(`expected 50 states and DC, found ${D.states.length}`);
if (!iso(D.checked)) err('checked is not a date');
const age = (Date.now() - new Date(D.checked + 'T00:00:00')) / 864e5;
if (age > 45) console.log(`warn  data last checked ${Math.round(age)} days ago: re-check endorsements`);
const ids = new Set();
for (const e of D.elections) {
  if (ids.has(e.id)) err(`duplicate election ${e.id}`); ids.add(e.id);
  if (!iso(e.date)) err(`${e.id} bad date`);
  if (!states.has(e.state)) err(`${e.id} bad state ${e.state}`);
  if (!e.sources?.length) err(`${e.id} needs a source for its date`);
  [...(e.sources || []), e.lookup, e.official].filter(Boolean).forEach(([u]) => { if (!url(u)) err(`${e.id} bad link ${u}`); });
}
const names = new Set();
for (const c of D.candidates) {
  const k = c.name + '|' + c.election;
  if (names.has(k)) err(`duplicate ${k}`); names.add(k);
  if (!ids.has(c.election)) err(`${c.name}: unknown election ${c.election}`);
  if (!['socialist', 'recommended'].includes(c.tier)) err(`${c.name}: bad tier`);
  if (!c.by?.length || c.by.some(o => !D.orgs[o])) err(`${c.name}: unknown endorser`);
  if (c.tier === 'socialist' && !c.by.some(o => D.orgs[o].kind === 'socialist')) err(`${c.name}: tier socialist needs a socialist endorser`);
  if (c.rel && c.rel !== 'member') err(`${c.name}: rel must be member`);
  if (!c.sources?.length) err(`${c.name}: needs a source`);
  [...(c.sources || []), ...(c.site ? [[c.site]] : [])].forEach(([u]) => { if (!url(u)) err(`${c.name}: bad link ${u}`); });
  for (const f of ['office', 'area', 'status', 'about']) if (!c[f]) err(`${c.name}: missing ${f}`);
  if (!['Incumbent', 'Challenger', 'Open seat'].includes(c.status)) err(`${c.name}: status must be Incumbent, Challenger or Open seat`);
}
for (const e of D.elections) if (!D.candidates.some(c => c.election === e.id)) err(`${e.id} has no candidates`);
for (const o of Object.values(D.orgs)) { if (!url(o.url)) err(`${o.name}: bad link`); if (!Array.isArray(o.t) || !o.t.length || o.t.some(k => !D.tendencies[k])) err(`${o.name}: unknown tendency ${o.t}`); (o.states || []).forEach(s => { if (!states.has(s)) err(`${o.name}: bad state ${s}`); }); }
for (const [c] of D.states) { const t = D.primaries.by[c]; if (!t || !D.primaries.types[t]) err(`no primary type for ${c}`); }
if (Object.keys(D.primaries.by).length !== 51) err('primaries.by should cover 50 states and DC');
for (const x of D.targets) { if (!states.has(x.state) || !x.sources?.length || x.sources.some(([u]) => !url(u))) err(`target ${x.name}: bad state or sources`); }
for (const x of D.coming) { if (!states.has(x.state) || !url(x.url)) err(`coming ${x.place}: bad state or link`); }
for (const [k, t] of Object.entries(D.tendencies)) if (!t.name || !t.blurb || !['often', 'sometimes', 'rarely', 'never'].includes(t.runs)) err(`tendency ${k} incomplete`);
console.log(`${D.elections.length} elections, ${D.candidates.length} candidates, ${Object.keys(D.orgs).length} organisations`);
console.log(`${errors} errors`);
process.exit(errors ? 1 : 0);
