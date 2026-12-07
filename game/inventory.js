// TIDEWICK inventory strip: the four pocket objects, drawn as inline SVG
// icons so the strip is crisp at any size and needs no image files.
import { ITEMS } from './state.js';

const ICONS = {
  tideChart: '<svg viewBox="0 0 48 48"><rect x="8" y="6" width="32" height="36" rx="3" fill="#f4e8c8" stroke="#7a5c2e" stroke-width="2"/><path d="M12 30 Q20 22 26 28 T38 24" fill="none" stroke="#2e6f8e" stroke-width="3"/><path d="M12 16h24M12 21h16" stroke="#7a5c2e" stroke-width="2"/></svg>',
  flint: '<svg viewBox="0 0 48 48"><path d="M10 34 L26 12 L36 20 L20 40 Z" fill="#8a8f96" stroke="#3c4046" stroke-width="2"/><path d="M30 14 l6 -4 2 6 -6 4 Z" fill="#f2b53a" stroke="#8a5a00" stroke-width="2"/></svg>',
  brassKey: '<svg viewBox="0 0 48 48"><circle cx="16" cy="16" r="8" fill="none" stroke="#c9971f" stroke-width="5"/><path d="M22 22 L38 38 M32 32 l6 -2 M36 36 l4 -4" stroke="#c9971f" stroke-width="5" stroke-linecap="round"/></svg>',
  oilCan: '<svg viewBox="0 0 48 48"><rect x="10" y="18" width="24" height="20" rx="4" fill="#b8452e" stroke="#5e1f10" stroke-width="2"/><path d="M34 22 L42 14 M34 26 L42 30" stroke="#b8452e" stroke-width="4" stroke-linecap="round"/><path d="M16 18 L20 8 h8" fill="none" stroke="#5e1f10" stroke-width="3"/></svg>',
};

export function renderInventoryStrip(state, stripElement, onSelect) {
  stripElement.innerHTML = '';
  const label = document.createElement('div');
  label.className = 'inv-label';
  label.textContent = 'POCKET';
  stripElement.appendChild(label);
  for (const itemId of Object.keys(ITEMS)) {
    const item = ITEMS[itemId];
    const owned = state.inventory.includes(itemId);
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'inv-slot' + (owned ? '' : ' inv-empty') + (state.selectedItem === itemId && owned ? ' inv-selected' : '');
    slot.disabled = !owned;
    slot.setAttribute('aria-label', item.name + (owned ? ': ' + item.blurb : ' (not found yet)'));
    slot.innerHTML = (ICONS[itemId] ?? '') + '<span class="inv-name">' + item.name + '</span>';
    if (owned) slot.addEventListener('click', () => onSelect(itemId));
    stripElement.appendChild(slot);
  }
  const hint = document.createElement('div');
  hint.className = 'inv-hint';
  if (state.verb === 'USE' && state.selectedItem && state.inventory.includes(state.selectedItem)) {
    hint.textContent = 'Holding: ' + ITEMS[state.selectedItem].name + ' — click a hotspot to use it.';
  } else if (state.verb === 'TALK') {
    hint.textContent = 'Verb: TALK — click a person to talk.';
  } else if (state.verb === 'LOOK') {
    hint.textContent = 'Verb: LOOK — click anything to look closer.';
  } else {
    hint.textContent = 'Click an object to hold it.';
  }
  stripElement.appendChild(hint);
}
