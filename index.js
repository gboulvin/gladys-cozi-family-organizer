// -----------------------------------------------------------------------------
// Entry point: wires the SDK to the Cozi sync (src/sync.js). A calendar
// integration has no devices, scenes or widgets: the users enable it in Gladys
// (their Cozi account values come with getCalendarAccounts) and the core stores
// the calendars and events pushed here.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createSyncManager } from './src/sync.js';

const gladys = new GladysIntegration();

let config = normalizeConfig();
const syncManager = createSyncManager(gladys, () => config);

gladys.onCalendarAccountUpdated(async (userSelector) => {
  logger.info('onCalendarAccountUpdated -> re-reading the accounts');
  await syncManager.refresh(userSelector);
});

gladys.onConfigUpdated(async (newConfig) => {
  config = normalizeConfig(newConfig);
  // Re-arm every timer with the new interval.
  await syncManager.refresh();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    // The events sent while disconnected are lost: re-read everything.
    await syncManager.refresh();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe Integrationsprotokoll.',
        es: 'La inicialización falló, revise los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.on('disconnected', () => syncManager.stopAll());

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  syncManager.stopAll();
});

logger.info('Starting the Cozi Family Organizer integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
