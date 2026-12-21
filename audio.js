// TemaRush • short, synthesized mono samples. One voice per event, including echoes.
(() => {
  'use strict';
  const rate = 24000, tau = Math.PI * 2;
  const samples = new Map(), voices = new Set();
  let audio, master, level = .78, lastFar = -1, lastStep = -1, lastHit = -1;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const guns = {
    // Duration, initial and final body pitch, report, distant reflection, action delay
    rifle:  [.47, 197, 73, .81, .21, .061],
    smg:    [.29, 258, 93, .61, .14, .043],
    sniper: [.92, 161, 52, .98, .28, .34],
    burst:  [.29, 312, 78, .60, .12, .077],
    pistol: [.36, 276, 84, .72, .18, .088],
    shotgun:[.755, 134, 49, .92, .33, .316],
    lmg:    [.334, 172, 65, .73, .19, .046],
    dmr:    [.605, 248, 88, .85, .26, .084],
    heavy:  [.51, 185, 57, .88, .23, .102],
    carbine:[.375, 224, 85, .72, .19, .055],
    vector: [.237, 291, 116, .56, .12, .031],
    scout:  [.734, 188, 63, .93, .26, .167]
  };
  function make(name, duration, compose) {
    const buf = audio.createBuffer(1, Math.ceil(duration * rate), rate);
    const data = buf.getChannelData(0);
    // A one-pole high/low pair gives the material layers independent timbres.
    function noise(start, length, gain, lowPass, highPass = 0, attack = .0008) {
      const base = Math.round(start * rate);
      const end = Math.min(data.length - base, Math.floor(length * rate));
      const a = 1 - Math.exp(-tau * lowPass / rate), b = 1 - Math.exp(-tau * highPass / rate);
      const drop = Math.exp(-6 / (length * rate)), rise = 1 / (attack * rate);
      let low = 0, high = 0, env = gain;
      for (let i = 0; i < end; i++) {
        low += a * (Math.random() * 2 - 1 - low);
        high += b * (low - high);
        data[base + i] += (low - high) * env * Math.min(1, i * rise);
        env *= drop;
      }
    }
    function note(start, length, gain, from, to = from, attack = .002) {
      const base = Math.round(start * rate);
      const end = Math.min(data.length - base, Math.floor(length * rate));
      const decay = Math.exp(-5 / (length * rate)), glide = decay * decay;
      const rise = 1 / (attack * rate), pitch = tau / rate;
      let p = 0, freq = from, env = gain;
      for (let i = 0; i < end; i++) {
        data[base + i] += Math.sin(p) * Math.min(1, i * rise) * env;
        p += freq * pitch;
        freq = to + (freq - to) * glide;
        env *= decay;
      }
    }
    function latch(t, g, f = 1260) {
      noise(t, .048, g, 8100, 1300);
      note(t, .031, g * .45, f, f * .71, .0005);
      noise(t + .012, .073, g * .78, 2800, 580);
      note(t + .013, .055, g * .29, f * .41, f * .19);
    }
    compose(noise, note, latch);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.tanh(data[i]) * Math.min(1, (data.length - i) / 160);
    }
    samples.set(name, buf);
  }
  function bake() {
    for (const [name, [len, high, low, power, echo, bolt]] of Object.entries(guns)) {
      make(name, len, (noise, note, latch) => {
        if (name === 'carbine') {
          noise(0, .026, 1.28, 9850, 960);
          noise(.002, .137, 2.15, 3220, 198);
          note(.003, .129, .79, high, low, .0008);
          noise(.01, .345, 1.87, 876, 97);
          latch(bolt, .43, 1160);
          return;
        }
        if (name === 'vector') {
          // Short, light transients leave a space between fast shots.
          noise(0, .016, 1.28, 9330, 1450);
          noise(.001, .084, 2.1, 2680, 175);
          note(.001, .083, .78, high, low, .0005);
          noise(.007, .218, 1.74, 862, 116);
          latch(bolt, .38, 1670);
          return;
        }
        if (name === 'scout') {
          noise(0, .029, 1.59, 10730, 782);
          noise(.002, .168, 2.7, 2680, 160);
          note(.003, .31, .87, high, low, .0006);
          note(.004, .16, .43, 495, 179);
          noise(.005, .53, 2.43, 710, 65);
          noise(.142, .56, 1.1, 1680, 144);
          latch(bolt, .72, 958);
          latch(bolt + .11, .38, 1347);
          return;
        }
        if (name === 'shotgun') {
          // Rolling low report, then the two strokes of the pump.
          noise(0, .076, 1.41, 8930, 340);
          noise(.003, .29, 2.56, 2330, 132);
          noise(.009, .59, 3.04, 641, 45, .012);
          note(.003, .35, .9, high, low);
          note(.006, .26, .47, 284, 115);
          noise(.068, .57, 1.4, 1010, 165);
          noise(bolt, .196, .76, 4240, 445, .046);
          latch(bolt + .07, .89, 918);
          noise(bolt + .17, .157, .51, 3740, 510, .03);
          latch(bolt + .226, .80, 687);
          return;
        }
        if (name === 'lmg') {
          // A short, percussive burst leaves space for the belt and bolt clicks.
          noise(0, .042, 1.53, 6730, 482);
          noise(.002, .092, 2.36, 2360, 147);
          note(.001, .139, .83, high, low, .0007);
          note(.003, .11, .46, 347, 152);
          noise(.009, .31, 2.1, 770, 106);
          latch(bolt, .57, 752);
          note(.067, .079, .097, 2130, 1985);
          return;
        }
        if (name === 'dmr') {
          // A bright double crack with a narrow reflective tail.
          noise(0, .022, 1.72, 11100, 1150);
          noise(.008, .076, 1.52, 6070, 362);
          noise(.002, .255, 1.99, 1750, 90);
          note(.001, .198, .81, high, low, .0007);
          note(.004, .099, .32, 588, 227);
          noise(.046, .42, .94, 2570, 426);
          noise(.125, .471, 1.02, 1280, 178);
          latch(bolt, .41, 1435);
          note(.121, .213, .067, 3060, 2892);
          return;
        }
        if (name === 'heavy') {
          // Low impact, sharp slide return and a hint of ringing steel.
          noise(0, .052, 1.5, 9740, 558);
          noise(.001, .167, 2.47, 3230, 247);
          noise(.006, .416, 2.54, 561, 50);
          note(.001, .259, .97, high, low, .0008);
          note(.003, .228, .64, 409, 126);
          latch(.023, .51, 1460);
          latch(bolt, .63, 847);
          note(bolt + .008, .14, .09, 1750, 1659);
          noise(.091, .403, .81, 947, 113);
          return;
        }
        noise(0, .033, 1.25, 10400, 380);
        noise(.002, len * .37, 1.85, 2910, 160);
        noise(.004, len * .8, 2.45, 644, 54);
        note(.001, len * .48, .86, high, low, .001);
        note(.003, len * .34, .44, high * 2.14, low * 1.87);
        noise(.037, len * .76, .86, 1750, 217);
        noise(.077, len * .81, 1.18, 852, 96);
        latch(bolt, name === 'sniper' ? .74 : .37);
        if (name === 'sniper') latch(bolt + .245, .65, 1030);
      });
      // Distant gunfire loses its sharp mechanical details and spreads in time.
      make(name + '-far', len, (noise, note) => {
        noise(0, .073, power, 4650, 530);
        noise(.003, len * .68, 2.7 * power, 1190, 95);
        note(.003, len * .47, .55, high, low + 9);
        noise(.053, len * .81, echo * 6, 810, 85);
      });
    }
    make('knife', .34, (n, t) => {
      n(0, .27, 1.4, 1780, 170, .085);
      n(.044, .26, .64, 6800, 860, .072);
      t(.07, .16, .19, 488, 103, .023);
    });
    make('step', .23, (n, t) => {
      n(0, .14, 1.67, 830, 64);
      t(.003, .099, .36, 146, 66);
      n(.024, .155, .39, 4420, 860, .009);
      n(.075, .12, .53, 1610, 235);
    });
    make('jump', .29, (n, t) => {
      n(0, .19, 1.2, 650, 63);
      n(.026, .25, .48, 4800, 824, .016);
      t(.002, .14, .24, 97, 158);
    });
    make('switch', .28, (n, t, l) => { n(0, .25, .59, 2030, 152, .04); l(.112, .55); });
    make('reload', 1.22, (n, t, l) => {
      l(.02, .62, 940); n(.117, .36, .34, 4330, 820, .05);
      l(.25, .41, 1380); n(.44, .43, .69, 1710, 360, .081);
      l(.68, .84, 750); t(.682, .148, .28, 240, 113);
      l(.90, .53, 1490); l(1.034, .72, 1200);
    });
    make('hurt', .32, (n, t) => {
      n(0, .16, .76, 1820, 102); n(.024, .28, 1.32, 427, 37);
      t(0, .219, .52, 163, 47);
    });
    make('hit', .123, (n, t) => {
      n(0, .055, .39, 8100, 1800);
      t(0, .067, .28, 1520, 1030); t(.021, .082, .19, 2240, 1630);
    });
    make('head', .34, (n, t) => {
      n(0, .089, .68, 9200, 1300);
      t(.001, .281, .29, 1895, 1760);
      t(.002, .175, .17, 2958, 2850);
      t(.037, .215, .22, 1320);
    });
    make('click', .092, (n, t) => { n(0, .032, .21, 6800, 1600); t(0, .062, .20, 940, 636); });
    make('case', .53, (n, t, l) => {
      l(0, .47, 914); l(.077, .38, 1240);
      n(.117, .374, .67, 3570, 504, .087);
      t(.157, .25, .20, 174, 88);
      t(.203, .29, .146, 1046.5); t(.241, .264, .086, 1568);
    });
    make('action', .064, (n, t) => { n(0, .033, .115, 4250, 870); t(0, .051, .10, 634, 372); });
    make('pickup', .29, (n, t, l) => {
      l(0, .30, 810);
      t(.028, .14, .14, 392, 523.25); t(.095, .19, .145, 659.25, 784);
    });
    make('planted', .47, (n, t, l) => {
      l(0, .48, 620);
      for (const at of [.046, .186, .326]) {
        t(at, .135, .215, 1120, 1100, .003);
        t(at, .118, .067, 1650);
      }
    });
    make('tick', .105, (n, t) => t(0, .10, .145, 1100, 1100, .003));
    make('grenade', .34, (n, t, l) => {
      l(0, .39, 1440);
      n(.033, .272, .89, 2310, 317, .071);
      t(.065, .201, .16, 347, 109, .021);
    });
    make('pop', .78, (n, t) => {
      n(0, .06, 1.49, 8870, 590);
      n(.006, .204, 2.44, 2630, 214);
      t(.004, .27, .73, 226, 58, .001);
      n(.014, .578, 3.78, 621, 53, .016);
      n(.1, .66, 1.39, 1180, 142, .023);
    });
    make('smoke', 1.13, (n, t, l) => {
      l(0, .43, 737);
      t(.004, .208, .37, 196, 81);
      n(.022, .984, .72, 6510, 1240, .093);
      n(.159, .934, .88, 1740, 371, .091);
    });
    make('flash', .947, (n, t) => {
      n(0, .052, 1.49, 9800, 630);
      n(.006, .243, 1.42, 2910, 180);
      t(.002, .14, .43, 279, 127);
      t(.045, .89, .087, 2073, 1975, .033);
    });
    make('blast', 1.94, (n, t) => {
      // Separate crack, low pressure wave, rumbling reflections and settling debris.
      n(0, .095, 1.31, 9050, 1050);
      n(.006, .42, 2.26, 2450, 166);
      t(.004, .64, .83, 163, 43, .004);
      t(.027, .49, .43, 254, 113, .012);
      n(.012, 1.22, 4.65, 413, 36, .042);
      n(.118, 1.78, 4.74, 195, 32, .073);
      n(.212, 1.3, 1.17, 1190, 104, .046);
      for (let i = 0; i < 13; i++) {
        const at = .17 + i * .078 + Math.random() * .065;
        n(at, .158, .32 / (1 + i * .34), 4910, 931);
      }
    });
    make('shield', .55, (n, t) => {
      n(0, .55, .81, 2070, 807, .063);
      t(0, .41, .18, 164, 659, .019); t(.06, .46, .10, 348, 988, .025);
    });
    const motifs = {
      upgrade: [.078, 392, 587.33, 783.99, 1174.66, 1567.98],
      defused: [.094, 523.25, 659.25, 784, 1046.5],
      buy:   [.074, 784, 1175, 1568],
      kill:  [.076, 587, 880],
      start: [.105, 293.66, 440, 587.33],
      win:   [.146, 392, 493.88, 587.33, 783.99, 1174.66],
      loss:  [.205, 329.63, 293.66, 246.94, 164.81],
      round: [.108, 440, 659.25]
    };
    for (const [id, [gap, ...tones]] of Object.entries(motifs)) {
      const tail = gap * 4.1;
      make(id, tones.length * gap + tail, (n, t) => {
        tones.forEach((f, i) => {
          const at = i * gap;
          t(at, tail, .215, f * 1.012, f, .005);
          t(at, tail * .51, .067, f * 2, f * 2, .003);
          t(at + .019, tail, .128, f / 2, f / 2, .012);
        });
      });
    }
  }
  function init() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audio || audio.state === 'closed') {
        audio = new Ctx({latencyHint:'interactive'});
        master = audio.createGain();
        master.gain.value = level;
        const limiter = audio.createDynamicsCompressor();
        limiter.threshold.value = -12;
        limiter.knee.value = 8;
        limiter.ratio.value = 10;
        limiter.attack.value = .002;
        limiter.release.value = .135;
        master.connect(limiter);
        limiter.connect(audio.destination);
      }
      if (audio.state !== 'running') audio.resume()?.catch(() => {});
      if (!samples.size) bake();
    } catch { /* Silent mode on browsers without Web Audio. */ }
  }
  function volume(n) {
    if (!Number.isFinite(n)) return;
    level = clamp(n, 0, 1);
    if (master) master.gain.setTargetAtTime(level, audio.currentTime, .012);
  }
  function emit(name, gain, pan = 0, jitter = 0, remote = false) {
    if (!master || !level || gain < .011 || !samples.has(name) || audio.state === 'closed') return;
    if (remote && voices.size >= 16) return;
    if (voices.size >= 26) return;
    const source = audio.createBufferSource(), amp = audio.createGain();
    source.buffer = samples.get(name);
    source.playbackRate.value = 1 + (Math.random() - .5) * jitter;
    amp.gain.value = gain;
    source.connect(amp);
    let panner;
    if (pan && audio.createStereoPanner) {
      panner = audio.createStereoPanner();
      panner.pan.value = clamp(pan, -.96, .96);
      amp.connect(panner);
      panner.connect(master);
    } else amp.connect(master);
    source.onended = () => {
      voices.delete(source);
      source.disconnect(); amp.disconnect(); panner?.disconnect();
    };
    voices.add(source);
    source.start();
  }
  function shot(type, dist = 0, pan = 0) {
    if (!audio || dist > 55) return;
    const remote = dist > 0;
    if (dist > 14) {
      if (audio.currentTime - lastFar < .032) return;
      lastFar = audio.currentTime;
    }
    const gain = guns[type]?.[3] ?? .71;
    const attenuation = remote ? .56 / (1 + dist * .106) * clamp((55 - dist) / 21, 0, 1) : 1;
    emit(dist > 10 && guns[type] ? type + '-far' : type, gain * attenuation, pan, .103, remote);
  }
  function step(dist = 0, pan = 0) {
    if (!audio || dist > 17) return;
    if (dist > 0) {
      if (audio.currentTime - lastStep < .069) return;
      lastStep = audio.currentTime;
    }
    emit('step', dist > 0 ? .25 * (1 - dist / 17) / (1 + dist * .16) : .26, pan, .24, dist > 0);
  }
  function play(name) {
    if (!audio) return;
    if (name === 'hit') {
      if (audio.currentTime - lastHit < .055) return;
      lastHit = audio.currentTime;
    }
    emit(name, name === 'click' ? .65 : .81);
  }
  window.Sfx = {init, volume, shot, step, play, get context(){return audio}, get output(){return master}};
})();
