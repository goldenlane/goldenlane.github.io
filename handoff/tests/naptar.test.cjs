'use strict';
const assert = require('assert');
const { readIds, readBooks, readCalendar, check, plan, write } = require('../naptar.cjs');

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

// Vegyes könyvek: szomszédos napokon más könyv, korai ismétlés nélkül, kézi nap mellett is.
const sizes = { a: 22, b: 21, c: 13, d: 12, e: 10, f: 10, g: 8, h: 8, i: 7, j: 5, k: 4, l: 4, m: 1 };
const bookIds = Object.entries(sizes).flatMap(([book, n]) => Array.from({ length: n }, (_, i) => `${book}-${i}`));
const books = new Map(bookIds.map(id => [id, id[0]]));
for (let round = 0; round < 20; round++) {
  const fixedDay = round % 2 === 1;
  const start = new Map(fixedDay ? [['2027-12-24', { id: 'a-3', fixed: true }]] : []);
  const mixed = [...plan(start, bookIds, '2027-01-01', '2028-12-31', Math.random, books).values()].map(e => e.id);
  assert.strictEqual(new Set(mixed).size, bookIds.length, 'Kimaradt idézet');
  for (let i = 1; i < mixed.length; i++) {
    assert.notStrictEqual(mixed[i][0], mixed[i - 1][0], 'Ugyanaz a könyv két egymást követő napon');
  }
  // A kézi nap idézetét csak a megelőző 30 napban kerüli, ezért ott ez nem vizsgálható.
  for (let i = 0; !fixedDay && i + 80 <= mixed.length; i++) {
    assert.strictEqual(new Set(mixed.slice(i, i + 80)).size, 80, 'Túl korai ismétlés');
  }
}
assert.deepStrictEqual([...readBooks('- id: a-1\r\n  book_permalink: /x\r\n- id: b-1\r\n  book_permalink: "/y"\r\n')], [['a-1', '/x'], ['b-1', '/y']]);

// Írás és visszaolvasás, hibák.
assert.deepStrictEqual(readCalendar(write(replanned)), replanned);
assert.deepStrictEqual(readIds('- id: a-1\n  text: |-\n    - id: nem\n- id: "b-2"\n'), ['a-1', 'b-2']);
assert.throws(() => readCalendar('"2027-02-30": q-1'), /Hibás/);
assert.throws(() => readCalendar('"2027-01-01": a\n"2027-01-01": b'), /Ismétlődő/);
assert.throws(() => check(readCalendar('"2027-01-01": torolt'), ids), /Ismeretlen/);
assert.throws(() => check(readCalendar('"2027-01-01": q-1\n"2027-01-03": q-2'), ids), /Hiányzó/);
console.log('PASS: teljes kör ismétlés nélkül, újraosztás, kézi napok, vegyes könyvek, beolvasás és hibák.');
