---
description: Change a project's fields or tags
argument-hint: <client> [what to change]
---
Edit a project in the TSA Creds Library. Input: $ARGUMENTS

Follow CLAUDE.md.

1. Password terminal tab ready → `node tools/creds.mjs decrypt`.
2. Find projects whose client matches (case-insensitive). If more than one, list them (id · title · year) and ask which.
3. Show the current entry in plain language. Apply the requested changes, or ask what to change.
   - `services`: only the 10 types. `industry`: prefer existing tags.
   - Changing slides: take new slide links, confirm they exist in a registered master.
4. Show before → after for every changed field and wait for a yes.
5. Update `updated`, run `node tools/creds.mjs check`, then the "End of every routine" steps in CLAUDE.md.
