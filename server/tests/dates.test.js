const { startOfToday } = require('../src/utils/dates');

test('today follows the shop time zone, not UTC', () => {
  // 20:00 UTC on 1 January is already 01:30 on 2 January in India
  const lateEvening = new Date('2027-01-01T20:00:00Z');
  expect(startOfToday(lateEvening).toISOString()).toBe('2027-01-02T00:00:00.000Z');
});
