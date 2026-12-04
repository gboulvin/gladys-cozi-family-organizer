// Integration-level configuration (manifest `config_schema`). The per-user
// Cozi credentials live in the `account_schema`, read with getCalendarAccounts.

// Must stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  // Minutes between two syncs of every enabled account.
  sync_interval_minutes: 30,
};

export const MIN_SYNC_INTERVAL_MINUTES = 15;
export const MAX_SYNC_INTERVAL_MINUTES = 1440;

/**
 * Merge the config with the defaults and clamp the interval, so the rest of
 * the code never deals with `undefined` or a string from a form.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const asked = Number(raw.sync_interval_minutes ?? DEFAULT_CONFIG.sync_interval_minutes);
  const minutes = Number.isFinite(asked) ? asked : DEFAULT_CONFIG.sync_interval_minutes;
  return {
    ...DEFAULT_CONFIG,
    sync_interval_minutes: Math.min(
      MAX_SYNC_INTERVAL_MINUTES,
      Math.max(MIN_SYNC_INTERVAL_MINUTES, minutes),
    ),
  };
}
