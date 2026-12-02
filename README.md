# TSA Creds Library

Filter TSA's case studies by year, industry and type of work, pick projects, and get a tailored creds deck in Google Slides.

- `index.html` – the dashboard
- `data.json` – every project, the master decks, and settings
- `deck-maker.gs` – the deck maker (runs in Google Apps Script under each person's own Google account)

> Anything in this repo is public if the repo is public, including `data.json`.

## One-time setup: the deck maker

1. Go to script.google.com → **New project**, name it "TSA Creds deck maker".
2. Replace the contents of `Code.gs` with `deck-maker.gs` from this repo. Save.
3. **Deploy → New deployment → Web app**
   - Execute as: **User accessing the web app**
   - Who has access: **Anyone within The Social Arm**
4. Click **Deploy**, approve the permissions, and copy the **Web app URL**.
5. In `data.json`, paste that URL into `"deckMakerUrl"` and commit.

The first time each teammate makes a deck, Google asks them to approve access to Drive and Slides. New decks are saved next to the master deck (or in their My Drive if they can't add files there).

## Adding a project

1. Build the slides from the case study template in this year's master deck.
2. Copy the link to each of the project's slides (right-click a slide → Copy link to slide).
3. On the dashboard, click **+ Add project**, fill in the form and click **Next**.
4. Copy the JSON it gives you, open `data.json` on GitHub, and paste it into the `"projects"` list. Commit.

## Adding a new master deck (e.g. 2027)

Add an entry under `"decks"` in `data.json`, keyed by the deck's file ID, with the slide IDs for `intro`, `dividers` (social / campaigns / kol), `team` and `end`. Set `"baseDeck"` to the new deck's ID so it becomes the main deck.
