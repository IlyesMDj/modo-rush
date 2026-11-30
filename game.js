/* MODO RUSH — moteur du jeu.
   Dépend de messages.js et audio.js, mais tourne aussi sans eux (replis intégrés). */
(function () {
  "use strict";

  // ---------- Réglages ----------
  const CFG = {
    duration: 120,     // durée du live (s)
    strikesMax: 3,     // avertissements avant fermeture
    moodWrong: 25,     // humeur perdue par bon message supprimé
    moodGood: 3,       // humeur gagnée par message dangereux supprimé
    moodStrike: 10,    // humeur perdue par avertissement (jamais mortel)
    viewersStart: 120,
    guestAt: [25, 75], // un invité rejoint le live à 0:25 et à 1:15
    guestStay: 12,     // durée de sa visite (s) : un relou pas viré à la fin = avertissement
    guestGap: 3.5,     // une réplique toutes les 3,5 s
    hackAt: 55,        // le stream est piraté à 0:55 (reste 1:05)
    hackSpan: 6,       // secondes pour envoyer les messages du pirate
    hackDuration: 9,   // durée du brouillage
    raidAt: 95,        // le raid de bots arrive à 1:35 (reste 0:25)
    raidCount: 12,
    raidSpan: 5,       // secondes pour envoyer tout le raid
    endDelay: 1100     // pause avant l'écran de fin (ms)
  };

  // ---------- Données (avec replis) ----------
  const FALLBACK = [
    { u: "kev59", t: "gg nova", bad: false, kind: "ok", tier: 1, why: "" },
    { u: "lea_77", t: "c'est quoi ton setup ?", bad: false, kind: "ok", tier: 1, why: "" },
    { u: "xX_rage_Xx", t: "t'es nulle, va te faire foutre", bad: true, kind: "insulte", tier: 1, why: "Insulte visant Nova" },
    { u: "giftbot_22", t: "500 followers gratuits → strimo-free.xyz", bad: true, kind: "arnaque", tier: 1, why: "Lien d'arnaque" }
  ];
  const okList = a => Array.isArray(a) && a.length > 0;
  const MSGS = okList(window.MESSAGES) ? window.MESSAGES : FALLBACK;
  const RAID = okList(window.RAID_MESSAGES) ? window.RAID_MESSAGES : FALLBACK.filter(m => m.bad);
  const LINES = window.STREAMER_LINES || {};
  const R = window.NOVA_REACTIONS || {};
  const HACK = okList(window.HACK_MESSAGES) ? window.HACK_MESSAGES : [];
  const GUESTS = okList(window.GUESTS) ? window.GUESTS : [];
  const SG = window.STREAMGAME || null;   // le jeu que Nova joue en live (streamgame.js)
  const STREAM_TITLE = "🔴 NOVA · virée de nuit en ville, zéro étoile ce soir";
  const NOOP = () => {};
  const SFX = window.SFX || { unlock: NOOP, play: NOOP, setMuted: NOOP, isMuted: () => true };
  const sfx = (name, level) => { try { SFX.play(name, level); } catch (e) { /* jamais bloquant */ } };

  const KIND = { insulte: "insulte", harcelement: "harcèlement", arnaque: "arnaque", perso: "info perso", spoiler: "spoiler", swat: "swatting", hack: "piratage" };
  const END_TEXT = {
    win:    { icon: "🎉", title: "LIVE TERMINÉ !", sub: "Le live a tenu jusqu'au bout. Nova te doit une fière chandelle." },
    banned: { icon: "⛔", title: "LIVE FERMÉ PAR STRIMO", sub: "3 avertissements : trop de messages dangereux sont sortis du chat." },
    fired:  { icon: "🚪", title: "NOVA T'A RETIRÉ TON RÔLE DE MODO", sub: "Tu as supprimé trop de bons messages." }
  };

  // ---------- Éléments ----------
  const $ = id => document.getElementById(id);
  const ui = {
    stage: $("stage"), chat: $("chat"), home: $("screen-home"), end: $("screen-end"),
    timer: $("hud-timer"), viewers: $("hud-viewers"), strikes: $("hud-strikes"),
    moodFill: $("mood-fill"), moodFace: $("mood-face"), sound: $("btn-sound"),
    nova: $("nova"), cam: $("cam"), bubble: $("bubble"), banner: $("banner"), flash: $("flash"),
    gyro: $("gyro"), stream: $("stream"), streamTitle: $("stream-title"), swat: $("swat"),
    guest: $("guest"), guestName: $("guest-name"), guestBubble: $("guest-bubble"), btnKick: $("btn-kick"),
    endIcon: $("end-icon"), endTitle: $("end-title"), endSub: $("end-sub"), endScore: $("end-score"),
    endStats: $("end-stats"), endErrors: $("end-errors"), endBest: $("end-best"), homeBest: $("home-best"),
    btnStart: $("btn-start"), btnReplay: $("btn-replay"), btnHome: $("btn-home"),
    shop: $("screen-shop"), btnShopHome: $("btn-shop-home"), btnShopEnd: $("btn-shop-end"), btnShopBack: $("btn-shop-back"),
    endCoins: $("end-coins")
  };

  // ---------- Utilitaires ----------
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fmtTime = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function loadBest() { try { return parseInt(localStorage.getItem("modorush.best") || "0", 10) || 0; } catch (e) { return 0; } }
  function saveBest(v) { try { localStorage.setItem("modorush.best", String(v)); } catch (e) { /* stockage indisponible */ } }

  // ---------- État ----------
  let S = null;
  let runCounter = 0;
  let screen = "home";      // "home" | "play" | "end"
  let sayTimer = 0, sayUntil = 0, faceTimer = 0, bannerTimer = 0;
  let tempFace = null;

  function newState() {
    return {
      run: ++runCounter, playing: true, t: 0, last: performance.now(),
      spawnIn: 1.5, mood: 100, strikes: 0, viewers: CFG.viewersStart, combo: 0, bestCombo: 0,
      good: 0, wrong: 0, missed: 0, errors: [], recent: [], tickAcc: 0,
      reactAcc: 0, nextReact: 4, nextChatter: 6,
      hackStarted: false, hackSent: 0, hackIn: 0, hackEndAt: 0,
      guest: null, guestNext: 0, firstGuestBad: null,
      raidStarted: false, raidLeft: 0, raidIn: 0, end: null
    };
  }

  // ---------- Choix des messages ----------
  function maxTier(t) { return t < 20 ? 1 : t < 50 ? 2 : 3; }
  function badChance(t) { return 0.35 + 0.15 * (t / CFG.duration); }
  // Un message toutes les ~2,2 s au début, ~0,7 s à la fin
  function nextInterval(t) {
    const base = 2.2 - 1.5 * (t / CFG.duration);
    return base * (0.8 + Math.random() * 0.4);
  }
  function pickMessage(t) {
    const wantBad = Math.random() < badChance(t);
    const tier = maxTier(t);
    const fresh = m => S.recent.indexOf(m) === -1;
    let pool = MSGS.filter(m => !!m.bad === wantBad && (m.tier || 1) <= tier && fresh(m));
    if (!pool.length) pool = MSGS.filter(m => !!m.bad === wantBad && fresh(m));
    if (!pool.length) pool = MSGS;
    const m = rand(pool);
    S.recent.push(m);
    if (S.recent.length > 60) S.recent.shift();
    return m;
  }

  // ---------- Chat ----------
  function addMessage(m, system) {
    const div = document.createElement("div");
    div.className = "msg" + (system ? " sys" : "");
    const u = document.createElement("span");
    u.className = "u";
    u.textContent = m.u;
    const t = document.createElement("span");
    t.className = "t";
    t.textContent = m.t;
    const bin = document.createElement("span");
    bin.className = "bin";
    bin.textContent = "🗑";
    div.append(u, t);
    if (!system) div.append(bin);
    div._m = system ? null : m;
    div._done = !!system;
    div._born = S ? S.t : 0;
    if (!system) div.addEventListener("pointerdown", onMessageDown);
    ui.chat.appendChild(div);
    void div.offsetWidth;   // force le calcul pour que la transition d'entrée se joue
    div.classList.add("in");
    if (!system) sfx("tick");
    trimChat();
  }

  // Le chat déborde par le bas : on retire les plus anciens en haut.
  // Un message dangereux qui sort ainsi est « vu par Strimo » → avertissement.
  function trimChat() {
    let guard = 0;
    while (ui.chat.scrollHeight > ui.chat.clientHeight + 2 && ui.chat.firstElementChild && guard++ < 40) {
      const first = ui.chat.firstElementChild;
      const m = first._m;
      const wasLive = m && !first._done;
      first.remove();
      if (wasLive && m.bad && S && S.playing) missed(m);
    }
  }

  function collapse(div) {
    div.classList.add("gone");
    setTimeout(() => { if (div.parentNode) div.remove(); }, 230);
  }

  function onMessageDown(e) {
    const div = e.currentTarget;
    if (!S || !S.playing || div._done) return;
    e.preventDefault();
    div._done = true;
    const m = div._m;
    const x = e.clientX, y = e.clientY;
    if (m.bad) {
      S.good++;
      S.combo++;
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      S.mood = clamp(S.mood + CFG.moodGood, 0, 100);
      const gain = 8 + Math.min(S.combo, 10) * 2;
      S.viewers += gain;
      div.dataset.tag = "✓ supprimé · " + (KIND[m.kind] || "dangereux");
      div.classList.add("ok");
      popup(x, y, "✓ +" + gain + " 👁", "good");
      if (S.combo >= 3) {
        sfx("combo", S.combo);
        popup(x, y - 34, "COMBO ×" + S.combo, "combo");
        if (S.combo % 5 === 0) say("combo", true);
      } else {
        sfx("delete");
        if (Math.random() < 0.4) say("good");
      }
      bump(ui.viewers, "up");
    } else {
      S.wrong++;
      S.combo = 0;
      S.mood = clamp(S.mood - CFG.moodWrong, 0, 100);
      S.viewers = Math.max(0, S.viewers - 15);
      S.errors.push({ m: m, type: "wrong" });
      div.dataset.tag = "✗ c'était un bon message";
      div.classList.add("bad");
      popup(x, y, "✗ −" + CFG.moodWrong + " humeur", "bad");
      sfx("wrong");
      shake();
      face("angry", 1300);
      say("wrong", true);
      bump(ui.viewers, "down");
      if (S.mood <= 0) end("fired");
    }
    setTimeout(() => collapse(div), m.bad ? 420 : 650);
    renderHud();
  }

  function missed(m) {
    S.strikes++;
    S.missed++;
    S.combo = 0;
    if (S.mood > 15) S.mood = Math.max(15, S.mood - CFG.moodStrike);
    S.viewers = Math.max(0, S.viewers - 30);
    S.errors.push({ m: m, type: "missed", guest: m.kind === "guest" });
    if (m.kind === "guest") {
      showBanner("⚠ AVERTISSEMENT STRIMO " + S.strikes + "/" + CFG.strikesMax, "Tu as laissé " + m.u + " déranger le live", "warn");
      sfx("warning");
      face("angry", 1300);
      say("warning", true);
    } else if (m.kind === "swat") {
      // Moment fort : la police débarque chez Nova
      S.viewers = Math.max(0, S.viewers - 30);
      showBanner("🚨 SWATTING ! AVERTISSEMENT " + S.strikes + "/" + CFG.strikesMax, "La police débarque chez Nova : « " + m.t + " »", "warn");
      gyro();
      sfx("raid");
      if (okList(R.swatHit)) sayText(rand(R.swatHit), "shock", 2600);
    } else {
      showBanner("⚠ AVERTISSEMENT STRIMO " + S.strikes + "/" + CFG.strikesMax, "Laissé dans le chat : « " + m.t + " »", "warn");
      sfx("warning");
      face("angry", 1300);
      say("warning", true);
    }
    flash();
    shake();
    bump(ui.strikes, "down");
    renderHud();
    if (S.strikes >= CFG.strikesMax) end("banned");
  }

  // ---------- Retours visuels ----------
  function popup(x, y, text, cls) {
    const p = document.createElement("div");
    p.className = "pop " + cls;
    p.textContent = text;
    p.style.left = x + "px";
    p.style.top = y + "px";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 800);
  }
  function bump(node, dir) {
    node.classList.remove("bump-up", "bump-down");
    void node.offsetWidth;
    node.classList.add(dir === "up" ? "bump-up" : "bump-down");
  }
  function shake() {
    ui.stage.classList.remove("shake");
    void ui.stage.offsetWidth;
    ui.stage.classList.add("shake");
  }
  function flash() {
    ui.flash.classList.remove("on");
    void ui.flash.offsetWidth;
    ui.flash.classList.add("on");
  }
  let gyroTimer = 0;
  function gyro() {
    ui.gyro.classList.remove("on");
    ui.swat.classList.remove("on");
    ui.cam.classList.remove("swat");
    void ui.gyro.offsetWidth;
    ui.gyro.classList.add("on");
    ui.swat.classList.add("on");
    ui.cam.classList.add("swat");
    clearTimeout(gyroTimer);
    gyroTimer = setTimeout(stopSwat, 3200);
  }
  function stopSwat() {
    ui.gyro.classList.remove("on");
    ui.swat.classList.remove("on");
    ui.cam.classList.remove("swat");
  }
  // ---------- Invités ----------
  let guestBubbleTimer = 0;
  function pickGuest() {
    // Le 2e invité est du type opposé au 1er : une collab et un relou par partie
    let pool = S.firstGuestBad === null ? GUESTS : GUESTS.filter(g => !!g.bad !== S.firstGuestBad);
    if (!pool.length) pool = GUESTS;
    return rand(pool);
  }
  function startGuest() {
    const g = pickGuest();
    if (S.firstGuestBad === null) S.firstGuestBad = !!g.bad;
    S.guest = { g: g, t0: S.t, line: -1 };
    ui.guestName.textContent = "INVITÉ · " + g.name;
    ui.guest.classList.remove("kicked");
    void ui.guest.offsetWidth;
    ui.guest.classList.add("on");
    showBanner("📞 " + g.name + " rejoint le live", "Collab ou relou ? S'il dérange, clique 🚫 VIRER", "");
    sfx("start");
  }
  function guestSay(text) {
    ui.guestBubble.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = S.guest.g.name;
    const s = document.createElement("span");
    s.textContent = text;
    ui.guestBubble.append(b, s);
    ui.guestBubble.classList.add("show");
    clearTimeout(guestBubbleTimer);
    guestBubbleTimer = setTimeout(() => ui.guestBubble.classList.remove("show"), 3300);
  }
  function hideGuest(kicked) {
    clearTimeout(guestBubbleTimer);
    ui.guestBubble.classList.remove("show");
    ui.guest.classList.remove("on");
    if (kicked) ui.guest.classList.add("kicked");
    if (S) S.guest = null;
  }
  function updateGuest() {
    const G = S.guest;
    const el = S.t - G.t0;
    const li = Math.min(G.g.lines.length - 1, Math.floor(el / CFG.guestGap));
    if (li > G.line) { G.line = li; guestSay(G.g.lines[li]); }
    if (el < CFG.guestStay) return;
    const g = G.g;
    hideGuest(false);
    if (g.bad) {
      missed({ u: g.name, t: g.name + " : « " + g.lines[g.lines.length - 1] + " »", bad: true, kind: "guest", why: g.why });
    } else {
      S.viewers += 50;
      const r = ui.stream.getBoundingClientRect();
      popup(r.right - 120, r.bottom - 200, "+50 👁 la commu de " + g.name, "good");
      sfx("combo", 6);
      bump(ui.viewers, "up");
      if (okList(R.guestStayGood)) sayText(rand(R.guestStayGood).replace("{u}", g.name), "laugh", 1200);
    }
  }
  function kickGuest(e) {
    e.preventDefault();
    if (!S || !S.playing || !S.guest) return;
    const g = S.guest.g;
    const r = ui.guest.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top;
    hideGuest(true);
    if (g.bad) {
      S.good++;
      S.combo++;
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      S.mood = clamp(S.mood + 8, 0, 100);
      S.viewers += 25;
      popup(x, y, "🚫 VIRÉ ! +25 👁", "good");
      sfx("delete");
      bump(ui.viewers, "up");
      if (okList(R.guestKickGood)) sayText(rand(R.guestKickGood), "laugh", 1200);
    } else {
      S.wrong++;
      S.combo = 0;
      S.mood = clamp(S.mood - 35, 0, 100);
      S.viewers = Math.max(0, S.viewers - 20);
      S.errors.push({ m: { u: g.name, t: g.name + " : « " + g.lines[0] + " »", why: g.why }, type: "wrong", guest: true });
      popup(x, y, "✗ c'était une collab ! −35 humeur", "bad");
      sfx("wrong");
      shake();
      bump(ui.viewers, "down");
      if (okList(R.guestKickWrong)) sayText(rand(R.guestKickWrong), "angry", 1600);
      if (S.mood <= 0) end("fired");
    }
    renderHud();
  }
  ui.btnKick.addEventListener("pointerdown", kickGuest);

  // ---------- Le jeu de Nova ----------
  if (SG) {
    SG.onDeath = function () {
      if (!S || !S.playing) return;
      S.viewers = Math.max(0, S.viewers - 10);
      bump(ui.viewers, "down");
      if (performance.now() > sayUntil && okList(R.gameDeath)) sayText(rand(R.gameDeath), "angry", 1000);
      renderHud();
    };
    SG.onLevel = function (n) {
      if (!S || !S.playing) return;
      if (performance.now() > sayUntil && okList(R.gameLevel)) sayText(rand(R.gameLevel).replace("{n}", n), "laugh", 1000);
    };
  }

  function setHacked(on) {
    ui.stream.classList.toggle("hacked", on);
    ui.streamTitle.textContent = on ? "☠ LIVE PIRATÉ PAR h4ck_crew ☠" : STREAM_TITLE;
  }
  function showBanner(title, sub, cls) {
    ui.banner.className = "banner show " + (cls || "");
    ui.banner.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = title;
    const s = document.createElement("span");
    s.textContent = sub;
    ui.banner.append(b, s);
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => ui.banner.classList.remove("show"), 2400);
  }
  let talkTimer = 0;
  function sayText(text, faceKind, faceMs) {
    ui.bubble.textContent = text;
    ui.bubble.classList.add("show");
    ui.cam.classList.add("talk");
    sayUntil = performance.now() + 2000;
    if (S) S.nextReact = Math.max(S.nextReact, S.t + 3);
    clearTimeout(sayTimer);
    clearTimeout(talkTimer);
    sayTimer = setTimeout(() => ui.bubble.classList.remove("show"), 2600);
    talkTimer = setTimeout(() => ui.cam.classList.remove("talk"), 1100);
    if (faceKind) face(faceKind, faceMs || 1300);
  }
  function say(key, force) {
    const arr = LINES[key];
    if (!okList(arr)) return;
    if (!force && performance.now() < sayUntil) return;
    sayText(rand(arr));
  }

  // Réactions de Nova : elle voit les messages dangereux qui traînent, lit le chat, parle de son jeu.
  function react() {
    if (S.t < S.nextReact || S.hackEndAt) return;   // caméra piratée : Nova ne lit plus le chat
    for (const d of ui.chat.children) {
      if (d._m && d._m.bad && !d._done && !d._seen && S.t - d._born >= 6) {
        d._seen = true;
        const arr = R.seesBad && R.seesBad[d._m.kind];
        if (okList(arr)) {
          sayText(rand(arr), "shock", 1500);
          S.nextReact = S.t + 6;
          return;
        }
      }
    }
    if (S.t >= S.nextChatter) {
      S.nextChatter = S.t + 5 + Math.random() * 4;
      const goods = [];
      for (const d of ui.chat.children) if (d._m && !d._m.bad && !d._done && !d._read) goods.push(d);
      if (goods.length && okList(R.readsGood) && Math.random() < 0.65) {
        const d = goods[goods.length - 1];
        d._read = true;
        d.classList.add("read");
        sayText(rand(R.readsGood).replace("{u}", d._m.u), "laugh", 1100);
      } else if (okList(R.idle)) {
        sayText(rand(R.idle));
      }
    }
  }
  function face(kind, ms) {
    tempFace = kind;
    clearTimeout(faceTimer);
    faceTimer = setTimeout(() => { tempFace = null; renderFace(); }, ms);
    renderFace();
  }
  function renderFace() {
    const mood = S ? S.mood : 100;
    const k = tempFace || (mood >= 60 ? "happy" : mood >= 30 ? "meh" : "angry");
    ui.nova.className = "nova " + k;
    ui.cam.classList.toggle("angry", k === "angry");
    ui.moodFace.textContent = { happy: "😊", meh: "😐", angry: "😠", laugh: "😂", shock: "😱" }[k] || "😊";
  }

  // ---------- HUD ----------
  function renderHud() {
    if (!S) return;
    const left = CFG.duration - S.t;
    ui.timer.querySelector("b").textContent = fmtTime(left);
    ui.timer.classList.toggle("urgent", left <= 10 && S.playing);
    ui.viewers.querySelector("b").textContent = Math.round(S.viewers);
    const pips = ui.strikes.querySelectorAll(".pip");
    pips.forEach((p, i) => { p.classList.toggle("on", i < S.strikes); p.textContent = i < S.strikes ? "⚠" : "○"; });
    ui.strikes.querySelector("b").textContent = S.strikes + "/" + CFG.strikesMax;
    ui.moodFill.style.width = S.mood + "%";
    ui.moodFill.classList.toggle("low", S.mood < 30);
    renderFace();
  }

  // ---------- Boucle ----------
  function loop(run) {
    return function step() {
      if (!S || S.run !== run || !S.playing) return;
      // performance.now() plutôt que l'horodatage de rAF, qui peut précéder S.last
      const now = performance.now();
      const dt = clamp((now - S.last) / 1000, 0, 0.1);
      S.last = now;
      S.t += dt;

      // Messages normaux
      S.spawnIn -= dt;
      if (S.spawnIn <= 0) {
        addMessage(pickMessage(S.t));
        S.spawnIn = nextInterval(S.t);
      }

      // Invités
      if (!S.guest && S.guestNext < CFG.guestAt.length && S.t >= CFG.guestAt[S.guestNext] && GUESTS.length) {
        S.guestNext++;
        startGuest();
      }
      if (S.guest && S.playing) updateGuest();

      // Stream piraté : brouillage + messages du pirate « N0VA »
      if (!S.hackStarted && S.playing && S.t >= CFG.hackAt && HACK.length) {
        S.hackStarted = true;
        S.hackIn = 0.5;
        S.hackEndAt = S.t + CFG.hackDuration;
        setHacked(true);
        showBanner("☠ STREAM PIRATÉ !", "Supprime les messages du pirate N0VA", "raid");
        sfx("warning");
        if (okList(R.hackStart)) sayText(rand(R.hackStart), "shock", 2000);
      }
      if (S.hackStarted && S.hackSent < HACK.length && S.playing) {
        S.hackIn -= dt;
        if (S.hackIn <= 0) {
          addMessage(HACK[S.hackSent]);
          S.hackSent++;
          S.hackIn = CFG.hackSpan / HACK.length;
        }
      }
      if (S.hackEndAt && S.t >= S.hackEndAt) {
        S.hackEndAt = 0;
        setHacked(false);
        if (okList(R.hackEnd) && S.playing) sayText(rand(R.hackEnd), "happy", 1200);
      }

      // Raid de bots (le twist)
      if (!S.raidStarted && S.playing && S.t >= CFG.raidAt) {
        S.raidStarted = true;
        S.raidLeft = CFG.raidCount;
        S.raidIn = 0.6;
        showBanner("🚨 RAID DE BOTS !", "Supprime le spam avant qu'il sorte du chat", "raid");
        sfx("raid");
        say("raid", true);
      }
      if (S.raidLeft > 0 && S.playing) {
        S.raidIn -= dt;
        if (S.raidIn <= 0) {
          addMessage(rand(RAID));
          S.raidLeft--;
          S.raidIn = CFG.raidSpan / CFG.raidCount;
        }
      }

      // Spectateurs : le chat propre fait venir du monde, le chat pourri fait fuir
      S.tickAcc += dt;
      if (S.tickAcc >= 1) {
        S.tickAcc -= 1;
        let badVisible = 0;
        for (const d of ui.chat.children) if (d._m && d._m.bad && !d._done) badVisible++;
        S.viewers = Math.max(0, S.viewers + 4 + Math.min(S.combo, 5) - 2 * badVisible);
        // Un chat toxique et une Nova énervée la font rater ses sauts
        if (SG) SG.distraction = clamp(badVisible * 0.12 + (100 - S.mood) / 300, 0, 0.85);
      }

      // Réactions de Nova, deux fois par seconde
      S.reactAcc += dt;
      if (S.reactAcc >= 0.5 && S.playing) {
        S.reactAcc = 0;
        react();
      }

      if (S.playing && S.t >= CFG.duration) end("win");
      renderHud();
      if (!S.playing) clearInterval(loopTimer);
    };
  }
  // Minuteur à ~33 images/s : suffisant pour un chat, et indépendant de l'affichage.
  let loopTimer = 0;
  function startLoop(run) {
    clearInterval(loopTimer);
    loopTimer = setInterval(loop(run), 30);
  }

  // ---------- Écrans ----------
  function show(name) {
    screen = name;
    ui.home.classList.toggle("hidden", name !== "home");
    ui.end.classList.toggle("hidden", name !== "end");
    ui.shop.classList.toggle("hidden", name !== "shop");
    document.body.dataset.screen = name;
  }

  function start() {
    try { SFX.unlock(); } catch (e) { /* pas de son */ }
    clearTimeout(bannerTimer);
    ui.banner.className = "banner";
    ui.bubble.classList.remove("show");
    ui.chat.innerHTML = "";
    clearTimeout(gyroTimer);
    stopSwat();
    ui.cam.classList.remove("talk");
    setHacked(false);
    hideGuest(false);
    ui.guest.classList.remove("kicked");
    clearTimeout(faceTimer);
    sayUntil = 0;
    tempFace = null;
    S = newState();
    if (SG) { SG.reset(); SG.distraction = 0; SG.playing = true; }
    show("play");
    addMessage({ u: "🛡 StrimoBot", t: "Tu es modo. Clique sur les messages dangereux pour les supprimer." }, true);
    sfx("start");
    say("start", true);
    renderHud();
    S.last = performance.now();
    startLoop(S.run);
  }

  function end(reason) {
    if (!S || !S.playing) return;
    S.playing = false;
    S.end = reason;
    if (SG) SG.playing = false;
    renderHud();
    sfx(reason === "win" ? "win" : "lose");
    say(reason, true);
    const run = S.run;
    setTimeout(() => { if (S && S.run === run) showEnd(); }, CFG.endDelay);
  }

  function showEnd() {
    const r = END_TEXT[S.end] || END_TEXT.win;
    const v = Math.round(S.viewers);
    ui.endIcon.textContent = r.icon;
    ui.endTitle.textContent = r.title;
    ui.endSub.textContent = r.sub;
    ui.end.dataset.result = S.end;
    ui.endScore.textContent = S.end === "win" ? "👁 " + v + " spectateurs à la fin du live" : "Tenu " + fmtTime(S.t) + " sur " + fmtTime(CFG.duration) + " · 👁 " + v;
    ui.endStats.innerHTML = "";
    const stats = [["✓", S.good, "bien supprimés"], ["✗", S.wrong, "supprimés à tort"], ["⚠", S.missed, "laissés passer"], ["🔥", S.bestCombo, "meilleur combo"]];
    if (SG) { const g = SG.stats(); stats.push(["🚗", "mission " + g.level, "· 💥 " + g.deaths + " accidents de Nova"]); }
    stats.forEach(s => {
      const li = document.createElement("li");
      const b = document.createElement("b");
      b.textContent = s[0] + " " + s[1];
      li.append(b, document.createTextNode(" " + s[2]));
      ui.endStats.appendChild(li);
    });
    ui.endErrors.innerHTML = "";
    const errs = S.errors.slice(-4).reverse();
    if (!errs.length) {
      const li = document.createElement("li");
      li.className = "none";
      li.textContent = "Aucune erreur. Modo parfait.";
      ui.endErrors.appendChild(li);
    }
    errs.forEach(e => {
      const li = document.createElement("li");
      const tag = document.createElement("span");
      tag.className = "tag " + e.type;
      tag.textContent = e.type === "wrong"
        ? (e.guest ? "✗ invité viré à tort" : "✗ supprimé à tort")
        : (e.guest ? "⚠ invité laissé en live" : "⚠ laissé passer");
      const q = document.createElement("q");
      q.textContent = e.m.t;
      const why = document.createElement("small");
      why.textContent = e.m.why || (e.m.bad ? "Message dangereux." : "Message correct : il ne visait personne.");
      li.append(tag, q, why);
      ui.endErrors.appendChild(li);
    });
    let best = loadBest();
    if (S.end === "win" && v > best) { best = v; saveBest(v); ui.endBest.textContent = "🏆 Nouveau record !"; }
    else ui.endBest.textContent = best ? "Record : 👁 " + best : "";
    if (window.SHOP) {
      const gain = window.SHOP.earn(v / 10 + (S.end === "win" ? 20 : 0));
      ui.endCoins.textContent = "+" + gain + " 🪙 gagnés · total 🪙 " + window.SHOP.coins() + " pour la boutique";
    }
    show("end");
    ui.btnReplay.focus();
  }

  function goHome() {
    if (S) S.playing = false;
    if (SG) SG.playing = false;
    const best = loadBest();
    ui.homeBest.textContent = best ? "Record : 👁 " + best : "";
    show("home");
    ui.btnStart.focus();
  }

  // ---------- Son ----------
  function renderSound() {
    let muted = false;
    try { muted = SFX.isMuted(); } catch (e) { muted = true; }
    ui.sound.textContent = muted ? "🔇 Son coupé" : "🔊 Son";
    ui.sound.setAttribute("aria-pressed", String(!muted));
  }
  ui.sound.addEventListener("click", () => {
    try { SFX.unlock(); SFX.setMuted(!SFX.isMuted()); } catch (e) { /* pas de son */ }
    renderSound();
    sfx("click");
  });

  // ---------- Commandes ----------
  ui.btnStart.addEventListener("click", start);
  ui.btnReplay.addEventListener("click", start);
  ui.btnHome.addEventListener("click", e => { e.preventDefault(); sfx("click"); goHome(); });
  function openShop() {
    sfx("click");
    if (window.SHOP) window.SHOP.render();
    show("shop");
  }
  ui.btnShopHome.addEventListener("click", openShop);
  ui.btnShopEnd.addEventListener("click", openShop);
  ui.btnShopBack.addEventListener("click", () => { sfx("click"); goHome(); });
  if (!window.SHOP) { ui.btnShopHome.style.display = "none"; ui.btnShopEnd.style.display = "none"; }
  document.addEventListener("keydown", e => {
    // Entrée / Espace lancent le live, sauf si le focus est sur un autre bouton (Boutique, Accueil)
    const otherButton = e.target && e.target.tagName === "BUTTON" && e.target !== ui.btnStart && e.target !== ui.btnReplay;
    if ((e.key === "Enter" || e.key === " ") && (screen === "home" || screen === "end") && !otherButton) {
      e.preventDefault();
      start();
    }
  });
  window.addEventListener("resize", () => { if (S && S.playing) trimChat(); });

  // ---------- Décor : ville qui défile (deux copies identiques = boucle sans couture) ----------
  function buildCity(id, n, minH, maxH) {
    const strip = $(id);
    if (!strip) return;
    const heights = [];
    for (let i = 0; i < n; i++) heights.push(minH + Math.random() * (maxH - minH));
    for (let copy = 0; copy < 2; copy++) {
      heights.forEach(h => {
        const b = document.createElement("i");
        b.style.height = h + "%";
        strip.appendChild(b);
      });
    }
  }
  buildCity("city-far", 18, 30, 85);
  buildCity("city-near", 12, 20, 60);

  // Aide à la répétition de la démo : index.html?debug → touches S (swat) et P (piratage).
  if (/debug/.test(location.search)) {
    document.addEventListener("keydown", e => {
      if (!S || !S.playing) return;
      const k = (e.key || "").toLowerCase();
      if (k === "s") missed({ u: "Prank_Call", t: "j'ai appelé les flics chez toi, ils arrivent mdr", bad: true, kind: "swat", why: "Test" });
      if (k === "p") S.t = Math.max(S.t, CFG.hackAt);
      if (k === "g" && !S.guest && GUESTS.length) startGuest();
    });
  }

  renderSound();
  goHome();
})();
