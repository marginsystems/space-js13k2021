import bus from './bus.js';

function AudioManager() {
  let audioCtx = null;
  let masterGain = null;
  let sampleRate = 44100;
  let masterVol = 0.78;
  let muted = false;

  // Read initial OWA host volume/mute from window.name
  try {
    const raw = String(window.name || '');
    const m = raw.match(/owa:v=([0-9.]+)(?::([01]))?/);
    if (m) {
      const v = parseFloat(m[1]);
      if (Number.isFinite(v)) masterVol = Math.max(0, Math.min(1, v));
      if (m[2] === '1') muted = true;
    }
  } catch (_) {}

  let gateCloseSound, gateOpenSound, buySound, mineralSound, collisionSound;
  let laneSound, missileSound, laserSound, pulseBreakerSound, hopSound;
  let dashSound, hyperSound, healSound, denySound, musicBuffer, rocketBuffer;

  const sin = (i) => Math.min(Math.max(Math.sin(i), -1), 1);
  const saw = (i) => ((i % 6.28) - 3.14) / 6.28;
  const sqr = (i) => Math.min(Math.max(Math.sin(i) * 1000, -1), 1);
  const win = (i, ts, te) => {
    if (i < ts * 44100 || i > te * 44100) return 0;
    return 1 - ((i / 44100) - ts) / (te - ts);
  };
  const note = (i, tone, time, dur) => 0.01 * sqr(i / (80 / Math.pow(2, tone / 12))) * win(i, time, time + dur);
  const hhat = (i, time) => 0.02 * Math.random() * win(i, time, time + 0.06);

  const generate = (duration, fn, fading = true) => {
    const audioBuffer = audioCtx.createBuffer(1, Math.max(1, Math.floor(sampleRate * duration)), sampleRate);
    const buffer = audioBuffer.getChannelData(0);
    const N = audioBuffer.length;
    for (let i = 0; i < N; i++) {
      const p = i / N;
      const envelope = fading ? (1 - p) : 1;
      buffer[i] = fn(i * 44100 / sampleRate) * envelope;
    }
    return audioBuffer;
  };

  const syncGain = () => {
    if (masterGain && audioCtx) {
      const target = muted ? 0 : masterVol;
      try {
        masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.02);
      } catch (_) {
        masterGain.gain.value = target;
      }
    }
    if (window.__SD_UI && window.__SD_UI.syncHud) window.__SD_UI.syncHud();
  };

  this.setVolume = (vol, isMuted) => {
    if (typeof vol === 'number' && Number.isFinite(vol)) {
      masterVol = Math.max(0, Math.min(1, vol));
    }
    if (typeof isMuted === 'boolean') muted = isMuted;
    syncGain();
  };

  this.toggleMute = () => {
    muted = !muted;
    if (!muted && masterVol <= 0.01) masterVol = 0.78;
    syncGain();
    return !muted;
  };

  this.isActive = () => !muted && masterVol > 0.005;

  window.addEventListener('message', (ev) => {
    const d = ev && ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.owa === 'volume') {
      this.setVolume(typeof d.volume === 'number' ? d.volume : masterVol, Boolean(d.muted));
    }
  });

  this.init = () => {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = muted ? 0 : masterVol;
      masterGain.connect(audioCtx.destination);
      sampleRate = audioCtx.sampleRate;

      gateCloseSound = generate(0.5, (i) => 0.045 * sqr(i / 250) * sin(i / 300));
      gateOpenSound = generate(0.8, (i) => 0.045 * sqr(i / 250) * sin(i / 300) + 0.08 * Math.random() * win(i, 0, 0.8));
      buySound = generate(0.65, (i) => 0.07 * (saw(i / 19) * win(i, 0, 0.15) + saw(i / 11) * win(i, 0.1, 0.65)));
      mineralSound = generate(0.15, (i) => 0.045 * sin(i / (15 - i / 2000)));
      collisionSound = generate(0.7, (i) => 0.095 * Math.random() * win(i, 0, 0.7) * (sqr(i / 200) + 1));
      laneSound = generate(0.32, (i) => 0.04 * (1 + Math.random() / 3) * win(i, 0, 0.32) * sin(i / 50));
      missileSound = generate(0.6, (i) => 0.04 * Math.random() * win(i, 0, 0.6) * (sqr(i / 100) + 1));
      laserSound = generate(1.2, (i) => 0.07 * (sin(i / (30 - i / 400)) * win(i, 0, 0.15) * 3 + saw(i / 60) * (sqr(i / 400) + 1) / 2 * win(i, 0.1, 1.2)));
      pulseBreakerSound = generate(0.9, (i) => 0.04 * sin(i / 50) * (sqr(i / 800 + 1) + 1));
      hopSound = generate(0.6, (i) => 0.09 * (
        saw(i / 30) * win(i, 0, 0.1) + saw(i / 50) * win(i, 0.1, 0.2) +
        saw(i / 40) * win(i, 0.2, 0.3) + saw(i / 20) * win(i, 0.3, 0.4) +
        saw(i / 10) * win(i, 0.4, 0.5)
      ));
      dashSound = generate(0.65, (i) => {
        let acc = 0;
        for (let q = 0; q < 10; q++) acc += sin(i / (10 + q * q / 20)) * win(i, q / 10, (q + 1) / 10);
        return 0.05 * acc;
      });
      hyperSound = generate(1.3, (i) => {
        let acc = 0;
        for (let q = 0; q < 13; q++) {
          acc += sqr(i / (10 - q * q / 15)) * win(i, q / 15, (q + 1) / 15);
          acc += sqr(i / (40 - q * q / 3)) * win(i, q / 15 + 0.03, (q + 1) / 15);
        }
        return 0.045 * acc;
      });
      healSound = generate(0.55, (i) => 0.045 * sin(i / (50 - i / 2000)) * (sqr(i / 700 + 1) + 1));
      denySound = generate(0.18, (i) => 0.05 * sqr(i / 88) * win(i, 0, 0.18));

      musicBuffer = generate(0.2 * 48, (i) => {
        const d = 0.2;
        let acc = 0;
        for (let q = 0; q < 48; q += 8) {
          acc += hhat(i, d * (q + 0)) + hhat(i, d * (q + 1)) + hhat(i, d * (q + 2)) * 3 +
            hhat(i, d * (q + 3)) + hhat(i, d * (q + 4)) + hhat(i, d * (q + 6)) * 3;
        }
        acc += note(i, 12, d * 8, d * 1) + note(i, 7, d * 11, d * 1) + note(i, 10, d * 14, d * 1.5) +
          note(i, 9, d * 16, d * 1.5) + note(i, 3, d * 18, d * 1.5) +
          note(i, 6, d * 32, d * 1) + note(i, 3, d * 35, d * 1) + note(i, 5, d * 38, d * 1.5) +
          note(i, 3, d * 40, d * 1.5) + note(i, 0, d * 42, d * 1.5);
        return acc;
      }, false);

      rocketBuffer = generate(3, (i) => 0.009 * (saw(i / 300) * sqr(i / 130) + 1), false);
    } catch (_) {}
  };

  const play = (audioBuffer) => {
    if (!audioBuffer || !audioCtx || !masterGain || muted || masterVol <= 0.005) return;
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(masterGain);
      source.start();
    } catch (_) {}
  };

  this.setup = () => {
    bus.on('toggle-mute', () => this.toggleMute());
    bus.on('txn', () => { this.init(); play(gateCloseSound); });
    bus.on('txn-done', () => { play(gateOpenSound); });
    bus.on('buy', () => { this.init(); play(buySound); });
    bus.on('mineral', () => { play(mineralSound); });
    bus.on('mine', () => { play(mineralSound); });
    bus.on('hit', () => { play(collisionSound); });
    bus.on('boom', () => { play(collisionSound); });
    bus.on('lane', () => { this.init(); play(laneSound); });
    bus.on('hop', () => { this.init(); play(hopSound); });
    bus.on('dash', () => { this.init(); play(dashSound); });
    bus.on('hyper', () => { this.init(); play(hyperSound); });
    bus.on('heal', () => { this.init(); play(healSound); });
    bus.on('deny', () => { this.init(); play(denySound); });
    bus.on('projectile', (t) => {
      this.init();
      if (t == 1 || t == 4 || t == 5) play(missileSound);
      if (t == 2) play(laserSound);
      if (t == 3) play(pulseBreakerSound);
    });
  };

  let musicSource = null;
  this.music = () => {
    this.init();
    if (!audioCtx || !musicBuffer || !masterGain) return;
    this.stopMusic();
    try {
      musicSource = audioCtx.createBufferSource();
      musicSource.buffer = musicBuffer;
      musicSource.loop = true;
      musicSource.connect(masterGain);
      musicSource.start();
    } catch (_) {}
  };
  this.bgRocket = () => {
    this.init();
    if (!audioCtx || !rocketBuffer || !masterGain) return;
    this.stopMusic();
    try {
      musicSource = audioCtx.createBufferSource();
      musicSource.buffer = rocketBuffer;
      musicSource.loop = true;
      musicSource.connect(masterGain);
      musicSource.start();
    } catch (_) {}
  };
  this.stopMusic = () => {
    try {
      if (musicSource != null) {
        musicSource.stop();
        musicSource = null;
      }
    } catch (_) {}
  };
}

export default new AudioManager();
