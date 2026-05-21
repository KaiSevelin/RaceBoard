# RaceBoard

A Foundry VTT v13 module that displays one or more racing progress tracks (rows of checkboxes) over the canvas. The GM fills boxes; players watch. When a Track completes, the entity it represents is declared the Winner.

## Language

**RaceBoard**:
The whole thing: a named container of one or more Tracks, displayed as a floating window over the canvas. May be in one of two states: **Ephemeral** (in memory only, not yet persisted; default for any "New RaceBoard" entry point) or **Saved** (backed by a JournalEntryPage document of a custom subtype registered by this module). A Saved RaceBoard's wrapping JournalEntry usually contains exactly one RaceBoard page (the default), but may contain several (a "binder" of related RaceBoards) or be mixed with text/image pages — the module imposes no constraint.
_Avoid_: ProgressTile, board, tile, panel, progress tile.

**Ephemeral**:
The state of a RaceBoard that has been created but not yet **Saved**. Its rows, fills, and labels live only on the GM's app instance (and on each player's read-only mirror, synced over the socket). Closing the window discards it. The Save button promotes an Ephemeral RaceBoard to a Saved one. Used for spur-of-the-moment tracking at the table where the GM doesn't want to clutter the Journal directory. At most one Ephemeral RaceBoard exists per client at a time — clicking **New RaceBoard** while one is open brings the existing window to the front rather than replacing it.
_Avoid_: Draft, in-memory, unsaved, temporary.

**Save**:
The GM action that promotes an Ephemeral RaceBoard to a Saved one by creating its JournalEntry + page (prompts for a name). Only valid while Ephemeral; once Saved, edits persist automatically and the button disappears.
_Avoid_: Persist, store, commit.

**Discard**:
The GM action of permanently removing a Saved RaceBoard. Deletes the underlying JournalEntryPage (and the wrapping JournalEntry if the page was its only content). For an Ephemeral RaceBoard, "Discard" is equivalent to just closing the window (there's nothing persisted to delete).
_Avoid_: Archive, hide, remove, dismiss.

**Track**:
A single horizontal row of Boxes within a RaceBoard, representing one racer's progress toward completion. A RaceBoard contains between 1 and 6 Tracks (a "solo" RaceBoard is a one-racer race against the metaphorical clock — Heist, Doom, Apocalypse-front, etc.). Default is two Tracks (Players + Opponent 1).
_Avoid_: Row, bar, progress bar, line.

**Box**:
A single checkbox slot in a Track. Either filled or empty.
_Avoid_: Tick, checkbox, square, segment.

**Label**:
The name displayed beside a Track, identifying the racer (e.g. "Players", "Opponent 1"). Editable by the GM.
_Avoid_: Title, name, header.

**Winner**:
The Label of any Track that has filled completely. The first Winner is announced via a splash visible to all clients; subsequent Tracks finishing produce their own Winner splashes (the RaceBoard does not auto-lock at first finish). The module does not interpret whether a given Winner is a good or bad outcome — that is fiction-dependent.
_Avoid_: Victor, finisher, completer.

**Reset**:
The GM action of clearing a RaceBoard's progress without changing its structure. Sets every Track's filled count to zero and clears all announced Winners, but leaves Track count, Box count per Track, and Labels intact. Lets a finished race be re-run without a Discard + recreate.
_Avoid_: Clear, restart, redo.

**Race semantics**:
The interpretive frame for RaceBoard: every Track is a competitor racing the others to fill first. "Players" filling means the Players are the Winner; "Opponent 1" filling means Opponent 1 is the Winner. The desirability of either outcome is up to the GM and the fiction.

**Open**:
GM-private action: bring a RaceBoard window up for the GM only, without notifying players. Used when the GM is inspecting, drafting, or pre-ticking before going public.
_Avoid_: View, peek, preview.

**Show**:
Public action: bring a RaceBoard window up for the GM AND broadcast it to every connected player as a read-only view. Used at the table when the race is live.
_Avoid_: Broadcast, push, present, display.

**Tick up / Tick down**:
The two GM click actions on a Track. Clicking any empty Box ticks up (filled += 1). Clicking any checked Box ticks down (filled -= 1). The specific Box clicked is irrelevant — only its state matters. A Track cannot be set out-of-order; it always fills left-to-right.
_Avoid_: Toggle, check, mark, set.

**Embed**:
A frozen snapshot of a RaceBoard rendered inline inside another Foundry document (via `@UUID[…]` / `@Embed[…]`). Shows the RaceBoard's state at the moment the containing document was opened; does not update live as the RaceBoard changes and is never interactive. To tick or modify the RaceBoard, the GM must Open or Show it in its floating window. To refresh an Embed, the containing document must be re-rendered.
_Avoid_: Reference, link, inline, mirror.

## Flagged ambiguities

**RaceBoard vs Foundry Tile**:
The earlier working name was "ProgressTile". This collided with Foundry's `Tile` concept (an image on a scene's Tiles layer), which a RaceBoard is not. The module was renamed to RaceBoard to remove the collision. If you find "ProgressTile" or "progress-tile" anywhere in the code, it's a leftover and should be renamed.

## Example dialogue

> **GM:** I want to track the heist clock against the alarm clock.
>
> **Dev:** Two Tracks on one RaceBoard — one Labeled "Heist", one Labeled "Alarm". Race semantics: whichever fills first is the Winner. If the players want to finish the heist before the guards arrive, they're rooting for the "Heist" Track to be the Winner.
>
> **GM:** Right. So the "Winner" splash will say "WINNER: Alarm" if the guards beat them?
>
> **Dev:** Yes — the module only reports which Label finished first. Whether that's a good outcome is your call, not the module's.
