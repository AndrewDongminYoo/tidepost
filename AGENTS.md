# Tidepost

A sailing game in Korean and English for the browser: TypeScript, Vite and Three.js, with no server and no remote requests.
`README.md` describes the game, the commands and the source folders.

## Checks

- `npm test` and `npm run test:routes` need no browser.
- `npm run verify` runs every check, and the browser suites need Chromium.
  Set `CHROME` to the browser path when it is not `/usr/bin/chromium`.
- To run one browser suite, serve the build with `npm run preview` and set `URL=http://localhost:4173/`, with the final slash.
  The default of a suite is the development server on port 5173.
- CI runs the checks without a browser, the build and `npm run test:offline`.
  Run `npm run verify` before you merge a change to rendering, input, sound, saving or the interface.

## Rules

- Put every text that a player sees in `src/text/ko.ts` and `src/text/en.ts`, and read it through `say`.
  The type check fails when English lacks an entry. `npm test` fails when its shape differs or Korean letters are left in it.
- Write the English as a letter of its own, not word for word. Keep the names of the people and islands that `en.ts` already uses.
- Keep identifiers and comments in English.
- The browser suites set the locale `ko-KR`, because a browser in another language starts in English.
- The Korean font subsets hold no Latin letters. English uses the `HeadingLatin`, `BookLatin` and `PenLatin` faces, so take fonts from `--heading`, `--book`, `--postcard` and `say.fonts`.
- Full 3D mode and lightweight mode must both play the whole game.
  Check both with `?mode=full` and `?mode=light`.
- The game must run from one HTML file without a network.
  Load files from `public/` through `asset()` in `src/assets/public.ts`, because `tools/pack.mjs` puts them in the HTML file.
- Saves use the `tidepost-v1` key and the `tidepost-logbook` file format.
  A new field needs a default in `recover()` in `src/game/log.ts`, and `readLogbook()` in `src/game/archive.ts` must still accept files without it.
- Run `npm run test:routes` after a change to islands, reefs, steering or route finding.
- Update `three` and `@types/three` together.

## Generated files

Do not edit these files by hand. Change the source or the tool, and run the command.

| File                                                           | Command                         |
| -------------------------------------------------------------- | ------------------------------- |
| `public/sprites/` islands, rocks, boat, `src/sea/sprites.json` | `node tools/bake.mjs --force`   |
| `public/sprites/` night images and `mill-0.webp`               | `npm run bake:moon -- --force`  |
| `public/sprites/sea.webp`                                      | `node tools/surface.mjs`        |
| `public/sprites/supper.webp`, `src/ui/seats.json`              | `npm run bake:table`            |
| `src/assets/THIRD_PARTY_NOTICES.txt`                           | `npm run credits`               |
| `src/assets/type/`                                             | `python3 tools/subset_fonts.py` |

- `npm run bake:share` draws `public/share.jpg`, the picture of a shared link, and needs `npm run preview`.
- `bake.mjs`, `surface.mjs` and `bake:table` need the development server (`npm run dev`).
- The interface fonts hold only the Korean syllables that the game uses.
  `npm test` fails when new text needs a syllable that is not in them.
