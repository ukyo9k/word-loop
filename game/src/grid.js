// grid.js — the 5x5 board of letter tiles: build it, refill used tiles, and answer
// "are these two tiles neighbours?". One job: the board's shape and letters.

import { GRID_SIZE, LETTER_BAG } from './config.js';
import { pickFromBag } from './random.js';

// A tile is { row, col, letter, id }: id stays put when the letter is refilled,
// so the board can animate a tile changing without losing its place.
export function newGrid(rng) {
  const tiles = [];
  let id = 0;
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      tiles.push({ row, col, letter: pickFromBag(rng, LETTER_BAG), id: id++ });
    }
  }
  return tiles;
}

export function tileAt(tiles, row, col) {
  return tiles.find((t) => t.row === row && t.col === col);
}

// Tiles touch when they are next to each other in any direction, diagonals included.
export function areNeighbours(a, b) {
  const dr = Math.abs(a.row - b.row);
  const dc = Math.abs(a.col - b.col);
  return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
}

// A path is legal when every step moves to a neighbouring, not-yet-used tile.
export function pathIsLegal(path) {
  const seen = new Set();
  for (let i = 0; i < path.length; i++) {
    if (seen.has(path[i].id)) return false;
    seen.add(path[i].id);
    if (i > 0 && !areNeighbours(path[i - 1], path[i])) return false;
  }
  return true;
}

// Deal fresh letters onto the used tiles. When `mustInclude` names a letter, one
// of the refilled tiles is forced to carry it, so the anchor can always be played.
export function refillTiles(rng, tiles, usedIds, mustInclude) {
  const used = tiles.filter((t) => usedIds.has(t.id));
  let forced = false;
  for (const tile of used) {
    if (mustInclude && !forced) {
      tile.letter = mustInclude;
      forced = true;
    } else {
      tile.letter = pickFromBag(rng, LETTER_BAG);
    }
  }
  // If the anchor letter vanished from the board some other way, plant it on a
  // random tile so the next word is never impossible.
  if (mustInclude && !tiles.some((t) => t.letter === mustInclude)) {
    const spot = tiles[Math.floor(rng() * tiles.length)];
    spot.letter = mustInclude;
  }
  return tiles;
}
