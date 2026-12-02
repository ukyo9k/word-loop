// shots.js — deterministic screenshot states for `?shot=start|play|end&seed=N`.
// The states are real gameplay: the solver below finds words on the live board
// and plays them through the same submitWord the player uses, so a screenshot
// is a genuine render of the game, not a mock-up. One job: stage those states.

import { MIN_WORD_LEN } from './config.js';
import { WORDS } from './words.js';
import { tileAt } from './grid.js';
import { endRound, pickTile, startRound, submitWord } from './state.js';

// The eight neighbours of a tile, in reading order.
function neighboursOf(game, tile) {
  const out = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const n = tileAt(game.tiles, tile.row + dr, tile.col + dc);
      if (n) out.push(n);
    }
  }
  return out;
}

// Find a playable word on the current board: a path of neighbouring tiles whose
// letters spell a word in the list, starting with `startLetter` when one is set.
// Prefers the longest word it meets (up to 8 letters).
export function findWordOnBoard(game, startLetter) {
  let best = null;
  const visit = (path, word) => {
    if (word.length >= MIN_WORD_LEN && WORDS.has(word)) {
      if (!best || word.length > best.word.length) best = { path: [...path], word };
      if (word.length >= 6) return true;
    }
    if (word.length >= 8) return false;
    const last = path[path.length - 1];
    for (const next of neighboursOf(game, last)) {
      if (path.includes(next)) continue;
      path.push(next);
      if (visit(path, word + next.letter)) return true;
      path.pop();
    }
    return false;
  };
  for (const tile of game.tiles) {
    if (startLetter && tile.letter !== startLetter) continue;
    if (visit([tile], tile.letter)) break;
  }
  return best;
}

// Play up to `count` real words in a row, honouring the anchor each time.
function playWords(game, count) {
  for (let i = 0; i < count; i++) {
    const found = findWordOnBoard(game, game.anchor);
    if (!found) break;
    for (const tile of found.path) pickTile(game, tile);
    if (!submitWord(game).ok) break;
  }
}

// Stage one of the three screenshot states. 'start' needs nothing: the
// how-to-play screen is the game's first screen as-is.
export function applyShot(game, shot) {
  if (shot === 'start') return;
  startRound(game);
  if (shot === 'play') {
    playWords(game, 3);
    // Leave a word half-spelled, so the shot shows the path, the picked
    // letters and the feedback from the words already found.
    const next = findWordOnBoard(game, game.anchor);
    if (next) {
      const take = next.path.slice(0, Math.max(2, next.path.length - 1));
      for (const tile of take) pickTile(game, tile);
    }
    game.secondsLeft = 47;
    return;
  }
  if (shot === 'end') {
    playWords(game, 6);
    game.secondsLeft = 0;
    endRound(game);
  }
}
