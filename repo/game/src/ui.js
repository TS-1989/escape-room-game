// DOM rendering: message bar, inventory slots, lock chips, timer, keypad.
import { ITEMS, DIAL_SYMBOLS, openLockCount } from './state.js';

const $ = (id) => document.getElementById(id);
let messageTimer = null;

export function say(text, sticky = false) {
  const box = $('message');
  box.textContent = text;
  box.classList.remove('hidden');
  clearTimeout(messageTimer);
  if (!sticky) {
    messageTimer = setTimeout(() => box.classList.add('hidden'), 5200);
  }
}

export function renderInventory(state, onSelect) {
  const bar = $('inventory');
  bar.innerHTML = '';
  const slots = Math.max(4, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const id = state.inventory[i];
    const div = document.createElement('div');
    div.className = 'slot' + (id ? ' filled' : '') + (state.selected === id && id ? ' selected' : '');
    if (id) {
      div.innerHTML = `<span class="icon">${ITEMS[id].icon}</span><span>${i + 1}. ${ITEMS[id].name}</span>`;
      div.title = 'Click to select, then click where to use it';
      div.addEventListener('click', () => onSelect(id));
    } else {
      div.innerHTML = '<span class="icon">·</span><span>empty</span>';
    }
    bar.appendChild(div);
  }
}

export function renderLocks(state) {
  const map = { padlock: 'chip-padlock', dial: 'chip-dial', bolt: 'chip-bolt' };
  for (const [lock, chipId] of Object.entries(map)) {
    const chip = $(chipId);
    const open = state.locks[lock];
    chip.classList.toggle('open', open);
    chip.textContent = `${open ? '🔓' : '🔒'} ${lock === 'bolt' ? 'Crank bolt' : lock === 'dial' ? 'Dial lock' : 'Padlock'}`;
  }
  $('padlockLabel').textContent = state.locks.padlock ? 'padlock open!' : 'padlock';
  $('boltLabel').textContent = state.locks.bolt
    ? 'crank bolt open!'
    : state.flags.gearFitted
      ? 'crank bolt · gear fitted, needs crank'
      : 'crank bolt · gear missing';
  document.title = `The Clockmaker's Study — ${openLockCount(state)}/3 locks open`;
}

export function renderDials(state) {
  state.dials.forEach((value, i) => {
    $(`dial${i}`).textContent = DIAL_SYMBOLS[value];
  });
}

export function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function renderTimer(state) {
  $('timer').textContent = `⏱ ${formatTime(state.elapsed)}`;
}

export function showKeypad(state) {
  $('keypad').classList.remove('hidden');
  renderKeypad(state);
}

export function hideKeypad() {
  $('keypad').classList.add('hidden');
}

export function renderKeypad(state) {
  const shown = state.safeEntry.padEnd(4, '_');
  $('keypadDisplay').textContent = shown;
  $('safeDisplay').textContent = shown;
}

export function shakeKeypad() {
  const panel = $('keypad');
  panel.classList.remove('shake');
  void panel.offsetWidth;
  panel.classList.add('shake');
}

export function popElement(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove('pop');
  void el.getBBox?.();
  el.classList.add('pop');
}
