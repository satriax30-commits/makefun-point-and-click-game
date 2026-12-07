// TIDEWICK screenshot staging: put the real game into the four states the
// screenshots show, using the real flags, inventory and dialogue — then the
// renderer paints them exactly as play would. The Playwright shoot script
// reaches the same states by real clicks; this module is the deterministic
// fallback (?shot=cover|interior|memory|finale) and the repeatability check.
import { marloweGreeting } from './dialogue.js';

function giveAll(state) {
  state.inventory = ['tideChart', 'flint', 'brassKey', 'oilCan'];
}

export function stageShot(name, game) {
  const state = game.state;
  if (name === 'interior') {
    state.scene = 'lighthouse';
    state.keyFound = true;
    state.marloweTold = true;
    state.doorUnlocked = true;
    state.oilTaken = true;
    giveAll(state);
    state.selectedItem = 'oilCan';
    state.wrenX = 640;
    state.wrenTargetX = 640;
    state.tide = 6;
    state.speaker = 'Wren';
    state.line = 'One oil can, half full and heavy. The great lamp upstairs is thirsty — pour it in, then strike the flint.';
    state.objective = 'Pour the oil into the great lamp.';
    state.hoveredHotspot = { id: 'greatLamp', label: 'The Great Lamp' };
  } else if (name === 'memory') {
    state.scene = 'pier';
    state.keyFound = true;
    state.marloweTold = true;
    state.marloweTalks = 1;
    state.doorUnlocked = true;
    giveAll(state);
    state.selectedItem = 'brassKey';
    state.wrenX = 330;
    state.wrenTargetX = 330;
    state.tide = 3;
    state.speaker = 'Old Marlowe';
    state.line = marloweGreeting(state);
    state.objective = 'Pour the oil into the great lamp.';
    state.hoveredHotspot = { id: 'marlowe', label: 'Old Marlowe' };
  } else if (name === 'finale') {
    state.scene = 'lighthouse';
    state.keyFound = true;
    state.marloweTold = true;
    state.doorUnlocked = true;
    state.oilTaken = true;
    state.lampFilled = true;
    state.lampLit = true;
    state.won = true;
    giveAll(state);
    state.selectedItem = 'flint';
    state.wrenX = 640;
    state.wrenTargetX = 640;
    state.tide = 9;
    state.speaker = 'Wren';
    state.line = 'The flint sparks — the wick catches — the great lamp BLOOMS. Light pours over Tidewick like sunrise.';
    state.objective = 'The lamp burns — Tidewick is safe.';
    state.hoveredHotspot = { id: 'greatLamp', label: 'The Great Lamp' };
  } else {
    // cover
    state.scene = 'pier';
    state.keyFound = true;
    state.marloweTold = false;
    state.marloweTalks = 0;
    state.doorUnlocked = true;
    giveAll(state);
    state.selectedItem = 'brassKey';
    state.wrenX = 615;
    state.wrenTargetX = 615;
    state.tide = 4;
    state.speaker = 'Old Marlowe';
    state.line = marloweGreeting(state);
    state.objective = 'Pour the oil into the great lamp.';
    state.hoveredHotspot = { id: 'loosePlank', label: 'Loose Plank' };
  }
  game.refreshChrome();
  game.paint();
  window.__shotReady = true;
}
