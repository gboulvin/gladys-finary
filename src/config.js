// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of the manifest. This module provides the defaults and
// normalizes the received object, so the rest of the code never meets
// `undefined` or a number typed as a string.
// -----------------------------------------------------------------------------

// MUST stay consistent with the `default` values of the manifest config_schema.
export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  // Percent of net worth a move must reach to fire `net_worth_changed`.
  alert_threshold: 1,
  // Seconds between two reads of Finary. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller). Finary
  // is an unofficial, rate-limited API: keep it slow.
  poll_frequency: 1800,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const number = (value, fallback) => {
    const parsed = Number(value ?? fallback);
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    alert_threshold: number(raw.alert_threshold, DEFAULT_CONFIG.alert_threshold),
    poll_frequency: number(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency),
  };
}

/** True when the user filled in the credentials. */
export function hasCredentials(config) {
  return config.email !== '' && config.password !== '';
}
