import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, resolveTimeZone, zonedToIso } from '../src/time.js';

test('zonedToIso converts a wall-clock time with the zone offset, DST included', () => {
  assert.equal(zonedToIso('2026-01-15', '09:30', 'Europe/Paris'), '2026-01-15T08:30:00.000Z');
  assert.equal(zonedToIso('2026-07-15', '09:30', 'Europe/Paris'), '2026-07-15T07:30:00.000Z');
  assert.equal(zonedToIso('2026-07-15', '09:30', 'America/New_York'), '2026-07-15T13:30:00.000Z');
  assert.equal(zonedToIso('2026-07-15', '09:30', 'UTC'), '2026-07-15T09:30:00.000Z');
});

test('addDays crosses month and year boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-02-27', 2), '2026-03-01');
});

test('resolveTimeZone keeps a valid zone and falls back otherwise', () => {
  assert.equal(resolveTimeZone(' Europe/Paris '), 'Europe/Paris');
  assert.ok(resolveTimeZone('Not/AZone').length > 0);
  assert.ok(resolveTimeZone(undefined).length > 0);
});
