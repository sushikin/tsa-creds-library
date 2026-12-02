# TSA Creds Library

Filter TSA's case studies by year, industry and type of work, pick projects, and get a tailored creds deck in Google Slides.

- `index.html` – the dashboard (asks for the team password)
- `data.enc.json` – every project and master deck, encrypted with the team password
- `deck-maker.gs` – the deck maker (runs in Google Apps Script under each person's own Google account)

The project list is stored encrypted, so it can only be read with the team password. Ask the creds owner for it.

## One-time setup: the deck maker

1. Go to script.google.com → **New project**, name it "TSA Creds deck maker".
2. Replace the contents of `Code.gs` with `deck-maker.gs` from this repo. Save.
3. **Deploy → New deployment → Web app**
   - Execute as: **User accessing the web app**
   - Who has access: **Anyone within The Social Arm**
4. Click **Deploy**, approve the permissions, and copy the **Web app URL**.
5. Send the URL to whoever maintains the library so it can be added to the encrypted data.

## Adding or editing a project

1. Build the slides from the case study template in this year's master deck.
2. Copy the link to each of the project's slides (right-click a slide → Copy link to slide).
3. On the dashboard, click **+ Add project** (or **Edit** on a card), fill in the form and click **Next**.
4. Click **Download updated data file**, then upload the downloaded `data.enc.json` to this repo (Add file → Upload files). It replaces the old one.
