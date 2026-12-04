// -----------------------------------------------------------------------------
// Cozi client. Cozi publishes no official API: this talks to the same REST
// endpoints as its apps, which can change without notice (see docs). The fetch
// function is injectable so the tests never touch the network.
// -----------------------------------------------------------------------------

import { addDays, zonedToIso } from './time.js';

export const COZI_BASE_URL = 'https://rest.cozi.com';
const REQUEST_TIMEOUT_MS = 20_000;

export class CoziAuthError extends Error {}

async function request(fetchFn, url, options = {}) {
  const response = await fetchFn(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (response.status === 401 || response.status === 403) {
    throw new CoziAuthError(`Cozi refused the request (HTTP ${response.status})`);
  }
  if (!response.ok) {
    throw new Error(`Cozi request failed (HTTP ${response.status})`);
  }
  return response.json();
}

/**
 * Sign in and return a client bound to the account.
 * Never logs or echoes the password.
 */
export async function connectCozi({ email, password }, fetchFn = fetch) {
  const login = await request(fetchFn, `${COZI_BASE_URL}/api/ext/2207/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username: email, password, issueRefresh: false }),
  });
  if (!login?.accessToken || !login?.accountId) {
    throw new CoziAuthError('Cozi sign-in returned no access token');
  }
  const headers = { Authorization: `Bearer ${login.accessToken}`, Accept: 'application/json' };
  return {
    /** Appointments of one month (month: 1-12). */
    async monthAppointments(year, month) {
      const data = await request(
        fetchFn,
        `${COZI_BASE_URL}/api/ext/2004/${encodeURIComponent(login.accountId)}/calendar/${year}/${month}`,
        { headers },
      );
      return Array.isArray(data) ? data : [];
    },
  };
}

/**
 * Cozi appointment -> Gladys calendar event, or null when unusable.
 * `day` is 'YYYY-MM-DD'; `startTime`/`endTime` are local 'HH:mm'; `dateSpan`
 * is the number of extra days of a multi-day appointment. No start time means
 * an all-day appointment.
 * @param {object} item
 * @param {string} timeZone IANA zone of the Cozi account
 * @param {(id: string) => string} eventId builds the user-scoped external id
 */
export function toCalendarEvent(item, timeZone, eventId) {
  if (!item || typeof item.id !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.day ?? '')) {
    return null;
  }
  const name = String(item.subject ?? '').trim() || '(no title)';
  const span = Number.isInteger(item.dateSpan) && item.dateSpan > 0 ? item.dateSpan : 0;
  const event = { external_id: eventId(`${item.id}:${item.day}`), name: name.slice(0, 200) };
  if (item.location) event.location = String(item.location).slice(0, 500);
  if (item.notes) event.description = String(item.notes).slice(0, 1000);

  if (!item.startTime) {
    // All-day: `end` is exclusive.
    return { ...event, full_day: true, start: item.day, end: addDays(item.day, span + 1) };
  }
  const start = zonedToIso(item.day, item.startTime, timeZone);
  event.start = start;
  event.full_day = false;
  if (item.endTime) {
    const end = zonedToIso(addDays(item.day, span), item.endTime, timeZone);
    if (end >= start) event.end = end;
  }
  return event;
}
