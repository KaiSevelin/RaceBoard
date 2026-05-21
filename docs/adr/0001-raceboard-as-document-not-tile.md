# RaceBoard is a JournalEntryPage document rendered as a floating window, not a Foundry Tile

> Status: the rename and floating-window decisions stand. The "no ephemeral state / autosave on create" decision was reversed in [ADR-0002](./0002-restore-ephemeral-state.md).


The user-facing concept is a "race tracker over the canvas," which strongly suggests a Foundry `Tile` on the scene's Tiles layer. We chose the opposite: a `JournalEntryPage` document of a custom subtype, rendered as an `ApplicationV2` floating window that hovers over the canvas instead of being painted into it. This was driven by three needs that a Tile cannot satisfy without significant hackery: rich per-Box interactivity (clickable checkboxes, +/- controls, label editing), native embedding inside other journals via `@UUID` / `@Embed` (the whole point of choosing JournalEntryPage), and scene-independence so the same RaceBoard can be tracked across scene changes mid-session.

The module was originally named **ProgressTile**; we renamed to **RaceBoard** to remove the collision with Foundry's existing `Tile` concept, which was actively misleading given the decision above.

A related decision bundled here: there is no "draft" or "unsaved" RaceBoard state. Clicking **New RaceBoard** creates the backing JournalEntryPage immediately. We considered an in-memory ephemeral mode with a manual **Save** button, but it forced us to maintain two parallel state paths (in-memory + socket-synced vs. document-backed + auto-synced) with no real benefit — the GM-only ownership of new entries means players don't see them prematurely, and Discard is cheap. Eliminating the ephemeral path collapses a significant branch of complexity (no `_state` field, no `ephemeral-update` socket message, no in-memory/document divergence).

## Consequences

- The module id, folder layout, sheet labels, CSS classes, i18n keys, and JournalEntryPage subtype identifier all need to change from `progress-tile` to `raceboard`. A migration path is required if any test world has already been opened with the `progress-tile` id.
- GMs who create-and-discard RaceBoards frequently will accumulate journal clutter; mitigated by an explicit **Discard** button that deletes both the page and the wrapping JournalEntry (if empty).
- Any "find this thing on the canvas" mental model is wrong: the RaceBoard is not on a scene. It travels with the GM.
