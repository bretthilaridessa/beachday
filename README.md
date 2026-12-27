# beachday

beachday.co.za shows which Cape Town beaches are out of the wind. Cloudflare Pages publishes the `main` branch by itself a minute or so after each commit. There is no build step on Cloudflare: the finished pages are in this repository.

## How to change something

1. Change the source files below, never the finished pages.
2. Run `node tools/pages.mjs`. It makes every `.html` page (except `privacy.html` and `404.html`), `a/site.js`, `sitemap.xml` and `tools/lastmod.json`.
3. Commit the source files **and** everything the script changed.

| Source | What it is |
| --- | --- |
| `beaches.js` | The beaches, their shelter numbers and the calm, breezy, windy rules |
| `src/ui.js` | Everything that depends on the forecast, as HTML. Runs in the browser and on Cloudflare |
| `src/app.js` | What happens in the browser: map, moving between pages, alerts sign-up |
| `src/app.css` | Styles |
| `tools/content.mjs` | The introduction and facts for each beach (lifeguards, dogs, facilities, Blue Flag) |
| `tools/guides.mjs` | The guide pages, such as /sheltered-beaches and /tidal-pools |
| `tools/build.mjs` | Puts the pages together |
| `tools/climate.json` | Three years of hourly wind and sea temperature, for the "how often is it calm" figures |
| `functions/[[path]].js` | Runs on Cloudflare for each page: fills in the live forecast and sends www to beachday.co.za |

Finished files, made by the script: all other `.html` files, `a/site.js`, `sitemap.xml`, `tools/lastmod.json`.

## Adding a beach

Add a line to `beaches.js` and one with the same id to `tools/content.mjs`, then run the script. `c` can be left out: the beach then uses the forecast square of the nearest beach.

## The alerts service

The service behind alerts.beachday.co.za is on the `alerts` branch, which Cloudflare publishes separately. **It has its own copy of `beaches.js`. When that file changes here, copy it to the `alerts` branch too**, or the website and the emails will disagree. The `alerts/` folder on `main` is an old copy and isn't used.

The website gets its forecast from `alerts.beachday.co.za/conditions`. If that fails, the browser asks Open-Meteo directly.

## Pages and search engines

- Each beach page and guide has its own words and figures. Keep it that way: Google ignores pages that are copies of each other.
- Don't change or remove a page's address. If you have to, add a redirect.
- Facts about lifeguards, dogs and facilities come from the City of Cape Town and are for the 2026/27 season. The Blue Flag list is for 2026/27 too. Check them again each October. The SANParks fees and gate times (`GATES` in `tools/content.mjs`) run to 31 October 2027 and change every 1 November. The West Coast lifeguard notes come from the Saldanha Bay and Swartland municipalities.
