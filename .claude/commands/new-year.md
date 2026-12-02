---
description: Register a new year's master creds deck and make it the base deck
argument-hint: <year> <Google Slides link or ID of the new master>
---
Register a new master creds deck. Input: $ARGUMENTS

Follow CLAUDE.md (password handling, no plaintext in git, never edit the master's slides).

1. Password terminal tab ready → `node tools/creds.mjs decrypt`.
2. Read the new master with the Google Slides tools. List every slide (number, ID, a short description of what's on it) for the user.
3. Propose which slide IDs are: `intro` (in order), the three section `dividers` (social, campaigns, kol), `team` (in order) and `end` (thank-you). Ask the user to confirm or correct.
4. Ask whether any existing case study slides in this new master should become projects now (if yes, use the /add-project steps for each).
5. Add `decks[<id>] = {name:"<year>", intro, dividers, team, end}` and set `baseDeck` to the new ID.
6. Ask whether to archive any older years. If yes, set `archived:true` on those projects.
7. `node tools/creds.mjs check`, then the "End of every routine" steps in CLAUDE.md. On the live site, confirm the new year's deck is used for intro/team/end slides by inspecting the tray plan (do not actually make a deck unless the user asks).
