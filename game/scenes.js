// TIDEWICK scenes: where everything sits, what it is called, and where the
// player walks to use it. Hotspot boxes are in 1280x720 stage coordinates;
// the scene painter in render.js draws the same landmarks at these spots.
export const SCENE_META = {
  pier: {
    title: 'The Pier — low tide',
    groundY: 512,
    blurb: 'Salt, gulls, and the lighthouse waiting at the end of the boards.',
  },
  lighthouse: {
    title: 'Inside the Lighthouse',
    groundY: 528,
    blurb: 'Cold stone, a spiral stair, and the great lamp above.',
  },
  tidepool: {
    title: 'The Tidepools',
    groundY: 516,
    blurb: 'Rock pools full of small lives, draining back to the sea.',
  },
};

// Each hotspot: id, label, box, walk-to x, and the verbs it answers.
export const HOTSPOTS = {
  pier: [
    { id: 'marlowe', label: 'Old Marlowe', x: 150, y: 268, w: 150, h: 244, walkX: 330 },
    { id: 'loosePlank', label: 'Loose Plank', x: 520, y: 470, w: 190, h: 62, walkX: 615 },
    { id: 'crates', label: 'Fish Crates', x: 760, y: 400, w: 150, h: 112, walkX: 835 },
    { id: 'lighthouseDoor', label: 'Lighthouse Door', x: 1030, y: 210, w: 130, h: 302, walkX: 1000 },
  ],
  lighthouse: [
    { id: 'greatLamp', label: 'The Great Lamp', x: 540, y: 96, w: 200, h: 250, walkX: 640 },
    { id: 'oilShelf', label: 'Oil Shelf', x: 120, y: 300, w: 190, h: 190, walkX: 260 },
    { id: 'logbook', label: 'Keeper\u2019s Logbook', x: 380, y: 430, w: 150, h: 80, walkX: 455 },
    { id: 'stairWindow', label: 'Stair Window', x: 960, y: 170, w: 170, h: 220, walkX: 1000 },
  ],
  tidepool: [
    { id: 'crab', label: 'Old Crab', x: 240, y: 420, w: 150, h: 100, walkX: 430 },
    { id: 'starfishPool', label: 'Starfish Pool', x: 580, y: 420, w: 200, h: 110, walkX: 680 },
    { id: 'shellBed', label: 'Shell Bed', x: 90, y: 460, w: 170, h: 70, walkX: 200 },
    { id: 'bucket', label: 'Tin Bucket', x: 950, y: 420, w: 130, h: 100, walkX: 1010 },
  ],
};

export function hotspotsFor(scene) {
  return HOTSPOTS[scene] ?? [];
}

export function findHotspot(scene, hotspotId) {
  return hotspotsFor(scene).find((spot) => spot.id === hotspotId) ?? null;
}

// Scene order on the pier walk: pier <-> lighthouse (door) and pier <-> tidepool.
export function sceneToLeftOf(scene) {
  if (scene === 'pier') return 'tidepool';
  if (scene === 'lighthouse') return 'pier';
  return null;
}

export function sceneToRightOf(scene) {
  if (scene === 'pier') return 'lighthouse';
  if (scene === 'tidepool') return 'pier';
  return null;
}
