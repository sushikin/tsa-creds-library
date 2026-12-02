# TSA Creds Library

Filter TSA's case studies by year, industry and type of work, pick projects, and get a tailored creds deck in Google Slides.

- `index.html` – the dashboard (asks for the team password)
- `data.enc.json` – every project and master deck, encrypted with the team password
- `deck-maker.gs` – the deck maker (a Google Apps Script web app; `apps-script/` is the same code, set up for deploying)
- `tools/creds.mjs` – maintainer tool to decrypt, re-encrypt and check the data (holds no secrets)

The project list is stored encrypted, so it can only be read with the team password. Ask the creds owner for it.

## Making a deck

1. Unlock the dashboard, filter, and click **Add to deck** on the projects you want. Reorder them in the tray.
2. Name the deck, pick the options (intro, section dividers, team, thank-you), and click **Make deck in Google Slides**.
3. A new tab opens the deck maker. The first time, Google asks you to allow access to Drive and Slides – approve it.
4. After about a minute you get a link. The new file is saved in your own Google Drive (next to the master if you can add files there, otherwise in My Drive).
5. Projects from different years' masters come as separate files. Open the first and use **File → Import slides** to bring in the others.

The deck maker only works for people signed in with a Social Arm Google account, and it runs as you. You need at least **view** access to the master creds decks.

## Adding or editing a project

1. Build the slides from the case study template in this year's master deck.
2. Copy the link to each of the project's slides (right-click a slide → Copy link to slide).
3. On the dashboard, click **+ Add project** (or **Edit** on a card), fill in the form and click **Next**.
4. Click **Download updated data file**, then upload the downloaded `data.enc.json` to this repo (Add file → Upload files). It replaces the old one.

New year's master deck? Ask the maintainer (Claude: `/new-year`) to register it.

## For maintainers

- The deck maker is deployed from `apps-script/` with clasp (Execute as: user accessing; access: anyone in The Social Arm). After changing `deck-maker.gs`, copy it to `apps-script/Code.gs`, then `clasp push`, `clasp create-version`, and `clasp update-deployment` on the existing deployment so the link stays the same.
- The deck maker link lives inside the encrypted data (`deckMakerUrl`), not in this repo.
- `node tools/creds.mjs decrypt | encrypt | verify | check` – the password comes from `TSA_PW` or a hidden prompt. Decrypted data goes to `.local/`, which is never committed.
- Claude Code routines: `/add-project`, `/new-year`, `/archive`, `/edit-project`, `/check` (see `CLAUDE.md`).
