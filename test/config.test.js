import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig returns the defaults without argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces strings, clamps and ignores garbage', () => {
  assert.equal(normalizeConfig({ sync_interval_minutes: '60' }).sync_interval_minutes, 60);
  assert.equal(normalizeConfig({ sync_interval_minutes: 1 }).sync_interval_minutes, 15);
  assert.equal(normalizeConfig({ sync_interval_minutes: 99999 }).sync_interval_minutes, 1440);
  assert.equal(normalizeConfig({ sync_interval_minutes: 'abc' }).sync_interval_minutes, 30);
});
