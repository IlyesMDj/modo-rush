/* MODO RUSH — le jeu que Nova joue en live (course automatique dessinée dans un canvas).
   Plus le chat est toxique (STREAMGAME.distraction, réglé par game.js), plus Nova rate ses sauts.
   Décor animé : n'agit sur la partie que par onDeath / onLevel, branchés par game.js. */
(function () {
  "use strict";
  const cv = document.getElementById("game");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");

  const api = window.STREAMGAME = {
    playing: false,      // une partie de MODO RUSH est en cours
    distraction: 0,      // 0 (concentrée) à ~0.85 (chat toxique, Nova énervée)
    onDeath: null,       // appelé quand Nova meurt
    onLevel: null,       // appelé quand Nova passe un niveau
    reset: reset,
    stats: () => ({ level: G.level, stars: G.stars, deaths: G.deaths, frames: G.frames, obstacles: G.obstacles.length })
  };

  const G = {
    w: 0, h: 0, ground: 0, x: 0, y: 0, vy: 0, onGround: true, rot: 0, dead: 0,
    speed: 260, obstacles: [], coins: [], parts: [], nextObs: 1.5, nextCoin: 0.8,
    level: 1, levelT: 0, stars: 0, deaths: 0, toast: "", toastT: 0, colorT: 0
  };
  const C = { band: "#c6ff3d", red: "#ff4d6d", cream: "#f3eefe", night: "#17122b" };

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    C.band = s.getPropertyValue("--nova-band").trim() || "#c6ff3d";
  }
  function resize() {
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(1, Math.round(r.width));
    cv.height = Math.max(1, Math.round(r.height));
    G.w = cv.width;
    G.h = cv.height;
    G.ground = Math.round(G.h * 0.78);
    G.x = Math.round(G.w * 0.42);
    if (G.onGround) G.y = G.ground;
  }
  function reset() {
    G.obstacles = []; G.coins = []; G.parts = [];
    G.level = 1; G.levelT = 0; G.stars = 0; G.deaths = 0; G.dead = 0;
    G.y = G.ground; G.vy = 0; G.onGround = true; G.rot = 0;
    G.speed = 260; G.nextObs = 1.5; G.toast = ""; G.toastT = 0;
  }
  function jump() {
    if (G.onGround && !G.dead) { G.vy = -640; G.onGround = false; }
  }
  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      G.parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 340, vy: -Math.random() * 320, life: 0.7, color: color });
    }
  }
  function die() {
    G.dead = 1.2;
    G.deaths++;
    burst(G.x, G.y - 15, C.red, 18);
    G.toast = "☠ NOVA EST MORTE";
    G.toastT = 1.1;
    if (api.playing && api.onDeath) { try { api.onDeath(G.deaths); } catch (e) { /* ignoré */ } }
  }

  function step(dt) {
    // Niveaux : toutes les 15 s de partie, plus rapide
    if (api.playing) {
      G.levelT += dt;
      if (G.levelT >= 15) {
        G.levelT = 0;
        G.level++;
        G.speed += 28;
        G.toast = "NIVEAU " + G.level;
        G.toastT = 1.3;
        if (api.onLevel) { try { api.onLevel(G.level); } catch (e) { /* ignoré */ } }
      }
    }
    // Apparition des obstacles et des étoiles
    G.nextObs -= dt;
    if (G.nextObs <= 0) {
      const tall = Math.random() < 0.35;
      G.obstacles.push({ x: G.w + 30, w: tall ? 24 : 34, h: tall ? 46 : 26, tall: tall, decided: false, fail: false });
      G.nextObs = Math.max(0.75, 1.15 + Math.random() * 1.1 - G.level * 0.05);
    }
    G.nextCoin -= dt;
    if (G.nextCoin <= 0) {
      G.coins.push({ x: G.w + 30, y: G.ground - 80 - Math.random() * 50, taken: false });
      G.nextCoin = 0.8 + Math.random() * 1.2;
    }
    const move = G.speed * dt;
    G.obstacles.forEach(o => { o.x -= move; });
    G.coins.forEach(c => { c.x -= move; });
    G.obstacles = G.obstacles.filter(o => o.x > -80);
    G.coins = G.coins.filter(c => c.x > -30 && !c.taken);

    // « IA » de Nova : décide à l'approche de chaque obstacle si elle saute ou se rate
    if (!G.dead) {
      for (const o of G.obstacles) {
        const dist = o.x - G.x;
        if (!o.decided && dist < 150) {
          o.decided = true;
          o.fail = Math.random() < 0.03 + 0.55 * api.distraction;
        }
        if (o.decided && !o.fail && dist < 75 && dist > -5) jump();
      }
    }
    // Physique
    if (!G.onGround) {
      G.vy += 1800 * dt;
      G.y += G.vy * dt;
      G.rot += 7 * dt;
      if (G.y >= G.ground) { G.y = G.ground; G.vy = 0; G.onGround = true; G.rot = 0; }
    }
    // Collisions
    const half = 15;
    if (!G.dead) {
      for (const o of G.obstacles) {
        if (o.x < G.x + half && o.x + o.w > G.x - half && G.y > G.ground - o.h + 4) { die(); break; }
      }
    } else {
      G.dead -= dt;
      if (G.dead <= 0) G.dead = 0;
    }
    for (const c of G.coins) {
      if (!c.taken && !G.dead && Math.abs(c.x - G.x) < 24 && Math.abs(c.y - (G.y - half)) < 34) {
        c.taken = true;
        G.stars++;
        burst(c.x, c.y, C.cream, 7);
      }
    }
    // Particules et message
    G.parts.forEach(p => { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    G.parts = G.parts.filter(p => p.life > 0);
    if (G.toastT > 0) G.toastT -= dt;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, G.w, G.h);
    // Obstacles : pics (petits) et blocs à pics (grands), rouges + contour crème
    for (const o of G.obstacles) {
      ctx.fillStyle = C.red;
      ctx.strokeStyle = C.night;
      ctx.lineWidth = 2;
      if (o.tall) {
        roundRect(o.x, G.ground - o.h + 10, o.w, o.h - 10, 4);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(o.x, G.ground - o.h + 10); ctx.lineTo(o.x + o.w / 2, G.ground - o.h); ctx.lineTo(o.x + o.w, G.ground - o.h + 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(o.x, G.ground); ctx.lineTo(o.x + o.w / 2, G.ground - o.h); ctx.lineTo(o.x + o.w, G.ground);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // Étoiles à ramasser
    for (const c of G.coins) {
      ctx.fillStyle = C.cream;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 10;
        ctx.lineTo(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
    // Avatar de Nova : carré à la couleur de son casque, avec un œil
    if (!(G.dead && Math.floor(G.dead * 10) % 2 === 0)) {
      ctx.save();
      ctx.translate(G.x, G.y - 15);
      ctx.rotate(G.rot);
      ctx.fillStyle = C.band;
      roundRect(-15, -15, 30, 30, 6);
      ctx.fill();
      ctx.fillStyle = C.night;
      ctx.fillRect(5, -7, 7, 7);
      ctx.restore();
    }
    // Particules
    for (const p of G.parts) {
      ctx.globalAlpha = Math.max(0, p.life / 0.7);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
    // Compteur du jeu de Nova, en haut à droite du stream
    const hud = "NIV. " + G.level + "  ★ " + G.stars + "  ☠ " + G.deaths;
    ctx.font = "800 14px system-ui, 'Segoe UI', sans-serif";
    const tw = ctx.measureText(hud).width;
    ctx.fillStyle = "rgba(23, 18, 43, .75)";
    roundRect(G.w - tw - 34, 14, tw + 20, 30, 8);
    ctx.fill();
    ctx.fillStyle = C.cream;
    ctx.textBaseline = "middle";
    ctx.fillText(hud, G.w - tw - 24, 29);
    // Message (niveau, mort)
    if (G.toastT > 0) {
      ctx.globalAlpha = Math.min(1, G.toastT * 2);
      ctx.font = "900 34px system-ui, 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = G.toast.charAt(0) === "☠" ? C.red : C.band;
      ctx.fillText(G.toast, G.w / 2, G.ground - 150);
      ctx.textAlign = "start";
      ctx.globalAlpha = 1;
    }
  }

  let last = performance.now();
  setInterval(function () {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    G.frames = (G.frames || 0) + 1;
    G.colorT += dt;
    if (G.colorT > 0.5) { G.colorT = 0; readColors(); }
    try { step(dt); draw(); } catch (e) { api.lastError = String(e && e.message || e); /* le décor ne casse jamais le jeu */ }
  }, 16);
  window.addEventListener("resize", resize);
  resize();
  reset();
  readColors();
})();
