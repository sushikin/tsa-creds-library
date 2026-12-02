---
description: Archive projects by year or by project id
argument-hint: <year | id [id …]>
---
Archive projects in the TSA Creds Library. Input: $ARGUMENTS

Follow CLAUDE.md.

1. Password terminal tab ready → `node tools/creds.mjs decrypt`.
2. If the input is a 4-digit year, select every project with that `year`. Otherwise treat each word as a project `id` (if one doesn't match, suggest the closest ids and stop).
3. Show the user the list (client · title · year) that will get `archived:true`, and how many are already archived. Wait for a yes.
4. Set `archived:true`, update `updated`, run `node tools/creds.mjs check`.
5. "End of every routine" steps in CLAUDE.md. On the live site, confirm they're hidden by default and appear with "Show archive".
