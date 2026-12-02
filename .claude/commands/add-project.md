---
description: Add a new case study to the encrypted creds data
argument-hint: <client> – <project>, plus slide links or a Drive folder of final artworks
---
Add a project to the TSA Creds Library. Input: $ARGUMENTS

Follow CLAUDE.md (password handling, no plaintext in git).

1. Make sure the password terminal tab is ready, then `node tools/creds.mjs decrypt`.
2. Work out the slides:
   - **Slide links given:** parse each `…/presentation/d/<deckId>/edit#slide=id.<slideId>`. All links must be from one master deck that is registered in `decks`. Read the slides (Google Slides tools) to confirm they exist and to understand the work.
   - **Drive folder given:** list the final artworks, then build the case study in the current year's master (`baseDeck`) by duplicating the case study template layout. Do not edit any existing slide. Ask for colour codes first if a new layout is needed. Place the new slides in the right section (social / campaigns / KOL). Record the new slide IDs in order.
3. Draft the entry:
   - `id`: lowercase `client-project`, unique.
   - `summary`: one or two lines in TSA tone (Gen Z, humorous) based on what the slides show.
   - `industry`: suggest from existing tags first; add a new tag only if nothing fits.
   - `services`: only from the 10 types.
   - `section`, `year`, `yearOk:true` unless the year is a guess, `deckId`, `slides`, `driveLink` (if a folder was given), `notes`, `archived:false`, `starred:false`.
4. Show the full entry to the user in plain language and **wait for approval** before writing it.
5. Add it to `.local/data.json`, set `updated` to today, run `node tools/creds.mjs check`.
6. Finish with the "End of every routine" steps in CLAUDE.md.
