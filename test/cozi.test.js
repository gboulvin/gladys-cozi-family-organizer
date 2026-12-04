import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CoziAuthError, connectCozi, toCalendarEvent } from '../src/cozi.js';

const eventId = (id) => `ext:x:alice:${id}`;
const json = (status, body) => ({ status, ok: status < 400, json: async () => body });

test('a timed appointment becomes an event with instants', () => {
  const event = toCalendarEvent(
    {
      id: 'a1',
      subject: 'Dentist',
      day: '2026-07-15',
      startTime: '09:30',
      endTime: '10:15',
      location: 'Clinic',
      notes: 'Bring card',
    },
    'Europe/Paris',
    eventId,
  );
  assert.deepEqual(event, {
    external_id: 'ext:x:alice:a1:2026-07-15',
    name: 'Dentist',
    location: 'Clinic',
    description: 'Bring card',
    full_day: false,
    start: '2026-07-15T07:30:00.000Z',
    end: '2026-07-15T08:15:00.000Z',
  });
});

test('an appointment without start time is a full-day event with an exclusive end', () => {
  const event = toCalendarEvent(
    { id: 'b', subject: 'Trip', day: '2026-07-15', dateSpan: 2 },
    'UTC',
    eventId,
  );
  assert.equal(event.full_day, true);
  assert.equal(event.start, '2026-07-15');
  assert.equal(event.end, '2026-07-18');
});

test('unusable items are dropped and an empty subject gets a placeholder', () => {
  assert.equal(toCalendarEvent(null, 'UTC', eventId), null);
  assert.equal(toCalendarEvent({ id: 'c', day: 'bad' }, 'UTC', eventId), null);
  assert.equal(toCalendarEvent({ id: 'c', day: '2026-01-01' }, 'UTC', eventId).name, '(no title)');
});

test('connectCozi signs in then reads a month, with the bearer token', async () => {
  const seen = [];
  const fetchFn = async (url, options) => {
    seen.push({ url, options });
    return url.includes('/auth/login')
      ? json(200, { accessToken: 'tok', accountId: 'acc 1' })
      : json(200, [{ id: 'z' }]);
  };
  const client = await connectCozi({ email: 'a@b.c', password: 'pw' }, fetchFn);
  assert.deepEqual(await client.monthAppointments(2026, 7), [{ id: 'z' }]);
  assert.match(seen[1].url, /\/acc%201\/calendar\/2026\/7$/);
  assert.equal(seen[1].options.headers.Authorization, 'Bearer tok');
});

test('connectCozi reports refused credentials and server errors', async () => {
  await assert.rejects(
    connectCozi({ email: 'a', password: 'b' }, async () => json(401, {})),
    CoziAuthError,
  );
  await assert.rejects(
    connectCozi({ email: 'a', password: 'b' }, async () => json(500, {})),
    /HTTP 500/,
  );
  await assert.rejects(
    connectCozi({ email: 'a', password: 'b' }, async () => json(200, {})),
    CoziAuthError,
  );
});
