// main.js — the boot: build the board, wire the input, stage a screenshot state
// when `?shot=` asks for one, and draw the first frame. One job: start the game.

import { newGame } from './state.js';
import { buildBoard, renderAll } from './render.js';
import { onTileClick, wireInput } from './input.js';
import { applyShot, findWordOnBoard } from './shots.js';

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed') ?? '');
const seed = seedParam > 0 ? seedParam : Date.now() % 2147483647;

const game = newGame(seed);
game.onTick = () => renderAll(game);
game.onTimeUp = () => renderAll(game);

buildBoard(game, (tile) => onTileClick(game, tile, () => renderAll(game)));
wireInput(game, () => renderAll(game));

const shot = params.get('shot');
if (shot) applyShot(game, shot);
renderAll(game);

// A debug hook for automated play tests only (?debug=1): the state and the
// board solver, so a test can find a real word and drive the keyboard.
if (params.has('debug')) {
  window.wordLoopDebug = { game, findWord: (anchor) => findWordOnBoard(game, anchor) };
}
