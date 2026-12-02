// config.js — the numbers that tune Word Loop: grid size, round length, scoring.
// One job: hold the constants every other module reads, so a tweak lives in one place.

export const GRID_SIZE = 5;
export const MIN_WORD_LEN = 3;
export const ROUND_SECONDS = 90;
export const MAX_CHAIN_MULTIPLIER = 8;
export const LOOP_BONUS_MULTIPLIER = 3;

// Letter points, Scrabble-style: common letters are cheap, rare ones pay.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// Length bonus on top of the letter points, before the multipliers.
export function lengthBonus(wordLength) {
  if (wordLength >= 8) return 20;
  if (wordLength >= 7) return 15;
  if (wordLength >= 6) return 10;
  if (wordLength >= 5) return 5;
  if (wordLength >= 4) return 2;
  return 0;
}

// How often each letter shows up when a tile is drawn: a bag of letters weighted
// toward vowels and common consonants, so the grid almost always holds a word.
export const LETTER_BAG =
  'EEEEEEEEEEEE' + // 12
  'AAAAAAAAA' + // 9
  'IIIIIIIII' + // 9
  'OOOOOOOO' + // 8
  'NNNNNN' + // 6
  'RRRRRR' + // 6
  'TTTTTT' + // 6
  'LLLL' + // 4
  'SSSS' + // 4
  'UUUU' + // 4
  'DDDD' + // 4
  'GGG' + // 3
  'BBB' + // 3
  'CCC' + // 3
  'MMM' + // 3
  'PPP' + // 3
  'FF' + // 2
  'HH' + // 2
  'VV' + // 2
  'WW' + // 2
  'YY' + // 2
  'KK' + // 2
  'JXQZ'; // 1 each
