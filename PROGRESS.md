# Development progress

## v2.2 · Night Shift check-in and dossiers · 2026-12-08

- Placed the employee check-in slip over the existing Reception backdrop. On narrow screens the slip follows the illustration. Case files now put the case number above the object photo, title, and usefulness rating.
- Restyled the action keys and personal-record sheets. Retained the evaluation’s red grade stamp and tightened its ledger. The Secret Museum gives the original cabinets more space and lists confirmed keeps in a simple register.
- Edge checked title layouts at 320, 360, 700, 701, 768, 1024, and 1280 px and returned to the first case at 360 px with reduced motion. The full 17-case route ended at 60 efficiency, with 8 keeps, 9 recycles, 10 paid reads, and a free audit. The sealed envelope showed its owner's note. The existing Node checks passed 18/18.
- Reused the existing visual assets and fonts. This pass added zero runtime placeholders and zero dependencies. Available in the local preview.

## v2.2 · Night Shift Edition · 2026-12-08

- Based the local `v2.2-night-shift` worktree on the published Original Edition commit `c9cb8a003e4042225e7e55c6e551b3a9f21b7ad7`. The Desktop project is a standalone folder. Its 75 files shared with the public release matched the released files before work began.
- Updated the playable title, typography, HUD, buttons and dialogs. The Reception backdrop, emblem and other hand-drawn assets use the supplied files. This pass added zero runtime placeholders and zero dependencies.
- Edge 158.0.4370.61 opened the public Original Edition and advanced from Start Shift to the opening prologue.
- Edge completed the Night Shift preview from Start Shift through all 17 cases to final evaluation with 8 keeps, 9 recycles, 10 paid reads and 60 efficiency. The route covered the case-four audit, free record reopening, Case 017’s owner note, the confirmed KEEP museum ledger, consent-gated local export, and restart. The browser captured zero errors and all game requests were local GETs. Checked keyboard focus, Help and Audio dismissal, the 320 px title, and the 360 px playable layout with reduced motion.
- The existing development workspace's Node test suites passed 18/18 against the Night Shift modules and assets. The preview source branch is local. Participant and physical-device testing remain open.

Start the Night Shift server from this worktree with `python3 -m http.server 8022 --bind 127.0.0.1`. [Open Night Shift](http://127.0.0.1:8022/)
