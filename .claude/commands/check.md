---
description: Validate the creds data and list anything broken
---
Health-check the TSA Creds Library data. Follow CLAUDE.md.

1. Password terminal tab ready → `node tools/creds.mjs decrypt`, then `node tools/creds.mjs check` (types, duplicate ids, years, sections, registered decks).
2. For every deck in `decks`, read the presentation with the Google Slides tools and collect its slide IDs. Report:
   - project slides that no longer exist in their deck (client · title · missing IDs),
   - intro / divider / team / end slide IDs that no longer exist,
   - `baseDeck` not registered.
3. Also flag: `deckMakerUrl` empty, projects with `yearOk:false`, projects with no `driveLink` (informational only).
4. List everything broken in plain language with a suggested fix. Change nothing unless the user asks; if they do, apply the fixes and finish with the "End of every routine" steps in CLAUDE.md.
