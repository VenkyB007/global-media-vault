const test = require('node:test');
const assert = require('node:assert/strict');
const { weekRange, digitalRelease, ottName } = require('./ott-releases');

test('weekRange runs Monday to Sunday around the given day', () => {
  const fri = new Date(2026, 11, 18); // Fri Dec 18 2026
  assert.deepEqual(weekRange(0, fri), { from: '2026-12-14', to: '2026-12-20' });
  assert.deepEqual(weekRange(-1, fri), { from: '2026-12-07', to: '2026-12-13' });
  const sun = new Date(2026, 11, 20);
  assert.deepEqual(weekRange(0, sun), { from: '2026-12-14', to: '2026-12-20' });
});

test('digitalRelease prefers the India digital date inside the week', () => {
  const rd = { results: [
    { iso_3166_1: 'US', release_dates: [{ type: 4, release_date: '2026-12-15T00:00:00.000Z' }] },
    { iso_3166_1: 'IN', release_dates: [
      { type: 3, release_date: '2026-10-01T00:00:00.000Z' },
      { type: 4, release_date: '2026-11-20T00:00:00.000Z' },
      { type: 4, release_date: '2026-12-18T00:00:00.000Z', note: 'Netflix' },
    ] },
  ] };
  assert.deepEqual(digitalRelease(rd, '2026-12-14', '2026-12-20'), { date: '2026-12-18', note: 'Netflix' });
  assert.equal(digitalRelease(rd, '2027-01-01', '2027-01-07').date, '2026-11-20');
  assert.equal(digitalRelease(null, '2026-12-14', '2026-12-20').date, '');
});

test('ottName picks the India subscription service first', () => {
  assert.equal(ottName({ results: { IN: { rent: [{ provider_name: 'Apple TV' }], flatrate: [{ provider_name: 'Aha' }] } } }), 'Aha');
  assert.equal(ottName({ results: { US: { flatrate: [{ provider_name: 'Netflix' }] } } }), '');
});
