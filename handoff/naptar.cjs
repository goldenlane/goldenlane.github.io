'use strict';
// A napi idézetek naptárának (_data/quote_calendar.yml) bővítése és ellenőrzése.
//   node handoff/naptar.cjs --meddig 2028-12-31
//   node handoff/naptar.cjs --ettol 2027-03-01 --meddig 2027-12-31
//   node handoff/naptar.cjs --check
const fs = require('fs');
const path = require('path');

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const HEADER = `# A mobilalkalmazás napi idézetei: dátum és idézetazonosító (_data/quotes.yml).
# Kézzel is átírható; a sor végére írt "# fix" megvédi a napot az újraosztástól.
# Bővítés és újraosztás: node handoff/naptar.cjs (lásd README.md).
`;

const next = day => new Date(Date.parse(day + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
const valid = day => DAY.test(day) && !isNaN(Date.parse(day)) &&
  new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) === day;

function readIds(source) {
  return [...source.matchAll(/^- id: *["']?([^"'\s#]+)/gm)].map(m => m[1]);
}

function readCalendar(source) {
  const days = new Map();
  source.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim() || line.startsWith('#')) return;
    const m = line.match(/^"(\d{4}-\d{2}-\d{2})": *([^\s#]+) *(# *fix)?\s*$/);
    if (!m || !valid(m[1])) throw new Error(`Hibás naptársor (${index + 1}.): ${line}`);
    if (days.has(m[1])) throw new Error(`Ismétlődő nap: ${m[1]}`);
    days.set(m[1], { id: m[2], fixed: Boolean(m[3]) });
  });
  return days;
}

function check(days, ids) {
  if (days.size === 0) throw new Error('Üres naptár.');
  const known = new Set(ids);
  const sorted = [...days.keys()].sort();
  for (const [day, { id }] of days) {
    if (!known.has(id)) throw new Error(`Ismeretlen idézet (${day}): ${id}`);
  }
  for (let day = sorted[0]; day < sorted[sorted.length - 1]; day = next(day)) {
    if (!days.has(day)) throw new Error(`Hiányzó nap: ${day}`);
  }
  return `${days.size} nap, ${sorted[0]} – ${sorted[sorted.length - 1]}`;
}

/** Mindig a legrégebben (vagy még sosem) használt idézet következik. */
function plan(days, ids, from, until, random = Math.random) {
  const result = new Map([...days].filter(([day, entry]) => day < from || entry.fixed));
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const last = new Map(order.map(id => [id, '']));
  const past = [...result].filter(([day]) => day < from).sort(([a], [b]) => a < b ? -1 : 1);
  for (const [day, { id }] of past) if (last.has(id)) last.set(id, day);
  for (let day = from; day <= until; day = next(day)) {
    if (!result.has(day)) {
      // A közelgő kézi napok idézetét nem adjuk ki közvetlenül előttük.
      const reserved = new Set();
      for (let i = 0, d = next(day); i < 30; i++, d = next(d)) {
        if (result.has(d)) reserved.add(result.get(d).id);
      }
      const free = order.filter(id => !reserved.has(id));
      const pool = free.length ? free : order;
      result.set(day, { id: pool.reduce((a, b) => last.get(b) < last.get(a) ? b : a), fixed: false });
    }
    const { id } = result.get(day);
    if (last.has(id)) last.set(id, day);
  }
  return new Map([...result].sort(([a], [b]) => a < b ? -1 : 1));
}

function write(days) {
  return HEADER + [...days].map(([day, { id, fixed }]) => `"${day}": ${id}${fixed ? ' # fix' : ''}\n`).join('');
}

module.exports = { readIds, readCalendar, check, plan, write, next };

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    const option = name => args.includes(name) ? args[args.indexOf(name) + 1] : undefined;
    const data = path.join(__dirname, '..', '_data');
    const file = path.join(data, 'quote_calendar.yml');
    const ids = readIds(fs.readFileSync(path.join(data, 'quotes.yml'), 'utf8'));
    if (!ids.length) throw new Error('Nincs idézet a quotes.yml fájlban.');
    let days = fs.existsSync(file) ? readCalendar(fs.readFileSync(file, 'utf8')) : new Map();
    if (!args.includes('--check')) {
      const until = option('--meddig');
      const latest = [...days.keys()].sort().pop();
      const from = option('--ettol') || (latest && next(latest));
      if (!from || !until || !valid(from) || !valid(until) || from > until) {
        throw new Error('Használat: --meddig ÉÉÉÉ-HH-NN [--ettol ÉÉÉÉ-HH-NN] vagy --check');
      }
      if (latest && until < latest) throw new Error(`A naptár már ${latest}-ig tart; ennél korábbi vég napokat törölne.`);
      days = plan(days, ids, from, until);
      check(days, ids);
      fs.writeFileSync(file, write(days));
    }
    console.log('PASS: ' + check(days, ids));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
