import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, hasCredentials, normalizeConfig } from '../src/config.js';

test('normalizeConfig falls back to the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig forces the types received from a form', () => {
  const config = normalizeConfig({
    email: ' a@b.fr ',
    password: 'x',
    alert_threshold: '2.5',
    poll_frequency: '900',
  });
  assert.equal(config.email, 'a@b.fr');
  assert.equal(config.alert_threshold, 2.5);
  assert.equal(config.poll_frequency, 900);
});

test('a non numeric number falls back to the default', () => {
  assert.equal(normalizeConfig({ alert_threshold: 'abc' }).alert_threshold, 1);
});

test('hasCredentials needs both the email and the password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.fr' })), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.fr', password: 'x' })), true);
});
