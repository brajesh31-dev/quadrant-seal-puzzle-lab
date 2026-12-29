# Latin-square model

The state is a row-major sequence with sixteen positions and values0…4. The opening clue sequence uses exactly seven nonzero cells for each of four editions; the remaining nine are empty. Fixed positions cannot be erased or replaced, although focus can move through them and their labels describe the clue. The model validates integer range and exact length. There are no additional subgrid constraints. All eight lines are actual row/column index lists.

## Receipt semantics

For each line, collect occurrence positions of values 1–4, ignoring zero. Any value with occurrence count above one flags every matching cell in that line. The union of flagged positions over all lines is the precise conflicting cell count, rather than number of duplicate pairs or invalid lines. The line status is Duplicate if it contains a repeated filled value, Complete if it contains four different nonzero values, otherwise Open. A line cannot be both conflicting and complete. A filled line with repeated values is not complete. Solved requires sixteen nonzero positions and all eight complete lines. This checks rules, not equality to a hardcoded target.

## Catalogue validation

Validate four records, unique bounded lowercase identifiers, bounded textual names/notes, array length and integer cells, exactly seven clues, and one completion. A backtracking helper checks duplicates before exploring. At each step choose an empty position with the smallest permitted-symbol set, derived from currently used row and column values. Prune a branch if a required position has no legal value. At a full valid board save its witness. Stop after two full witnesses to distinguish zero, one and more-than-one solutions. The runtime does not display or auto-apply the found witnesses. The finite order-four problem and fixed clue count bound the search.

The independent test oracle uses all 24 row permutations, loops over the 24⁴ row quadruples and retains exactly those whose columns have cardinality four. It enumerates 576 distinct boards. Each original clue mask is compared to every one of these boards; exactly one match agrees with the runtime independent search. The pairwise scanner independently tests every pair of positions inside each row and column, flags duplicate nonzero values, and tests completeness as all filled with no pair match. Run it against every Latin square and every one-cell substitution from 0…4: 46,080 cases, including erasure and no-op choices. This exhaustive mutation family is not all possible partially filled boards; it is a meaningful bounded regression family.

## Transactions and keyboard

An accepted placement replaces exactly one editable value, even if that temporarily creates a conflict. A prior-board snapshot and current path edit count are retained before replacement. Identical values, out-of-range values, fixed clues and solved lock are explicit no-ops. Keep at most 64 prior snapshots; older undo operations expire rather than creating fake history. Undo removes the latest snapshot and restores both board and path count. Reset restores fixed clues, zero count, and no history. Switching plate replaces the model. Direct numeric keys place their corresponding value on the focused cell and update palette choice; native button activation applies current brush. Arrow and Home/End movement changes selection independently of board state and never wraps edges.

## Scope

The game is a finite original educational logic toy. It has no user records, account, timed scores, rankings, minimum or difficulty claim, automated player, unsafe real-world instructions or persistent storage. Clues are original and deterministic, and there is no hidden external service. Completion is a rule-based lock, not a real certification.
