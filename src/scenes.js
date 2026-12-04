// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed like the manifest and
// registered by index.js with `gladys.onSceneAction`. Scene TRIGGERS are fired
// by the device that observes the event, see src/devices/portfolio.js.
//
// Fields arrive resolved; the handler resolves the declared scalar `outputs`.
// A throw fails this action only. Never fire a scene event from an action: a
// scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { portfolioService } from './devices/portfolio.js';
import { toUserError } from './messages.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async refresh_portfolio(gladys, { config }) {
    logger.info('Scene action refresh_portfolio');
    try {
      const snapshot = await portfolioService.refresh(gladys, config);
      return {
        net_worth: snapshot.netWorth,
        gain_amount: snapshot.gainAmount,
        gain_percent: snapshot.gainPercent,
      };
    } catch (err) {
      throw toUserError(err);
    }
  },
};
