// All sound is made here, so there are no files to load. Each loaded trope adds a layer to the music.
{
  let ac, master, music, noise, timer, step = 0, next = 0, layers = 1, muted = false;
  const BPM = 112, S16 = 60 / BPM / 4;
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const CHORDS = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]; // Am F C G
  const LEAD = [76, 0, 0, 74, 72, 0, 74, 0, 76, 0, 79, 0, 76, 0, 0, 0, 72, 0, 0, 71, 69, 0, 71, 0, 72, 0, 74, 0, 71, 0, 67, 0];

  function voice(type, f, t, len, vol, { cut = 8000, to = cut, slide = f, out = music } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(slide, t + len);
    q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(q).connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(t, len, vol, freq, out = music) {
    const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter();
    s.buffer = noise; q.type = 'highpass'; q.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(q).connect(g).connect(out); s.start(t, Math.random() * 0.5, len + 0.02);
  }
  function tick() {
    while (next < ac.currentTime + 0.15) {
      const t = next, s = step % 16, bar = Math.floor(step / 16), c = CHORDS[bar % 4];
      if (s % 4 === 0) voice('sine', 130, t, 0.22, 0.5, { slide: 42 });
      if (s % 2 === 0) voice('sawtooth', hz(c[0] - (s % 8 === 6 ? 0 : 12)), t, S16 * 1.8, 0.2, { cut: 900, to: 180 });
      if (layers > 1 && s % 8 === 4) { hiss(t, 0.18, 0.2, 1200); voice('triangle', 190, t, 0.12, 0.2, { slide: 110 }); }
      if (layers > 2 && s % 2 === 0) hiss(t, 0.04, s % 4 ? 0.09 : 0.04, 7000);
      if (layers > 3) voice('square', hz(c[1 + (s % 3)] + 12), t, 0.12, 0.035, { cut: 3200, to: 800 });
      if (layers > 4 && s === 0) for (const n of c.slice(1)) voice('sawtooth', hz(n), t, S16 * 15, 0.035, { cut: 500, to: 1900 });
      if (layers > 5) { const n = LEAD[step % 32]; if (n) voice('sawtooth', hz(n), t, S16 * 2.6, 0.06, { cut: 3000, to: 1100 }); }
      step++; next += S16;
    }
  }
  const sfx = (f) => (...a) => { if (ac && !muted && ac.state === 'running') f(ac.currentTime, ...a); };

  globalThis.TruckAudio = {
    start() { // call from a click or key press
      if (!ac) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createDynamicsCompressor(); music = ac.createGain();
        music.gain.value = 0.5; music.connect(master);
        const vol = ac.createGain(); vol.gain.value = muted ? 0 : 0.7; master.connect(vol).connect(ac.destination); master.vol = vol;
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      ac.resume?.().catch?.(() => {});
      if (!timer) { next = ac.currentTime + 0.05; timer = setInterval(tick, 40); }
    },
    pause() { clearInterval(timer); timer = 0; },
    layers(n) { layers = n; },
    mute(m) { muted = m; if (master) master.vol.gain.value = m ? 0 : 0.7; },
    scoop: sfx((t, special) => { (special ? [76, 81, 85, 88, 93] : [69, 76, 81]).forEach((n, i) => voice('square', hz(n), t + i * 0.06, 0.16, 0.1, { out: master })); }),
    spark: sfx((t, n) => voice('triangle', hz(84 + n * 2), t, 0.09, 0.12, { out: master })),
    close: sfx((t) => hiss(t, 0.25, 0.22, 2500, master)),
    crash: sfx((t) => { hiss(t, 0.35, 0.5, 300, master); voice('sawtooth', 160, t, 0.35, 0.3, { slide: 40, cut: 1200, out: master }); voice('sine', 500, t + 0.1, 0.9, 0.12, { slide: 2400, out: master }); }),
    horn: sfx((t) => { for (const n of [62, 66, 69]) voice('sawtooth', hz(n), t, 0.5, 0.13, { cut: 2600, to: 2200, out: master }); }),
    deliver: sfx((t) => { hiss(t, 1.4, 0.3, 900, master); [57, 64, 69, 73, 76, 81, 88].forEach((n, i) => voice('sawtooth', hz(n), t + i * 0.09, 1.6, 0.09, { cut: 600, to: 5000, out: master })); }),
    stamp: sfx((t) => { voice('sine', 180, t, 0.18, 0.6, { slide: 50, out: master }); hiss(t, 0.08, 0.3, 1000, master); }),
  };
}
