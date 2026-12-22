// Puzzle logic: every hotspot in the room and how the clues chain together.
// Chain: rug -> small key -> drawer -> screwdriver + note 47;
//        shelf -> bookmark 11;  painting -> safe keypad 1147 -> brass key + gear;
//        vent (screwdriver) -> crank;  window/rug symbols -> dial lock;
//        brass key -> padlock;  gear + crank -> crank bolt. Three locks, out.
import { hasItem, giveItem, DIAL_SYMBOLS, DIAL_ANSWER, SAFE_CODE, allLocksOpen } from './state.js';
import { say, renderInventory, renderLocks, renderDials, showKeypad, hideKeypad, renderKeypad, shakeKeypad } from './ui.js';
import { play } from './sound.js';

export function makeGame(state, hooks) {
  function refresh() {
    renderInventory(state, hooks.onSelectItem);
    renderLocks(state);
    renderDials(state);
  }

  function found(id, text) {
    giveItem(state, id);
    play('pickup');
    say(text);
    refresh();
  }

  function lockOpened(which, text) {
    state.locks[which] = true;
    play('unlock');
    say(text);
    refresh();
    if (allLocksOpen(state)) hooks.onEscape();
  }

  function searchRug() {
    if (state.flags.rugSearched) return say('Only dust under the rug now. The woven pattern reads ☾ ★ ☀.');
    state.flags.rugSearched = true;
    found('smallKey', 'Under the rug: a small key! The rug pattern reads ☾ ★ ☀ — remember that order.');
  }

  function searchPlant() {
    say('A healthy fern. No key, no note — just fern.');
    play('click');
  }

  function searchWindow() {
    say('Moonlight through stained glass: ☾ moon, ★ star, ☀ sun, left to right.');
    play('click');
  }

  function searchClock() {
    say('The clock stopped at 11:47. Eleven… forty-seven. Two numbers, split apart.');
    play('click');
  }

  function searchShelf() {
    if (state.flags.shelfSearched) return say('Rows of horology books. The bookmark is already in your pocket.');
    state.flags.shelfSearched = true;
    found('noteShelf', 'A bookmark slips out: “11”. First the shelf, the painting said…');
  }

  function searchDesk() {
    if (state.flags.drawerOpen) return say('The drawer is open and empty now.');
    if (!hasItem(state, 'smallKey')) {
      play('denied');
      return say('The desk drawer is locked. A small keyhole — a small key would fit.');
    }
    state.flags.drawerOpen = true;
    giveItem(state, 'screwdriver');
    found('noteDesk', 'The small key turns! Inside: a screwdriver and a torn note — “47”.');
  }

  function searchPainting() {
    if (state.flags.safeOpen) return say('The safe stands open and empty behind the painting.');
    if (!state.flags.paintingMoved) {
      state.flags.paintingMoved = true;
      document.getElementById('hot-painting').classList.add('hidden');
      document.getElementById('safeBox').classList.remove('hidden');
      play('click');
      say('The painting swings aside — a wall safe with a 4-digit keypad!');
    }
    state.safeEntry = '';
    showKeypad(state);
  }

  function pressSafeKey(digit) {
    if (state.flags.safeOpen) return;
    if (digit === 'C') state.safeEntry = '';
    else if (digit === '⌫') state.safeEntry = state.safeEntry.slice(0, -1);
    else if (state.safeEntry.length < 4) state.safeEntry += digit;
    play('dial');
    renderKeypad(state);
    if (state.safeEntry.length === 4) {
      if (state.safeEntry === SAFE_CODE) {
        state.flags.safeOpen = true;
        hideKeypad();
        giveItem(state, 'brassKey');
        found('gear', 'Click! 1147 — shelf first, then desk. Inside: a brass key and a brass gear!');
      } else {
        play('denied');
        shakeKeypad();
        say('Buzz. Wrong code. Two numbers, in the order the painting gave…');
        state.safeEntry = '';
        setTimeout(() => renderKeypad(state), 450);
      }
    }
  }

  function searchVent() {
    if (state.flags.ventOpen) return say('The vent hangs open. Nothing else hides in the duct.');
    if (!hasItem(state, 'screwdriver')) {
      play('denied');
      return say('A vent, screwed shut at four corners. You need a screwdriver.');
    }
    state.flags.ventOpen = true;
    found('crank', 'Four screws out — behind the vent grille: a crank handle!');
  }

  function tryPadlock() {
    if (state.locks.padlock) return say('The padlock hangs open.');
    if (!hasItem(state, 'brassKey')) {
      play('denied');
      return say('A heavy brass padlock. Its key must be somewhere in this room.');
    }
    lockOpened('padlock', 'The brass key turns with a deep clunk. Padlock open — two locks to go!');
  }

  function turnDial(index) {
    if (state.locks.dial) return say('The dial lock is already open.');
    state.dials[index] = (state.dials[index] + 1) % DIAL_SYMBOLS.length;
    play('dial');
    renderDials(state);
    const shown = state.dials.map((v) => DIAL_SYMBOLS[v]);
    if (shown.join('') === DIAL_ANSWER.join('')) {
      lockOpened('dial', '☾ ★ ☀ — moon, star, sun, like the window glass. Dial lock open!');
    } else {
      say(`Dials read ${shown.join(' ')}. Something in the room shows the right order…`);
    }
  }

  function tryBolt() {
    if (state.locks.bolt) return say('The crank bolt is drawn back.');
    if (!state.flags.gearFitted && !hasItem(state, 'gear')) {
      play('denied');
      return say('A crank bolt with an empty gear socket. It cannot move without a gear.');
    }
    if (!state.flags.gearFitted) {
      state.flags.gearFitted = true;
      play('click');
      refresh();
      return say('The brass gear seats into the socket. Now it needs a crank handle to turn.');
    }
    if (!state.flags.crankFitted && !hasItem(state, 'crank')) {
      play('denied');
      return say('Gear fitted, but nothing to turn it with. A crank handle, somewhere…');
    }
    state.flags.crankFitted = true;
    refresh();
    const wheel = document.getElementById('crankWheel');
    wheel.classList.remove('spin');
    void wheel.getBBox();
    wheel.classList.add('spin');
    lockOpened('bolt', 'Crank on, gear turning, bolt grinding back. The crank bolt is open!');
  }

  const handlers = {
    rug: searchRug,
    plant: searchPlant,
    window: searchWindow,
    clock: searchClock,
    shelf: searchShelf,
    desk: searchDesk,
    painting: searchPainting,
    vent: searchVent,
    padlock: tryPadlock,
    bolt: tryBolt,
  };

  function clickHotspot(name, event) {
    if (!state.started || state.escaped) return;
    state.clicks++;
    if (name === 'dial') {
      const rect = document.getElementById('hot-dial').getBoundingClientRect();
      const third = Math.min(2, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * 3)));
      return turnDial(third);
    }
    const handler = handlers[name];
    if (handler) handler();
  }

  function hint() {
    state.hintsUsed++;
    play('click');
    if (!state.flags.rugSearched) return say('Hint: search low. Something flat hides something small.');
    if (!state.flags.drawerOpen) return say('Hint: the small key fits the desk drawer.');
    if (!state.flags.shelfSearched) return say('Hint: one number is in the bookshelf, the painting says shelf first.');
    if (!state.flags.safeOpen) return say('Hint: behind the painting, a safe. Shelf number, then desk number.');
    if (!state.flags.ventOpen) return say('Hint: the screwdriver opens more than drawers. Look up, at the vent.');
    if (!state.locks.padlock) return say('Hint: brass key, brass padlock. They were made for each other.');
    if (!state.locks.dial) return say('Hint: the window glass and the rug agree: moon, star, sun.');
    if (!state.locks.bolt) return say('Hint: gear into the socket, crank onto the gear, then turn.');
    return say('Hint: all three locks are open. Walk out!');
  }

  return { clickHotspot, pressSafeKey, hint, refresh };
}
