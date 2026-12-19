'use strict';
const assert = require('assert');
const { readIds, readCalendar, check, plan, write } = require('../naptar.cjs');

const ids = Array.from({ length: 90 }, (_, i) => `q-${i}`);
const year = plan(new Map(), ids, '2027-01-01', '2027-12-31');
assert.strictEqual(year.size, 365);
const list = [...year.values()].map(entry => entry.id);
for (let i = 0; i + 90 <= list.length; i++) {
  assert.strictEqual(new Set(list.slice(i, i + 90)).size, 90, 'Ismétlés a teljes kör előtt');
}

// Újraosztás: a korábbi és a kézi napok maradnak, az új idézetek sorra kerülnek.
year.set('2027-12-24', { id: 'q-3', fixed: true });
const replanned = plan(year, [...ids, 'uj-1', 'uj-2'], '2027-03-01', '2027-12-31');
for (const [day, entry] of year) if (day < '2027-03-01') assert.deepStrictEqual(replanned.get(day), entry);
assert.strictEqual(replanned.get('2027-12-24').id, 'q-3');
const march = [...replanned].filter(([day]) => day.startsWith('2027-03')).map(([, entry]) => entry.id);
assert(march.includes('uj-1') && march.includes('uj-2'));
for (let day = 1; day < 24; day++) {
  assert.notStrictEqual(replanned.get(`2027-12-${String(day).padStart(2, '0')}`).id, 'q-3');
}

// Írás és visszaolvasás, hibák.
assert.deepStrictEqual(readCalendar(write(replanned)), replanned);
assert.deepStrictEqual(readIds('- id: a-1\n  text: |-\n    - id: nem\n- id: "b-2"\n'), ['a-1', 'b-2']);
assert.throws(() => readCalendar('"2027-02-30": q-1'), /Hibás/);
assert.throws(() => readCalendar('"2027-01-01": a\n"2027-01-01": b'), /Ismétlődő/);
assert.throws(() => check(readCalendar('"2027-01-01": torolt'), ids), /Ismeretlen/);
assert.throws(() => check(readCalendar('"2027-01-01": q-1\n"2027-01-03": q-2'), ids), /Hiányzó/);
console.log('PASS: teljes kör ismétlés nélkül, újraosztás, kézi napok, beolvasás és hibák.');
