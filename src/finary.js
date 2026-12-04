// -----------------------------------------------------------------------------
// Client of Finary's UNOFFICIAL web API (there is no public API: this is what
// the finary.com web app itself calls, so it may change without notice).
//
// Flow: sign in on Finary's Clerk auth server with email + password, trade the
// session for a short-lived JWT, then read the portfolio from api.finary.com.
// Accounts protected by a second factor are not supported.
//
// `fetch` is injectable so the tests never touch the network. Credentials and
// tokens are never logged.
// -----------------------------------------------------------------------------

const CLERK_URL = 'https://clerk.finary.com/v1';
const CLERK_JS_VERSION = '4.70.0';
const API_URL = 'https://api.finary.com';
const TIMEOUT_MS = 20_000;

/** Error whose `code` the callers map to a translated message. */
export class FinaryError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'FinaryError';
    this.code = code;
  }
}

const finite = (value) => (Number.isFinite(Number(value)) && value !== null ? Number(value) : null);

/**
 * Reduce the portfolio answer to the figures the integration publishes.
 * Tolerant on purpose: the unofficial payload moves from time to time.
 */
export function parsePortfolio(payload) {
  const result = payload?.result ?? payload ?? {};
  const block = result.gross ?? result.net ?? result;
  const total = finite(block.total?.amount ?? block.amount ?? block.total);
  if (total === null) {
    throw new FinaryError('unexpected_response', 'The portfolio answer has no total amount');
  }
  const gainAmount = finite(block.evolution ?? block.total?.evolution) ?? 0;
  const gainPercent =
    finite(block.evolution_percent ?? block.total?.evolution_percent) ??
    (total - gainAmount > 0 ? (gainAmount / (total - gainAmount)) * 100 : 0);
  return {
    netWorth: total,
    gainAmount,
    gainPercent: Math.round(gainPercent * 100) / 100,
    currency: 'EUR',
  };
}

export function createFinaryClient({ fetch: fetchImpl = globalThis.fetch } = {}) {
  async function request(url, options) {
    let response;
    try {
      response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch {
      throw new FinaryError('network', 'Finary is unreachable');
    }
    return response;
  }

  async function login(email, password) {
    const signIn = await request(
      `${CLERK_URL}/client/sign_ins?_clerk_js_version=${CLERK_JS_VERSION}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ identifier: email, password, strategy: 'password' }),
      },
    );
    const body = await signIn.json().catch(() => ({}));
    if (!signIn.ok) {
      throw new FinaryError('bad_credentials', `Sign-in refused (HTTP ${signIn.status})`);
    }
    if (body.response?.status === 'needs_second_factor') {
      throw new FinaryError('second_factor', 'Two-factor authentication is not supported');
    }
    const sessionId = body.response?.created_session_id;
    const cookie = (signIn.headers.getSetCookie?.() ?? [])
      .map((line) => line.split(';')[0])
      .find((pair) => pair.startsWith('__client='));
    if (!sessionId || !cookie) {
      throw new FinaryError('unexpected_response', 'Sign-in answer without a session');
    }
    const tokenResponse = await request(
      `${CLERK_URL}/client/sessions/${encodeURIComponent(sessionId)}/tokens?_clerk_js_version=${CLERK_JS_VERSION}`,
      { method: 'POST', headers: { cookie } },
    );
    const token = (await tokenResponse.json().catch(() => ({}))).jwt;
    if (!tokenResponse.ok || !token) {
      throw new FinaryError('unexpected_response', 'No session token received');
    }
    return token;
  }

  /** Sign in and read the portfolio: resolves the parsed snapshot. */
  async function fetchPortfolio({ email, password }) {
    const token = await login(email, password);
    const response = await request(`${API_URL}/users/me/portfolio?period=1d`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      throw new FinaryError('unexpected_response', `Portfolio refused (HTTP ${response.status})`);
    }
    return parsePortfolio(await response.json().catch(() => ({})));
  }

  return { fetchPortfolio };
}
