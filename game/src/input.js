// input.js — mouse and keyboard play: click tiles, move the cursor with arrows,
// Space picks a letter, Enter submits, Backspace undoes, Esc clears. One job:
// turn key presses and clicks into state moves, then ask for a redraw.

import {
  clearPath,
  cursorTile,
  moveCursor,
  pickTile,
  startRound,
  submitWord,
  undoLastPick,
} from './state.js';

// Wire the buttons and the keyboard. `redraw` is called after every move.
export function wireInput(game, redraw) {
  document.getElementById('start-btn').addEventListener('click', () => {
    startRound(game);
    redraw();
  });
  document.getElementById('again-btn').addEventListener('click', () => {
    startRound(game);
    redraw();
  });
  document.getElementById('submit-btn').addEventListener('click', () => {
    submitWord(game);
    redraw();
  });
  document.getElementById('clear-btn').addEventListener('click', () => {
    clearPath(game);
    redraw();
  });
  document.addEventListener('keydown', (event) => {
    if (game.screen === 'start' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startRound(game);
      redraw();
      return;
    }
    if (game.screen === 'end' && event.key === 'Enter') {
      startRound(game);
      redraw();
      return;
    }
    if (game.screen !== 'play') return;
    switch (event.key) {
      case 'ArrowUp': event.preventDefault(); moveCursor(game, -1, 0); break;
      case 'ArrowDown': event.preventDefault(); moveCursor(game, 1, 0); break;
      case 'ArrowLeft': event.preventDefault(); moveCursor(game, 0, -1); break;
      case 'ArrowRight': event.preventDefault(); moveCursor(game, 0, 1); break;
      case ' ':
        event.preventDefault();
        pickTile(game, cursorTile(game));
        break;
      case 'Enter':
        event.preventDefault();
        submitWord(game);
        break;
      case 'Backspace':
        event.preventDefault();
        undoLastPick(game);
        break;
      case 'Escape':
        event.preventDefault();
        clearPath(game);
        break;
      default:
        return;
    }
    redraw();
  });
}

// A tile click from the board: pick it (or rewind to it) and redraw.
export function onTileClick(game, tile, redraw) {
  if (pickTile(game, tile)) redraw();
}
