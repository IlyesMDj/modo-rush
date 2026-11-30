/* MODO RUSH - bruitages synthétisés en Web Audio (aucun fichier, aucun réseau).
 * Script classique : expose window.SFX = { unlock, play, setMuted, isMuted }.
 * Ne lève jamais d'erreur : sans Web Audio, tout est no-op.
 */
(function () {
  "use strict";

  var AC = window.AudioContext || window.webkitAudioContext;
  var MASTER_VOLUME = 0.25;

  var ctx = null;      // AudioContext (créé au premier unlock/play)
  var master = null;   // gain maître -> filtre doux -> sortie
  var noiseBuf = null; // 1 s de bruit blanc, réutilisé
  var muted = false;

  /* ---------- Contexte ---------- */

  function ensureContext() {
    if (!AC) return null;
    try {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : MASTER_VOLUME;
        // Coupe les aigus agressifs des ondes carrées.
        var soft = ctx.createBiquadFilter();
        soft.type = "lowpass";
        soft.frequency.value = 7000;
        master.connect(soft);
        soft.connect(ctx.destination);
      }
      if (ctx.state === "suspended") {
        var p = ctx.resume();
        if (p && typeof p.catch === "function") p.catch(function () {});
      }
    } catch (e) {
      ctx = null;
      master = null;
    }
    return ctx;
  }

  function mtof(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /* ---------- Utilitaire : oscillateur + enveloppe ----------
   * o.type    forme d'onde ("square", "triangle", "sine", "sawtooth")
   * o.freq    fréquence de départ (Hz)
   * o.to      fréquence d'arrivée (glissando exponentiel), optionnel
   * o.at      décalage de départ (s)
   * o.dur     durée totale (s)
   * o.vol     volume crête (relatif au maître)
   * o.attack  montée (s) ; o.release : chute finale (s)
   * o.lp      fréquence d'un passe-bas, optionnel
   * o.vib     { rate, depth } vibrato en Hz, optionnel
   */
  function tone(o) {
    var t0 = ctx.currentTime + (o.at || 0);
    var dur = o.dur || 0.1;
    var vol = Math.max(0.0002, o.vol == null ? 0.4 : o.vol);
    var atk = o.attack != null ? o.attack : 0.004;
    var rel = o.release != null ? o.release : dur * 0.7;
    var holdEnd = Math.max(t0 + atk, t0 + dur - rel);

    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || "square";
    osc.frequency.setValueAtTime(o.freq, t0);
    if (o.to) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t0 + (o.slide || dur));
    }

    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.setValueAtTime(vol, holdEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(g);
    var out = g;
    if (o.lp) {
      var f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = o.lp;
      g.connect(f);
      out = f;
    }
    out.connect(master);

    if (o.vib) {
      var lfo = ctx.createOscillator();
      var lfoGain = ctx.createGain();
      lfo.frequency.value = o.vib.rate || 6;
      lfoGain.gain.value = o.vib.depth || 5;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.05);
    }

    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /* ---------- Utilitaire : bruit blanc filtré ----------
   * o.at, o.dur, o.vol, o.attack : comme tone()
   * o.filter  "bandpass" | "highpass" | "lowpass" (défaut bandpass)
   * o.freq    fréquence du filtre ; o.to : fréquence d'arrivée (balayage)
   * o.q       résonance du filtre
   */
  function noise(o) {
    if (!noiseBuf) {
      var len = Math.floor(ctx.sampleRate * 1);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    var t0 = ctx.currentTime + (o.at || 0);
    var dur = o.dur || 0.1;
    var vol = Math.max(0.0002, o.vol == null ? 0.3 : o.vol);
    var atk = o.attack != null ? o.attack : 0.003;

    var src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    var f = ctx.createBiquadFilter();
    f.type = o.filter || "bandpass";
    f.frequency.setValueAtTime(o.freq || 1500, t0);
    if (o.to) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    f.Q.value = o.q != null ? o.q : 1;

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  /* ---------- Les sons ---------- */

  var SOUNDS = {
    // Nouveau message : blip très discret, hauteur légèrement aléatoire.
    tick: function () {
      var f = 1300 + Math.random() * 400;
      tone({ type: "triangle", freq: f, to: f * 1.15, dur: 0.045, vol: 0.15, release: 0.035 });
    },

    // Bonne suppression : "pop" + petit sweep montant.
    delete: function () {
      tone({ type: "sine", freq: 520, to: 140, dur: 0.07, vol: 0.7, slide: 0.05 });
      noise({ filter: "highpass", freq: 2500, dur: 0.03, vol: 0.18 });
      tone({ type: "square", freq: 600, to: 1500, at: 0.035, dur: 0.14, vol: 0.18, lp: 3200, slide: 0.1 });
    },

    // Combo : arpège majeur dont la hauteur monte avec le niveau (plafond 10).
    combo: function (level) {
      var lvl = Math.max(2, Math.min(10, Math.floor(Number(level) || 2)));
      var root = 72 + (lvl - 2) * 2; // C5, puis un ton de plus par niveau
      var notes = [root, root + 4, root + 7, root + 12];
      for (var i = 0; i < notes.length; i++) {
        tone({ type: "square", freq: mtof(notes[i]), at: i * 0.05, dur: 0.08, vol: 0.2, lp: 4000 });
      }
      tone({ type: "triangle", freq: mtof(root + 12), at: 0.15, dur: 0.12, vol: 0.25 });
    },

    // Mauvaise suppression : buzzer grave descendant.
    wrong: function () {
      tone({ type: "sawtooth", freq: 220, to: 90, dur: 0.34, vol: 0.4, lp: 900, release: 0.15 });
      tone({ type: "square", freq: 112, to: 46, dur: 0.34, vol: 0.25, lp: 600, release: 0.15 });
    },

    // Avertissement plateforme : alarme deux tons (aigu puis grave).
    warning: function () {
      var beeps = [{ m: 81, at: 0 }, { m: 76, at: 0.27 }]; // A5 puis E5
      for (var i = 0; i < beeps.length; i++) {
        var f = mtof(beeps[i].m);
        tone({ type: "square", freq: f, at: beeps[i].at, dur: 0.2, vol: 0.22, lp: 3000, release: 0.06 });
        tone({ type: "triangle", freq: f / 2, at: beeps[i].at, dur: 0.2, vol: 0.3, release: 0.06 });
      }
    },

    // Début du live : petit jingle montant.
    start: function () {
      var notes = [60, 64, 67, 72]; // C4 E4 G4 C5
      for (var i = 0; i < notes.length; i++) {
        var last = i === notes.length - 1;
        tone({
          type: "square", freq: mtof(notes[i] + 12), at: i * 0.09,
          dur: last ? 0.32 : 0.1, vol: 0.2, lp: 3500, release: last ? 0.22 : 0.05
        });
      }
      tone({ type: "triangle", freq: mtof(48), to: mtof(60), at: 0, dur: 0.5, vol: 0.3, slide: 0.27 });
    },

    // Victoire : fanfare 8-bit (montée rapide + accord tenu).
    win: function () {
      var run = [67, 72, 76, 79]; // G4 C5 E5 G5
      for (var i = 0; i < run.length; i++) {
        tone({ type: "square", freq: mtof(run[i]), at: i * 0.1, dur: 0.11, vol: 0.2, lp: 4000, release: 0.05 });
      }
      var chord = [76, 79, 84]; // E5 G5 C6
      for (var j = 0; j < chord.length; j++) {
        tone({
          type: "square", freq: mtof(chord[j]), at: 0.44, dur: 0.75, vol: 0.13, lp: 4000,
          release: 0.4, vib: { rate: 6, depth: 4 }
        });
      }
      tone({ type: "triangle", freq: mtof(48), at: 0, dur: 0.4, vol: 0.3, release: 0.1 });
      tone({ type: "triangle", freq: mtof(60), at: 0.44, dur: 0.75, vol: 0.32, release: 0.4 });
      noise({ filter: "highpass", freq: 6000, at: 0.44, dur: 0.25, vol: 0.08 });
    },

    // Défaite : "wah wah wah waaah" descendant.
    lose: function () {
      var notes = [67, 66, 65]; // G4 F#4 F4
      for (var i = 0; i < notes.length; i++) {
        tone({ type: "square", freq: mtof(notes[i]), at: i * 0.26, dur: 0.24, vol: 0.18, lp: 1400, release: 0.1 });
        tone({ type: "triangle", freq: mtof(notes[i] - 12), at: i * 0.26, dur: 0.24, vol: 0.25, release: 0.1 });
      }
      tone({
        type: "square", freq: mtof(64), to: mtof(62), at: 0.78, dur: 0.62, vol: 0.18, lp: 1200,
        release: 0.35, vib: { rate: 5.5, depth: 7 }
      });
      tone({ type: "triangle", freq: mtof(52), to: mtof(50), at: 0.78, dur: 0.62, vol: 0.25, release: 0.35 });
    },

    // Raid de bots : sirène + whoosh montant.
    raid: function () {
      tone({
        type: "sawtooth", freq: 220, to: 1100, dur: 0.85, vol: 0.2, lp: 2200,
        attack: 0.05, release: 0.25, vib: { rate: 9, depth: 25 }
      });
      tone({ type: "square", freq: 110, to: 550, dur: 0.85, vol: 0.12, lp: 1200, attack: 0.05, release: 0.25 });
      noise({ filter: "bandpass", freq: 400, to: 4500, dur: 0.85, vol: 0.22, q: 2, attack: 0.3 });
    },

    // Clic d'interface : très court.
    click: function () {
      tone({ type: "triangle", freq: 1500, to: 900, dur: 0.03, vol: 0.3, release: 0.025 });
    }
  };

  /* ---------- API publique ---------- */

  window.SFX = {
    unlock: function () {
      try {
        var c = ensureContext();
        if (!c) return;
        // Astuce iOS/Safari : jouer un buffer muet pour déverrouiller l'audio.
        var b = c.createBuffer(1, 1, c.sampleRate);
        var s = c.createBufferSource();
        s.buffer = b;
        s.connect(c.destination);
        s.start(0);
      } catch (e) { /* no-op */ }
    },

    play: function (name, level) {
      try {
        if (muted) return;
        var fn = SOUNDS.hasOwnProperty(name) ? SOUNDS[name] : null;
        if (!fn) return;
        if (!ensureContext() || !master) return;
        fn(level);
      } catch (e) { /* no-op */ }
    },

    setMuted: function (value) {
      try {
        muted = !!value;
        if (ctx && master) {
          master.gain.setValueAtTime(muted ? 0 : MASTER_VOLUME, ctx.currentTime);
        }
      } catch (e) { /* no-op */ }
    },

    isMuted: function () {
      return muted;
    }
  };
})();
