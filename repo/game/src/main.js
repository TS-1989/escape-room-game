// Entry point: wires the room hotspots, keypad, keyboard and overlays together.
import { freshState } from './state.js';
import { makeGame } from './puzzles.js';
import { say, renderTimer, hideKeypad, formatTime } from './ui.js';
import { play, toggleMute } from './sound.js';

let state = freshState();
let game = null;
let timerId = null;

function onSelectItem(id) {
  state.selected = state.selected === id ? null : id;
  play('click');
  game.refresh();
  if (state.selected) say('Selected. Now click where it belongs — or just click the lock; the room is forgiving.');
}

function onEscape() {
  state.escaped = true;
  clearInterval(timerId);
  play('win');
  const stars = state.hintsUsed === 0 ? '★★★' : state.hintsUsed <= 2 ? '★★☆' : '★☆☆';
  document.getElementById('winStats').textContent =
    `Out in ${formatTime(state.elapsed)} · ${state.clicks} clicks · ${state.hintsUsed} hints · ${stars}`;
  setTimeout(() => document.getElementById('winOverlay').classList.remove('hidden'), 900);
  say('All three locks open. The door swings wide — you are out!', true);
}

function startGame() {
  state = freshState();
  state.started = true;
  state.startTime = Date.now();
  game = makeGame(state, { onSelectItem, onEscape });
  document.getElementById('hot-painting').classList.remove('hidden');
  document.getElementById('safeBox').classList.add('hidden');
  document.getElementById('startOverlay').classList.add('hidden');
  document.getElementById('winOverlay').classList.add('hidden');
  hideKeypad();
  game.refresh();
  renderTimer(state);
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!state.escaped) {
      state.elapsed = Math.floor((Date.now() - state.startTime) / 1000);
      renderTimer(state);
    }
  }, 500);
  say('Three locks on the door. Search the room — start anywhere.', true);
}

function buildKeypad() {
  const keys = document.getElementById('keypadKeys');
  for (const label of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', () => game && game.pressSafeKey(label));
    keys.appendChild(btn);
  }
}

function wireHotspots() {
  document.querySelectorAll('.hotspot').forEach((el) => {
    el.addEventListener('click', (event) => {
      if (game) game.clickHotspot(el.dataset.hot, event);
    });
  });
}

function wireKeyboard() {
  document.addEventListener('keydown', (event) => {
    if (!state.started) {
      if (event.key === 'Enter' || event.key === ' ') startGame();
      return;
    }
    if (event.key === 'Escape') hideKeypad();
    else if (event.key.toLowerCase() === 'h') game.hint();
    else if (/^[0-9]$/.test(event.key)) {
      const keypadOpen = !document.getElementById('keypad').classList.contains('hidden');
      if (keypadOpen) game.pressSafeKey(event.key);
      else {
        const id = state.inventory[Number(event.key) - 1];
        if (id) onSelectItem(id);
      }
    }
  });
}

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('againBtn').addEventListener('click', startGame);
document.getElementById('hintBtn').addEventListener('click', () => game && game.hint());
document.getElementById('keypadClose').addEventListener('click', hideKeypad);
document.getElementById('soundBtn').addEventListener('click', (event) => {
  event.target.textContent = toggleMute() ? '🔇' : '🔊';
});

buildKeypad();
wireHotspots();
wireKeyboard();
game = makeGame(state, { onSelectItem, onEscape });
game.refresh();
renderTimer(state);
