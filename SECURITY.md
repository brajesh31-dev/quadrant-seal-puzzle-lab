# Security and privacy

The game uses its own finite local original clue catalogue and five original SVGs. It sends no gameplay, typed records, location, identity, payment, secrets or other personal data. No analytics, audio, external runtime service, local storage or account. Host access metadata is controlled independently by the hosting service. Reload restores the initial edition; no game record is exported.

Catalogue schema, bounded lengths, finite integer values, unique identifiers and puzzle solvability are validated before play. Invalid data hides the workspace and offers Retry. Labels are assigned with textContent or attribute APIs; art names come from fixed internal identifiers and their known local paths. There is no dynamic HTML from user text, arbitrary code or upload. The Undo buffer has a 64-entry maximum and the model separately locks completed boards. CSP restricts script/style/image/connect to self, disallows object embedding, form actions and base changes.

Report any suspected issue through private GitHub vulnerability reporting where enabled. Include reproducible fictional board coordinates, not credentials or personal information. The presence of a CodeQL workflow does not guarantee that the source or hosting is secure; actual scan status must be independently observed.
