// -----------------------------------------------------------------------------
// Device type: PORTFOLIO. One read-only device carrying the net worth and the
// gain of the Finary account, refreshed by polling. It also fires the
// `net_worth_changed` scene trigger when the net worth moves enough.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { hasCredentials } from '../config.js';
import { FinaryError, createFinaryClient } from '../finary.js';
import { refreshedMessage, toUserError } from '../messages.js';

const DEVICE_TYPE = 'portfolio';
const logger = createLogger({ name: DEVICE_TYPE });

// One Finary account per integration: the account IS the platform device, and
// Finary gives no other stable id before sign-in. Never change this value.
const PLATFORM_DEVICE_ID = 'account';

export const FEATURE = { NET_WORTH: 'net_worth', GAIN: 'gain' };
export const NET_WORTH_CHANGED_TRIGGER = 'net_worth_changed';
// Key of the dashboard widget to nudge after a read (see src/widgets.js).
const WIDGET_KEY = 'portfolio';

// Mutable state, kept in one place: the client (replaceable by the tests), the
// last snapshot read, and the net worth the last alert was measured from.
const state = { client: createFinaryClient(), snapshot: null, baseline: null };

export const portfolioService = {
  /** Replace the Finary client (tests). */
  setClient(client) {
    state.client = client;
  },
  reset() {
    state.snapshot = null;
    state.baseline = null;
  },
  /** Last snapshot read, or null before the first successful read. */
  getSnapshot: () => state.snapshot,

  /**
   * Read Finary, publish the states, fire the trigger when due.
   * Resolves the snapshot; throws a FinaryError.
   */
  async refresh(gladys, config) {
    if (!hasCredentials(config)) {
      throw new FinaryError('no_credentials', 'Credentials missing');
    }
    const snapshot = await state.client.fetchPortfolio(config);
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    await gladys.publishStates([
      { device_feature_external_id: ids.feature(FEATURE.NET_WORTH), state: snapshot.netWorth },
      { device_feature_external_id: ids.feature(FEATURE.GAIN), state: snapshot.gainAmount },
    ]);
    state.snapshot = snapshot;
    await maybeFireAlert(gladys, snapshot, config);
    gladys.requestWidgetRefresh(WIDGET_KEY);
    return snapshot;
  },
};

// Compare with the net worth of the last alert (or the first read after the
// start): a slow drift under the threshold still ends up firing.
async function maybeFireAlert(gladys, snapshot, config) {
  if (state.baseline === null || state.baseline <= 0) {
    state.baseline = snapshot.netWorth;
    return;
  }
  const change = snapshot.netWorth - state.baseline;
  const changePercent = (change / state.baseline) * 100;
  if (change === 0 || Math.abs(changePercent) < config.alert_threshold) {
    return;
  }
  state.baseline = snapshot.netWorth;
  await gladys.publishSceneEvent(NET_WORTH_CHANGED_TRIGGER, {
    direction: change > 0 ? 'up' : 'down',
    net_worth: snapshot.netWorth,
    change_amount: Math.round(change * 100) / 100,
    change_percent: Math.round(changePercent * 100) / 100,
  });
}

export const portfolio = {
  key: DEVICE_TYPE,
  sceneTriggers: [NET_WORTH_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const feature = (key, name, min, max) => ({
      name,
      external_id: ids.feature(key),
      category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
      type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
      unit: DEVICE_FEATURE_UNITS.EURO,
      min,
      max,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
    return {
      name: 'Finary portfolio',
      external_id: ids.device,
      should_poll: true,
      // The user's slower interval is applied by createPoller (./index.js).
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        feature(FEATURE.NET_WORTH, 'Net worth', 0, 1_000_000_000),
        feature(FEATURE.GAIN, 'Gain', -1_000_000_000, 1_000_000_000),
      ],
    };
  },

  // Manifest action of the Configuration screen: sign in and read once.
  actions: {
    async test_connection(gladys, { config }) {
      logger.info('Action test_connection -> live request to Finary');
      try {
        return refreshedMessage(await portfolioService.refresh(gladys, config));
      } catch (err) {
        logger.warn(`test_connection failed: ${err.code ?? 'error'}`);
        throw toUserError(err);
      }
    },
  },

  async onPoll(gladys, config) {
    // Not configured yet: nothing to read, nothing to retry noisily.
    if (!hasCredentials(config)) {
      return;
    }
    logger.info('Polling the Finary portfolio...');
    await portfolioService.refresh(gladys, config);
  },
};
