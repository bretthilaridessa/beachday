# beachday

beachday.co.za shows which South African beaches are out of the wind. It covers 395 beaches and tidal pools from Strandfontein on the West Coast to Kosi Bay in KwaZulu-Natal. Cloudflare Pages publishes the `main` branch by itself a minute or so after each commit. There is no build step on Cloudflare: the finished pages are in this repository.

To try something first, commit it to another branch. Cloudflare puts every branch on its own test address, such as `coasts.beachday.pages.dev` for a branch called `coasts`. Search engines don't list test addresses, and alert sign-ups are hidden there.

## The coasts

The site is divided into five coasts. Each has its own front page, map, forecast and code, so a page only loads its own beaches.

| Coast | Front page | Code |
| --- | --- | --- |
| `cape` (Cape Town, West Coast, Overberg) | `/` | `a/site.js` |
| `garden` (Witsand to Storms River) | `/garden-route-beaches` | `a/garden.js` |
| `gqeberha` (St Francis, Jeffreys Bay, Gqeberha) | `/gqeberha-beaches` | `a/gqeberha.js` |
| `eastlondon` (Kenton to Mkambati) | `/east-london-beaches` | `a/eastlondon.js` |
| `durban` (Port Edward to Kosi Bay) | `/durban-beaches` | `a/durban.js` |

Pages about the whole country, such as `/south-africa-beaches`, belong to no coast. Moving between pages of one coast doesn't reload the page. A link to another coast has `data-x` and loads in full.

## How to change something

1. Change the source files below, never the finished pages.
2. Run `node tools/pages.mjs`. It makes every `.html` page (except `privacy.html` and `404.html`), the code in `a/`, `sitemap.xml` and `tools/lastmod.json`.
3. Commit the source files **and** everything the script changed.
4. If you changed `beaches.js`, `coasts.js`, `src/core.js` or `alerts/`, update the `alerts` branch too (see below).

| Source | What it is |
| --- | --- |
| `beaches.js` | The beaches of Cape Town, the West Coast and the Overberg, and what each field means |
| `coasts.js` | The beaches of the other coasts, in the same format |
| `src/core.js` | The winds of each coast, the calm, breezy and windy rules, and the forecast format |
| `src/ui.js` | Everything that depends on the forecast, as HTML. Runs in the browser and on Cloudflare |
| `src/app.js` | What happens in the browser: map, moving between pages, search, alerts sign-up |
| `src/app.css` | Styles |
| `tools/content.mjs`, `tools/content-coasts.mjs` | The introduction and facts for each beach (lifeguards, dogs, facilities, Blue Flag) |
| `tools/guides.mjs` | The Cape Town guide pages, such as `/sheltered-beaches` and `/tidal-pools` |
| `tools/coasts.mjs` | The front pages and guide pages of the other coasts |
| `tools/country.mjs` | The coast chooser, Blue Flag and tidal pool pages for the whole country |
| `tools/build.mjs` | Puts the pages together |
| `tools/climate.json` | Three years of hourly wind and sea temperature for the first 116 Cape beaches |
| `tools/notes/` | The notes and scripts behind the beaches added in December 2026. The site doesn't use them |
| `tools/climate-coasts.json` | The same for the beaches added in December 2026, already worked out per beach |
| `functions/[[path]].js` | Runs on Cloudflare for each page: fills in the live forecast, answers `/conditions`, and sends www to beachday.co.za |
| `alerts/` | The alerts service |

## Adding a beach

Add a line to `beaches.js` or `coasts.js` and one with the same id to the content file, then run the script. `c` can be left out: the beach then uses the forecast square of the nearest beach. A new beach outside the first 116 also needs a line under `calm` in `tools/climate-coasts.json`. Until there's a proper one, copy the line of a neighbour that faces the same way.

The `f` numbers say how much of each wind gets through. For the beaches in `tools/climate-coasts.json` the calm hours were worked out with the numbers of December 2026, so if you change `f` there by more than a little, the "how often is it calm" figures need working out again.

## The alerts service and the forecast

The service behind alerts.beachday.co.za is published from the `alerts` branch. **That branch must have the same files as `main`**, or the website and the emails will disagree. After changing the beaches or the service, put `main` on the `alerts` branch.

The website gets its forecast from `/conditions?a=<coast>` on its own address. That asks the alerts service, which fetches from Open-Meteo at most once every 45 minutes per coast and keeps the result in its database. All coasts together need 190 squares, so the most it can use is about 6 000 calls a day. Open-Meteo's free plan allows 10 000 a day and is for non-commercial use: get a paid key (the `OM_KEY` secret) before the site earns money. If the service doesn't answer, the website and then the browser ask Open-Meteo directly.

## Pages and search engines

- Each beach page and guide has its own words and figures. Keep it that way: Google ignores pages that are copies of each other.
- Don't change or remove a page's address. If you have to, add a redirect.
- Check these again each October: the City of Cape Town's lifeguard schedule and dog rules, the Blue Flag list, and Mossel Bay's lifeguard dates. They're all for the 2026/27 season.
- The SANParks fees and gate times (`GATES` in `tools/content.mjs`) run to 31 October 2027 and change every 1 November.
- Two beaches near Durban are described as closed at the end of December 2026 (`doonside` and `reunion` in `tools/content-coasts.mjs`). Update them when they reopen.
