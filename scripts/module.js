import { RaceBoardData } from "./raceboard-data.js";
import { RaceBoardPageSheet } from "./raceboard-page.js";
import {
  openRaceBoardApp,
  newEphemeralRaceBoard,
  getOpenAppForUuid,
  getEphemeralApp
} from "./raceboard-app.js";
import {
  registerSidebarButton,
  registerPageContextMenu,
  registerSceneControl
} from "./sidebar-buttons.js";

const MODULE_ID = "raceboard";
const PAGE_TYPE = `${MODULE_ID}.race`;

Hooks.once("init", () => {
  Object.assign(CONFIG.JournalEntryPage.dataModels, {
    [PAGE_TYPE]: RaceBoardData
  });

  const DSC = foundry.applications.apps.DocumentSheetConfig
    ?? foundry.documents.collections.DocumentSheetConfig;
  DSC.registerSheet(JournalEntryPage, MODULE_ID, RaceBoardPageSheet, {
    types: [PAGE_TYPE],
    makeDefault: true,
    label: "RACEBOARD.SheetLabel"
  });

  CONFIG.JournalEntryPage.typeLabels ??= {};
  CONFIG.JournalEntryPage.typeLabels[PAGE_TYPE] = "RACEBOARD.PageTypeLabel";
  CONFIG.JournalEntryPage.typeIcons ??= {};
  CONFIG.JournalEntryPage.typeIcons[PAGE_TYPE] = "fa-solid fa-flag-checkered";

  // Register UI hooks early so we don't miss the initial sidebar / controls render.
  registerSidebarButton();
  registerPageContextMenu();
  registerSceneControl();
});

Hooks.once("ready", () => {
  registerSocket();

  globalThis.RaceBoard = {
    open: (uuid) => openRaceBoardApp({ uuid, show: false }),
    show: (uuid) => openRaceBoardApp({ uuid, show: true }),
    new: () => newEphemeralRaceBoard()
  };

  // Safety net: if the Journal sidebar already rendered before our hooks
  // attached, force a re-render so the button appears.
  const journalTab = ui.sidebar?.tabs?.journal ?? ui.journal;
  if (journalTab?.rendered) {
    try { journalTab.render(false); } catch (e) { /* non-fatal */ }
  }
});

function registerSocket() {
  game.socket.on(`module.${MODULE_ID}`, (msg) => {
    if (!msg || typeof msg !== "object") return;
    if (game.user.isGM) return;

    switch (msg.type) {
      case "show": {
        // Saved RaceBoard: open by uuid (read-only).
        if (msg.uuid) {
          openRaceBoardApp({ uuid: msg.uuid, readOnly: true });
          return;
        }
        // Ephemeral RaceBoard: open with a state snapshot (read-only).
        if (msg.state) {
          openRaceBoardApp({ state: msg.state, readOnly: true });
        }
        return;
      }
      case "ephemeral-update": {
        const app = getEphemeralApp();
        if (app) {
          app._state = msg.state;
          app.render();
        }
        return;
      }
      case "saved": {
        // GM saved their ephemeral RaceBoard. Close the player's ephemeral
        // view and re-open against the new document so future updates flow
        // through Foundry's document hooks instead of the socket.
        const eph = getEphemeralApp();
        if (eph) eph.close();
        if (msg.uuid) openRaceBoardApp({ uuid: msg.uuid, readOnly: true });
        return;
      }
    }
  });
}

/* Re-render any open RaceBoard windows when the backing page updates. */
Hooks.on("updateJournalEntryPage", (page) => {
  if (page.type !== PAGE_TYPE) return;
  const app = getOpenAppForUuid(page.uuid);
  if (app?.rendered) app.render();
});

/* Close any open RaceBoard window if its backing page is deleted. */
Hooks.on("deleteJournalEntryPage", (page) => {
  if (page.type !== PAGE_TYPE) return;
  const app = getOpenAppForUuid(page.uuid);
  if (app?.rendered) app.close();
});
