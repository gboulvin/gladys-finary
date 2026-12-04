import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { portfolioService } from '../src/devices/portfolio.js';
import { normalizeConfig } from '../src/config.js';
import { FinaryError } from '../src/finary.js';

const config = normalizeConfig({ email: 'a@b.fr', password: 'x', alert_threshold: 1 });

// A client answering the given net worths one after the other.
function clientWith(...netWorths) {
  let i = 0;
  return {
    async fetchPortfolio() {
      const netWorth = netWorths[Math.min(i, netWorths.length - 1)];
      i += 1;
      return { netWorth, gainAmount: 10, gainPercent: 1, currency: 'EUR' };
    },
  };
}

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[key], undefined, `${feature.external_id}: ${key}`);
      }
      assert.ok(feature.min <= feature.max, `${feature.external_id}: min <= max`);
    }
  }
});

test('the device is polled every minute and routed to its blueprint', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(findBlueprintByDevice(gladys, device).key, 'portfolio');
});

test('a poll publishes both states', async () => {
  portfolioService.reset();
  portfolioService.setClient(clientWith(1000));
  const gladys = createFakeGladys();
  await createPoller()(gladys, buildDiscoveredDevices(gladys, config)[0], config);
  assert.equal(gladys.fake.states.length, 2);
  assert.equal(gladys.fake.states[0].state, 1000);
});

test('the poller skips a poll that is not due yet', async () => {
  portfolioService.reset();
  portfolioService.setClient(clientWith(1000));
  const gladys = createFakeGladys();
  const device = buildDiscoveredDevices(gladys, config)[0];
  const poll = createPoller();
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, device, config), false);
});

test('a poll without credentials reads nothing', async () => {
  portfolioService.reset();
  const gladys = createFakeGladys();
  await DEVICE_BLUEPRINTS[0].onPoll(gladys, normalizeConfig());
  assert.equal(gladys.fake.states.length, 0);
});

test('the trigger fires once the move reaches the threshold, from the last alert', async () => {
  portfolioService.reset();
  portfolioService.setClient(clientWith(1000, 1005, 1020, 1021));
  const gladys = createFakeGladys();
  for (let i = 0; i < 4; i += 1) {
    await portfolioService.refresh(gladys, config);
  }
  // 1000 baseline, +0.5% silent, +2% fires, +0.1% since the alert silent.
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const event = gladys.fake.sceneEvents[0];
  assert.equal(event.key, 'net_worth_changed');
  assert.equal(event.data.direction, 'up');
  assert.equal(event.data.change_percent, 2);
});

test('a drop fires the trigger with the down direction', async () => {
  portfolioService.reset();
  portfolioService.setClient(clientWith(1000, 900));
  const gladys = createFakeGladys();
  await portfolioService.refresh(gladys, config);
  await portfolioService.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents[0].data.direction, 'down');
});

test('a read nudges the widget', async () => {
  portfolioService.reset();
  portfolioService.setClient(clientWith(1000));
  const gladys = createFakeGladys();
  await portfolioService.refresh(gladys, config);
  assert.deepEqual(gladys.fake.widgetRefreshes, ['portfolio']);
});

test('the test_connection action answers in four languages and maps errors', async () => {
  portfolioService.reset();
  portfolioService.setClient(clientWith(1000));
  const gladys = createFakeGladys();
  const { test_connection: action } = DEVICE_BLUEPRINTS[0].actions;
  const message = await action(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.ok(message[lang], lang);
  }
  portfolioService.setClient({
    async fetchPortfolio() {
      throw new FinaryError('bad_credentials', 'refused');
    },
  });
  await assert.rejects(action(gladys, { config }), /refused the email or password/);
});
