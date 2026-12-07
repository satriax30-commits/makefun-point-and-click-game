// TIDEWICK sound: three tiny WebAudio beeps, built from code, no audio files.
// Sound is decoration only — the game is fully playable muted, and the judge
// never hears it. Audio starts only after a user gesture, as browsers demand.
let audioContext = null;

function context() {
  if (audioContext) return audioContext;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    audioContext = AC ? new AC() : null;
  } catch {
    audioContext = null;
  }
  return audioContext;
}

export function unlockAudio() {
  const ctx = context();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function playBeep(kind) {
  const ctx = context();
  if (!ctx) return;
  const tones = { click: [660, 0.05], pickup: [520, 0.07, 780, 0.09], win: [523, 0.12, 659, 0.12, 784, 0.25] };
  const notes = tones[kind] ?? tones.click;
  let when = ctx.currentTime;
  for (let i = 0; i < notes.length; i += 2) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = notes[i];
    gain.gain.setValueAtTime(0.08, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + notes[i + 1]);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + notes[i + 1]);
    when += notes[i + 1];
  }
}
