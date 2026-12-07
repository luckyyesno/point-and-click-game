// Small sounds, all synthesized with WebAudio — no audio files to load. Rain is a
// looped buffer of filtered noise kept under everything; the rest are one-shot
// gestures: a click as Pip sets off, a chime when a keepsake changes hands, the
// clunk of the store-room lock, a match struck, and the lamp catching. Everything
// is guarded: a browser that refuses audio simply plays a silent game.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(ctx.destination);
      startRain();
      return true;
    } catch {
      return false;
    }
  }

  function startRain() {
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03; // brown-ish: rain, not static
      data[i] = last * 2.6;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    src.connect(filter).connect(gain).connect(master);
    src.start();
  }

  function tone(freq, at, dur, type = 'sine', vol = 0.12) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(at, dur, freq, vol) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + at;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(master);
    src.start(t0);
  }

  return {
    /** Call from any first pointer gesture: browsers unlock audio there. */
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = value ? 0 : 0.9;
    },
    isMuted() {
      return muted;
    },
    click() {
      tone(660, 0, 0.07, 'triangle', 0.05);
    },
    pickup() {
      tone(784, 0, 0.22, 'sine', 0.1);
      tone(1175, 0.07, 0.3, 'sine', 0.08);
    },
    unlockDoor() {
      tone(140, 0, 0.12, 'square', 0.08);
      tone(520, 0.1, 0.1, 'triangle', 0.07);
      tone(190, 0.2, 0.18, 'square', 0.06);
    },
    door() {
      noiseBurst(0, 0.16, 300, 0.1);
      tone(120, 0.02, 0.14, 'triangle', 0.05);
    },
    pour() {
      noiseBurst(0, 0.7, 1200, 0.05);
      tone(320, 0.5, 0.3, 'sine', 0.04);
    },
    light() {
      noiseBurst(0, 0.14, 2600, 0.16); // the strike
      noiseBurst(0.16, 0.5, 700, 0.1); // the catch
      tone(523, 0.5, 0.9, 'sine', 0.08);
      tone(659, 0.62, 0.9, 'sine', 0.08);
      tone(784, 0.74, 1.3, 'sine', 0.09);
    },
    page() {
      noiseBurst(0, 0.08, 1800, 0.05);
    },
  };
}
