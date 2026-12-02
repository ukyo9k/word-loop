# word-loop

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ukyo9k/word-loop/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ukyo9k/word-loop/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Word Loop is an original word game with one twist: every word you spell must start with the last letter of the word before it — the anchor. Spell words on a 5×5 letter grid by tapping neighbouring letters, chain words in a row to grow your score multiplier (×1, ×2, ×3…), and close the loop with a word that starts *and* ends on the same letter for a ×3 bonus and a free start. A rejected word breaks the chain. 90 seconds a round, 2,152 common English words in the list, used tiles refill with fresh letters, and the board always keeps an anchor tile for you. Mouse and keyboard play, no network requests, no build step.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `game/` with any static HTTP server and open `index.html`. The game is plain static files (HTML, CSS, ES-module JavaScript) with no network requests and no build step.

## Play

- Click neighbouring letters (up, down, sideways, diagonal) to spell a word of 3 letters or more, then Enter or Submit. Only words in the list count.
- Follow the anchor: your next word must start with the last letter of the word you just played. That letter glows gold — the board always keeps one for you.
- Grow the chain: every word in a row without a miss raises your multiplier. A rejected word breaks the chain.
- Close the loop: a word that starts *and* ends on the same letter (LEVEL, RADAR, DEED) scores ×3 and frees your next start.
- 90 seconds. Used letters refill with fresh ones. Find as many words as you can.
- Mouse: click tiles, click a picked tile to rewind. Keyboard: arrow keys move, Space picks a letter, Enter submits, Backspace undoes, Esc clears.

## Layout

- `game/` — the playable game: `index.html`, `style.css`, `src/config.js` (tuning and scoring), `src/words.js` (the 2,152-word list), `src/grid.js` (the board and refills), `src/rules.js` (what counts and what it is worth), `src/state.js` (the round), `src/render.js` (the DOM), `src/input.js` (mouse and keyboard), `src/random.js` (seeded RNG), `src/shots.js` (screenshot presets), `src/main.js` (the boot).
- `screenshots/` — three real renders of the game in a browser: the how-to-play screen, a round in progress, and the end of a round.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1gefbfp1&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
