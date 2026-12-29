# Quadrant Seal Puzzle Lab

![Original abstract seal maker's folio](site/art/cover.svg)

A quiet original 4×4 Latin-square logic game. Four graphic seal identities sit in a fictional lacquered register. Restore the missing impressions so every row and column contains one of each seal. There is no Sudoku block condition, timing, score, music, external service or real artifact.

## Contents

- [Play](#play)
- [Four original clue plates](#four-original-clue-plates)
- [What the game actually calculates](#what-the-game-actually-calculates)
- [Example conflict and repair](#example-conflict-and-repair)
- [Independent uniqueness proof](#independent-uniqueness-proof)
- [Repository and verification](#repository-and-verification)
- [Original provenance](#original-provenance)

## Play

The intended hosted source preview is https://brajesh31-dev.github.io/quadrant-seal-puzzle-lab/. Do not claim deployment before successful hosted verification. To work locally, use an approved static HTTP server where site is the project prefix; opening file URLs may fail the local ES module or catalogue fetch. Node20 or later runs the dependency-free native suite with `npm test`. There is no production install step. The browser fixture needs only pinned test-only Playwright and an already installed Chrome-family executable.

Choose Ring, Crest, Gate, Ray or Erase from the palette and activate any editable cell. The highlighted choice is an actual pressed native button, not merely a decorative selector. The board cells are native buttons with permanent row-major identities, visible original graphic stamps, and accessible names describing the row, column, placed value, fixed status and conflict state. Fixed clues stay fixed; activating them gives a clear no-change status. Duplicate values remain editable so a player can diagnose a partially incorrect choice rather than have the puzzle silently change it for them.

Keyboard users Tab to the register, navigate with arrows without wrapping, use Home/End within the row, press 1–4 to directly place Ring/Crest/Gate/Ray and 0/Delete/Backspace to erase. Space or Enter activates the focused cell with the chosen stamp. Touch users select a stamp and tap a cell. The game does not depend on hover, color alone or a drag gesture.

## Four original clue plates

| Register | Opening clues | Empty cells | Independent number of full completions |
| --- | ---: | ---: | ---: |
| Amber register | 7 | 9 | 1 |
| Indigo fold | 7 | 9 | 1 |
| Lacquer trace | 7 | 9 | 1 |
| Ivory stamp | 7 | 9 | 1 |

The four original clue masks have separate fixed coordinate patterns and separate complete arrangements. Every puzzle is uniquely solvable according to the same exact rules, verified independently by enumerating every Latin square of order four. No difficulty rating or minimum-play assertion is made. The runtime catalogue contains only the opening clues and fictional title/note; there is no returned hint, auto placement, hidden answer image or solution reveal. The test-only files include constructive witnesses for independently checked completion.

The symbols differ by geometry rather than color alone: Ring is a circular impression with cardinal ticks; Crest a distinctly triangular mark; Gate a squared portal; Ray a pointed radial figure. Each is an original vector. The separate folio cover is an original graphic study of the register layout, not an external image or a solution to the puzzle. The lacquer, brass, warm paper and ink surface are a visual theme only; no actual seal preparation, printing or restoration instructions.

## What the game actually calculates

A board is a sixteen-element row-major array of integers 0…4. Zero is empty. Values1–4 correspond to the four seals. Row r contains indices 4r through 4r+3, and column c contains c, c+4, c+8, c+12. Each row or column is an independent line; there are eight lines in total.

For each nonempty value in each line, count its occurrences. If any value occurs twice or more, every cell with that value in that line is conflicting. The conflict receipt is the size of the union across both axes; a cell conflicting in both axes counts once. Each line separately reports Open, Duplicate or Complete. Complete means exactly four distinct nonzero values. Empty cells do not conflict. The filled receipt includes the seven fixed clues and every genuine current placement. Current edits counts actual successful mutations; invalid, fixed and identical attempts do not increment it. Erase of an already empty cell is also a no-op.

Undo stores the previous board and previous path edit count, up to 64 retained snapshots. It restores the actual state, not a cosmetic label, and does not create a new edit. Reset restores the current plate's opening clues and clears history. Switching edition creates the new opening state.

Winning requires exactly sixteen filled cells and all eight lines Complete. On the solved state all sixteen native cell buttons are disabled, the model also rejects mutations, and Undo receives focus. Undo reopens the last cell and makes the board playable again. A completed line alone never locks the game.

```text
 authored fixed clues
         │
 validated current board ← palette / native keys
         │                        │
   accepted edit + snapshot       │ invalid/fixed/no-op
         │                        └─ no mutation
  row and column scans
      │          │
 conflict union  complete lines
      │          │
 live actual SVG cells + receipt
                 │
        all16 + all8 → solved lock
                 │
            Undo / Reset
```

## Example conflict and repair

Amber opens with seven filled cells, zero complete lines, zero conflicts and zero edits. Its top row is Ring, Crest, Gate, empty. Placing Ring into row1 column4 creates duplicate Ring in the first row and fourth column. The three flagged cells are R1C1, R1C4 and R4C4; the newly placed cell appears only once in the combined conflict count despite violating both axes. The actual receipt is 8/16 placed, 0/8 complete, 3 conflicting cells, one edit.

Repeating Ring is a no-op. Erasing the cell gives seven placed, zero complete, zero conflicts, two current edits. Undo puts the duplicate back; another Undo restores the opening receipt. Placing Ray into row1 column4 instead completes the top row: eight placed, one complete line, zero conflicts, one edit. The remaining eight cells must still be deduced by row and column constraints. There is no score or minimum move claim.

## Independent uniqueness proof

The tests construct all 24 permutations of the four symbols, then enumerate their Cartesian fourth power (331,776 row combinations); candidates whose columns contain all four distinct values are retained. The resulting set contains exactly 576 distinct order-four Latin squares. Each clue mask matches exactly one square in that independent complete set. A separate runtime backtracking search chooses an empty cell with fewest currently legal values, recursively fills permitted symbols, and stops at two witnesses. This independently validates uniqueness of the catalogue without returning or displaying a solution in the UI. The pairwise mutation oracle does not call the runtime line scanner to determine violations. Across all 576 squares, all sixteen cells and all five replacement choices (including erase), all 46,080 resulting board receipts agree with the separate oracle.

## Repository and verification

- [Model, invariants and oracle](docs/MODEL.md)
- [Original assets and inspiration](docs/PROVENANCE.md)
- [Native keyboard and accessibility](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support and troubleshooting](SUPPORT.md)
- [Rights notice](NOTICE.md)

Eight native tests cover exact enumeration, four unique catalogues, exhaustive mutations, true conflict/no-op/erase/undo paths, four complete witnesses, lock/reopen/reset, input and history bounds, focus movement and exact static assets. An actual browser fixture is prepared for 1280,768,390,320 widths with both motion preferences, all four solve paths, duplicate flags, native keyboard/touch, malformed catalogue Error/Retry, local custom404 and no outside runtime requests. Hosted Pages runs tests and real browser before the deployment artifact; CodeQL independently scans JavaScript and Actions. Local and hosted results remain distinct.

## Verified hosted source preview

Exact initial reviewed commit `46fb9c96da02f8c4ff7973d7d2a79dc47ac0226a` passed [Pages and actual browser verification 52437431745](https://github.com/brajesh31-dev/quadrant-seal-puzzle-lab/actions/runs/52437431745) and [CodeQL 52437431789](https://github.com/brajesh31-dev/quadrant-seal-puzzle-lab/actions/runs/52437431789). Independent visible interaction in the public [game](https://brajesh31-dev.github.io/quadrant-seal-puzzle-lab/) confirmed the Amber opening seven seals and zero complete lines. Placing Ring at R1C4 flagged the actual three duplicate cells and two lines; repeating the same key was a no-op. Delete erased it, Undo restored the conflicting state, and a second Undo restored the opening. An actual nine-edit play-through filled all sixteen cells, completed all eight lines, had zero conflicts, disabled all sixteen native cell buttons and focused Undo. Undo reopened the last cell, Reset returned to seven clues, and Indigo Fold also loaded seven clues with zero complete lines. The observed completion is not a claimed minimum or difficulty rating. See [the exact verification receipts](docs/TESTING.md#observed-hosted-and-public-native-checks).

The four actual GitHub security alert lists were zero open, and main only, no open PRs/issues, website, sixteen topics, Discussions and automatic branch cleanup were verified. Broad deployed public byte and custom404 checks remain deferred, separate from the local evidence.

## Original provenance

Global Game Jam's official [history](https://globalgamejam.org/history/) records the 2020 theme Repair; the [official theme announcement](https://v3.globalgamejam.org/news/theme-ggj-2020-%E2%80%A6) is corroboration. Only the broad restoration concept is borrowed. Quadrant is independently authored, not a participant adaptation, entry, award, official game or affiliation. No participant media, assets or code were used. The symbols, illustrated cover, clue masks, source and text are original. There is no copyrighted music/audio or external media. Source preview only; no separate distribution license, registry or release is provided.
