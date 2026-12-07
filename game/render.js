// TIDEWICK scene painter: every background and character is drawn from code
// on one canvas — no image files, no network. Each scene has one focal
// point: the lighthouse on the pier, the great lamp inside, the starfish
// pool among the rocks. Motion comes only from state.frame, a counter the
// game advances itself, so a staged screenshot always paints the same frame.
import { SCENE_META } from './scenes.js';

const W = 1280;
const H = 720;

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, top);
  g.addColorStop(0.6, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 460);
}

function sun(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(0.5, color + 'aa');
  g.addColorStop(1, color + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y, frame, base, crest) {
  ctx.fillStyle = base;
  ctx.fillRect(0, y, W, 460 - y);
  ctx.strokeStyle = crest;
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row += 1) {
    const yy = y + 14 + row * 16;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const wave = Math.sin((x + frame * 2 + row * 90) / 90) * 4;
      if (x === 0) ctx.moveTo(x, yy + wave);
      else ctx.lineTo(x, yy + wave);
    }
    ctx.stroke();
  }
}

function gull(ctx, x, y, flap) {
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - flap);
  ctx.quadraticCurveTo(x - 4, y + 3, x, y);
  ctx.quadraticCurveTo(x + 4, y + 3, x + 14, y - flap);
  ctx.stroke();
}

// The lighthouse tower, drawn once and reused: white bands, black top,
// and a lamp room that glows once the lamp is lit.
function lighthouseTower(ctx, x, baseY, scale, lit) {
  const w = 70 * scale;
  const h = 300 * scale;
  const top = baseY - h;
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.lineTo(x - w * 0.32, top + 40 * scale);
  ctx.lineTo(x + w * 0.32, top + 40 * scale);
  ctx.lineTo(x + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9402e';
  ctx.fillRect(x - w * 0.36, top + 110 * scale, w * 0.72, 34 * scale);
  ctx.fillRect(x - w * 0.42, top + 210 * scale, w * 0.84, 34 * scale);
  ctx.fillStyle = '#22242c';
  ctx.fillRect(x - w * 0.42, top, w * 0.84, 44 * scale);
  if (lit) {
    const g = ctx.createRadialGradient(x, top + 22 * scale, 4, x, top + 22 * scale, 150 * scale);
    g.addColorStop(0, 'rgba(255,214,90,0.95)');
    g.addColorStop(1, 'rgba(255,214,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, top + 22 * scale, 150 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(x, top + 22 * scale, 16 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,90,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, top + 22 * scale);
    ctx.lineTo(x - 320, top - 30 * scale);
    ctx.lineTo(x - 320, top + 70 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, top + 22 * scale);
    ctx.lineTo(x + 320, top - 30 * scale);
    ctx.lineTo(x + 320, top + 70 * scale);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(x - w * 0.2, top + 8 * scale, w * 0.4, 26 * scale);
  }
  ctx.fillStyle = '#22242c';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, top);
  ctx.lineTo(x, top - 26 * scale);
  ctx.lineTo(x + w * 0.5, top);
  ctx.closePath();
  ctx.fill();
  // The round-topped door at the tower's foot, brass lock and all.
  const doorW = 34 * scale;
  const doorH = 62 * scale;
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(x - doorW / 2, baseY);
  ctx.lineTo(x - doorW / 2, baseY - doorH + doorW / 2);
  ctx.arc(x, baseY - doorH + doorW / 2, doorW / 2, Math.PI, 0);
  ctx.lineTo(x + doorW / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9971f';
  ctx.beginPath();
  ctx.arc(x + doorW / 2 - 6 * scale, baseY - doorH / 2, 3.5 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function paintPier(ctx, state) {
  sky(ctx, '#e8833a', '#f2b25c', '#7fb0c9');
  sun(ctx, 300, 150, 120, '#ffd98a');
  sea(ctx, 330, state.frame, '#3d7d99', '#bfe3ee');
  lighthouseTower(ctx, 1095, 470, 1.05, state.lampLit);
  // Wooden pier boards in perspective, running to the lighthouse door.
  ctx.fillStyle = '#8a6a45';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5e4426';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    const y = 478 + i * 28;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  for (let i = 0; i < 14; i += 1) {
    const x = i * 96 + ((i % 2) * 30);
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x - 40, 720);
    ctx.stroke();
  }
  // Loose plank, lifted at one corner, with a glint beneath it.
  ctx.fillStyle = state.keyFound ? '#a97e4f' : '#c99a5e';
  ctx.beginPath();
  ctx.moveTo(520, 470);
  ctx.lineTo(710, 470);
  ctx.lineTo(700, 532);
  ctx.lineTo(530, 532);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5e4426';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (!state.keyFound) {
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(615, 500, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fish crates and a coiled rope.
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(760, 400, 150, 112);
  ctx.strokeStyle = '#4c3517';
  ctx.lineWidth = 4;
  ctx.strokeRect(760, 400, 150, 112);
  ctx.beginPath();
  ctx.moveTo(760, 456);
  ctx.lineTo(910, 456);
  ctx.moveTo(835, 400);
  ctx.lineTo(835, 512);
  ctx.stroke();
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(470, 540, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(470, 540, 14, 0, Math.PI * 2);
  ctx.stroke();
  // Pier railing posts and rope along the back edge, for depth.
  ctx.strokeStyle = '#5e4426';
  ctx.lineWidth = 6;
  for (let px = 40; px <= 1240; px += 160) {
    ctx.beginPath();
    ctx.moveTo(px, 470);
    ctx.lineTo(px, 428);
    ctx.stroke();
  }
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(40, 434);
  for (let px = 40; px < 1240; px += 160) ctx.quadraticCurveTo(px + 80, 452, px + 160, 434);
  ctx.stroke();
  gull(ctx, 620, 90, Math.sin(state.frame / 9 + 2) * 6);
  gull(ctx, 840, 160, Math.sin(state.frame / 9 + 4) * 6);
  paintMarlowe(ctx, 225, 512);
}

function paintMarlowe(ctx, x, groundY) {
  // Old Marlowe: navy coat, grey beard, flat cap — readable by silhouette.
  ctx.fillStyle = '#1f2f52';
  ctx.beginPath();
  ctx.moveTo(x - 26, groundY);
  ctx.lineTo(x - 20, groundY - 118);
  ctx.lineTo(x + 20, groundY - 118);
  ctx.lineTo(x + 26, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(x, groundY - 138, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22242c';
  ctx.beginPath();
  ctx.arc(x - 7, groundY - 140, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 7, groundY - 140, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(x - 14, groundY - 126);
  ctx.quadraticCurveTo(x, groundY - 96, x + 14, groundY - 126);
  ctx.quadraticCurveTo(x, groundY - 116, x - 14, groundY - 126);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.ellipse(x, groundY - 154, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 18, groundY - 168, 36, 14);
  ctx.strokeStyle = '#6b4a22';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 30, groundY - 110);
  ctx.lineTo(x + 34, groundY);
  ctx.stroke();
  ctx.fillStyle = '#1f2f52';
  ctx.fillRect(x - 34, groundY - 6, 14, 8);
  ctx.fillRect(x + 20, groundY - 6, 14, 8);
}

function paintLighthouse(ctx, state) {
  ctx.fillStyle = '#3d3a44';
  ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = '#4a4653';
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      ctx.strokeStyle = '#332f3a';
      ctx.lineWidth = 3;
      ctx.strokeRect(col * 150 - (row % 2) * 70, 60 + row * 72, 146, 70);
    }
  }
  // Stair window: the sea creeping back, the town beyond — clipped to the
  // round window so nothing spills past its rim.
  ctx.save();
  ctx.beginPath();
  ctx.arc(1045, 280, 86, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#e8833a';
  ctx.fillRect(959, 194, 172, 92);
  ctx.fillStyle = '#7fb0c9';
  ctx.fillRect(959, 286, 172, 80);
  ctx.fillStyle = '#3d7d99';
  ctx.fillRect(959, 330, 172, 36);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(990, 320, 26, 40);
  ctx.fillRect(1030, 326, 20, 34);
  ctx.restore();
  ctx.strokeStyle = '#22242c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(1045, 280, 86, 0, Math.PI * 2);
  ctx.stroke();
  // Oil shelf with cans.
  ctx.fillStyle = '#6b4a22';
  ctx.fillRect(120, 380, 190, 16);
  ctx.fillRect(120, 470, 190, 16);
  if (!state.oilTaken) {
    ctx.fillStyle = '#b8452e';
    ctx.fillRect(150, 330, 52, 52);
    ctx.fillRect(220, 336, 44, 46);
    ctx.fillStyle = '#5e1f10';
    ctx.fillRect(168, 312, 16, 20);
  }
  ctx.fillStyle = '#d8c49a';
  ctx.fillRect(270, 350, 30, 32);
  // Keeper's logbook on its table.
  ctx.fillStyle = '#5e4426';
  ctx.fillRect(380, 470, 150, 14);
  ctx.fillRect(396, 484, 12, 44);
  ctx.fillRect(502, 484, 12, 44);
  ctx.fillStyle = '#f4e8c8';
  ctx.fillRect(400, 430, 110, 42);
  ctx.strokeStyle = '#7a5c2e';
  ctx.lineWidth = 2;
  ctx.strokeRect(400, 430, 110, 42);
  ctx.beginPath();
  ctx.moveTo(455, 430);
  ctx.lineTo(455, 472);
  ctx.stroke();
  // The great lamp: the room's focal point.
  const lx = 640;
  const ly = 200;
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(lx - 90, 320, 180, 20);
  ctx.fillRect(lx - 14, 340, 28, 60);
  ctx.fillStyle = '#6b5322';
  ctx.fillRect(lx - 34, 400, 68, 128);
  ctx.fillStyle = state.lampLit ? '#ffe9a3' : '#2c2c34';
  ctx.beginPath();
  ctx.arc(lx, ly, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9971f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lx, ly, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lx - 62, ly - 20);
  ctx.lineTo(lx + 62, ly - 20);
  ctx.moveTo(lx - 62, ly + 20);
  ctx.lineTo(lx + 62, ly + 20);
  ctx.stroke();
  if (state.lampLit) {
    const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, 260);
    g.addColorStop(0, 'rgba(255,214,90,0.55)');
    g.addColorStop(1, 'rgba(255,214,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,90,0.30)';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx - 420, ly - 60);
    ctx.lineTo(lx - 420, ly + 90);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + 420, ly - 60);
    ctx.lineTo(lx + 420, ly + 90);
    ctx.closePath();
    ctx.fill();
  } else if (state.lampFilled) {
    ctx.fillStyle = '#7a5a10';
    ctx.fillRect(lx - 30, ly + 30, 60, 14);
  }
  // Spiral stair hint at the right edge.
  ctx.fillStyle = '#332f3a';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1150, 420 - i * 44, 90 - i * 8, 16);
  // Stone floor.
  ctx.fillStyle = '#2e2b33';
  ctx.fillRect(0, 528, W, 192);
  ctx.strokeStyle = '#241f28';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 170, 528);
    ctx.lineTo(i * 170 - 30, 720);
    ctx.stroke();
  }
}

function paintTidepool(ctx, state) {
  sky(ctx, '#f2b25c', '#e8833a', '#7fb0c9');
  sun(ctx, 980, 130, 110, '#ffd98a');
  sea(ctx, 300, state.frame, '#3d7d99', '#bfe3ee');
  // The distant lighthouse stands on its own rocky islet, not in open water.
  ctx.fillStyle = '#5a5660';
  ctx.beginPath();
  ctx.ellipse(180, 330, 120, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e6a72';
  ctx.beginPath();
  ctx.ellipse(180, 322, 84, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  lighthouseTower(ctx, 180, 330, 0.62, state.lampLit);
  // Rocks and pools.
  ctx.fillStyle = '#6e6a72';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 430);
  ctx.quadraticCurveTo(320, 380, 640, 430);
  ctx.quadraticCurveTo(960, 470, 1280, 420);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a5660';
  ctx.beginPath();
  ctx.ellipse(200, 470, 120, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1060, 460, 150, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  // Starfish pool: five orange stars, all pointing at the lighthouse.
  ctx.fillStyle = '#2e6f8e';
  ctx.beginPath();
  ctx.ellipse(680, 475, 110, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e86a2e';
  const stars = [[640, 468], [690, 482], [720, 462], [660, 490], [700, 472]];
  for (const [sx, sy] of stars) drawStarfish(ctx, sx, sy, 13);
  // Shell bed.
  const shells = ['#f2ead8', '#e8a0b4', '#bfe3ee', '#f2b25c'];
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = shells[i % shells.length];
    ctx.beginPath();
    ctx.arc(120 + i * 18, 490 + (i % 3) * 8, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tin bucket, knee-high — not as tall as the keeper.
  ctx.fillStyle = '#9aa0a8';
  ctx.beginPath();
  ctx.moveTo(972, 452);
  ctx.lineTo(1058, 452);
  ctx.lineTo(1050, 520);
  ctx.lineTo(980, 520);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a5e64';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#3d7d99';
  ctx.fillRect(978, 456, 74, 9);
  ctx.strokeStyle = '#5a5e64';
  ctx.beginPath();
  ctx.arc(1015, 452, 22, Math.PI, 0);
  ctx.stroke();
  // The old crab, one claw bigger than the other.
  const cx = 315;
  const cy = 470;
  ctx.fillStyle = '#c94f2e';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 44, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 52, cy - 6, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 50, cy - 10, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22242c';
  ctx.beginPath();
  ctx.arc(cx - 14, cy - 22, 4, 0, Math.PI * 2);
  ctx.arc(cx + 14, cy - 22, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c94f2e';
  ctx.lineWidth = 5;
  for (const dx of [-30, -10, 10, 30]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 20);
    ctx.lineTo(cx + dx + 8, cy + 38);
    ctx.stroke();
  }
}

function drawStarfish(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function paintWren(ctx, x, groundY, frame) {
  // Wren, the young keeper: yellow raincoat, hood, little lamp — a silhouette
  // you can read at a glance. A small bob while walking.
  const bob = Math.sin(frame / 6) * 2;
  const y = groundY + bob;
  ctx.fillStyle = '#f2b53a';
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.lineTo(x - 18, y - 104);
  ctx.lineTo(x + 18, y - 104);
  ctx.lineTo(x + 24, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a020';
  ctx.fillRect(x - 24, y - 52, 48, 8);
  ctx.fillStyle = '#f2b53a';
  ctx.beginPath();
  ctx.arc(x, y - 118, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 114, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22242c';
  ctx.beginPath();
  ctx.arc(x - 4, y - 115, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 4, y - 115, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(x - 30, y - 6, 16, 8);
  ctx.fillRect(x + 14, y - 6, 16, 8);
  // Hand lantern: a little brass lamp with a handle and a warm glass belly,
  // not a bare rectangle.
  const lampX = x + 36;
  const lampY = y - 72;
  const g = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 36);
  g.addColorStop(0, 'rgba(255,214,90,0.9)');
  g.addColorStop(1, 'rgba(255,214,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lampX, lampY, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(lampX, lampY - 8, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(lampX - 8, lampY - 4, 16, 4);
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.moveTo(lampX - 7, lampY);
  ctx.lineTo(lampX + 7, lampY);
  ctx.lineTo(lampX + 5, lampY + 14);
  ctx.lineTo(lampX - 5, lampY + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(lampX - 8, lampY + 14, 16, 3);
}

// Paint the whole stage for the current state. `frame` is the game's own
// counter; shot mode calls this with a fixed frame for repeatable images.
export function paintScene(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'pier') paintPier(ctx, state);
  else if (state.scene === 'lighthouse') paintLighthouse(ctx, state);
  else paintTidepool(ctx, state);
  const groundY = SCENE_META[state.scene].groundY;
  paintWren(ctx, state.wrenX, groundY, state.walking ? state.frame : 0);
  if (state.won) {
    ctx.fillStyle = 'rgba(20,24,40,0.55)';
    ctx.fillRect(0, 0, W, H);
  }
}

export { W, H };
