import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { portfolioService } from '../src/devices/portfolio.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ email: 'a@b.fr', password: 'x' });

test('refresh_portfolio returns the declared outputs', async () => {
  portfolioService.reset();
  portfolioService.setClient({
    fetchPortfolio: async () => ({ netWorth: 500, gainAmount: 5, gainPercent: 1, currency: 'EUR' }),
  });
  const result = await SCENE_ACTIONS.refresh_portfolio(createFakeGladys(), { fields: {}, config });
  assert.deepEqual(result, { net_worth: 500, gain_amount: 5, gain_percent: 1 });
});

test('refresh_portfolio fails with a readable message without credentials', async () => {
  await assert.rejects(
    SCENE_ACTIONS.refresh_portfolio(createFakeGladys(), { fields: {}, config: normalizeConfig() }),
    /Enter your Finary email/,
  );
});
