// state.js — the round's state: which screen is up, the board, the score, the
// chain, the anchor, and the words found so far. One job: hold the truth the
// renderer draws and the input acts on, and move it forward one word at a time.

import { GRID_SIZE, ROUND_SECONDS } from './config.js';
import { makeRng } from './random.js';
import { newGrid, refillTiles, tileAt } from './grid.js';
import { judgeWord, scoreWord } from './rules.js';

// Screens: 'start' (how to play), 'play' (a round in progress), 'end' (results).
export function newGame(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'start',
    tiles: newGrid(rng),
    path: [], // tiles picked for the word being spelled, in order
    cursor: { row: 0, col: 0 }, // keyboard cursor tile
    anchor: null, // letter the next word must start with (null = any start)
    chain: 0, // consecutive accepted words; the score multiplier
    score: 0,
    wordsFound: [], // { word, points, loop } newest first
    foundSet: new Set(),
    feedback: '', // the last accept/reject message, shown under the word
    feedbackKind: '', // 'good' | 'bad' | ''
    secondsLeft: ROUND_SECONDS,
    timerId: null,
    stats: { longestWord: '', bestChain: 0, loopsClosed: 0, wordsPlayed: 0 },
    // onTick is wired by main.js; state never touches the DOM itself.
    onTick: null,
    onTimeUp: null,
  };
}

export function currentWord(game) {
  return game.path.map((t) => t.letter).join('');
}

export function startRound(game) {
  game.screen = 'play';
  game.score = 0;
  game.chain = 0;
  game.anchor = null;
  game.wordsFound = [];
  game.foundSet = new Set();
  game.path = [];
  game.feedback = 'Spell your first word — any start goes.';
  game.feedbackKind = 'good';
  game.secondsLeft = ROUND_SECONDS;
  game.stats = { longestWord: '', bestChain: 0, loopsClosed: 0, wordsPlayed: 0 };
  stopTimer(game);
  game.timerId = setInterval(() => {
    game.secondsLeft -= 1;
    if (game.onTick) game.onTick();
    if (game.secondsLeft <= 0) endRound(game);
  }, 1000);
}

export function stopTimer(game) {
  if (game.timerId !== null) {
    clearInterval(game.timerId);
    game.timerId = null;
  }
}

export function endRound(game) {
  stopTimer(game);
  game.screen = 'end';
  game.path = [];
  if (game.onTimeUp) game.onTimeUp();
}

// Add a tile to the word being spelled. Returns true when it joined the path.
export function pickTile(game, tile) {
  if (game.screen !== 'play') return false;
  if (game.path.length > 0) {
    const last = game.path[game.path.length - 1];
    // Tapping a tile already in the path rewinds to it (undo by tapping).
    const at = game.path.findIndex((t) => t.id === tile.id);
    if (at !== -1) {
      game.path = game.path.slice(0, at + 1);
      return true;
    }
    const dr = Math.abs(last.row - tile.row);
    const dc = Math.abs(last.col - tile.col);
    if (dr > 1 || dc > 1) return false;
  }
  game.path.push(tile);
  return true;
}

export function undoLastPick(game) {
  game.path.pop();
}

export function clearPath(game) {
  game.path = [];
}

// Submit the word on the path. Accepts it (scores, refills, sets the anchor)
// or rejects it with a reason and breaks the chain.
export function submitWord(game) {
  if (game.screen !== 'play') return { ok: false, reason: '' };
  const word = currentWord(game);
  const verdict = judgeWord(word, game.anchor, game.foundSet);
  if (!verdict.ok) {
    game.chain = 0;
    game.feedback = verdict.reason + ' Chain reset.';
    game.feedbackKind = 'bad';
    game.path = [];
    return { ok: false, reason: verdict.reason };
  }
  const chainAfter = game.chain + 1;
  const priced = scoreWord(word, chainAfter);
  game.score += priced.points;
  game.chain = chainAfter;
  game.foundSet.add(word);
  game.wordsFound.unshift({ word, points: priced.points, loop: priced.loop });
  game.stats.wordsPlayed += 1;
  if (word.length > game.stats.longestWord.length) game.stats.longestWord = word;
  if (chainAfter > game.stats.bestChain) game.stats.bestChain = chainAfter;
  if (priced.loop) game.stats.loopsClosed += 1;
  const usedIds = new Set(game.path.map((t) => t.id));
  game.path = [];
  // The next word must start with this word's last letter — unless it closed
  // the loop, which frees the start. Refill guarantees the anchor stays playable.
  game.anchor = priced.loop ? null : word[word.length - 1];
  refillTiles(game.rng, game.tiles, usedIds, game.anchor);
  game.feedback = priced.loop
    ? `LOOP! ${word} closes on ${word[0]} — x3 bonus, +${priced.points}. Any start next.`
    : `${word} +${priced.points} (x${priced.multiplier} chain). Next word starts with ${game.anchor}.`;
  game.feedbackKind = 'good';
  return { ok: true, word, points: priced.points, loop: priced.loop };
}

// The tile under the keyboard cursor.
export function cursorTile(game) {
  return tileAt(game.tiles, game.cursor.row, game.cursor.col);
}

export function moveCursor(game, dRow, dCol) {
  game.cursor.row = Math.max(0, Math.min(GRID_SIZE - 1, game.cursor.row + dRow));
  game.cursor.col = Math.max(0, Math.min(GRID_SIZE - 1, game.cursor.col + dCol));
}
