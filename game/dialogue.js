// TIDEWICK dialogue: every line the game can say, and the NPC memory that
// picks which one. Old Marlowe remembers whether you found his key, whether
// you told him, and whether the lamp burns — he never repeats his first line.
import { addItem, advanceTide, refreshObjective } from './state.js';

function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
}

// Marlowe's greeting depends on what he remembers about you — and on how
// far the job has got. He never tells you to open a door that is already open.
export function marloweGreeting(state) {
  if (state.lampLit) return 'There she burns! I knew it the moment you handed me that key — you\u2019re a keeper now, Wren.';
  if (state.marloweTalks >= 1) return 'The door, Wren. The key fits the door. Go on — the tide won\u2019t wait for old men.';
  if (state.doorUnlocked) return 'The door stands open — and you still came back to tell an old man. That was my key, and you found it. Now go light her.';
  if (state.keyFound) return 'That glint in your hand — my brass key! I lost it chasing a gull. Keep it, the door needs it more than I do.';
  return 'You\u2019re Wren, the new keeper? The lamp\u2019s been dark three nights. Mind the tide — it comes back faster than gossip.';
}

export function talkToMarlowe(state) {
  const line = marloweGreeting(state);
  state.marloweTalks += 1;
  if (state.keyFound && !state.marloweTold) state.marloweTold = true;
  say(state, 'Old Marlowe', line);
  advanceTide(state);
  refreshObjective(state);
}

// The crab is the game's second memory: it remembers being greeted, and
// once — only once — it holds the tide back for a polite keeper.
export function talkToCrab(state) {
  if (!state.crabMet) {
    state.crabMet = true;
    say(state, 'Old Crab', 'Click. (The crab raises one claw at the lighthouse, then at the sea. It is clearly giving orders.)');
  } else if (!state.crabHelped) {
    state.crabHelped = true;
    state.tide = Math.max(0, state.tide - 2);
    say(state, 'Old Crab', 'Click-click. (The crab stamps twice and the pools hold still — low tide lingers a little longer for you.)');
  } else {
    say(state, 'Old Crab', 'Click. (The crab is done talking. It has tidepools to run.)');
  }
  state.moves += 1;
  refreshObjective(state);
}

// One action: a verb on a hotspot. Returns nothing; it writes the dialogue
// line, moves the tide, and flips the flags the story runs on.
export function applyAction(state, hotspotId) {
  const verb = state.verb;
  const has = (itemId) => state.inventory.includes(itemId);

  if (state.scene === 'pier') {
    if (hotspotId === 'marlowe') {
      if (verb === 'TALK') { talkToMarlowe(state); return; }
      if (verb === 'LOOK') { say(state, 'Wren', 'Marlowe, eighty winters old, blue coat, flat cap, leaning on a stick older than me.'); }
      else { say(state, 'Wren', 'I can\u2019t pick Marlowe up. He\u2019d object. Loudly.'); }
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'loosePlank') {
      if (!state.keyFound) {
        if (verb === 'USE') {
          state.keyFound = true;
          addItem(state, 'brassKey');
          state.selectedItem = 'brassKey';
          say(state, 'Wren', 'Under the loose plank — Marlowe\u2019s brass key, green with salt. The lighthouse door has a brass lock.');
        } else if (verb === 'LOOK') { say(state, 'Wren', 'One plank sits higher than the rest. Something glints underneath it.'); }
        else { say(state, 'Wren', 'The plank doesn\u2019t want a chat. It wants lifting.'); }
      } else if (verb === 'LOOK') { say(state, 'Wren', 'The plank lies flat now. The key is in my pocket, where it belongs.'); }
      else { say(state, 'Wren', 'Nothing left under the plank but damp wood and one smug gull.'); }
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'crates') {
      if (verb === 'LOOK') say(state, 'Wren', 'Fish crates, stamped TIDEWICK HARBOUR. Yesterday\u2019s catch, today\u2019s smell.');
      else if (verb === 'USE') say(state, 'Wren', 'I pry a crate open: ice, scales, and a fish that judges me. No key in here.');
      else say(state, 'Wren', 'The crates say nothing. Fish are terrible conversationalists.');
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'lighthouseDoor') {
      if (verb === 'USE') {
        if (state.doorUnlocked) { say(state, 'Wren', 'The door stands open. The lamp room is up the stair.'); }
        else if (has('brassKey')) {
          state.doorUnlocked = true;
          say(state, 'Wren', 'The brass key turns with a salt-crusted clunk. The lighthouse door swings open — cold air, oil, and stairs.');
        } else { say(state, 'Wren', 'Locked. The brass lock is green with salt, and my pockets hold no key.'); }
      } else if (verb === 'LOOK') { say(state, 'Wren', 'A round-topped door of tar-black wood, brass lock, and a lamp carved above it. Home, for the next hour.'); }
      else { say(state, 'Wren', 'I knock. The lighthouse does not answer. It never does.'); }
      advanceTide(state); refreshObjective(state); return;
    }
  }

  if (state.scene === 'lighthouse') {
    if (hotspotId === 'greatLamp') {
      if (verb === 'USE') {
        if (state.lampLit) { say(state, 'Wren', 'The lamp burns steady. Tidewick glows again.'); }
        else if (state.lampFilled) {
          state.lampLit = true;
          state.won = true;
          state.selectedItem = 'flint';
          say(state, 'Wren', 'The flint sparks — the wick catches — the great lamp BLOOMS. Light pours over Tidewick like sunrise.');
        } else if (has('oilCan')) { say(state, 'Wren', 'The wick is dry as old rope. Pour the oil in first, then strike the flint.'); }
        else { say(state, 'Wren', 'The great lamp, dark and dry. It needs oil before any spark will matter.'); }
      } else if (verb === 'LOOK') { say(state, 'Wren', 'The great lamp: brass, glass, and a wick thick as my thumb. When it burns, ships see Tidewick for twenty miles.'); }
      else { say(state, 'Wren', 'I tell the lamp my plan. The lamp listens. Lamps are good that way.'); }
      if (!state.won) advanceTide(state);
      refreshObjective(state); return;
    }
    if (hotspotId === 'oilShelf') {
      if (!state.oilTaken) {
        if (verb === 'USE') {
          state.oilTaken = true;
          addItem(state, 'oilCan');
          state.selectedItem = 'oilCan';
          say(state, 'Wren', 'One oil can, half full and heavy. Lamp oil — the lamp upstairs is thirsty.');
        } else if (verb === 'LOOK') { say(state, 'Wren', 'A shelf of oil cans, rags, and spare wicks. One can still sloshes.'); }
        else { say(state, 'Wren', 'The shelf keeps its own counsel. The oil can, though, is coming with me.'); }
      } else if (verb === 'LOOK') { say(state, 'Wren', 'Empty shelf, one rag, and the smell of lamp oil. I have what I came for.'); }
      else { say(state, 'Wren', 'Nothing left to take. The lamp is waiting upstairs.'); }
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'logbook') {
      if (verb === 'LOOK' || verb === 'USE') say(state, 'Keeper\u2019s Logbook', '\u201cDay 41: lamp dark. Day 42: lamp dark. Day 43: new keeper arrives. About time.\u201d — Marlowe wrote that yesterday.');
      else say(state, 'Wren', 'The logbook has heard enough keepers talk. It prefers to be read.');
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'stairWindow') {
      if (verb === 'LOOK') say(state, 'Wren', 'Through the stair window the sea is already creeping back over the sand. Hurry, Wren.');
      else say(state, 'Wren', 'The window shows the tide, the town, and one very small keeper in a hurry.');
      advanceTide(state); refreshObjective(state); return;
    }
  }

  if (state.scene === 'tidepool') {
    if (hotspotId === 'crab') {
      if (verb === 'TALK') { talkToCrab(state); return; }
      if (verb === 'LOOK') say(state, 'Wren', 'An old crab, one claw bigger than the other, guarding this pool like it pays rent.');
      else say(state, 'Wren', 'I offer the crab my tide chart. It waves a claw: no. It wants conversation, not paperwork.');
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'starfishPool') {
      if (verb === 'LOOK' || verb === 'USE') {
        state.starfishRead = true;
        say(state, 'Wren', 'Five starfish, all five arms pointing at the lighthouse. Even the tidepools know where the light belongs.');
      } else { say(state, 'Wren', 'The starfish say nothing. They are pointing, though. Always pointing at the lamp.'); }
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'shellBed') {
      if (verb === 'LOOK') say(state, 'Wren', 'Shells in every colour the sea owns. Marlowe says each one is a letter someone never sent.');
      else say(state, 'Wren', 'I pocket nothing. The shells stay — the lamp won\u2019t light itself.');
      advanceTide(state); refreshObjective(state); return;
    }
    if (hotspotId === 'bucket') {
      if (verb === 'USE') say(state, 'Wren', 'A tin bucket, seawater and one surprised shrimp. I pour it back — the lamp needs oil, not seawater.');
      else if (verb === 'LOOK') say(state, 'Wren', 'A dented tin bucket. Someone left it here at low tide and never came back for it.');
      else say(state, 'Wren', 'The bucket has no opinions. The shrimp inside has several.');
      advanceTide(state); refreshObjective(state); return;
    }
  }
}

// Using an inventory item on a hotspot: the oil can only works on the lamp.
export function useSelectedItemOn(state, hotspotId) {
  if (state.scene === 'lighthouse' && hotspotId === 'greatLamp' && state.selectedItem === 'oilCan' && state.oilTaken && !state.lampFilled) {
    state.lampFilled = true;
    state.selectedItem = 'flint';
    say(state, 'Wren', 'Oil glugs into the lamp\u2019s belly. The wick darkens, drinks, and waits for a spark.');
    advanceTide(state);
    refreshObjective(state);
    return true;
  }
  return false;
}
