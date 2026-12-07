// TIDEWICK boot and loop: wire the canvas, the dialogue box, the inventory
// strip and the input together, and repaint every frame. The game runs on
// fixed 60 Hz ticks; the tide never moves on its own, only on player actions.
import { createGameState, refreshObjective, tideLeft } from './state.js';
import { SCENE_META } from './scenes.js';
import { renderInventoryStrip } from './inventory.js';
import { paintScene } from './render.js';
import { createInput } from './input.js';
import { playBeep, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');

const game = {
  state: createGameState(),
  input: null,
  paint() {
    paintScene(ctx, this.state);
  },
  refreshChrome() {
    const state = this.state;
    document.getElementById('scene-title').textContent = SCENE_META[state.scene].title;
    document.getElementById('objective').textContent = 'Goal: ' + state.objective;
    document.getElementById('tide-fill').style.width = ((state.tide / 12) * 100).toFixed(1) + '%';
    document.getElementById('tide-text').textContent = state.lampLit
      ? 'The tide can come — the lamp burns.'
      : 'Tide returns in ' + tideLeft(state) + ' moves';
    document.getElementById('speaker').textContent = state.speaker;
    document.getElementById('dialogue-line').textContent = state.line;
    document.querySelectorAll('.verb-button').forEach((button) => {
      button.classList.toggle('verb-active', button.dataset.verb === state.verb);
    });
    const hovered = state.hoveredHotspot;
    const verbLine = document.getElementById('verb-line');
    verbLine.textContent = hovered
      ? state.verb + ' ' + hovered.label + '  —  click to walk over and do it'
      : state.verb + ' — hover a glowing spot (keys 1/2/3 switch verb, Tab cycles spots)';
    renderInventoryStrip(state, document.getElementById('inventory'), (itemId) => {
      state.selectedItem = itemId;
      unlockAudio();
      playBeep('click');
      this.refreshChrome();
    });
    document.querySelectorAll('#hotspots .hotspot').forEach((button) => {
      const isHovered = hovered && button.getAttribute('aria-label') === hovered.label;
      button.classList.toggle('hotspot-hover', Boolean(isHovered));
    });
    const win = document.getElementById('win-banner');
    const lose = document.getElementById('lose-banner');
    win.classList.toggle('banner-on', state.won);
    lose.classList.toggle('banner-on', state.lost && !state.won);
    if (state.won) {
      document.getElementById('win-stats').textContent = 'The lamp burns with ' + tideLeft(state) + ' moves of tide to spare. Marlowe remembers you.';
    }
  },
  afterAction() {
    const state = this.state;
    unlockAudio();
    if (state.won) playBeep('win');
    else if (state.inventory.includes('brassKey') || state.inventory.includes('oilCan')) playBeep('pickup');
    else playBeep('click');
    this.refreshChrome();
  },
  restart() {
    this.state = createGameState();
    refreshObjective(this.state);
    this.input.rebuildHotspotButtons();
    this.refreshChrome();
  },
};

game.input = createInput(game, canvas, document.getElementById('stage'));
game.input.rebuildHotspotButtons();
refreshObjective(game.state);
game.refreshChrome();

if (shotName) {
  stageShot(shotName, game);
  game.paint();
} else {
  function frame() {
    const state = game.state;
    state.frame += 1;
    game.input.tick();
    game.paint();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Fit the fixed 1280x720 stage into any desktop window, keeping the
// hotspot coordinates true at every size.
function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720, 1.25);
  stage.style.transform = 'scale(' + scale + ')';
}
window.addEventListener('resize', fitStage);
fitStage();

window.__tidewick = game;
