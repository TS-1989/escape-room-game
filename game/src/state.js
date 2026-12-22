// Game state for The Clockmaker's Study: inventory, locks, puzzle flags.

export const ITEMS = {
  smallKey:   { icon: '🗝️', name: 'Small key' },
  screwdriver:{ icon: '🪛', name: 'Screwdriver' },
  noteDesk:   { icon: '📝', name: 'Note: “47”' },
  noteShelf:  { icon: '📖', name: 'Bookmark: “11”' },
  brassKey:   { icon: '🔑', name: 'Brass key' },
  gear:       { icon: '⚙️', name: 'Brass gear' },
  crank:      { icon: '🎛️', name: 'Crank handle' },
};

export const DIAL_SYMBOLS = ['☀', '☾', '★'];
export const DIAL_ANSWER = ['☾', '★', '☀']; // moon, star, sun — window glass & rug
export const SAFE_CODE = '1147';             // shelf note 11, then desk note 47

export function freshState() {
  return {
    started: false,
    escaped: false,
    startTime: 0,
    elapsed: 0,
    hintsUsed: 0,
    clicks: 0,
    inventory: [],
    selected: null,
    flags: {
      rugSearched: false,
      drawerOpen: false,
      shelfSearched: false,
      paintingMoved: false,
      safeOpen: false,
      ventOpen: false,
      gearFitted: false,
      crankFitted: false,
    },
    locks: { padlock: false, dial: false, bolt: false },
    dials: [0, 2, 1], // indexes into DIAL_SYMBOLS, starts wrong on purpose
    safeEntry: '',
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function openLockCount(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function allLocksOpen(state) {
  return openLockCount(state) === 3;
}
