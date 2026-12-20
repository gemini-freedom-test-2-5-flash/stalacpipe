(function () {
  'use strict';

  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const BLACK_SEMITONES = new Set([1, 3, 6, 8, 10]);
  const KEY_BINDINGS = {
    z: 48, s: 49, x: 50, d: 51, c: 52, v: 53, g: 54, b: 55, h: 56, n: 57, j: 58, m: 59,
    q: 60, '2': 61, w: 62, '3': 63, e: 64, r: 65, '5': 66, t: 67, '6': 68, y: 69, '7': 70, u: 71, i: 72
  };
  const MIDI_TO_KEY = {};
  Object.keys(KEY_BINDINGS).forEach((k) => { MIDI_TO_KEY[KEY_BINDINGS[k]] = k.toUpperCase(); });

  const CHAMBERS = {
    luray: {
      id: 'luray',
      name: 'Cathedral Room (3.5 Acres)',
      widthM: 128,
      heightM: 88,
      ceilingM: 21,
      tempC: 12,
      rh: 92,
      c: 340,
      listener: { x: 0.5, y: 0.62 },
      poly: [
        [0.10, 0.18], [0.28, 0.08], [0.52, 0.07], [0.76, 0.11], [0.91, 0.24],
        [0.94, 0.48], [0.89, 0.74], [0.74, 0.89], [0.51, 0.93], [0.27, 0.88],
        [0.11, 0.75], [0.06, 0.46]
      ],
      pool: [[0.58, 0.66], [0.76, 0.62], [0.82, 0.74], [0.70, 0.83], [0.55, 0.78]]
    },
    dreamlake: {
      id: 'dreamlake',
      name: 'Dream Lake Mirror Hall',
      widthM: 108,
      heightM: 76,
      ceilingM: 16,
      tempC: 11,
      rh: 96,
      c: 339,
      listener: { x: 0.48, y: 0.54 },
      poly: [
        [0.08, 0.28], [0.25, 0.12], [0.50, 0.10], [0.77, 0.15], [0.93, 0.32],
        [0.91, 0.64], [0.78, 0.84], [0.50, 0.90], [0.22, 0.84], [0.08, 0.62]
      ],
      pool: [[0.22, 0.34], [0.76, 0.30], [0.83, 0.64], [0.68, 0.78], [0.26, 0.74], [0.16, 0.52]]
    },
    cathedral: {
      id: 'cathedral',
      name: 'Giant Hall Nave',
      widthM: 146,
      heightM: 94,
      ceilingM: 32,
      tempC: 12,
      rh: 89,
      c: 340,
      listener: { x: 0.50, y: 0.70 },
      poly: [
        [0.16, 0.10], [0.50, 0.05], [0.84, 0.10], [0.92, 0.36], [0.87, 0.68],
        [0.72, 0.91], [0.50, 0.94], [0.28, 0.91], [0.13, 0.68], [0.08, 0.36]
      ],
      pool: null
    },
    grotto: {
      id: 'grotto',
      name: 'Pluto Chasm Grotto',
      widthM: 84,
      heightM: 64,
      ceilingM: 14,
      tempC: 13,
      rh: 94,
      c: 341,
      listener: { x: 0.46, y: 0.58 },
      poly: [
        [0.12, 0.22], [0.34, 0.11], [0.56, 0.19], [0.76, 0.10], [0.90, 0.28],
        [0.83, 0.52], [0.92, 0.74], [0.68, 0.89], [0.42, 0.82], [0.18, 0.88],
        [0.09, 0.60], [0.17, 0.42]
      ],
      pool: [[0.18, 0.64], [0.38, 0.60], [0.42, 0.76], [0.22, 0.80]]
    }
  };

  const MALLETS = {
    rubber: { name: 'Soft Rubber Plunger (1956)', partials: [1.0, 0.34, 0.13, 0.045], ratios: [1, 2.38, 4.46, 7.12], decayMul: [1.0, 0.56, 0.30, 0.16], attack: 0.008, clickGain: 0.07, clickFreq: 680 },
    felt:   { name: 'Concert Wool Felt',          partials: [1.0, 0.20, 0.06, 0.018], ratios: [1, 2.36, 4.41, 7.02], decayMul: [1.12, 0.50, 0.24, 0.12], attack: 0.014, clickGain: 0.03, clickFreq: 420 },
    wood:   { name: 'Hard Maple Striker',         partials: [1.0, 0.56, 0.29, 0.120], ratios: [1, 2.41, 4.53, 7.24], decayMul: [0.96, 0.64, 0.38, 0.22], attack: 0.003, clickGain: 0.16, clickFreq: 1650 },
    brass:  { name: 'Resonant Brass Tip',         partials: [1.0, 0.74, 0.46, 0.260], ratios: [1, 2.44, 4.62, 7.41], decayMul: [1.08, 0.78, 0.52, 0.34], attack: 0.0015, clickGain: 0.24, clickFreq: 2800 }
  };

  const PIECES = {
    cathedral: {
      name: 'Cathedral Chorale',
      events: [
        [0, 48, 2.5, 0.85], [0, 55, 2.5, 0.72], [0, 60, 2.5, 0.80], [0, 64, 2.5, 0.75],
        [2, 67, 1.8, 0.78], [3, 64, 1.5, 0.70], [4, 53, 2.5, 0.82], [4, 60, 2.5, 0.74], [4, 65, 2.5, 0.78],
        [6, 69, 2.0, 0.80], [7, 67, 1.5, 0.72], [8, 55, 2.5, 0.84], [8, 62, 2.5, 0.74], [8, 67, 2.5, 0.80], [8, 71, 2.5, 0.76],
        [10, 74, 2.0, 0.82], [11, 72, 1.5, 0.75], [12, 48, 3.5, 0.90], [12, 60, 3.5, 0.80], [12, 67, 3.5, 0.76], [12, 72, 3.5, 0.85], [14, 76, 2.5, 0.74]
      ],
      lengthBeats: 16
    },
    nocturne: {
      name: 'Dream Lake Nocturne',
      events: [
        [0, 50, 2.8, 0.76], [0.5, 57, 2.2, 0.62], [1, 62, 2.2, 0.68], [1.5, 65, 2.2, 0.72], [2, 69, 2.5, 0.78], [3, 72, 2.0, 0.70],
        [4, 48, 2.8, 0.78], [4.5, 55, 2.2, 0.64], [5, 60, 2.2, 0.68], [5.5, 64, 2.2, 0.72], [6, 67, 2.5, 0.78], [7, 71, 2.0, 0.72],
        [8, 53, 2.8, 0.78], [8.5, 60, 2.2, 0.65], [9, 65, 2.2, 0.70], [9.5, 69, 2.2, 0.74], [10, 74, 2.8, 0.82], [11, 72, 2.0, 0.70],
        [12, 55, 2.8, 0.80], [12.5, 62, 2.2, 0.66], [13, 67, 2.2, 0.70], [13.5, 71, 2.2, 0.74], [14, 76, 2.8, 0.80], [15, 74, 2.0, 0.68]
      ],
      lengthBeats: 16
    },
    canon: {
      name: 'Limestone Canon',
      events: [
        [0, 52, 1.5, 0.80], [1, 59, 1.5, 0.74], [2, 64, 1.5, 0.78], [2.5, 67, 1.2, 0.72], [3, 71, 1.5, 0.80],
        [4, 48, 1.8, 0.82], [4.5, 64, 1.2, 0.68], [5, 55, 1.5, 0.74], [6, 60, 1.5, 0.78], [6.5, 71, 1.2, 0.72], [7, 67, 1.5, 0.76],
        [8, 57, 1.8, 0.82], [9, 64, 1.5, 0.76], [10, 69, 1.5, 0.80], [10.5, 72, 1.2, 0.74], [11, 76, 1.6, 0.82],
        [12, 55, 1.8, 0.82], [13, 62, 1.5, 0.74], [14, 67, 1.8, 0.80], [14.5, 74, 1.5, 0.76], [15, 79, 2.0, 0.82]
      ],
      lengthBeats: 16
    },
    dripstone: {
      name: 'Dripstone Arpeggios',
      events: [
        [0, 60, 1.0, 0.75], [0.5, 67, 1.0, 0.70], [1, 72, 1.0, 0.78], [1.5, 76, 1.0, 0.74], [2, 79, 1.2, 0.80], [2.5, 84, 1.4, 0.78],
        [3, 76, 1.0, 0.68], [3.5, 72, 1.0, 0.65], [4, 57, 1.2, 0.80], [4.5, 64, 1.0, 0.72], [5, 69, 1.0, 0.76], [5.5, 72, 1.0, 0.72],
        [6, 76, 1.2, 0.80], [6.5, 81, 1.4, 0.78], [7, 72, 1.0, 0.68], [7.5, 69, 1.0, 0.66],
        [8, 53, 1.4, 0.82], [8.5, 60, 1.0, 0.72], [9, 65, 1.0, 0.76], [9.5, 69, 1.0, 0.74], [10, 72, 1.2, 0.78], [10.5, 77, 1.4, 0.80],
        [11, 81, 1.2, 0.76], [11.5, 77, 1.0, 0.68], [12, 55, 1.4, 0.84], [12.5, 62, 1.0, 0.72], [13, 67, 1.0, 0.78], [13.5, 71, 1.0, 0.74],
        [14, 74, 1.4, 0.80], [14.5, 79, 1.6, 0.82], [15, 83, 1.8, 0.80]
      ],
      lengthBeats: 16
    }
  };

  const state = {
    chamberId: 'luray',
    malletId: 'rubber',
    decayTime: 3.6,
    reflectivity: 0.84,
    tempo: 96,
    spatialDelay: true,
    showReflections: true,
    viewMode: 'map',
    sustain: true,
    selectedIndex: 12,
    listener: { x: 0.5, y: 0.62 },
    draggingListener: false,
    hoveredIndex: -1,
    stalactites: [],
    waves: [],
    rays: [],
    heatGrid: new Float32Array(64 * 44),
    heatW: 64,
    heatH: 44,
    lastIR: null,
    presets: [],
    playingPiece: false,
    pieceTimer: null,
    pieceBeat: 0,
    pieceLastTime: 0,
    activeKeyTimers: new Map()
  };

  function midiToNoteName(midi) {
    const octave = Math.floor(midi / 12) - 1;
    return NOTE_NAMES[midi % 12] + octave;
  }

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function clampToChamber(x, y, chamber) {
    const cx = 0.5, cy = 0.5;
    let px = Math.max(0.08, Math.min(0.92, x));
    let py = Math.max(0.08, Math.min(0.92, y));
    if (pointInPoly(px, py, chamber.poly)) return { x: px, y: py };
    for (let t = 0.95; t >= 0.05; t -= 0.05) {
      const nx = cx + (px - cx) * t;
      const ny = cy + (py - cy) * t;
      if (pointInPoly(nx, ny, chamber.poly)) return { x: nx, y: ny };
    }
    return { x: cx, y: cy };
  }

  function buildStalactites(chamberId, existingTunings) {
    const chamber = CHAMBERS[chamberId] || CHAMBERS.luray;
    const list = [];
    const seedOffset = chamberId === 'luray' ? 0 : chamberId === 'dreamlake' ? 1.1 : chamberId === 'cathedral' ? 2.2 : 3.3;
    for (let i = 0; i < 37; i++) {
      const midi = 48 + i;
      const frac = i / 36;
      const baseFreq = 440 * Math.pow(2, (midi - 69) / 12);
      const lengthM = +(2.55 * Math.pow(1 - frac * 0.72, 1.35) + 0.24).toFixed(2);
      const diameterCm = +(26.5 * Math.pow(1 - frac * 0.68, 1.15) + 4.8).toFixed(1);
      // Arrange 37 stalactites in natural limestone galleries wrapping around the cavern
      const ring = i < 12 ? 0 : i < 25 ? 1 : 2;
      const ringIdx = ring === 0 ? i : ring === 1 ? i - 12 : i - 25;
      const ringCount = ring === 0 ? 12 : ring === 1 ? 13 : 12;
      const angle = (ringIdx / ringCount) * Math.PI * 1.85 - Math.PI * 0.92 + ring * 0.22 + seedOffset * 0.12;
      const radX = (ring === 0 ? 0.34 : ring === 1 ? 0.25 : 0.16) + 0.03 * Math.sin(i * 1.7 + seedOffset);
      const radY = (ring === 0 ? 0.33 : ring === 1 ? 0.24 : 0.15) + 0.03 * Math.cos(i * 1.3 + seedOffset);
      const rawX = 0.50 + Math.cos(angle) * radX;
      const rawY = 0.45 + Math.sin(angle) * radY * 0.88;
      const pos = clampToChamber(rawX, rawY, chamber);
      const prevCents = existingTunings && typeof existingTunings[String(i)] === 'number' ? existingTunings[String(i)] : 0;
      list.push({
        index: i,
        id: i + 1,
        midi,
        noteName: midiToNoteName(midi),
        isBlack: BLACK_SEMITONES.has(midi % 12),
        baseFreq,
        cents: prevCents,
        lengthM,
        diameterCm,
        x: pos.x,
        y: pos.y,
        energy: 0,
        lastStrike: 0,
        bindKey: MIDI_TO_KEY[midi] || ''
      });
    }
    state.stalactites = list;
  }

  function getEffectiveFreq(st) {
    return st.baseFreq * Math.pow(2, (st.cents || 0) / 1200);
  }

  function reflectPointOverLine(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-9) return { x: px, y: py };
    const t = ((px - ax) * dx + (py - ay) * dy) / len2;
    const projX = ax + t * dx;
    const projY = ay + t * dy;
    return { x: 2 * projX - px, y: 2 * projY - py };
  }

  function segmentIntersection(x1, y1, x2, y2, x3, y3, x4, y4) {
    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < 1e-9) return null;
    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
    if (t > 0.001 && t < 0.999 && u >= 0.01 && u <= 0.99) {
      return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1), t, u };
    }
    return null;
  }

  function computeAcoustics(st) {
    const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;
    const lx = state.listener.x, ly = state.listener.y;
    const dxM = (st.x - lx) * ch.widthM;
    const dyM = (st.y - ly) * ch.heightM;
    const dzM = Math.max(2.0, ch.ceilingM * 0.42 - st.lengthM * 0.5);
    const directDist = Math.sqrt(dxM * dxM + dyM * dyM + dzM * dzM);
    const directMs = (directDist / ch.c) * 1000;
    const pan = Math.max(-0.92, Math.min(0.92, dxM / (ch.widthM * 0.42)));
    const directGain = 1 / (1 + 0.022 * directDist);
    const echoes = [];
    const poly = ch.poly;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const img = reflectPointOverLine(st.x, st.y, a[0], a[1], b[0], b[1]);
      const hit = segmentIntersection(img.x, img.y, lx, ly, a[0], a[1], b[0], b[1]);
      if (!hit) continue;
      const d1x = (hit.x - st.x) * ch.widthM, d1y = (hit.y - st.y) * ch.heightM;
      const d2x = (lx - hit.x) * ch.widthM, d2y = (ly - hit.y) * ch.heightM;
      const pathDist = Math.hypot(d1x, d1y, dzM * 0.6) + Math.hypot(d2x, d2y, dzM * 0.6);
      if (pathDist <= directDist + 1.5) continue;
      const delayMs = (pathDist / ch.c) * 1000;
      const gain = state.reflectivity * (1 / (1 + 0.028 * pathDist));
      const echoPan = Math.max(-0.95, Math.min(0.95, ((hit.x - lx) * ch.widthM) / (ch.widthM * 0.40)));
      echoes.push({ bounceX: hit.x, bounceY: hit.y, distM: pathDist, delayMs, gain, pan: echoPan, wallIdx: i });
    }
    echoes.sort((a, b) => a.delayMs - b.delayMs);
    return { stIndex: st.index, noteName: st.noteName, directDist, directMs, pan, directGain, echoes: echoes.slice(0, 10) };
  }

  // Web Audio Modal Lithophone Engine
  const audio = {
    ctx: null,
    master: null,
    comp: null,
    dryGain: null,
    wetGain: null,
    convolver: null,
    ready: false
  };

  function buildReverbBuffer(ctx, decaySec, reflectivity) {
    const rate = ctx.sampleRate;
    const len = Math.max(rate * 0.8, Math.floor(rate * Math.min(6.8, decaySec + 0.4)));
    const buf = ctx.createBuffer(2, len, rate);
    const damp = 0.25 + (1 - reflectivity) * 0.65;
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / rate;
        const env = Math.exp(-3.4 * t / Math.max(0.5, decaySec));
        const early = t < 0.09 ? (Math.sin(i * 0.07 + ch * 1.4) * 0.4 + 0.6) : 1.0;
        const white = (Math.random() * 2 - 1) * env * early;
        lp = lp * (0.72 + damp * 0.22) + white * (0.28 - damp * 0.15);
        data[i] = lp * 0.65;
      }
    }
    return buf;
  }

  function ensureAudio() {
    if (!audio.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audio.ctx = new AC();
      audio.comp = audio.ctx.createDynamicsCompressor();
      audio.comp.threshold.value = -14;
      audio.comp.knee.value = 18;
      audio.comp.ratio.value = 6;
      audio.master = audio.ctx.createGain();
      audio.master.gain.value = 0.78;
      audio.dryGain = audio.ctx.createGain();
      audio.dryGain.gain.value = 0.72;
      audio.wetGain = audio.ctx.createGain();
      audio.wetGain.gain.value = 0.52;
      audio.convolver = audio.ctx.createConvolver();
      audio.convolver.buffer = buildReverbBuffer(audio.ctx, state.decayTime, state.reflectivity);
      audio.dryGain.connect(audio.comp);
      audio.convolver.connect(audio.wetGain);
      audio.wetGain.connect(audio.comp);
      audio.comp.connect(audio.master);
      audio.master.connect(audio.ctx.destination);
      audio.ready = true;
    }
    if (audio.ctx.state === 'suspended') {
      audio.ctx.resume().catch(() => {});
    }
    const badge = document.getElementById('audioStateBadge');
    if (badge) badge.textContent = 'Audio: Live Web Audio';
    return true;
  }

  function refreshReverbIR() {
    if (!audio.ctx || !audio.convolver) return;
    audio.convolver.buffer = buildReverbBuffer(audio.ctx, state.decayTime, state.reflectivity);
    if (audio.wetGain) {
      audio.wetGain.gain.setTargetAtTime(0.28 + state.reflectivity * 0.42, audio.ctx.currentTime, 0.05);
    }
  }

  function triggerModalVoice(freq, startTime, gainScale, panVal, mallet, isEcho) {
    if (!audio.ctx) return;
    const ctx = audio.ctx;
    const sustainMul = state.sustain ? 1.0 : 0.42;
    const baseDecay = Math.max(0.55, state.decayTime * 0.72 * sustainMul * (isEcho ? 0.65 : 1.0));
    const voiceOut = ctx.createGain();
    voiceOut.gain.value = gainScale;
    let node = voiceOut;
    if (isEcho) {
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass';
      lpf.frequency.value = Math.min(3400, freq * 3.2);
      voiceOut.connect(lpf);
      node = lpf;
    }
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = panVal;
      node.connect(panner);
      panner.connect(audio.dryGain);
      panner.connect(audio.convolver);
    } else {
      node.connect(audio.dryGain);
      node.connect(audio.convolver);
    }
    const modeCount = isEcho ? 2 : mallet.partials.length;
    for (let m = 0; m < modeCount; m++) {
      const pFreq = freq * mallet.ratios[m];
      if (pFreq > 12500) continue;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pFreq, startTime);
      const g = ctx.createGain();
      const amp = mallet.partials[m] * 0.24;
      const dec = Math.max(0.12, baseDecay * mallet.decayMul[m]);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(amp, startTime + mallet.attack);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + mallet.attack + dec);
      osc.connect(g);
      g.connect(voiceOut);
      osc.start(startTime);
      osc.stop(startTime + mallet.attack + dec + 0.04);
    }
    if (!isEcho && mallet.clickGain > 0.01) {
      const clickOsc = ctx.createOscillator();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(mallet.clickFreq, startTime);
      clickOsc.frequency.exponentialRampToValueAtTime(Math.max(120, mallet.clickFreq * 0.28), startTime + 0.028);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, startTime);
      cg.gain.linearRampToValueAtTime(mallet.clickGain * 0.25, startTime + 0.002);
      cg.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.032);
      clickOsc.connect(cg);
      cg.connect(voiceOut);
      clickOsc.start(startTime);
      clickOsc.stop(startTime + 0.04);
    }
  }


  const $ = (id) => document.getElementById(id);

  const dom = {
    climateBadge: $('climateBadge'),
    activeWavesBadge: $('activeWavesBadge'),
    audioStateBadge: $('audioStateBadge'),
    pieceSelect: $('pieceSelect'),
    playPieceBtn: $('playPieceBtn'),
    clearWavesBtn: $('clearWavesBtn'),
    stageHint: $('stageHint'),
    cavernCanvas: $('cavernCanvas'),
    irReadout: $('irReadout'),
    irCanvas: $('irCanvas'),
    chamberSelect: $('chamberSelect'),
    malletSelect: $('malletSelect'),
    reverbVal: $('reverbVal'),
    reverbSlider: $('reverbSlider'),
    reflectVal: $('reflectVal'),
    reflectSlider: $('reflectSlider'),
    tempoVal: $('tempoVal'),
    tempoSlider: $('tempoSlider'),
    spatialDelayToggle: $('spatialDelayToggle'),
    rayTraceToggle: $('rayTraceToggle'),
    stalactiteIdTag: $('stalactiteIdTag'),
    inspNote: $('inspNote'),
    inspDims: $('inspDims'),
    inspDist: $('inspDist'),
    inspDelay: $('inspDelay'),
    shaveVal: $('shaveVal'),
    shaveSlider: $('shaveSlider'),
    strikeSelectedBtn: $('strikeSelectedBtn'),
    resetTuneBtn: $('resetTuneBtn'),
    modalCanvas: $('modalCanvas'),
    presetCountTag: $('presetCountTag'),
    presetNameInput: $('presetNameInput'),
    savePresetBtn: $('savePresetBtn'),
    presetList: $('presetList'),
    sustainToggle: $('sustainToggle'),
    chordArpBtn: $('chordArpBtn'),
    keyboard: $('keyboard')
  };

  const cCtx = dom.cavernCanvas.getContext('2d');
  const irCtx = dom.irCanvas.getContext('2d');
  const mCtx = dom.modalCanvas.getContext('2d');
  let pointerDownOnKeyboard = false;
  let arpTimers = [];

  function updateReverb() {
    if (!audio.ctx || !audio.convolver) return;
    audio.convolver.buffer = buildReverbBuffer(audio.ctx, state.decayTime, state.reflectivity);
    const wet = 0.22 + state.reflectivity * 0.44;
    audio.wetGain.gain.setTargetAtTime(wet, audio.ctx.currentTime, 0.04);
  }

  function updateClimateBadge() {
    const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;
    if (dom.climateBadge) {
      dom.climateBadge.textContent = `${ch.tempC}°C · ${ch.rh}% RH · c=${ch.c} m/s`;
    }
  }

  function depositHeat(nx, ny, amount, radiusCells) {
    const cx = Math.floor(nx * state.heatW);
    const cy = Math.floor(ny * state.heatH);
    const r = radiusCells || 4;
    for (let dy = -r; dy <= r; dy++) {
      const y = cy + dy;
      if (y < 0 || y >= state.heatH) continue;
      for (let dx = -r; dx <= r; dx++) {
        const x = cx + dx;
        if (x < 0 || x >= state.heatW) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const falloff = Math.exp(-d2 / (r * r * 0.42));
        const idx = y * state.heatW + x;
        state.heatGrid[idx] = Math.min(2.4, state.heatGrid[idx] + amount * falloff);
      }
    }
  }

  function pulseKeyVisual(index, durationMs) {
    const keyEl = dom.keyboard && dom.keyboard.querySelector(`[data-idx="${index}"]`);
    if (!keyEl) return;
    keyEl.classList.add('active');
    if (state.activeKeyTimers.has(index)) {
      clearTimeout(state.activeKeyTimers.get(index));
    }
    const tid = setTimeout(() => {
      keyEl.classList.remove('active');
      state.activeKeyTimers.delete(index);
    }, durationMs || 280);
    state.activeKeyTimers.set(index, tid);
  }

  function syncSelectedKey() {
    if (!dom.keyboard) return;
    const prev = dom.keyboard.querySelector('.selected');
    if (prev) prev.classList.remove('selected');
    const next = dom.keyboard.querySelector(`[data-idx="${state.selectedIndex}"]`);
    if (next) next.classList.add('selected');
  }

  function strikeStalactite(index, velocity, opts) {
    const st = state.stalactites[index];
    if (!st) return;
    const vel = typeof velocity === 'number' ? Math.max(0.15, Math.min(1.0, velocity)) : 0.86;
    const options = opts || {};
    const nowPerf = performance.now();

    st.energy = Math.min(1.45, Math.max(st.energy * 0.55, 0) + 0.65 + vel * 0.55);
    st.lastStrike = nowPerf;

    if (!options.keepSelection) {
      state.selectedIndex = index;
      syncSelectedKey();
    }

    const ac = computeAcoustics(st);
    state.lastIR = ac;

    const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;
    state.waves.push({
      x: st.x,
      y: st.y,
      t0: nowPerf,
      maxMs: Math.max(950, state.decayTime * 360),
      freq: getEffectiveFreq(st),
      noteName: st.noteName,
      velocity: vel,
      speedNormX: (ch.c / ch.widthM) * 0.24,
      speedNormY: (ch.c / ch.heightM) * 0.24,
      stIndex: st.index
    });
    if (state.waves.length > 32) state.waves.shift();

    state.rays.push({
      t0: nowPerf,
      duration: 2100,
      sx: st.x,
      sy: st.y,
      lx: state.listener.x,
      ly: state.listener.y,
      echoes: ac.echoes,
      directMs: ac.directMs,
      noteName: st.noteName
    });
    if (state.rays.length > 10) state.rays.shift();

    depositHeat(st.x, st.y, 0.95 * vel, 5);
    depositHeat(state.listener.x, state.listener.y, 0.32 * vel, 4);
    for (let i = 0; i < Math.min(5, ac.echoes.length); i++) {
      depositHeat(ac.echoes[i].bounceX, ac.echoes[i].bounceY, 0.45 * vel * ac.echoes[i].gain, 4);
    }

    if (ensureAudio() && audio.ctx) {
      const tNow = audio.ctx.currentTime + 0.005;
      const freq = getEffectiveFreq(st);
      const mallet = MALLETS[state.malletId] || MALLETS.rubber;
      const directDelay = state.spatialDelay ? (ac.directMs / 1000) : 0;
      triggerModalVoice(freq, tNow + directDelay, vel * ac.directGain * 0.72, ac.pan, mallet, false);

      const maxEchoes = state.spatialDelay ? Math.min(4, ac.echoes.length) : Math.min(2, ac.echoes.length);
      for (let i = 0; i < maxEchoes; i++) {
        const ec = ac.echoes[i];
        const ecDelay = state.spatialDelay ? (ec.delayMs / 1000) : (ec.delayMs / 1000) * 0.3;
        triggerModalVoice(freq, tNow + ecDelay, vel * ec.gain * 0.34, ec.pan, mallet, true);
      }
    }

    pulseKeyVisual(index, state.sustain ? 360 : 190);
    updateInspector();
  }

  function updateInspector() {
    const st = state.stalactites[state.selectedIndex] || state.stalactites[0];
    if (!st) return;
    const ac = computeAcoustics(st);
    const freq = getEffectiveFreq(st);
    if (dom.stalactiteIdTag) dom.stalactiteIdTag.textContent = `#${String(st.id).padStart(2, '0')} / 37`;
    if (dom.inspNote) dom.inspNote.textContent = `${st.noteName} · ${freq.toFixed(1)} Hz`;
    if (dom.inspDims) dom.inspDims.textContent = `${st.lengthM.toFixed(2)} m × ${st.diameterCm.toFixed(1)} cm`;
    if (dom.inspDist) dom.inspDist.textContent = `${ac.directDist.toFixed(1)} m`;
    if (dom.inspDelay) dom.inspDelay.textContent = `${ac.directMs.toFixed(1)} ms (${ac.echoes.length} echoes)`;
    if (dom.shaveSlider) dom.shaveSlider.value = String(st.cents || 0);
    if (dom.shaveVal) {
      const c = Math.round(st.cents || 0);
      dom.shaveVal.textContent = `${c >= 0 ? '+' : ''}${c}¢`;
    }
    drawModalCanvas(st);
    drawIRCanvas(state.lastIR || ac);
  }

  function drawModalCanvas(st) {
    if (!mCtx) return;
    const w = dom.modalCanvas.width;
    const h = dom.modalCanvas.height;
    mCtx.clearRect(0, 0, w, h);
    mCtx.fillStyle = '#0e0c0a';
    mCtx.fillRect(0, 0, w, h);

    mCtx.strokeStyle = 'rgba(218, 173, 102, 0.14)';
    mCtx.lineWidth = 1;
    for (let y = 16; y < h; y += 16) {
      mCtx.beginPath();
      mCtx.moveTo(0, y);
      mCtx.lineTo(w, y);
      mCtx.stroke();
    }

    const mallet = MALLETS[state.malletId] || MALLETS.rubber;
    const f0 = getEffectiveFreq(st);
    const maxFreq = Math.max(2400, f0 * 8.2);
    const padL = 10, padR = 10, baseY = h - 14;

    mallet.ratios.forEach((ratio, idx) => {
      const f = f0 * ratio;
      const amp = mallet.partials[idx] || 0.1;
      const x = padL + Math.min(1, Math.log2(1 + (f / maxFreq) * 15) / 4) * (w - padL - padR);
      const barH = Math.max(6, amp * (baseY - 10) * (0.85 + Math.min(0.4, st.energy * 0.3)));

      const grad = mCtx.createLinearGradient(0, baseY - barH, 0, baseY);
      if (idx === 0) {
        grad.addColorStop(0, '#5eead4');
        grad.addColorStop(1, 'rgba(45, 212, 191, 0.15)');
      } else {
        grad.addColorStop(0, '#f5b963');
        grad.addColorStop(1, 'rgba(245, 185, 99, 0.14)');
      }
      mCtx.fillStyle = grad;
      mCtx.fillRect(x - 4, baseY - barH, 8, barH);

      mCtx.fillStyle = idx === 0 ? '#7ef6e5' : '#e2c493';
      mCtx.font = '9px monospace';
      mCtx.textAlign = 'center';
      const lbl = f >= 1000 ? `${(f / 1000).toFixed(1)}k` : `${Math.round(f)}`;
      mCtx.fillText(lbl, Math.max(16, Math.min(w - 16, x)), h - 3);
    });
  }

  function drawIRCanvas(ir) {
    if (!irCtx || !ir) return;
    const w = dom.irCanvas.width;
    const h = dom.irCanvas.height;
    irCtx.clearRect(0, 0, w, h);
    irCtx.fillStyle = '#0d0b09';
    irCtx.fillRect(0, 0, w, h);

    const maxMs = 460;
    const padL = 12, padR = 12, baseY = h - 13;
    const spanW = w - padL - padR;

    irCtx.strokeStyle = 'rgba(220, 180, 120, 0.12)';
    irCtx.fillStyle = 'rgba(205, 185, 152, 0.55)';
    irCtx.font = '9px monospace';
    irCtx.textAlign = 'center';
    [0, 100, 200, 300, 400].forEach((ms) => {
      const x = padL + (ms / maxMs) * spanW;
      irCtx.beginPath();
      irCtx.moveTo(x, 4);
      irCtx.lineTo(x, baseY);
      irCtx.stroke();
      irCtx.fillText(`${ms}ms`, x, h - 2);
    });

    // Diffuse cavern reverberation envelope
    irCtx.beginPath();
    irCtx.moveTo(padL + (Math.min(maxMs, ir.directMs) / maxMs) * spanW, baseY);
    for (let ms = Math.floor(ir.directMs); ms <= maxMs; ms += 6) {
      const dt = Math.max(0, (ms - ir.directMs) / 1000);
      const env = Math.exp(-dt * (2.6 / Math.max(0.6, state.decayTime))) * state.reflectivity * 0.42;
      const x = padL + (ms / maxMs) * spanW;
      const y = baseY - env * (baseY - 8);
      irCtx.lineTo(x, y);
    }
    irCtx.lineTo(padL + spanW, baseY);
    irCtx.closePath();
    irCtx.fillStyle = 'rgba(245, 175, 86, 0.13)';
    irCtx.fill();

    // Early reflection spikes
    (ir.echoes || []).forEach((ec) => {
      if (ec.delayMs > maxMs) return;
      const x = padL + (ec.delayMs / maxMs) * spanW;
      const spikeH = Math.max(5, Math.min(1, ec.gain * 1.15) * (baseY - 8));
      irCtx.strokeStyle = 'rgba(245, 185, 99, 0.88)';
      irCtx.lineWidth = 2;
      irCtx.beginPath();
      irCtx.moveTo(x, baseY);
      irCtx.lineTo(x, baseY - spikeH);
      irCtx.stroke();
    });

    // Direct arrival spike
    const dx = padL + (Math.min(maxMs, ir.directMs) / maxMs) * spanW;
    const dh = Math.max(10, Math.min(1, ir.directGain) * (baseY - 6));
    irCtx.strokeStyle = '#4ee8d2';
    irCtx.lineWidth = 2.6;
    irCtx.beginPath();
    irCtx.moveTo(dx, baseY);
    irCtx.lineTo(dx, baseY - dh);
    irCtx.stroke();

    if (dom.irReadout) {
      dom.irReadout.textContent = `${ir.noteName} · Direct ${ir.directMs.toFixed(1)} ms · ${(ir.echoes || []).length} early reflections · RT60 ${state.decayTime.toFixed(1)}s`;
    }
  }

  function buildKeyboard() {
    if (!dom.keyboard) return;
    dom.keyboard.innerHTML = '';
    const whites = state.stalactites.filter((s) => !s.isBlack);
    const totalWhites = whites.length || 22;
    let whiteSeen = 0;

    state.stalactites.forEach((st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.idx = String(st.index);
      btn.title = `Stalactite #${st.id} · ${st.noteName} (${getEffectiveFreq(st).toFixed(1)} Hz)`;
      if (!st.isBlack) {
        btn.className = 'key-white' + (st.index === state.selectedIndex ? ' selected' : '');
        btn.innerHTML = `<span class="key-bind">${st.bindKey || ''}</span><span class="key-note">${st.noteName}</span>`;
        whiteSeen += 1;
      } else {
        btn.className = 'key-black' + (st.index === state.selectedIndex ? ' selected' : '');
        const leftPct = (whiteSeen / totalWhites) * 100 - 1.425;
        btn.style.left = `${leftPct.toFixed(3)}%`;
        btn.innerHTML = `<span class="key-bind">${st.bindKey || ''}</span>`;
      }
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        pointerDownOnKeyboard = true;
        strikeStalactite(st.index, 0.88);
      });
      btn.addEventListener('pointerenter', () => {
        if (pointerDownOnKeyboard) {
          strikeStalactite(st.index, 0.78);
        }
      });
      dom.keyboard.appendChild(btn);
    });
  }

  function stopPiece() {
    if (state.pieceTimer) {
      clearInterval(state.pieceTimer);
      state.pieceTimer = null;
    }
    state.playingPiece = false;
    if (dom.playPieceBtn) {
      dom.playPieceBtn.textContent = 'Play Organ Roll';
      dom.playPieceBtn.classList.remove('playing');
    }
  }

  function startPiece() {
    stopPiece();
    ensureAudio();
    const pieceId = (dom.pieceSelect && dom.pieceSelect.value) || 'cathedral';
    const piece = PIECES[pieceId] || PIECES.cathedral;
    state.playingPiece = true;
    state.pieceBeat = -0.001;
    state.pieceLastTime = performance.now();
    if (dom.playPieceBtn) {
      dom.playPieceBtn.textContent = 'Stop Roll';
      dom.playPieceBtn.classList.add('playing');
    }

    state.pieceTimer = setInterval(() => {
      if (!state.playingPiece) return;
      const now = performance.now();
      const dtSec = Math.min(0.12, (now - state.pieceLastTime) / 1000);
      state.pieceLastTime = now;
      const beatsPerSec = state.tempo / 60;
      const prevBeat = state.pieceBeat;
      let nextBeat = prevBeat + dtSec * beatsPerSec;
      const curPieceId = (dom.pieceSelect && dom.pieceSelect.value) || 'cathedral';
      const curPiece = PIECES[curPieceId] || piece;
      const len = curPiece.lengthBeats || 16;

      const triggerRange = (a, b) => {
        for (let i = 0; i < curPiece.events.length; i++) {
          const ev = curPiece.events[i];
          const evBeat = ev[0];
          if (evBeat > a && evBeat <= b) {
            const st = state.stalactites.find((s) => s.midi === ev[1]);
            if (st) strikeStalactite(st.index, ev[3] || 0.8, { keepSelection: true });
          }
        }
      };

      if (nextBeat >= len) {
        triggerRange(prevBeat, len - 0.0001);
        nextBeat -= len;
        triggerRange(-0.001, nextBeat);
      } else {
        triggerRange(prevBeat, nextBeat);
      }
      state.pieceBeat = nextBeat;
    }, 22);
  }

  function playChordArp() {
    arpTimers.forEach((t) => clearTimeout(t));
    arpTimers = [];
    ensureAudio();
    const base = Math.max(0, Math.min(state.stalactites.length - 1, state.selectedIndex));
    const intervals = [0, 4, 7, 11, 14, 19];
    intervals.forEach((semi, idx) => {
      const target = base + semi;
      if (target >= state.stalactites.length) return;
      const tid = setTimeout(() => {
        strikeStalactite(target, 0.86 - idx * 0.05, { keepSelection: idx > 0 });
      }, idx * 115);
      arpTimers.push(tid);
    });
  }

  function tracePolyPath(ctx, poly, w, h) {
    ctx.beginPath();
    poly.forEach((pt, idx) => {
      const px = pt[0] * w;
      const py = pt[1] * h;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
  }

  function drawMapOrHeatmap(now, isHeatmap) {
    const w = dom.cavernCanvas.width;
    const h = dom.cavernCanvas.height;
    const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;

    // Cavern bedrock backdrop
    const bg = cCtx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0, '#1c1713');
    bg.addColorStop(1, '#090807');
    cCtx.fillStyle = bg;
    cCtx.fillRect(0, 0, w, h);

    // Subtle survey grid
    cCtx.strokeStyle = 'rgba(214, 176, 118, 0.05)';
    cCtx.lineWidth = 1;
    for (let x = 40; x < w; x += 40) {
      cCtx.beginPath(); cCtx.moveTo(x, 0); cCtx.lineTo(x, h); cCtx.stroke();
    }
    for (let y = 40; y < h; y += 40) {
      cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(w, y); cCtx.stroke();
    }

    // Chamber interior clipped region
    cCtx.save();
    tracePolyPath(cCtx, ch.poly, w, h);
    const roomGrad = cCtx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.48);
    roomGrad.addColorStop(0, '#231c15');
    roomGrad.addColorStop(0.7, '#16120e');
    roomGrad.addColorStop(1, '#100d0a');
    cCtx.fillStyle = roomGrad;
    cCtx.fill();
    cCtx.clip();

    // Subterranean reflection pool
    if (ch.pool && ch.pool.length >= 3) {
      tracePolyPath(cCtx, ch.pool, w, h);
      const poolGrad = cCtx.createLinearGradient(0, h * 0.3, 0, h * 0.85);
      poolGrad.addColorStop(0, 'rgba(34, 134, 138, 0.24)');
      poolGrad.addColorStop(1, 'rgba(14, 72, 82, 0.34)');
      cCtx.fillStyle = poolGrad;
      cCtx.fill();
      cCtx.strokeStyle = 'rgba(94, 234, 212, 0.26)';
      cCtx.lineWidth = 1.2;
      cCtx.stroke();
    }

    // Acoustic Energy Field Heatmap overlay
    if (isHeatmap) {
      const cellW = w / state.heatW;
      const cellH = h / state.heatH;
      for (let gy = 0; gy < state.heatH; gy++) {
        for (let gx = 0; gx < state.heatW; gx++) {
          const v = state.heatGrid[gy * state.heatW + gx];
          if (v < 0.015) continue;
          const norm = Math.min(1, v / 1.4);
          let r, g, b;
          if (norm < 0.45) {
            const t = norm / 0.45;
            r = Math.round(18 + 38 * t);
            g = Math.round(80 + 130 * t);
            b = Math.round(135 + 70 * t);
          } else {
            const t = (norm - 0.45) / 0.55;
            r = Math.round(56 + 199 * t);
            g = Math.round(210 - 25 * t);
            b = Math.round(205 - 145 * t);
          }
          cCtx.fillStyle = `rgba(${r},${g},${b},${(0.16 + norm * 0.68).toFixed(3)})`;
          cCtx.fillRect(gx * cellW - 1, gy * cellH - 1, cellW + 2, cellH + 2);
        }
      }
    }

    // Expanding wavefronts
    for (let i = 0; i < state.waves.length; i++) {
      const wv = state.waves[i];
      const age = now - wv.t0;
      const progress = age / wv.maxMs;
      if (progress >= 1) continue;
      const rx = (age / 1000) * wv.speedNormX * w;
      const ry = (age / 1000) * wv.speedNormY * h;
      const alpha = (1 - progress) * (1 - progress) * (isHeatmap ? 0.35 : 0.72) * wv.velocity;

      cCtx.strokeStyle = `rgba(94, 234, 212, ${(alpha * 0.85).toFixed(3)})`;
      cCtx.lineWidth = 2.2 * (1 - progress * 0.6);
      cCtx.beginPath();
      cCtx.ellipse(wv.x * w, wv.y * h, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2);
      cCtx.stroke();

      if (rx > 16) {
        cCtx.strokeStyle = `rgba(245, 185, 99, ${(alpha * 0.48).toFixed(3)})`;
        cCtx.lineWidth = 1.2;
        cCtx.beginPath();
        cCtx.ellipse(wv.x * w, wv.y * h, Math.max(2, rx * 0.78), Math.max(2, ry * 0.78), 0, 0, Math.PI * 2);
        cCtx.stroke();
      }
    }

    // First-order acoustic reflection rays
    if (state.showReflections) {
      for (let i = 0; i < state.rays.length; i++) {
        const ray = state.rays[i];
        const age = now - ray.t0;
        const alpha = Math.max(0, 1 - age / ray.duration);
        if (alpha <= 0.01) continue;

        // Direct ray
        cCtx.strokeStyle = `rgba(78, 232, 210, ${(alpha * 0.78).toFixed(3)})`;
        cCtx.lineWidth = 1.8;
        cCtx.setLineDash([]);
        cCtx.beginPath();
        cCtx.moveTo(ray.sx * w, ray.sy * h);
        cCtx.lineTo(ray.lx * w, ray.ly * h);
        cCtx.stroke();

        // Wall-bounced reflection rays
        cCtx.setLineDash([4, 4]);
        const count = Math.min(6, ray.echoes.length);
        for (let k = 0; k < count; k++) {
          const ec = ray.echoes[k];
          const ea = alpha * Math.min(0.85, 0.25 + ec.gain * 0.75);
          cCtx.strokeStyle = `rgba(245, 185, 99, ${ea.toFixed(3)})`;
          cCtx.lineWidth = 1.2;
          cCtx.beginPath();
          cCtx.moveTo(ray.sx * w, ray.sy * h);
          cCtx.lineTo(ec.bounceX * w, ec.bounceY * h);
          cCtx.lineTo(ray.lx * w, ray.ly * h);
          cCtx.stroke();

          cCtx.fillStyle = `rgba(255, 212, 138, ${(ea * 1.1).toFixed(3)})`;
          cCtx.beginPath();
          cCtx.arc(ec.bounceX * w, ec.bounceY * h, 2.7, 0, Math.PI * 2);
          cCtx.fill();
        }
        cCtx.setLineDash([]);
      }
    }

    cCtx.restore();

    // Limestone chamber walls
    tracePolyPath(cCtx, ch.poly, w, h);
    cCtx.strokeStyle = 'rgba(218, 173, 102, 0.52)';
    cCtx.lineWidth = 3;
    cCtx.stroke();
    cCtx.strokeStyle = 'rgba(255, 230, 176, 0.16)';
    cCtx.lineWidth = 7;
    cCtx.stroke();

    // 37 Stalactites
    for (let i = 0; i < state.stalactites.length; i++) {
      const st = state.stalactites[i];
      const px = st.x * w;
      const py = st.y * h;
      const baseR = 4.2 + Math.min(5.2, st.diameterCm * 0.16);
      const isSel = i === state.selectedIndex;
      const isHov = i === state.hoveredIndex;

      if (st.energy > 0.03) {
        const glow = cCtx.createRadialGradient(px, py, 1, px, py, baseR + 14 * st.energy);
        glow.addColorStop(0, `rgba(255, 214, 132, ${Math.min(0.85, st.energy * 0.72).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(255, 214, 132, 0)');
        cCtx.fillStyle = glow;
        cCtx.beginPath();
        cCtx.arc(px, py, baseR + 14 * st.energy, 0, Math.PI * 2);
        cCtx.fill();
      }

      cCtx.fillStyle = st.energy > 0.08 ? '#ffd68a' : (st.isBlack ? '#8f7454' : '#d6b482');
      cCtx.beginPath();
      cCtx.arc(px, py, baseR, 0, Math.PI * 2);
      cCtx.fill();

      cCtx.strokeStyle = isSel ? '#4ee8d2' : (isHov ? '#fff3d4' : 'rgba(20, 15, 10, 0.8)');
      cCtx.lineWidth = isSel ? 2.4 : (isHov ? 1.8 : 1.1);
      cCtx.stroke();

      if (isSel || isHov || st.energy > 0.28) {
        cCtx.fillStyle = isSel ? '#7ef6e5' : '#f8e6c6';
        cCtx.font = 'bold 10px monospace';
        cCtx.textAlign = 'center';
        cCtx.fillText(st.noteName, px, py - baseR - 5);
      }
    }

    // Draggable Listener / Console marker
    const lx = state.listener.x * w;
    const ly = state.listener.y * h;
    cCtx.save();
    cCtx.strokeStyle = 'rgba(78, 232, 210, 0.35)';
    cCtx.lineWidth = 1.2;
    cCtx.beginPath(); cCtx.arc(lx, ly, 16, 0, Math.PI * 2); cCtx.stroke();
    cCtx.fillStyle = '#0d2626';
    cCtx.strokeStyle = '#4ee8d2';
    cCtx.lineWidth = 2.2;
    cCtx.beginPath(); cCtx.arc(lx, ly, 9.5, 0, Math.PI * 2); cCtx.fill(); cCtx.stroke();
    cCtx.fillStyle = '#4ee8d2';
    cCtx.beginPath(); cCtx.arc(lx, ly, 3.2, 0, Math.PI * 2); cCtx.fill();
    cCtx.font = 'bold 9px monospace';
    cCtx.textAlign = 'center';
    cCtx.fillText('LISTENER', lx, ly + 24);
    cCtx.restore();

    // HUD overlay
    cCtx.fillStyle = 'rgba(242, 224, 192, 0.78)';
    cCtx.font = '11px monospace';
    cCtx.textAlign = 'left';
    cCtx.fillText(`${ch.name} · ${ch.widthM}m × ${ch.heightM}m · Ceiling ${ch.ceilingM}m`, 14, 22);
    if (isHeatmap) {
      cCtx.fillStyle = 'rgba(94, 234, 212, 0.85)';
      cCtx.fillText('Standing Acoustic Energy Density Field', 14, 38);
    }
  }

  function drawElevationView(now) {
    const w = dom.cavernCanvas.width;
    const h = dom.cavernCanvas.height;
    const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;

    const bg = cCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#19140f');
    bg.addColorStop(0.75, '#0f0c09');
    bg.addColorStop(1, '#081316');
    cCtx.fillStyle = bg;
    cCtx.fillRect(0, 0, w, h);

    // Cavern ceiling arch
    const ceilY = (x) => {
      const nx = x / w;
      return 44 + Math.sin(nx * Math.PI) * -22 + Math.sin(nx * 19) * 5;
    };
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(w, 0);
    for (let x = w; x >= 0; x -= 12) {
      cCtx.lineTo(x, ceilY(x));
    }
    cCtx.closePath();
    cCtx.fillStyle = '#261e16';
    cCtx.fill();
    cCtx.strokeStyle = 'rgba(218, 173, 102, 0.45)';
    cCtx.lineWidth = 2;
    cCtx.stroke();

    // Cavern floor & pool
    const floorY = h - 54;
    cCtx.fillStyle = '#1b1510';
    cCtx.fillRect(0, floorY, w, h - floorY);
    if (ch.pool) {
      const pGrad = cCtx.createLinearGradient(0, floorY, 0, h);
      pGrad.addColorStop(0, 'rgba(45, 168, 168, 0.25)');
      pGrad.addColorStop(1, 'rgba(10, 48, 56, 0.45)');
      cCtx.fillStyle = pGrad;
      cCtx.fillRect(w * 0.25, floorY + 2, w * 0.55, h - floorY);
    }
    cCtx.strokeStyle = 'rgba(218, 173, 102, 0.3)';
    cCtx.beginPath(); cCtx.moveTo(0, floorY); cCtx.lineTo(w, floorY); cCtx.stroke();

    // Hanging 37 stalactites
    const padX = 34;
    const stepX = (w - padX * 2) / Math.max(1, state.stalactites.length - 1);
    const maxLen = Math.max(...state.stalactites.map((s) => s.lengthM), 3.2);

    for (let i = 0; i < state.stalactites.length; i++) {
      const st = state.stalactites[i];
      const x = padX + i * stepX;
      const topY = ceilY(x) - 2;
      const pxLen = 58 + (st.lengthM / maxLen) * 235;
      const topHalfW = 4.5 + Math.min(7, st.diameterCm * 0.22);
      const vib = st.energy > 0.02 ? Math.sin(now * 0.06 + i) * st.energy * 3.8 : 0;
      const isSel = i === state.selectedIndex;
      const isHov = i === state.hoveredIndex;

      const grad = cCtx.createLinearGradient(x, topY, x, topY + pxLen);
      grad.addColorStop(0, '#5a4632');
      grad.addColorStop(0.65, st.energy > 0.08 ? '#f4c377' : '#b48d5e');
      grad.addColorStop(1, isSel ? '#5eead4' : '#e4c798');

      cCtx.fillStyle = grad;
      cCtx.beginPath();
      cCtx.moveTo(x - topHalfW, topY);
      cCtx.lineTo(x + topHalfW, topY);
      cCtx.lineTo(x + vib + 1.5, topY + pxLen);
      cCtx.lineTo(x + vib - 1.5, topY + pxLen);
      cCtx.closePath();
      cCtx.fill();

      if (isSel || isHov) {
        cCtx.strokeStyle = isSel ? '#4ee8d2' : '#fff0cf';
        cCtx.lineWidth = 1.6;
        cCtx.stroke();
      }

      // Solenoid plunger mallet indicator
      const strikeShift = st.energy > 0.15 ? 4.5 : 0;
      const malletY = topY + pxLen * 0.72;
      cCtx.strokeStyle = 'rgba(180, 155, 120, 0.45)';
      cCtx.lineWidth = 1.2;
      cCtx.beginPath();
      cCtx.moveTo(x + topHalfW + 6, malletY);
      cCtx.lineTo(x + topHalfW + 1 - strikeShift, malletY);
      cCtx.stroke();
      cCtx.fillStyle = st.energy > 0.15 ? '#5eead4' : '#c9934c';
      cCtx.beginPath();
      cCtx.arc(x + topHalfW + 1 - strikeShift, malletY, 2.2, 0, Math.PI * 2);
      cCtx.fill();

      // Note label at bottom for C notes, selected, or hovered
      if (st.midi % 12 === 0 || isSel || isHov) {
        cCtx.fillStyle = isSel ? '#5eead4' : 'rgba(232, 211, 178, 0.78)';
        cCtx.font = isSel ? 'bold 10px monospace' : '9px monospace';
        cCtx.textAlign = 'center';
        cCtx.fillText(st.noteName, x, floorY + 18);
      }
    }

    // Selected acoustic path to listener on floor
    const sel = state.stalactites[state.selectedIndex];
    if (sel) {
      const sx = padX + sel.index * stepX;
      const sy = ceilY(sx) + (58 + (sel.lengthM / maxLen) * 235) * 0.75;
      const lx = padX + state.listener.x * (w - padX * 2);
      const ly = floorY - 12;
      cCtx.strokeStyle = 'rgba(78, 232, 210, 0.45)';
      cCtx.setLineDash([4, 4]);
      cCtx.beginPath(); cCtx.moveTo(sx, sy); cCtx.lineTo(lx, ly); cCtx.stroke();
      cCtx.setLineDash([]);
      cCtx.fillStyle = '#4ee8d2';
      cCtx.beginPath(); cCtx.arc(lx, ly, 5, 0, Math.PI * 2); cCtx.fill();
      cCtx.font = 'bold 9px monospace';
      cCtx.textAlign = 'center';
      cCtx.fillText('CONSOLE', lx, floorY + 36);
    }

    cCtx.fillStyle = 'rgba(242, 224, 192, 0.8)';
    cCtx.font = '11px monospace';
    cCtx.textAlign = 'left';
    cCtx.fillText(`37-Stalactite Cross-Section · ${ch.name} · Ceiling ${ch.ceilingM} m`, 14, 18);
  }

  function updateHeatField() {
    const grid = state.heatGrid;
    const W = state.heatW;
    const H = state.heatH;
    for (let i = 0; i < grid.length; i++) {
      grid[i] *= 0.968;
      if (grid[i] < 0.004) grid[i] = 0;
    }
    // Light 4-neighbor diffusion
    for (let y = 1; y < H - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const idx = row + x;
        const avg = (grid[idx - 1] + grid[idx + 1] + grid[idx - W] + grid[idx + W]) * 0.25;
        grid[idx] = grid[idx] * 0.86 + avg * 0.14;
      }
    }
  }

  function animate(now) {
    let ringing = 0;
    for (let i = 0; i < state.stalactites.length; i++) {
      const st = state.stalactites[i];
      if (st.energy > 0.005) {
        st.energy *= 0.955;
        if (st.energy > 0.04) ringing += 1;
      } else {
        st.energy = 0;
      }
    }

    state.waves = state.waves.filter((wv) => (now - wv.t0) < wv.maxMs);
    state.rays = state.rays.filter((ry) => (now - ry.t0) < ry.duration);
    updateHeatField();

    if (dom.activeWavesBadge) {
      dom.activeWavesBadge.textContent = `${state.waves.length} waves · ${ringing} ringing`;
    }

    if (state.viewMode === 'elevation') {
      drawElevationView(now);
    } else {
      drawMapOrHeatmap(now, state.viewMode === 'heatmap');
    }

    requestAnimationFrame(animate);
  }

  function getCanvasNormPos(e) {
    const rect = dom.cavernCanvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (dom.cavernCanvas.width / rect.width);
    const cy = (e.clientY - rect.top) * (dom.cavernCanvas.height / rect.height);
    return { cx, cy, nx: cx / dom.cavernCanvas.width, ny: cy / dom.cavernCanvas.height };
  }

  function hitTestStalactite(cx, cy) {
    const w = dom.cavernCanvas.width;
    const h = dom.cavernCanvas.height;
    if (state.viewMode === 'elevation') {
      const padX = 34;
      const stepX = (w - padX * 2) / Math.max(1, state.stalactites.length - 1);
      const idx = Math.round((cx - padX) / stepX);
      if (idx >= 0 && idx < state.stalactites.length && cy > 18 && cy < h - 48) return idx;
      return -1;
    }
    let bestIdx = -1;
    let bestD = 18;
    for (let i = 0; i < state.stalactites.length; i++) {
      const st = state.stalactites[i];
      const d = Math.hypot(st.x * w - cx, st.y * h - cy);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function setViewMode(mode) {
    state.viewMode = mode;
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    if (dom.stageHint) {
      if (mode === 'elevation') {
        dom.stageHint.textContent = 'Click any hanging stalactite to strike its solenoid mallet · Compare calcite lengths across 3 octaves';
      } else if (mode === 'heatmap') {
        dom.stageHint.textContent = 'Play chords or rolls to watch standing acoustic energy diffuse across the cavern walls';
      } else {
        dom.stageHint.textContent = 'Click any stalactite to strike · Drag the teal LISTENER node to reshape spatial delays & wall reflections';
      }
    }
  }

  function collectTunings() {
    const map = {};
    state.stalactites.forEach((st) => {
      if (st.cents && Math.abs(st.cents) > 0.01) map[String(st.index)] = Math.round(st.cents);
    });
    return map;
  }

  function renderPresets() {
    if (!dom.presetList) return;
    if (dom.presetCountTag) dom.presetCountTag.textContent = `${state.presets.length} saved`;
    if (!state.presets.length) {
      dom.presetList.innerHTML = '<div class="preset-meta">No saved cavern presets yet.</div>';
      return;
    }
    dom.presetList.innerHTML = '';
    state.presets.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'preset-item';
      const ch = CHAMBERS[p.cavern] || CHAMBERS.luray;
      const info = document.createElement('div');
      info.className = 'preset-info';
      info.innerHTML = `<div class="preset-name"></div><div class="preset-meta">${ch.id} · ${p.mallet || 'rubber'} · RT60 ${Number(p.decayTime || 3.6).toFixed(1)}s</div>`;
      info.querySelector('.preset-name').textContent = p.name || 'Untitled Cavern';

      const btns = document.createElement('div');
      btns.className = 'preset-btns';
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'btn-mini';
      loadBtn.textContent = 'Load';
      loadBtn.addEventListener('click', () => applyPreset(p));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-mini btn-danger';
      delBtn.textContent = '×';
      delBtn.title = 'Delete preset';
      delBtn.addEventListener('click', () => deletePreset(p.id));

      btns.appendChild(loadBtn);
      btns.appendChild(delBtn);
      item.appendChild(info);
      item.appendChild(btns);
      dom.presetList.appendChild(item);
    });
  }

  function applyPreset(p) {
    if (!p) return;
    state.chamberId = CHAMBERS[p.cavern] ? p.cavern : 'luray';
    state.malletId = MALLETS[p.mallet] ? p.mallet : 'rubber';
    state.decayTime = Number(p.decayTime) || 3.6;
    state.reflectivity = typeof p.reflectivity === 'number' ? p.reflectivity : 0.84;
    state.tempo = Number(p.tempo) || 96;
    state.spatialDelay = p.spatialDelay !== false;
    state.showReflections = p.showReflections !== false;
    const ch = CHAMBERS[state.chamberId];
    const lx = p.listener && typeof p.listener.x === 'number' ? p.listener.x : ch.listener.x;
    const ly = p.listener && typeof p.listener.y === 'number' ? p.listener.y : ch.listener.y;
    state.listener = clampToChamber(lx, ly, ch);

    buildStalactites(state.chamberId, p.tunings || {});
    buildKeyboard();
    setViewMode(p.viewMode || 'map');

    if (dom.chamberSelect) dom.chamberSelect.value = state.chamberId;
    if (dom.malletSelect) dom.malletSelect.value = state.malletId;
    if (dom.reverbSlider) dom.reverbSlider.value = String(state.decayTime);
    if (dom.reverbVal) dom.reverbVal.textContent = `${state.decayTime.toFixed(1)}s`;
    if (dom.reflectSlider) dom.reflectSlider.value = String(Math.round(state.reflectivity * 100));
    if (dom.reflectVal) dom.reflectVal.textContent = `${Math.round(state.reflectivity * 100)}%`;
    if (dom.tempoSlider) dom.tempoSlider.value = String(state.tempo);
    if (dom.tempoVal) dom.tempoVal.textContent = `${state.tempo} BPM`;
    if (dom.spatialDelayToggle) dom.spatialDelayToggle.checked = state.spatialDelay;
    if (dom.rayTraceToggle) dom.rayTraceToggle.checked = state.showReflections;
    if (dom.pieceSelect && p.roll && PIECES[p.roll]) dom.pieceSelect.value = p.roll;

    updateClimateBadge();
    updateReverb();
    state.lastIR = null;
    updateInspector();
    strikeStalactite(state.selectedIndex, 0.82);
  }

  async function fetchPresets() {
    try {
      const resp = await fetch('./api/presets');
      if (!resp.ok) return;
      const data = await resp.json();
      state.presets = Array.isArray(data.presets) ? data.presets : [];
      renderPresets();
    } catch (err) {
      console.warn('Preset fetch failed:', err);
    }
  }

  async function saveCurrentPreset() {
    const rawName = (dom.presetNameInput && dom.presetNameInput.value.trim()) || '';
    const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;
    const name = rawName || `${ch.id.toUpperCase()} · ${state.malletId}`;
    const payload = {
      name,
      cavern: state.chamberId,
      listener: { x: Number(state.listener.x.toFixed(3)), y: Number(state.listener.y.toFixed(3)) },
      mallet: state.malletId,
      decayTime: state.decayTime,
      reflectivity: state.reflectivity,
      tempo: state.tempo,
      spatialDelay: state.spatialDelay,
      showReflections: state.showReflections,
      viewMode: state.viewMode,
      roll: (dom.pieceSelect && dom.pieceSelect.value) || 'cathedral',
      tunings: collectTunings(),
      notes: ''
    };
    try {
      const resp = await fetch('./api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (resp.ok) {
        if (dom.presetNameInput) dom.presetNameInput.value = '';
        await fetchPresets();
      }
    } catch (err) {
      console.warn('Preset save failed:', err);
    }
  }

  async function deletePreset(id) {
    try {
      const resp = await fetch(`./api/presets/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (resp.ok) await fetchPresets();
    } catch (err) {
      console.warn('Preset delete failed:', err);
    }
  }

  function bindEvents() {
    window.addEventListener('pointerup', () => {
      pointerDownOnKeyboard = false;
      state.draggingListener = false;
    });

    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.mode || 'map'));
    });

    if (dom.chamberSelect) {
      dom.chamberSelect.addEventListener('change', () => {
        const tunings = collectTunings();
        state.chamberId = dom.chamberSelect.value;
        const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;
        state.listener = { x: ch.listener.x, y: ch.listener.y };
        state.waves = [];
        state.rays = [];
        state.heatGrid.fill(0);
        buildStalactites(state.chamberId, tunings);
        buildKeyboard();
        updateClimateBadge();
        state.lastIR = null;
        updateInspector();
      });
    }

    if (dom.malletSelect) {
      dom.malletSelect.addEventListener('change', () => {
        state.malletId = dom.malletSelect.value;
        updateInspector();
      });
    }

    if (dom.reverbSlider) {
      dom.reverbSlider.addEventListener('input', () => {
        state.decayTime = parseFloat(dom.reverbSlider.value) || 3.6;
        if (dom.reverbVal) dom.reverbVal.textContent = `${state.decayTime.toFixed(1)}s`;
        updateReverb();
        drawIRCanvas(state.lastIR || computeAcoustics(state.stalactites[state.selectedIndex]));
      });
    }

    if (dom.reflectSlider) {
      dom.reflectSlider.addEventListener('input', () => {
        const raw = parseFloat(dom.reflectSlider.value);
        state.reflectivity = raw > 1 ? raw / 100 : raw;
        if (dom.reflectVal) dom.reflectVal.textContent = `${Math.round(state.reflectivity * 100)}%`;
        updateReverb();
        state.lastIR = null;
        updateInspector();
      });
    }

    if (dom.tempoSlider) {
      dom.tempoSlider.addEventListener('input', () => {
        state.tempo = parseInt(dom.tempoSlider.value, 10) || 96;
        if (dom.tempoVal) dom.tempoVal.textContent = `${state.tempo} BPM`;
      });
    }

    if (dom.spatialDelayToggle) {
      dom.spatialDelayToggle.addEventListener('change', () => {
        state.spatialDelay = dom.spatialDelayToggle.checked;
      });
    }

    if (dom.rayTraceToggle) {
      dom.rayTraceToggle.addEventListener('change', () => {
        state.showReflections = dom.rayTraceToggle.checked;
      });
    }

    if (dom.sustainToggle) {
      dom.sustainToggle.addEventListener('change', () => {
        state.sustain = dom.sustainToggle.checked;
      });
    }

    if (dom.shaveSlider) {
      dom.shaveSlider.addEventListener('input', () => {
        const st = state.stalactites[state.selectedIndex];
        if (!st) return;
        st.cents = parseInt(dom.shaveSlider.value, 10) || 0;
        updateInspector();
      });
    }

    if (dom.strikeSelectedBtn) {
      dom.strikeSelectedBtn.addEventListener('click', () => strikeStalactite(state.selectedIndex, 0.92));
    }

    if (dom.resetTuneBtn) {
      dom.resetTuneBtn.addEventListener('click', () => {
        const st = state.stalactites[state.selectedIndex];
        if (!st) return;
        st.cents = 0;
        updateInspector();
        strikeStalactite(st.index, 0.82);
      });
    }

    if (dom.playPieceBtn) {
      dom.playPieceBtn.addEventListener('click', () => {
        if (state.playingPiece) stopPiece();
        else startPiece();
      });
    }

    if (dom.clearWavesBtn) {
      dom.clearWavesBtn.addEventListener('click', () => {
        stopPiece();
        arpTimers.forEach((t) => clearTimeout(t));
        arpTimers = [];
        state.waves = [];
        state.rays = [];
        state.heatGrid.fill(0);
        state.stalactites.forEach((s) => { s.energy = 0; });
      });
    }

    if (dom.chordArpBtn) {
      dom.chordArpBtn.addEventListener('click', playChordArp);
    }

    if (dom.savePresetBtn) {
      dom.savePresetBtn.addEventListener('click', saveCurrentPreset);
    }

    if (dom.presetNameInput) {
      dom.presetNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveCurrentPreset();
      });
    }

    // Cavern canvas pointer events
    dom.cavernCanvas.addEventListener('pointerdown', (e) => {
      const pos = getCanvasNormPos(e);
      const w = dom.cavernCanvas.width;
      const h = dom.cavernCanvas.height;
      if (state.viewMode !== 'elevation') {
        const ld = Math.hypot(state.listener.x * w - pos.cx, state.listener.y * h - pos.cy);
        if (ld < 20) {
          state.draggingListener = true;
          dom.cavernCanvas.style.cursor = 'grabbing';
          return;
        }
      }
      const idx = hitTestStalactite(pos.cx, pos.cy);
      if (idx >= 0) {
        strikeStalactite(idx, 0.9);
      }
    });

    dom.cavernCanvas.addEventListener('pointermove', (e) => {
      const pos = getCanvasNormPos(e);
      const w = dom.cavernCanvas.width;
      const h = dom.cavernCanvas.height;
      if (state.draggingListener) {
        const ch = CHAMBERS[state.chamberId] || CHAMBERS.luray;
        state.listener = clampToChamber(pos.nx, pos.ny, ch);
        state.lastIR = null;
        updateInspector();
        return;
      }
      if (state.viewMode !== 'elevation') {
        const ld = Math.hypot(state.listener.x * w - pos.cx, state.listener.y * h - pos.cy);
        if (ld < 20) {
          state.hoveredIndex = -1;
          dom.cavernCanvas.style.cursor = 'grab';
          return;
        }
      }
      const idx = hitTestStalactite(pos.cx, pos.cy);
      state.hoveredIndex = idx;
      dom.cavernCanvas.style.cursor = idx >= 0 ? 'pointer' : 'default';
    });

    dom.cavernCanvas.addEventListener('pointerleave', () => {
      state.hoveredIndex = -1;
    });

    // Computer keyboard musical input
    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.playingPiece) stopPiece();
        else startPiece();
        return;
      }
      if (e.repeat) return;
      const midi = KEY_BINDINGS[e.key.toLowerCase()];
      if (typeof midi === 'number') {
        const st = state.stalactites.find((s) => s.midi === midi);
        if (st) {
          e.preventDefault();
          strikeStalactite(st.index, 0.88);
        }
      }
    });
  }

  function init() {
    buildStalactites(state.chamberId);
    buildKeyboard();
    bindEvents();
    updateClimateBadge();
    setViewMode(state.viewMode);
    updateInspector();
    fetchPresets();
    requestAnimationFrame(animate);
  }

  init();
})();
