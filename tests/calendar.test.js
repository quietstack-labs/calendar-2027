const test = require('node:test');
const assert = require('node:assert');
const Cal = require('../site/calendar.js');

test('2027 starts on a Friday', () => {
  const g = Cal.monthGrid(2027, 0, 0);
  assert.deepStrictEqual(g[0], [null, null, null, null, null, 1, 2]);
  assert.deepStrictEqual(Cal.monthGrid(2027, 0, 1)[0], [null, null, null, null, 1, 2, 3]);
});

test('February 2027 has 28 days, 2028 has 29', () => {
  const days = (y) => Cal.monthGrid(y, 1, 0).flat().filter(Boolean).length;
  assert.strictEqual(days(2027), 28);
  assert.strictEqual(days(2028), 29);
});

test('Easter dates', () => {
  assert.deepStrictEqual(Cal.easter(2027), { m: 2, d: 28 });
  assert.deepStrictEqual(Cal.easter(2026), { m: 3, d: 5 });
  assert.deepStrictEqual(Cal.easter(2028), { m: 3, d: 16 });
});

test('2027 US holidays', () => {
  const h = Cal.holidays(2027);
  assert.strictEqual(h['2027-01-18'].name, 'Martin Luther King Jr. Day');
  assert.strictEqual(h['2027-02-15'].name, "Presidents' Day");
  assert.strictEqual(h['2027-05-09'].name, "Mother's Day");
  assert.strictEqual(h['2027-05-31'].name, 'Memorial Day');
  assert.strictEqual(h['2027-06-20'].name, "Father's Day");
  assert.strictEqual(h['2027-09-06'].name, 'Labor Day');
  assert.strictEqual(h['2027-10-11'].federal, true);
  assert.strictEqual(h['2027-11-25'].name, 'Thanksgiving');
  assert.strictEqual(h['2027-03-28'].name, 'Easter Sunday');
});

test('ISO week numbers', () => {
  assert.strictEqual(Cal.isoWeek(2027, 0, 1), 53); // Fri Jan 1 2027 belongs to 2026-W53
  assert.strictEqual(Cal.isoWeek(2027, 0, 4), 1);
  assert.strictEqual(Cal.isoWeek(2027, 11, 31), 52);
});

test('render produces 12 months', () => {
  const html = Cal.render({ year: 2027, weekStart: 0, layout: 'year', holidays: true, weeks: false });
  assert.strictEqual((html.match(/class="month/g) || []).length, 12);
  assert.ok(html.includes('Thanksgiving'));
});
