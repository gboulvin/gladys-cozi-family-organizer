// -----------------------------------------------------------------------------
// Sync: for each user who enabled the integration, read their Cozi calendar
// and push it to Gladys. The core stores, Gladys never writes back to Cozi.
// -----------------------------------------------------------------------------

import { logger } from '@gladysassistant/integration-sdk';
import { connectCozi, toCalendarEvent } from './cozi.js';
import { resolveTimeZone } from './time.js';

// Cozi has one family calendar per account; the id is user-scoped by the SDK.
export const FAMILY_CALENDAR_ID = 'family';
const MONTHS_BEHIND = 1;
const MONTHS_AHEAD = 12;
const MAX_EVENTS_PER_REQUEST = 500;

/** Months to read: [{ year, month (1-12) }], from `MONTHS_BEHIND` ago. */
export function monthsToSync(now) {
  const months = [];
  for (let i = -MONTHS_BEHIND; i < MONTHS_AHEAD; i += 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1));
    months.push({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 });
  }
  return months;
}

/**
 * Sync one enabled account. Resolves `{ ok, events }`; never throws, so one
 * broken account cannot stop the others.
 */
export async function syncAccount(
  gladys,
  account,
  { connect = connectCozi, now = new Date() } = {},
) {
  const { user, config } = account;
  const email = String(config.email ?? '').trim();
  const password = String(config.password ?? '');
  if (!email || !password) {
    logger.warn(`Account of ${user.selector}: email or password missing, skipped`);
    return { ok: false, events: 0 };
  }
  try {
    const calendarId = gladys.externalId(`${user.selector}:${FAMILY_CALENDAR_ID}`);
    const eventId = (id) => gladys.externalId(`${user.selector}:${id}`);
    const timeZone = resolveTimeZone(config.timezone);

    const client = await connect({ email, password });
    const months = monthsToSync(now);
    const seen = new Map();
    for (const { year, month } of months) {
      for (const item of await client.monthAppointments(year, month)) {
        const event = toCalendarEvent(item, timeZone, eventId);
        if (event) seen.set(event.external_id, event);
      }
    }

    await gladys.publishCalendars(user.selector, [
      { external_id: calendarId, name: 'Cozi', description: 'Cozi Family Organizer' },
    ]);
    // The user may have switched this calendar off: pushing would be a 403.
    const mine = (await gladys.getCalendars(user.selector)).find(
      (c) => c.external_id === calendarId,
    );
    if (mine && mine.sync === false) {
      return { ok: true, events: 0 };
    }

    const first = months[0];
    const last = months.at(-1);
    const window = {
      from: new Date(Date.UTC(first.year, first.month - 1, 1)).toISOString(),
      to: new Date(Date.UTC(last.year, last.month, 1)).toISOString(),
    };
    const inWindow = [...seen.values()]
      .filter((e) => {
        // Every pushed event must overlap the window.
        const start = Date.parse(e.start);
        return (
          start < Date.parse(window.to) &&
          (e.end ? Date.parse(e.end) > Date.parse(window.from) : start >= Date.parse(window.from))
        );
      })
      .sort((a, b) => a.start.localeCompare(b.start));
    if (inWindow.length > MAX_EVENTS_PER_REQUEST) {
      logger.warn(
        `Account of ${user.selector}: ${inWindow.length} events, keeping the first ${MAX_EVENTS_PER_REQUEST}`,
      );
    }
    const events = inWindow.slice(0, MAX_EVENTS_PER_REQUEST);
    await gladys.publishCalendarEvents(calendarId, events, window);
    return { ok: true, events: events.length };
  } catch (err) {
    // The message carries no secret: only HTTP statuses and SDK errors.
    logger.error(`Sync failed for ${user.selector}: ${err.message}`);
    return { ok: false, events: 0 };
  }
}

/**
 * Keep one timer per enabled user. `start` re-reads the accounts (called on
 * every connection and on onCalendarAccountUpdated).
 */
export function createSyncManager(gladys, getConfig, options = {}) {
  const timers = new Map();

  const stop = (selector) => {
    clearInterval(timers.get(selector));
    timers.delete(selector);
  };

  return {
    stopAll() {
      for (const selector of [...timers.keys()]) stop(selector);
    },
    /** Re-sync one user (or everyone) and (re)arm the timers. */
    async refresh(userSelector) {
      const accounts = await gladys.getCalendarAccounts();
      const enabled = new Set(accounts.map((a) => a.user.selector));
      for (const selector of [...timers.keys()]) {
        if (!enabled.has(selector)) stop(selector);
      }
      for (const account of accounts) {
        if (userSelector && account.user.selector !== userSelector) continue;
        const selector = account.user.selector;
        stop(selector);
        await syncAccount(gladys, account, options);
        const everyMs = getConfig().sync_interval_minutes * 60_000;
        const timer = setInterval(async () => {
          const current = (await gladys.getCalendarAccounts().catch(() => [])).find(
            (a) => a.user.selector === selector,
          );
          if (current) await syncAccount(gladys, current, options);
        }, everyMs);
        timer.unref?.();
        timers.set(selector, timer);
      }
    },
  };
}
