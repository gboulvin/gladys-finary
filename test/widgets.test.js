import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { portfolioService } from '../src/devices/portfolio.js';
import { PORTFOLIO_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ email: 'a@b.fr', password: 'x' });
const widget = WIDGETS[PORTFOLIO_WIDGET];
const getContent = (cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

const snapshot = (gainPercent) => ({
  netWorth: 1000,
  gainAmount: 10,
  gainPercent,
  currency: 'EUR',
});

test('the content is valid before the first read and without credentials', async () => {
  portfolioService.reset();
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  assert.deepEqual(validateWidgetContent(await getContent(normalizeConfig())), []);
});

test('the variation row follows the last read', async () => {
  for (const [gain, color] of [
    [2, 'success'],
    [-2, 'danger'],
    [0, 'neutral'],
  ]) {
    portfolioService.setClient({ fetchPortfolio: async () => snapshot(gain) });
    await portfolioService.refresh(createFakeGladys(), config);
    const content = await getContent();
    assert.deepEqual(validateWidgetContent(content), []);
    const status = content.components.find((c) => c.type === 'status');
    assert.equal(status.items[0].color, color);
  }
});

test('the live tile references a feature the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tile = (await getContent()).components.find((c) => c.device_feature);
  assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button reads Finary and answers a short toast', async () => {
  portfolioService.setClient({ fetchPortfolio: async () => snapshot(1) });
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const message = await widget.action(createFakeGladys(), {
    actionKey: button.action.key,
    params: button.action.params,
    settings: {},
    config,
  });
  assert.ok(message.en.length <= 200);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
