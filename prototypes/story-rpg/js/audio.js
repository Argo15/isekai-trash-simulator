// All sound is made here: a small band that writes its own tunes, and the sound effects.
(() => {
  const Au = (G.Au = { on: false });
  let ac,
    master,
    music,
    sfxBus,
    verb,
    song = null,
    next = null,
    timer,
    noise;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12),
    vol = () => G.save?.opts || { music: 0.5, sfx: 0.6 };
  Au.wake = () => {
    if (G.bot) return;
    if (ac) {
      if (ac.state === 'suspended') ac.resume();
      return;
    }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = new C();
    master = ac.createDynamicsCompressor();
    master.connect(ac.destination);
    music = ac.createGain();
    sfxBus = ac.createGain();
    music.connect(master);
    sfxBus.connect(master);
    verb = ac.createConvolver();
    const n = ac.sampleRate * 2.2,
      b = ac.createBuffer(2, n, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6;
    }
    verb.buffer = b;
    const wet = ac.createGain();
    wet.gain.value = 0.28;
    verb.connect(wet);
    wet.connect(music);
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate),
      nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    noise = nb;
    Au.on = true;
    Au.volume();
    timer = setInterval(tick, 60);
    void timer;
    if (next) Au.play(next);
  };
  Au.volume = () => {
    if (!ac) return;
    music.gain.setTargetAtTime(vol().music * 0.62, ac.currentTime, 0.1);
    sfxBus.gain.setTargetAtTime(vol().sfx * 0.7, ac.currentTime, 0.05);
  };

  // ---------- instruments ----------
  const tone = (t, m, len, o = {}) => {
    const g = ac.createGain(),
      f = ac.createBiquadFilter(),
      v = o.v ?? 0.1,
      a = o.a ?? 0.008;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(o.cut ?? 2600, t);
    if (o.cutTo) f.frequency.exponentialRampToValueAtTime(o.cutTo, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    if (o.pluck) g.gain.exponentialRampToValueAtTime(0.0006, t + len);
    else {
      g.gain.setValueAtTime(v, Math.max(t + a, t + len * 0.75));
      g.gain.linearRampToValueAtTime(0.0001, t + len);
    }
    for (const [type, det, k] of o.osc || [['triangle', 0, 1]]) {
      const s = ac.createOscillator(),
        q = ac.createGain();
      s.type = type;
      s.frequency.setValueAtTime(hz(m), t);
      s.detune.value = det;
      q.gain.value = k;
      if (o.vib) {
        const l = ac.createOscillator(),
          lg = ac.createGain();
        l.frequency.value = 5.2;
        lg.gain.setValueAtTime(0, t);
        lg.gain.linearRampToValueAtTime(hz(m) * 0.006, t + 0.3);
        l.connect(lg);
        lg.connect(s.frequency);
        l.start(t);
        l.stop(t + len + 0.1);
      }
      s.connect(q);
      q.connect(f);
      s.start(t);
      s.stop(t + len + 0.1);
    }
    f.connect(g);
    g.connect(o.bus || song?.out || music);
    if (o.wet !== 0) {
      const w = ac.createGain();
      w.gain.value = o.wet ?? 0.5;
      g.connect(w);
      w.connect(verb);
    }
  };
  const hit = (t, o) => {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = noise;
    s.playbackRate.value = o.rate ?? 1;
    f.type = o.type || 'highpass';
    f.frequency.setValueAtTime(o.f ?? 5000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.len);
    f.Q.value = o.q ?? 0.7;
    g.gain.setValueAtTime(o.v ?? 0.1, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + o.len);
    s.connect(f);
    f.connect(g);
    g.connect(o.bus || song?.out || music);
    s.start(t, Math.random() * 0.4);
    s.stop(t + o.len + 0.02);
  };
  const kick = (t, v = 0.3, bus) => {
    const s = ac.createOscillator(),
      g = ac.createGain();
    s.frequency.setValueAtTime(130, t);
    s.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.22);
    s.connect(g);
    g.connect(bus || song?.out || music);
    s.start(t);
    s.stop(t + 0.25);
  };
  const HARP = {
      pluck: 1,
      osc: [
        ['triangle', 0, 1],
        ['sine', 1200, 0.25],
      ],
      cut: 3400,
    },
    FLUTE = {
      osc: [
        ['sine', 0, 1],
        ['triangle', 3, 0.3],
      ],
      a: 0.05,
      vib: 1,
      cut: 2400,
    },
    STR = {
      osc: [
        ['sawtooth', -7, 0.5],
        ['sawtooth', 7, 0.5],
      ],
      a: 0.35,
      cut: 900,
    },
    BRASS = {
      osc: [
        ['sawtooth', -5, 0.5],
        ['square', 4, 0.25],
      ],
      a: 0.03,
      cut: 1700,
      vib: 1,
    },
    BELL = {
      pluck: 1,
      osc: [
        ['sine', 0, 1],
        ['sine', 2786, 0.18],
      ],
      cut: 6000,
    },
    BASS = {
      pluck: 1,
      osc: [
        ['triangle', 0, 1],
        ['square', 0, 0.12],
      ],
      cut: 700,
    },
    LEAD = {
      osc: [
        ['square', 0, 0.4],
        ['sawtooth', 9, 0.4],
      ],
      a: 0.012,
      cut: 2800,
      vib: 1,
    };
  Au.kit = { HARP, FLUTE, STR, BRASS, BELL, BASS, LEAD };

  // ---------- songs ----------
  // chords are scale degrees; every song writes an 8-bar tune from a short motif and repeats it with small changes.
  const MAJ = [0, 2, 4, 5, 7, 9, 11],
    MIN = [0, 2, 3, 5, 7, 8, 10],
    DOR = [0, 2, 3, 5, 7, 9, 10],
    HAR = [0, 2, 3, 5, 7, 8, 11];
  const SONG = {
    title: { bpm: 84, key: 62, sc: MAJ, ch: [0, 4, 5, 3, 0, 4, 3, 4], lead: FLUTE, arp: HARP, pad: 1, bass: 1, dens: 0.5 },
    field: { bpm: 108, key: 60, sc: MAJ, ch: [0, 3, 0, 4, 5, 3, 1, 4], lead: FLUTE, arp: HARP, pad: 1, bass: 1, drum: 1, dens: 0.62 },
    wild: { bpm: 100, key: 57, sc: DOR, ch: [0, 6, 3, 0, 0, 6, 4, 0], lead: FLUTE, arp: HARP, pad: 1, bass: 1, drum: 1, dens: 0.55 },
    dungeon: { bpm: 82, key: 52, sc: HAR, ch: [0, 5, 3, 4, 0, 5, 1, 4], lead: BELL, arp: BELL, pad: 1, bass: 1, dens: 0.35 },
    snow: { bpm: 88, key: 64, sc: MIN, ch: [0, 5, 2, 6, 0, 5, 3, 4], lead: BELL, arp: BELL, pad: 1, dens: 0.4 },
    town: { bpm: 116, key: 65, sc: MAJ, ch: [0, 5, 1, 4, 0, 3, 1, 4], lead: HARP, arp: HARP, bass: 1, drum: 2, swing: 1, dens: 0.75 },
    hall: { bpm: 76, key: 58, sc: MAJ, ch: [0, 4, 5, 2, 3, 0, 3, 4], lead: BRASS, pad: 1, bass: 1, arp: HARP, dens: 0.4 },
    white: { bpm: 72, key: 66, sc: MAJ, ch: [0, 2, 3, 4, 5, 2, 3, 4], lead: BELL, arp: BELL, pad: 1, dens: 0.4 },
    tokyo: { bpm: 78, key: 57, sc: MIN, ch: [5, 6, 4, 0, 5, 6, 0, 0], lead: BELL, arp: HARP, pad: 1, bass: 1, drum: 3, dens: 0.4 },
    camp: { bpm: 70, key: 55, sc: MAJ, ch: [0, 3, 0, 4, 5, 3, 0, 4], lead: HARP, arp: HARP, pad: 1, dens: 0.45 },
    sad: { bpm: 62, key: 57, sc: MIN, ch: [0, 5, 3, 4, 0, 5, 1, 4], lead: FLUTE, arp: HARP, pad: 1, dens: 0.4 },
    tension: { bpm: 96, key: 50, sc: HAR, ch: [0, 0, 5, 4], pad: 1, bass: 2, drum: 4, arp: null, lead: null, dens: 0 },
    battle: { bpm: 152, key: 57, sc: MIN, ch: [0, 0, 5, 6, 0, 3, 4, 4], lead: BRASS, arp: LEAD, pad: 1, bass: 3, drum: 5, dens: 0.7 },
    boss: { bpm: 164, key: 52, sc: HAR, ch: [0, 5, 3, 4, 0, 1, 4, 4], lead: BRASS, arp: LEAD, pad: 1, bass: 3, drum: 5, dens: 0.75 },
    final: { bpm: 172, key: 54, sc: HAR, ch: [0, 5, 6, 4, 3, 0, 4, 4], lead: LEAD, arp: LEAD, pad: 1, bass: 3, drum: 5, dens: 0.85 },
    opening: { bpm: 168, key: 64, sc: MAJ, ch: [3, 4, 2, 5, 3, 4, 0, 0], lead: LEAD, arp: BRASS, pad: 1, bass: 3, drum: 5, dens: 0.8 },
    credits: { bpm: 80, key: 60, sc: MAJ, ch: [3, 4, 2, 5, 1, 4, 0, 0], lead: FLUTE, arp: HARP, pad: 1, bass: 1, dens: 0.55 },
    win: { bpm: 132, key: 60, sc: MAJ, ch: [0, 3, 4, 0], lead: BRASS, arp: HARP, pad: 1, bass: 1, drum: 1, dens: 0.8 },
    demon: { bpm: 90, key: 53, sc: HAR, ch: [0, 5, 0, 4, 3, 1, 4, 4], lead: BRASS, arp: BELL, pad: 1, bass: 2, drum: 4, dens: 0.4 },
  };
  const write = (name, s, seed) => {
    // the tune: [step, degree, length] over eight bars of eight steps
    const R = G.rng(G.hash(name) + seed),
      motif = [];
    let p = 0;
    for (let i = 0; i < 8;) {
      const l = R.weighted([
        [1, 3],
        [2, 4],
        [3, 1.4],
        [4, 1],
      ]);
      if (R.chance(s.dens + (i ? 0 : 0.3))) {
        p += R.pick([-2, -1, -1, 1, 1, 2, 3, -3]);
        p = G.clamp(p, -3, 6);
        motif.push([i, p, Math.min(l, 8 - i)]);
      }
      i += l;
    }
    const tune = [];
    for (let b = 0; b < s.ch.length; b++) {
      const c = s.ch[b] % 7,
        shift = c > 4 ? c - 7 : c,
        var2 = b % 4 === 3;
      for (const [i, d, l] of motif) {
        if (var2 && i >= 4) continue;
        let q = d + shift;
        if (i === 0) q = shift + R.pick([0, 2, 4]);
        tune.push([b * 8 + i, q, l]);
      }
      if (var2) tune.push([b * 8 + 4, shift + R.pick([0, 2]), 4]);
    }
    return tune;
  };
  const deg = (s, d, oct = 0) => s.key + 12 * (oct + Math.floor(d / 7)) + s.sc[((d % 7) + 7) % 7];
  Au.play = (name) => {
    if (name === null) return;
    next = name;
    if (!ac) return;
    if (song?.name === name) return;
    const t = ac.currentTime;
    if (song) {
      const o = song.out;
      o.gain.setTargetAtTime(0, t, 0.18);
      setTimeout(() => o.disconnect(), 1600);
    }
    const s = SONG[name];
    if (!s) {
      song = null;
      return;
    }
    const out = ac.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(1, t + 0.5);
    out.connect(music);
    song = { name, s, out, step: 0, at: t + 0.1, tune: write(name, s, (G.S?.seed || 7) % 13), n: s.ch.length * 8, loop: 0 };
  };
  function tick() {
    if (!song || ac.state !== 'running') return;
    const q = song,
      s = q.s,
      d = 60 / s.bpm / 2;
    if (q.at < ac.currentTime - 0.5) q.at = ac.currentTime + 0.05;
    while (q.at < ac.currentTime + 0.25) {
      const i = q.step % q.n,
        bar = Math.floor(i / 8),
        b = i % 8,
        c = s.ch[bar],
        t = q.at + (s.swing && b % 2 ? d * 0.22 : 0),
        rest = q.loop % 4 === 3 && s.lead && s.dens < 0.7;
      if (s.pad && b === 0) for (const k of [0, 2, 4]) tone(t, deg(s, c + k), d * 8.3, { ...STR, v: 0.018, wet: 0.7 });
      if (s.bass) {
        const beat = s.bass === 1 ? b === 0 || b === 4 : s.bass === 2 ? b === 0 || b === 3 || b === 6 : true;
        if (beat)
          tone(t, deg(s, c + (s.bass === 1 && b === 4 ? 4 : 0), -2) + (s.bass === 3 && b % 2 ? 12 : 0), d * (s.bass === 3 ? 0.9 : 3), {
            ...BASS,
            v: s.bass === 3 ? 0.13 : 0.15,
            wet: 0,
          });
      }
      if (s.arp && (s.bpm > 140 ? b % 2 === 0 || q.loop % 2 : true)) {
        const pat = [0, 2, 4, 7, 4, 2, 4, 2];
        tone(t, deg(s, c + pat[b], s.key > 58 ? 0 : 1), d * 1.8, {
          ...s.arp,
          pluck: 1,
          v: s.arp === LEAD || s.arp === BRASS ? 0.012 : 0.034,
          wet: 0.6,
        });
      }
      if (s.lead && !rest)
        for (const [st, dg, l] of q.tune)
          if (st === i)
            tone(t, deg(s, dg, s.key > 60 ? 0 : 1), d * l * 0.95, {
              ...s.lead,
              v: s.lead === BRASS ? 0.036 : s.lead === LEAD ? 0.03 : 0.075,
              wet: 0.6,
            });
      const D = s.drum;
      if (D === 1) {
        if (b === 0) kick(t, 0.14);
        if (b % 4 === 2) hit(t, { v: 0.018, len: 0.06 });
        if (b === 4) hit(t, { v: 0.03, len: 0.1, type: 'bandpass', f: 1800 });
      }
      if (D === 2) {
        if (b % 4 === 0) kick(t, 0.13);
        if (b % 4 === 2) hit(t, { v: 0.045, len: 0.09, type: 'bandpass', f: 2200 });
        if (b % 2) hit(t, { v: 0.014, len: 0.04 });
      }
      if (D === 3 && b === 4) hit(t, { v: 0.02, len: 0.2, type: 'bandpass', f: 1200 });
      if (D === 4) {
        if (b === 0 || b === 3) kick(t, 0.3);
        if (b === 6) kick(t, 0.16);
      }
      if (D === 5) {
        if (b === 0 || b === 3 || (b === 6 && bar % 2)) kick(t, 0.27);
        if (b === 2 || b === 6) hit(t, { v: 0.1, len: 0.13, type: 'bandpass', f: 1900, q: 0.5 });
        hit(t, { v: b % 2 ? 0.012 : 0.024, len: 0.04 });
        if (i === 0) hit(t, { v: 0.06, len: 1.1, f: 4200 });
      }
      q.step++;
      if (q.step % q.n === 0) {
        q.loop++;
        if (q.name === 'win' && q.loop > 3) song = null;
        if (!song) return;
      }
      q.at += d;
    }
  }
  Au.scene = (to, mood) => {
    const [a, b] = to.split(':');
    if (a === 'field' || a === 'road')
      Au.play(
        {
          cave: 'dungeon',
          dungeon: 'dungeon',
          ruins: 'dungeon',
          castle: 'demon',
          volcano: 'demon',
          snow: 'snow',
          night: 'snow',
          glitch: 'dungeon',
          sky: 'white',
          desert: 'wild',
          swamp: 'wild',
          forest: 'wild',
          beach: 'field',
        }[b] || 'field',
      );
    else if (a === 'town')
      Au.play(b === 'demon' ? 'demon' : b === 'ruinedTokyo' ? 'tokyo' : mood === 'night' ? 'sad' : mood === 'dusk' ? 'camp' : 'town');
    else
      Au.play(
        {
          throne: 'hall',
          hall: 'hall',
          dark: 'demon',
          inn: 'town',
          white: 'white',
          tokyo: 'tokyo',
          library: 'dungeon',
          cell: 'sad',
          classroom: 'town',
        }[a] || 'field',
      );
  };

  // ---------- effects ----------
  const run = (t, notes, gap, o) => notes.forEach((n, i) => tone(t + i * gap, n, o.len ?? 0.25, { bus: sfxBus, wet: 0.35, ...o }));
  const FX = {
    blip: (t, who) => tone(t, 58 + (G.hash(who || 'x') % 18), 0.04, { osc: [['square', 0, 1]], v: 0.016, cut: 1800, bus: sfxBus, wet: 0 }),
    tick: (t) => tone(t, 84, 0.05, { ...HARP, v: 0.05, bus: sfxBus, wet: 0 }),
    move: (t) => tone(t, 79, 0.05, { ...HARP, v: 0.05, bus: sfxBus, wet: 0 }),
    pick: (t) => run(t, [76, 83], 0.05, { ...HARP, v: 0.1, len: 0.2 }),
    back: (t) => run(t, [76, 69], 0.05, { ...HARP, v: 0.08, len: 0.15 }),
    fork: (t) => run(t, [64, 71, 76], 0.07, { ...BELL, v: 0.08, len: 0.9 }),
    turn: (t) => tone(t, 81, 0.16, { ...BELL, v: 0.05, bus: sfxBus }),
    trope5: (t) => run(t, [72, 76], 0.08, { ...BELL, v: 0.08, len: 0.6 }),
    trope4: (t) => run(t, [72, 76, 79], 0.08, { ...BELL, v: 0.09, len: 0.7 }),
    trope3: (t) => run(t, [72, 76, 79, 84], 0.08, { ...BELL, v: 0.1, len: 0.9 }),
    trope2: (t) => run(t, [69, 73, 76, 81, 85], 0.08, { ...BELL, v: 0.11, len: 1.1 }),
    trope1: (t) => {
      run(t, [67, 71, 74, 79, 83, 86, 91], 0.075, { ...BELL, v: 0.13, len: 1.6 });
      run(t + 0.5, [55, 62, 67], 0, { ...STR, v: 0.05, len: 1.6 });
    },
    gain: (t) => run(t, [79, 84, 88], 0.06, { ...HARP, v: 0.09, len: 0.3 }),
    chest: (t) => {
      hit(t, { v: 0.1, len: 0.12, type: 'bandpass', f: 600, bus: sfxBus });
      run(t + 0.12, [67, 72, 76, 79], 0.09, { ...HARP, v: 0.12, len: 0.5 });
    },
    heal: (t) => run(t, [72, 79, 84, 88], 0.09, { ...BELL, v: 0.09, len: 0.8 }),
    bond: (t) => run(t, [69, 73, 76, 73, 81], 0.13, { ...HARP, v: 0.11, len: 0.8 }),
    join: (t) => run(t, [60, 64, 67, 72, 76], 0.1, { ...BRASS, v: 0.06, len: 0.35 }),
    level: (t) => run(t, [60, 67, 72, 76, 79, 84], 0.07, { ...BRASS, v: 0.05, len: 0.25 }),
    win: (t) => run(t, [67, 67, 67, 72, 76, 79], 0.11, { ...BRASS, v: 0.07, len: 0.24 }),
    magic: (t) => {
      run(t, [60, 64, 67, 71, 74, 78, 83], 0.06, { ...BELL, v: 0.09, len: 1.2 });
    },
    flash: (t) => {
      hit(t, { v: 0.12, len: 0.9, type: 'bandpass', f: 600, to: 5000, bus: sfxBus });
    },
    thud: (t) => {
      kick(t, 0.7, sfxBus);
      hit(t, { v: 0.12, len: 0.3, type: 'lowpass', f: 400, bus: sfxBus });
    },
    crash: (t) => {
      kick(t, 1, sfxBus);
      hit(t, { v: 0.5, len: 0.9, type: 'lowpass', f: 3500, to: 200, bus: sfxBus });
    },
    horn: (t) => {
      for (const m of [57, 61, 64])
        tone(t, m, 0.85, {
          osc: [
            ['sawtooth', 0, 1],
            ['square', 6, 0.4],
          ],
          v: 0.09,
          cut: 1900,
          bus: sfxBus,
        });
    },
    step: (t) => hit(t, { v: 0.05, len: 0.4, type: 'bandpass', f: 900, bus: sfxBus }),
    alert: (t) => run(t, [83, 88], 0.06, { osc: [['square', 0, 1]], v: 0.05, len: 0.14, cut: 3000 }),
    battle: (t) => {
      hit(t, { v: 0.2, len: 0.6, type: 'bandpass', f: 400, to: 6000, bus: sfxBus });
      run(t, [57, 63, 69, 75], 0.05, { ...BRASS, v: 0.06, len: 0.3 });
    },
    cast: (t) => run(t, [71, 76, 80, 83], 0.05, { ...BELL, v: 0.07, len: 0.5 }),
    guard: (t) => run(t, [62, 69], 0.05, { ...HARP, v: 0.12, len: 0.4 }),
    flag: (t) => run(t, [64, 63, 57], 0.18, { ...FLUTE, v: 0.12, len: 0.3 }),
    break: (t) => {
      hit(t, { v: 0.35, len: 0.5, f: 2500, bus: sfxBus });
      run(t, [88, 95, 100], 0.03, { ...BELL, v: 0.14, len: 0.9 });
      kick(t, 0.7, sfxBus);
    },
    weak: (t) => tone(t, 91, 0.2, { ...BELL, v: 0.08, bus: sfxBus }),
    die: (t) => hit(t, { v: 0.16, len: 0.45, type: 'bandpass', f: 2400, to: 200, bus: sfxBus }),
    fall: (t) => run(t, [57, 52, 45], 0.12, { ...BRASS, v: 0.07, len: 0.3 }),
    charge: (t) => {
      for (let i = 0; i < 6; i++) tone(t + i * 0.09, 45 + i * 3, 0.12, { ...BRASS, v: 0.06, bus: sfxBus });
    },
    big: (t) => {
      kick(t, 1, sfxBus);
      hit(t + 0.05, { v: 0.4, len: 1, type: 'lowpass', f: 2600, to: 150, bus: sfxBus });
    },
    gacha: (t) => run(t, [60, 64, 67, 72, 67, 72, 76, 84], 0.06, { ...BELL, v: 0.1, len: 0.5 }),
    hype0: () => 0,
    hype1: (t) => tone(t, 76, 0.2, { ...BRASS, v: 0.06, bus: sfxBus }),
    hype2: (t) => tone(t, 80, 0.25, { ...BRASS, v: 0.07, bus: sfxBus }),
    hype3: (t) => tone(t, 83, 0.35, { ...BRASS, v: 0.09, bus: sfxBus }),
    page: (t) => hit(t, { v: 0.06, len: 0.18, type: 'bandpass', f: 3000, bus: sfxBus }),
    drum: (t) => {
      for (let i = 0; i < 26; i++) hit(t + i * 0.055, { v: 0.02 + i * 0.003, len: 0.06, type: 'bandpass', f: 1500, bus: sfxBus });
    },
    cheer: (t) => {
      for (let i = 0; i < 18; i++)
        hit(t + Math.random() * 1.2, { v: 0.05, len: 0.4, type: 'bandpass', f: 700 + Math.random() * 1800, q: 2, bus: sfxBus });
      run(t, [60, 64, 67, 72, 76, 79, 84], 0.08, { ...BRASS, v: 0.06, len: 0.5 });
    },
    'hit:blade': (t) => {
      hit(t, { v: 0.2, len: 0.16, f: 4000, to: 1500, bus: sfxBus });
    },
    'hit:pierce': (t) => hit(t, { v: 0.2, len: 0.1, type: 'bandpass', f: 3200, bus: sfxBus }),
    'hit:blunt': (t) => {
      kick(t, 0.6, sfxBus);
      hit(t, { v: 0.14, len: 0.1, type: 'lowpass', f: 900, bus: sfxBus });
    },
    'hit:fire': (t) => hit(t, { v: 0.26, len: 0.5, type: 'lowpass', f: 2400, to: 300, bus: sfxBus }),
    'hit:ice': (t) => run(t, [96, 91, 98, 88], 0.03, { ...BELL, v: 0.08, len: 0.4 }),
    'hit:bolt': (t) => {
      hit(t, { v: 0.3, len: 0.3, f: 1800, bus: sfxBus });
      kick(t, 0.5, sfxBus);
    },
    'hit:holy': (t) => run(t, [79, 86, 91], 0.03, { ...BELL, v: 0.11, len: 0.7 }),
    'hit:dark': (t) => {
      tone(t, 40, 0.4, { ...BRASS, v: 0.12, cutTo: 200, bus: sfxBus });
      hit(t, { v: 0.12, len: 0.35, type: 'bandpass', f: 500, bus: sfxBus });
    },
  };
  let lastBlip = 0;
  Au.sfx = (name, arg) => {
    if (!ac || ac.state !== 'running' || !FX[name]) return;
    if (name === 'blip') {
      if (performance.now() - lastBlip < 55) return;
      lastBlip = performance.now();
    }
    FX[name](ac.currentTime, arg);
  };
})();
