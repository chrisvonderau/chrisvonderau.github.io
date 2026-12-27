# Play Pier release checklist

For the How to play panel, update scripts/snacks-notes.json under the exact slug on every release. Copy name, href and updated from the new catalog entry. Write tips as four lines in one JSON string, using escaped newlines. Start with the objective and a first move, then use the exact prefixes “Keyboard / mouse: ”, “Xbox: ” and “Touch: ”. State any unverified or unavailable input instead of guessing. Verify against the current game code, including modes and player assignments. Regenerate snacks-guides.json, then test all three input buttons and a free-form chat question. Keep any controls field on the catalog entry consistent with the guide.

For every new game and upgrade, including games hosted in separate repos, update the entry in games.js in the same release. Keep the window.VG_GAMES assignment as strict JSON. Include an ISO UTC updated timestamp, versioned name, href, category, description, search tags and cover. Use the following plain text fields.

- series gives the stable family name shared with earlier editions. Keep it identical on Vault rows.
- changes describes only what changed in this release. Replace the previous value. For every upgrade include two or three short, verified player-facing sentences in changes and set changesAt to the exact updated timestamp. Click UPDATED in both Fresh on the Pier views and verify the notes and Play now link. A timestamp mismatch hides stale notes.
- howToPlay explains the objective and first steps.
- controls lists verified keyboard, controller and touch inputs by player. Replace obsolete bindings on each upgrade.

Mark superseded editions cat vault and include why. Retain working archive links. Never include private information. A separate game repository must also publish the corresponding games.js change here.
Run python3 scripts/snacks.py with Python 3.10+ and commit snacks-guides.json with the release. Review extracted tips and fill gaps with explicit controls. The workflow also refreshes guides after a push. Captain Snacks checks the public catalog on demand. No Worker redeployment is required for game changes. Verify the public card, ask Captain Snacks what changed, request controls, and check the returned play link. Check that Vault versions are only offered when requested.

# Vonderau Games hub — how this repo works

The home page (`index.html`) is built in the browser from **`games.js`**, one entry per game.
Don't hand-edit game cards in `index.html`; edit `games.js`.

## Keep Fresh on the Pier first

For a brand-new title set debutAt to the exact same timestamp string as updated in games.js. This marks that release NEW. Write a one or two sentence intro describing the premise and a concise howToPlay with the first move and verified controls. Test NEW in the first row and See all 20. Check Play now and Full controls against this edition. Refresh howToPlay on upgrades. For upgrades preserve the original debutAt if available and advance updated only. For a replacement under a new slug carry over the earlier debutAt or omit it. An absent or older debutAt marks the release UPDATED. Version numbers and new folder names do not establish a debut. Verify the badge in the shelf and See all 20 before finishing a release.

For every release or upgrade, including separate repositories, set updated in games.js to its actual ISO UTC release time. Verify the newest release leads Fresh on the Pier and All games. The first shelf and its library filter automatically show the 20 latest dated active games, newest first. Vault entries and undated games stay off that shelf. Keep Living covers below it.

- A brand-new game: add an entry with `slug`, `name`, `href`, `cat`, `updated`, `blurb`,
  `tags` (search words), `cover` (image path) and `emblem` (one emoji).
- `href`: `slug/` for a game folder in this repo, `https://chrisvonderau.github.io/<repo>/`
  for a game in its own repo.

## Categories (`cat`)

`action`, `shooters`, `adventure`, `racing`, `puzzles`, `strategy`, `party`,
`family` (Emmy's games and study tools such as Docket Dojo), and `vault`.

`vault` = older or experimental games kept playable but shown only in the collapsed
**The Vault** section at the bottom. A vault entry also has `home` (its old category)
and `why` (one short line shown on the card). To bring a game back, change its `cat`.
Nothing is ever deleted from the hub by moving it to the Vault.

## Other files

- `pad.js` — Xbox controller navigation for the hub (D-pad/stick move, A play, B back,
  X random game, Y search, LB/RB jump rows, Start plays the featured game).
- `covers/` — cover photos; `covers/art/<slug>.svg` — drawn covers for games without a photo.
- `covers/hub-og.jpg` — link preview image for the hub.
- `recent.js` (in each game) records plays for the hub's "Jump back in" row (localStorage `vg-recent-v1`).

## Standing rule: start every build from ASSET-SOURCES.md

Before building or upgrading any game, read `ASSET-SOURCES.md` (repo root): tested free sources and
headless pipelines for realistic rigged people, animation, models, skies, textures, sound and music,
with download recipes and licences. Pick real assets from it first; record each one in the game's
`assets/CREDITS.md`. Add to the guide when a new source proves out.

## Standing rule: superseded versions live in the game-vault repository

This site must stay under GitHub Pages' 1 GB limit. Older versions live in `chrisvonderau/game-vault`
(served at `https://chrisvonderau.github.io/game-vault/<slug>/`). Their folders here hold only a small
forwarding `index.html`, so old links and saves keep working. Leave those forwarding pages in place.
When a new version replaces an old one: copy the old folder to game-vault, confirm it is live, replace
the folder here with a forwarding page, set the entry's `cat` to `vault` with a `why`, and put `[stamp]`
in the commit message so the old game is not re-stamped as updated.
