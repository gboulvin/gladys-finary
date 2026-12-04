// -----------------------------------------------------------------------------
// Dashboard widgets (manifest `widgets`): declarative content rendered by the
// core. Each entry is keyed by the widget `key` and exposes
// get(gladys, { settings, language, units, config }) and an optional
// action(gladys, { actionKey, params, settings, config }).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { portfolio, portfolioService, FEATURE } from './devices/portfolio.js';
import { hasCredentials } from './config.js';
import { errorMessage, refreshedMessage } from './messages.js';

const logger = createLogger({ name: 'widgets' });

export const PORTFOLIO_WIDGET = 'portfolio';
const ACTIONS = { REFRESH: 'refresh' };

const LABELS = {
  netWorth: { en: 'Net worth', fr: 'Patrimoine', de: 'Vermögen', es: 'Patrimonio' },
  variation: { en: 'Variation', fr: 'Variation', de: 'Veränderung', es: 'Variación' },
  notConfigured: {
    en: 'Not configured',
    fr: 'Non configuré',
    de: 'Nicht konfiguriert',
    es: 'Sin configurar',
  },
  noData: {
    en: 'No data yet',
    fr: 'Pas encore de données',
    de: 'Noch keine Daten',
    es: 'Aún sin datos',
  },
  refresh: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
};

function netWorthFeatureId(gladys) {
  return portfolio
    .buildDevice(gladys)
    .features.find((f) => f.external_id.endsWith(FEATURE.NET_WORTH)).external_id;
}

function variationItem(config) {
  const snapshot = portfolioService.getSnapshot();
  if (!hasCredentials(config)) {
    return { value: LABELS.notConfigured, color: WIDGET_COLORS.WARNING };
  }
  if (!snapshot) {
    return { value: LABELS.noData, color: WIDGET_COLORS.NEUTRAL };
  }
  const sign = snapshot.gainPercent > 0 ? '+' : '';
  const color =
    snapshot.gainPercent > 0
      ? WIDGET_COLORS.SUCCESS
      : snapshot.gainPercent < 0
        ? WIDGET_COLORS.DANGER
        : WIDGET_COLORS.NEUTRAL;
  return { value: `${sign}${snapshot.gainPercent} %`, color };
}

export const WIDGETS = {
  [PORTFOLIO_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${PORTFOLIO_WIDGET}`);
      return {
        // The net worth tile is live; the variation row follows each read
        // (nudged by the device) — the TTL is a safety net.
        ttl_seconds: 600,
        components: [
          {
            type: 'value',
            label: LABELS.netWorth,
            icon: 'trending-up',
            device_feature: netWorthFeatureId(gladys),
          },
          {
            type: 'status',
            items: [{ label: LABELS.variation, icon: 'activity', ...variationItem(config) }],
          },
          {
            type: 'button',
            label: LABELS.refresh,
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PORTFOLIO_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      try {
        return refreshedMessage(await portfolioService.refresh(gladys, config));
      } catch (err) {
        throw new Error(errorMessage(err).en, { cause: err });
      }
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
