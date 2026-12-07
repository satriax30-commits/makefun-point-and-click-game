// TIDEWICK game state: one plain object, one job — hold every flag, the
// inventory and the tide clock, and decide what an action does.
// No clock and no unseeded chance here: the tide only moves when the player acts,
// so the same clicks always give the same game.
export const TIDE_MAX = 12;
export const SCENES = ['pier', 'lighthouse', 'tidepool'];

export const ITEMS = {
  tideChart: { id: 'tideChart', name: 'Tide Chart', blurb: 'Low tide till dusk, inked in Marlowe\u2019s hand.' },
  flint: { id: 'flint', name: 'Flint Striker', blurb: 'Sparks on the third strike, every time.' },
  brassKey: { id: 'brassKey', name: 'Brass Key', blurb: 'Green with salt. Fits the lighthouse door.' },
  oilCan: { id: 'oilCan', name: 'Oil Can', blurb: 'Lamp oil, sloshing half full.' },
};

export function createGameState() {
  return {
    scene: 'pier',
    verb: 'USE',
    selectedItem: 'brassKey',
    inventory: ['tideChart', 'flint'],
    wrenX: 640,
    wrenTargetX: 640,
    walking: false,
    tide: 0,
    tideSavedOnce: false,
    keyFound: false,
    marloweTold: false,
    marloweTalks: 0,
    doorUnlocked: false,
    oilTaken: false,
    lampFilled: false,
    lampLit: false,
    crabMet: false,
    crabHelped: false,
    starfishRead: false,
    moves: 0,
    won: false,
    lost: false,
    speaker: 'Wren',
    line: 'Low tide at Tidewick. The lamp has been dark three nights — light it before the sea comes back.',
    objective: 'Find a way into the lighthouse.',
    hoveredHotspot: null,
    frame: 0,
  };
}

export function tideLeft(state) {
  return Math.max(0, TIDE_MAX - state.tide);
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function advanceTide(state) {
  state.moves += 1;
  if (state.lampLit || state.won) return;
  state.tide += 1;
  if (state.tide >= TIDE_MAX) state.lost = true;
}

export function refreshObjective(state) {
  if (state.lampLit) { state.objective = 'The lamp burns — Tidewick is safe.'; return; }
  if (state.lampFilled) { state.objective = 'Strike the flint on the lamp wick.'; return; }
  if (state.oilTaken) { state.objective = 'Pour the oil into the great lamp.'; return; }
  if (state.doorUnlocked) { state.objective = 'Step inside and find lamp oil.'; return; }
  if (state.keyFound) { state.objective = 'Unlock the lighthouse door with the brass key.'; return; }
  state.objective = 'Find a way into the lighthouse.';
}
