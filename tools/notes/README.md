# Notes behind the beaches added in December 2026

These files made `beaches.js`, `coasts.js`, `tools/content*.mjs` and `tools/climate-coasts.json`. The website doesn't use them. They are kept so that a shelter rating can be changed and its calm hours worked out again.

- `data/` and `data2/`: one line per beach: id, region, name, full name, position, how high the land behind it is (0 to 3), shelter we set by hand, town, flags, introduction.
- `pos.txt`, `pos2.txt`: the nearest point on the shore in OpenStreetMap, which way the beach faces, and how much open sea there is in 24 directions.
- `shelter.py` works out the shelter numbers. `squares*.py` and `assign.py` give each beach its forecast square. `calm.js` counts the calm hours from three years of Open-Meteo history (archive-api.open-meteo.com, 1 December 2023 to 30 November 2026), in a browser. `climate.py` and `gen.py` write the site's files.
- `facts.md`, `blueflag.md`: where the facts about lifeguards, dogs, pools and Blue Flags come from.
- `check.py`: looks for broken links, repeated titles and pages missing from the sitemap.

The scripts expect this folder at `/home/claude/bd/coast` and the site at `/home/claude/bd/repo`. `gen.py` writes over changes made by hand in the four files above, so for a small change edit those files instead.
