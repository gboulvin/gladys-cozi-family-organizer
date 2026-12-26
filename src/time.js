// Cozi stores local wall-clock times ("2026-08-14" + "09:30") without a zone,
// Gladys wants instants: convert with the user's zone, using Intl only.

// Each Intl.DateTimeFormat holds native ICU memory the garbage collector does
// not see: building one per event at every sync makes the container grow until
// it is killed. Build one per zone and reuse it. An unknown zone still throws
// (and is not cached).
const partsFormats = new Map();

function partsFormat(timeZone) {
  let format = partsFormats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    partsFormats.set(timeZone, format);
  }
  return format;
}

let systemTimeZone;

function offsetAt(timestamp, timeZone) {
  const parts = partsFormat(timeZone).formatToParts(new Date(timestamp));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return asUtc - Math.floor(timestamp / 1000) * 1000;
}

/** True when the name is an IANA zone this runtime knows. */
export function isValidTimeZone(timeZone) {
  try {
    partsFormat(timeZone);
    return true;
  } catch {
    return false;
  }
}

/** The zone to use: the user's when valid, else the container's. */
export function resolveTimeZone(timeZone) {
  if (typeof timeZone === 'string' && isValidTimeZone(timeZone.trim())) {
    return timeZone.trim();
  }
  // The container's zone does not change while it runs: read it once.
  systemTimeZone ??= Intl.DateTimeFormat().resolvedOptions().timeZone;
  return systemTimeZone;
}

/**
 * Wall-clock date + time in a zone -> ISO instant (UTC).
 * @param {string} day 'YYYY-MM-DD'
 * @param {string} time 'HH:mm' (or 'HH:mm:ss')
 * @param {string} timeZone IANA zone
 */
export function zonedToIso(day, time, timeZone) {
  const [y, m, d] = day.split('-').map(Number);
  const [hh = 0, mm = 0, ss = 0] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm, ss);
  // Two passes: the offset at the guess may differ from the one at the result
  // around a daylight-saving change.
  const first = guess - offsetAt(guess, timeZone);
  return new Date(guess - offsetAt(first, timeZone)).toISOString();
}

/** 'YYYY-MM-DD' plus a number of days (calendar arithmetic, no zone). */
export function addDays(day, count) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + count)).toISOString().slice(0, 10);
}
