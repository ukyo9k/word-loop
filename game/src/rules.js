// rules.js — what makes a word count in Word Loop, and what it is worth.
// One job: judge a submitted word against the round's rules and price it.

import {
  LETTER_POINTS,
  MAX_CHAIN_MULTIPLIER,
  MIN_WORD_LEN,
  LOOP_BONUS_MULTIPLIER,
  lengthBonus,
} from './config.js';
import { WORDS } from './words.js';

// A word closes the loop when it starts and ends on the same letter.
export function isLoopWord(word) {
  return word.length >= MIN_WORD_LEN && word[0] === word[word.length - 1];
}

// Judge a word. Returns { ok, reason, loop } — reason names the rule it broke,
// in words a player can act on. `anchor` is null while any start is allowed.
export function judgeWord(word, anchor, foundWords) {
  if (word.length < MIN_WORD_LEN) {
    return { ok: false, reason: `Too short — words need at least ${MIN_WORD_LEN} letters.`, loop: false };
  }
  if (!WORDS.has(word)) {
    return { ok: false, reason: `"${word}" is not in the word list.`, loop: false };
  }
  if (foundWords.has(word)) {
    return { ok: false, reason: `"${word}" was already found this round.`, loop: false };
  }
  if (anchor && word[0] !== anchor) {
    return { ok: false, reason: `The chain starts with ${anchor} — this word starts with ${word[0]}.`, loop: false };
  }
  return { ok: true, reason: '', loop: isLoopWord(word) };
}

// Price a word: letter points plus a length bonus, times the chain multiplier,
// times three when it closes the loop.
export function scoreWord(word, chain) {
  const letters = [...word].reduce((sum, ch) => sum + (LETTER_POINTS[ch] ?? 1), 0);
  const base = letters + lengthBonus(word.length);
  const multiplier = Math.min(chain, MAX_CHAIN_MULTIPLIER);
  const loop = isLoopWord(word);
  const points = base * multiplier * (loop ? LOOP_BONUS_MULTIPLIER : 1);
  return { points, base, multiplier, loop };
}
