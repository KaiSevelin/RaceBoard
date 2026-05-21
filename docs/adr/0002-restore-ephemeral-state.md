# Restore Ephemeral RaceBoard state (reverses one branch of ADR-0001)

ADR-0001 bundled three decisions, one of which was "autosave on create" — clicking **New RaceBoard** immediately created a JournalEntryPage named "Untitled RaceBoard". This was simpler to implement (single data path, no in-memory/document divergence, no ephemeral socket message) and the GM was expected to **Discard** unwanted RaceBoards from the Journal directory.

In practice, the GM creates short-lived RaceBoards frequently at the table (a five-minute heist clock, an ad-hoc chase between two NPCs) and almost never wants any of them as permanent journal entries. Even with a Discard button, "Untitled RaceBoard" entries accumulated in the Journal directory faster than the GM thought to clean them up. The clutter was more painful in practice than the dual-state implementation complexity is.

We reverted to the original ephemeral model: **New RaceBoard** (from any entry point) creates an in-memory RaceBoard with no document. A Save button promotes it to a JournalEntryPage on demand. Closing without Save silently discards. Players see Ephemeral RaceBoards live via a state-snapshot socket message; when the GM Saves, a `saved` socket message tells player clients to switch from the ephemeral mirror to the real document (so subsequent updates flow through Foundry's document hooks instead of the socket).

## Consequences

- Two data paths in `RaceBoardApp`: when `isEphemeral`, mutations write to `this._state` and broadcast via socket; when document-backed, they go through `document.update()` and Foundry's update hooks. The `_updateData` / `_checkForWinners` methods branch on `isEphemeral`.
- The app registry keys Ephemeral instances under a sentinel (`__ephemeral__`); on Save, the instance is re-keyed to its new uuid. Only one Ephemeral RaceBoard can exist at a time per client.
- ADR-0001's autosave paragraph is obsolete; its rename and floating-window-not-Tile decisions remain in force.
