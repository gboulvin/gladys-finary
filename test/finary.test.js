import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FinaryError, createFinaryClient, parsePortfolio } from '../src/finary.js';

const json = (body, init = {}) =>
  new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' }, ...init });

// A fake Finary: sign-in, token, portfolio. `calls` records the URLs.
function fakeFetch({ signIn, portfolio, calls = [] } = {}) {
  const fn = async (url, options = {}) => {
    calls.push(String(url));
    if (url.includes('/sign_ins')) {
      return (
        signIn ??
        json(
          { response: { status: 'complete', created_session_id: 'sess_1' } },
          { headers: { 'set-cookie': '__client=abc; Path=/; HttpOnly' } },
        )
      );
    }
    if (url.includes('/tokens')) {
      assert.equal(options.headers.cookie, '__client=abc');
      return json({ jwt: 'token-1' });
    }
    assert.equal(options.headers.authorization, 'Bearer token-1');
    return portfolio ?? json({ result: { gross: { total: { amount: 1100 }, evolution: 100 } } });
  };
  fn.calls = calls;
  return fn;
}

const credentials = { email: 'a@b.fr', password: 'secret' };

test('parsePortfolio reads the total and derives the percent', () => {
  const snapshot = parsePortfolio({
    result: { gross: { total: { amount: 1100 }, evolution: 100 } },
  });
  assert.deepEqual(snapshot, { netWorth: 1100, gainAmount: 100, gainPercent: 10, currency: 'EUR' });
});

test('parsePortfolio refuses an answer without total', () => {
  assert.throws(() => parsePortfolio({ result: {} }), { code: 'unexpected_response' });
});

test('the client signs in and reads the portfolio', async () => {
  const fetch = fakeFetch();
  const snapshot = await createFinaryClient({ fetch }).fetchPortfolio(credentials);
  assert.equal(snapshot.netWorth, 1100);
  assert.equal(fetch.calls.length, 3);
});

test('refused credentials, second factor and network errors are told apart', async () => {
  const cases = [
    [{ signIn: json({}, { status: 422 }) }, 'bad_credentials'],
    [{ signIn: json({ response: { status: 'needs_second_factor' } }) }, 'second_factor'],
  ];
  for (const [options, code] of cases) {
    const client = createFinaryClient({ fetch: fakeFetch(options) });
    await assert.rejects(client.fetchPortfolio(credentials), { code });
  }
  const offline = createFinaryClient({
    fetch: async () => {
      throw new TypeError('fetch failed');
    },
  });
  await assert.rejects(offline.fetchPortfolio(credentials), (err) => {
    assert.ok(err instanceof FinaryError);
    return err.code === 'network';
  });
});

test('the password never leaks in an error message', async () => {
  const client = createFinaryClient({ fetch: fakeFetch({ signIn: json({}, { status: 401 }) }) });
  await assert.rejects(
    client.fetchPortfolio(credentials),
    (err) => !err.message.includes('secret'),
  );
});
