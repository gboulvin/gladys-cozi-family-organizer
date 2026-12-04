import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createSyncManager, monthsToSync, syncAccount } from '../src/sync.js';
import { fakeConnect, user } from './helpers.js';

const now = new Date('2026-07-10T12:00:00Z');
const account = (config = {}) => ({
  user,
  config: { email: 'a@b.c', password: 'pw', timezone: 'UTC', ...config },
});

test('monthsToSync covers last month and the next 12', () => {
  const months = monthsToSync(now);
  assert.equal(months.length, 13);
  assert.deepEqual(months[0], { year: 2026, month: 6 });
  assert.deepEqual(months.at(-1), { year: 2027, month: 6 });
});

test('syncAccount publishes the calendar and its events in one window', async () => {
  const gladys = createFakeGladys({ calendarAccounts: [account()] });
  const connect = fakeConnect({
    '2026-7': [
      { id: 'a', subject: 'Dentist', day: '2026-07-15', startTime: '09:00', endTime: '10:00' },
      { id: 'a', subject: 'Dentist', day: '2026-07-15', startTime: '09:00', endTime: '10:00' },
    ],
    '2026-8': [{ id: 'b', subject: 'Holiday', day: '2026-08-01', dateSpan: 6 }],
  });
  const result = await syncAccount(gladys, account(), { connect, now });
  assert.deepEqual(result, { ok: true, events: 2 });
  assert.deepEqual(connect.calls, [{ email: 'a@b.c', password: 'pw' }]);
  assert.equal(gladys.fake.publishedCalendars.length, 1);
  const [batch] = gladys.fake.publishedCalendarEvents;
  assert.match(batch.calendar_external_id, /^ext:.*:alice:family$/);
  assert.deepEqual(
    batch.events.map((e) => e.name),
    ['Dentist', 'Holiday'],
  );
});

test('syncAccount skips a calendar the user switched off', async () => {
  const gladys = createFakeGladys({ calendarAccounts: [account()] });
  const id = gladys.externalId('alice:family');
  gladys.fake.calendars.push({
    user: 'alice',
    external_id: id,
    selector: 's',
    name: 'Cozi',
    description: '',
    color: '#000000',
    sync: false,
    shared: false,
  });
  const connect = fakeConnect({ '2026-7': [{ id: 'a', subject: 'X', day: '2026-07-15' }] });
  const result = await syncAccount(gladys, account(), { connect, now });
  assert.deepEqual(result, { ok: true, events: 0 });
  assert.equal(gladys.fake.publishedCalendarEvents.length, 0);
});

test('syncAccount never throws: missing credentials and Cozi failures are reported', async () => {
  const gladys = createFakeGladys({ calendarAccounts: [account()] });
  assert.equal((await syncAccount(gladys, account({ password: '' }), { now })).ok, false);
  const failing = async () => {
    throw new Error('boom');
  };
  assert.equal((await syncAccount(gladys, account(), { connect: failing, now })).ok, false);
  assert.equal(gladys.fake.publishedCalendarEvents.length, 0);
});

test('the sync manager syncs enabled users, re-syncs on an interval and stops', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const gladys = createFakeGladys({ calendarAccounts: [account()] });
  const connect = fakeConnect({});
  const manager = createSyncManager(gladys, () => ({ sync_interval_minutes: 15 }), {
    connect,
    now,
  });
  await manager.refresh();
  assert.equal(connect.calls.length, 1);
  t.mock.timers.tick(15 * 60_000);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(connect.calls.length, 2);
  manager.stopAll();
  t.mock.timers.tick(15 * 60_000);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(connect.calls.length, 2);
});
