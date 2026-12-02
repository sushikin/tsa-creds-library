# TSA Creds Library – maintainer notes for Claude

Static dashboard served by GitHub Pages from `main` / root. The repo is **public**.

## Files
- `index.html` – the whole dashboard (no build step). Password lock → decrypts `data.enc.json` in the browser.
- `data.enc.json` – all project data, encrypted. Format: `{"v":1,"kdf":"PBKDF2-SHA256","iter":310000,"salt","iv","ct"}`; AES-GCM-256, `ct` has the 16-byte tag appended.
- `deck-maker.gs` – Apps Script web app that copies a master deck and keeps only the chosen slides. `apps-script/Code.gs` must stay identical to it (clasp pushes from `apps-script/`).
- `tools/creds.mjs` – `decrypt` → `.local/data.json`, `encrypt` (same salt + iter, fresh iv), `verify`, `check`.
- `.claude/commands/` – the maintenance routines.

## Hard rules
- Never write the team password anywhere: no file, commit, log, comment, memory or command line. The CLI reads `TSA_PW` from the environment or a hidden prompt. Run it in a Terminal panel tab where the user has typed the password themselves:
  `read -s 'TSA_PW?Team password: '; export TSA_PW`
- Never commit plaintext data, master deck IDs, the deck maker URL, or client names outside `data.enc.json`. Working files live in `.local/` (git-ignored).
- Keep salt and iter when re-encrypting so existing sessions keep working. Never change the password without asking.
- Ask before force-pushes, deleting files or repos, changing the password, or sharing Drive files.
- Leave existing slides untouched unless asked. New case study slides copy the case study template layout. Ask for colour codes before designing any new layout.
- Copy tone: TSA – Gen Z and humorous. Explain things to the user in plain language (creative lead, not a developer).

## Data model (decrypted)
Top level: `deckMakerUrl`, `repo`, `baseDeck`, `updated`, `decks{ id: {name, intro[], dividers{social,campaigns,kol}, team[], end[]} }`, `projects[]`.
Project: `id, client, title, year, yearOk, section (social|campaigns|kol), industry[], services[], summary, deckId, slides[], driveLink, notes, archived, starred`.
`services` uses ONLY: Campaigns, KOL & Creator Engagement, Instagram Content, TikTok Content, Video Production, Photography, 3D & Motion, Events & Activations, Launch, AI.

## End of every routine
1. `node tools/creds.mjs encrypt` then `node tools/creds.mjs verify` (in the password terminal tab).
2. Show the user a plain-language summary of what changed (fields before → after).
3. `git add` only the files that changed (never `.local/`), commit with a clear message, push to `main`.
4. Wait for GitHub Pages to rebuild, then open https://sushikin.github.io/tsa-creds-library/ , unlock (user types the password if needed), and confirm the change shows.
