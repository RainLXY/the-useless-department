# Development progress

## v2.2 · Bilingual local preview · 2026-12-10

- Added an English and Simplified Chinese selector that updates the current page without changing the shift. Language preference is stored locally. No new art, asset placeholders, or dependencies were added.
- The existing 18 Node tests passed. Edge and WebKit each checked the bilingual title, language persistence, mid-shift switching, 320–1440 px HUD widths, and all 17 records through evaluation, outcomes, museum, and restart. The bilingual route recorded 25 efficiency with 8 keeps, 9 recycles, and 17 paid reads. The audit and reopened records remained free. Case 017 displayed the owner’s note only. The opt-in JSON export retained its original format.
- Edge also completed the existing English route at 60 efficiency. The bilingual build is available locally for review.

## Both editions on GitHub Pages · 2026-12-08

- Created the remote `gh-pages` branch at `7fd1694b7d6b925c23bf1850d305026491c6a922`. Its root matches the v2.1 release and `night-shift/` contains the 75 saved v2.2 game files. The staged tree matched the remote tree.
- Edge opened v2.1 and completed the 17-case Night Shift route at 60 efficiency using the planned nested URL on a local server.
- The Pages build and deployment succeeded for `7fd1694`. Edge opened both HTTPS entries and completed the online Night Shift route at 60 efficiency, with 8 keeps, 9 recycles and 10 paid reads. The audit, sealed owner’s note, Secret Museum, local consent export and restart passed.
- Verified 75 public files per edition byte for byte. The existing v2.1 URL and the two source branches carry forward. [Play Night Shift Edition](https://rainlxy.github.io/the-useless-department/night-shift/)

## v2.2 · Public release · 2026-12-08

- Published the saved Night Shift build `d29721a` to a separate public Site. The static package contains 75 files. A response check matched every shipped file over HTTPS after accounting for the host's challenge script on the HTML response. [Play Night Shift Edition](https://the-useless-department-night-shift.boldniche64.chatgpt.site/)
- A fresh Edge session completed all 17 cases online with 8 keeps, 9 recycles, 10 voluntary reads, and 60 efficiency. The audit, owner-note-only letter, confirmed-KEEP museum, local consent export and restart passed. No game request or browser errors were recorded.
- Confirmed the original GitHub Pages entry matches the released v2.1 HTML byte for byte. [Play Original Edition](https://rainlxy.github.io/the-useless-department/)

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
