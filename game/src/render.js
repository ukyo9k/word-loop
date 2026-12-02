// render.js — draws the game state into the DOM: the tile grid, the HUD, the word
// history and the two overlays. One job: turn state into pixels, never change it.

import { GRID_SIZE, LETTER_POINTS, ROUND_SECONDS } from './config.js';
import { currentWord } from './state.js';

const $ = (id) => document.getElementById(id);

// Build the 25 tile buttons once; clicks go back to main.js through `onPick`.
export function buildBoard(game, onPick) {
  const grid = $('grid');
  grid.innerHTML = '';
  for (const tile of game.tiles) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile';
    btn.dataset.id = String(tile.id);
    btn.setAttribute('role', 'gridcell');
    btn.addEventListener('click', () => onPick(tile));
    grid.appendChild(btn);
  }
}

// Redraw everything from the current state.
export function renderAll(game) {
  renderTiles(game);
  renderHud(game);
  renderTimer(game);
  renderHistory(game);
  $('start-screen').classList.toggle('hidden', game.screen !== 'start');
  $('end-screen').classList.toggle('hidden', game.screen !== 'end');
  if (game.screen === 'end') renderEnd(game);
}

function renderTiles(game) {
  const pathIds = new Map(game.path.map((t, i) => [t.id, i + 1]));
  for (const btn of $('grid').children) {
    const tile = game.tiles.find((t) => t.id === Number(btn.dataset.id));
    const order = pathIds.get(tile.id);
    btn.classList.toggle('picked', order !== undefined);
    btn.classList.toggle('anchor', game.anchor !== null && tile.letter === game.anchor && game.screen === 'play');
    btn.classList.toggle(
      'cursor',
      game.screen === 'play' && game.cursor.row === tile.row && game.cursor.col === tile.col,
    );
    btn.setAttribute('aria-label', `Letter ${tile.letter}, row ${tile.row + 1}, column ${tile.col + 1}`);
    btn.innerHTML =
      `<span class="ord">${order !== undefined ? order : ''}</span>${tile.letter}` +
      `<span class="pts">${LETTER_POINTS[tile.letter] ?? 1}</span>`;
  }
}

function renderHud(game) {
  $('score').textContent = String(game.score);
  $('chain').innerHTML = `&times;${Math.max(1, game.chain)}`;
  const anchorCard = $('anchor-card');
  if (game.screen === 'play' && game.anchor) {
    anchorCard.className = 'anchor set';
    anchorCard.innerHTML = `ANCHOR &mdash; next word starts with <span class="big">${game.anchor}</span>`;
  } else if (game.screen === 'play') {
    anchorCard.className = 'anchor free';
    anchorCard.textContent = 'FREE START — any letter goes';
  } else {
    anchorCard.className = 'anchor';
    anchorCard.textContent = 'Anchor: the last letter of your last word';
  }
  const word = currentWord(game);
  const current = $('current-word');
  if (word) {
    current.classList.remove('empty');
    current.textContent = word;
  } else {
    current.classList.add('empty');
    current.innerHTML = '&nbsp;';
  }
  const feedback = $('feedback');
  feedback.textContent = game.feedback;
  feedback.className = `feedback ${game.feedbackKind}`;
  $('found-count').textContent = String(game.wordsFound.length);
  $('status').textContent =
    game.screen === 'play'
      ? `Score ${game.score}, ${game.secondsLeft} seconds left. ${game.feedback}`
      : '';
}

function renderTimer(game) {
  const seconds = Math.max(0, game.secondsLeft);
  $('timer-text').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  $('timer-fill').style.width = `${(seconds / ROUND_SECONDS) * 100}%`;
  $('timer').classList.toggle('low', seconds <= 10 && game.screen === 'play');
}

function historyItem(entry) {
  const li = document.createElement('li');
  if (entry.loop) li.className = 'loop';
  li.innerHTML = `<span>${entry.word}${entry.loop ? ' <span class="tag">LOOP &times;3</span>' : ''}</span>` +
    `<span class="pts">+${entry.points}</span>`;
  return li;
}

function renderHistory(game) {
  const list = $('history');
  list.innerHTML = '';
  if (game.wordsFound.length === 0) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = 'No words yet — spell your first one.';
    list.appendChild(li);
    return;
  }
  for (const entry of game.wordsFound) list.appendChild(historyItem(entry));
}

function renderEnd(game) {
  $('final-score').textContent = String(game.score);
  $('end-title').textContent = game.score > 0 ? 'Round over — nice looping!' : 'Round over';
  $('stat-words').textContent = String(game.stats.wordsPlayed);
  $('stat-longest').textContent = game.stats.longestWord || '—';
  $('stat-chain').textContent = `×${game.stats.bestChain}`;
  $('stat-loops').textContent = String(game.stats.loopsClosed);
  const list = $('end-history');
  list.innerHTML = '';
  if (game.wordsFound.length === 0) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = 'No words this round — try again!';
    list.appendChild(li);
    return;
  }
  for (const entry of [...game.wordsFound].reverse()) list.appendChild(historyItem(entry));
}
