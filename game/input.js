// TIDEWICK input: mouse hover with a verb cursor, click to walk-then-act,
// keyboard verbs (1/2/3), Tab to cycle hotspots, Enter to use the focused one,
// and arrow keys to walk between scenes. Walking and using happen in one
// click — the answer never waits for a second tap.
import { findHotspot, hotspotsFor, sceneToLeftOf, sceneToRightOf } from './scenes.js';
import { applyAction, useSelectedItemOn } from './dialogue.js';
import { refreshObjective } from './state.js';

const WALK_SPEED = 9;

export function createInput(game, canvas, stage) {
  const input = { focusIndex: 0 };

  function setVerb(verb) {
    game.state.verb = verb;
    game.refreshChrome();
  }

  function cursorLabel() {
    const spot = game.state.hoveredHotspot;
    if (!spot) return game.state.verb + ' — click a glowing spot';
    return game.state.verb + ' ' + spot.label;
  }

  function walkThenAct(spot) {
    const state = game.state;
    state.wrenTargetX = spot.walkX;
    state.walking = true;
    state.pendingAction = spot.id;
    game.refreshChrome();
  }

  function finishWalk() {
    const state = game.state;
    state.walking = false;
    const spotId = state.pendingAction;
    state.pendingAction = null;
    if (!spotId) return;
    if (state.verb === 'USE' && useSelectedItemOn(state, spotId)) {
      game.afterAction();
      return;
    }
    applyAction(state, spotId);
    game.afterAction();
  }

  // The animation tick: advance the walk, then act the moment Wren arrives.
  function tick() {
    const state = game.state;
    if (!state.walking) return;
    const dx = state.wrenTargetX - state.wrenX;
    if (Math.abs(dx) <= WALK_SPEED) {
      state.wrenX = state.wrenTargetX;
      finishWalk();
    } else {
      state.wrenX += Math.sign(dx) * WALK_SPEED;
    }
  }

  function rebuildHotspotButtons() {
    const layer = document.getElementById('hotspots');
    layer.innerHTML = '';
    const spots = hotspotsFor(game.state.scene);
    input.focusIndex = Math.min(input.focusIndex, Math.max(0, spots.length - 1));
    spots.forEach((spot, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hotspot';
      button.style.left = spot.x + 'px';
      button.style.top = spot.y + 'px';
      button.style.width = spot.w + 'px';
      button.style.height = spot.h + 'px';
      button.setAttribute('aria-label', spot.label);
      button.innerHTML = '<span class="hotspot-label">' + spot.label + '</span>';
      button.addEventListener('mouseenter', () => {
        game.state.hoveredHotspot = spot;
        game.refreshChrome();
      });
      button.addEventListener('mouseleave', () => {
        if (game.state.hoveredHotspot === spot) game.state.hoveredHotspot = null;
        game.refreshChrome();
      });
      button.addEventListener('click', () => walkThenAct(spot));
      button.addEventListener('focus', () => { input.focusIndex = index; });
      layer.appendChild(button);
    });
  }

  function goScene(nextScene) {
    if (!nextScene) return;
    const state = game.state;
    if (nextScene === 'lighthouse' && !state.doorUnlocked && state.scene === 'pier') {
      state.speaker = 'Wren';
      state.line = 'The lighthouse door is locked. The brass key has to be somewhere on this pier.';
      game.refreshChrome();
      return;
    }
    state.scene = nextScene;
    state.hoveredHotspot = null;
    state.wrenX = nextScene === 'lighthouse' ? 560 : nextScene === 'tidepool' ? 880 : 180;
    state.wrenTargetX = state.wrenX;
    if (nextScene === 'tidepool') {
      state.speaker = 'Wren';
      state.line = 'The tidepools — starfish, shells, and one very old crab who runs this beach.';
    } else if (nextScene === 'lighthouse') {
      state.speaker = 'Wren';
      state.line = 'Inside at last. Cold stone, oil, and the great lamp waiting upstairs in the dark.';
    } else {
      state.speaker = 'Wren';
      state.line = 'Back on the pier. The lighthouse stands at the end of the boards, waiting.';
    }
    rebuildHotspotButtons();
    game.refreshChrome();
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === '1') setVerb('LOOK');
    else if (event.key === '2') setVerb('TALK');
    else if (event.key === '3') setVerb('USE');
    else if (event.key === 'Tab') {
      const spots = hotspotsFor(game.state.scene);
      if (spots.length === 0) return;
      event.preventDefault();
      input.focusIndex = (input.focusIndex + (event.shiftKey ? spots.length - 1 : 1)) % spots.length;
      const buttons = document.querySelectorAll('#hotspots .hotspot');
      if (buttons[input.focusIndex]) buttons[input.focusIndex].focus();
    } else if (event.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('hotspot')) {
      // The button's own click handles it.
    } else if (event.key === 'ArrowLeft') goScene(sceneToLeftOf(game.state.scene));
    else if (event.key === 'ArrowRight') goScene(sceneToRightOf(game.state.scene));
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    const spot = hotspotsFor(game.state.scene).find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) ?? null;
    if (spot !== game.state.hoveredHotspot) {
      game.state.hoveredHotspot = spot;
      game.refreshChrome();
    }
    const cursor = document.getElementById('cursor-label');
    cursor.style.left = (event.clientX - rect.left + 14) + 'px';
    cursor.style.top = (event.clientY - rect.top + 14) + 'px';
    cursor.textContent = cursorLabel();
    cursor.classList.add('cursor-on');
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => {
    document.getElementById('cursor-label').classList.remove('cursor-on');
    game.state.hoveredHotspot = null;
    game.refreshChrome();
  });

  document.getElementById('nav-left').addEventListener('click', () => goScene(sceneToLeftOf(game.state.scene)));
  document.getElementById('nav-right').addEventListener('click', () => goScene(sceneToRightOf(game.state.scene)));
  document.querySelectorAll('.verb-button').forEach((button) => {
    button.addEventListener('click', () => setVerb(button.dataset.verb));
  });
  document.getElementById('restart-button').addEventListener('click', () => game.restart());

  return { tick, rebuildHotspotButtons, goScene, setVerb, cursorLabel, findHotspot };
}
