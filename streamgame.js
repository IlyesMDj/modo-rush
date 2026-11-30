/* MODO RUSH — le jeu que Nova joue en live : conduite de nuit en ville, vue de dessus (canvas).
   Plus le chat est toxique (STREAMGAME.distraction, réglé par game.js), plus Nova rate ses esquives.
   Accident → onDeath (+1 étoile de recherche, la police la suit). Toutes les 15 s : mission suivante → onLevel. */
(function () {
  "use strict";
  const cv = document.getElementById("game");
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext("2d");

  const api = window.STREAMGAME = {
    playing: false,      // une partie de MODO RUSH est en cours
    distraction: 0,      // 0 (concentrée) à ~0.85 (chat toxique, Nova énervée)
    onDeath: null,       // appelé à chaque accident
    onLevel: null,       // appelé à chaque nouvelle mission
    reset: reset,
    stats: () => ({ level: G.level, deaths: G.deaths, money: G.money, wanted: G.wanted, traffic: G.traffic.length })
  };

  const LANES = 4;
  const G = {
    w: 0, h: 0, laneW: 56, roadX: 0, carY: 0, scroll: 0, speed: 330,
    lane: 1, x: 0, traffic: [], cash: [], parts: [], nextCar: 0.8, nextCash: 2,
    level: 1, levelT: 0, deaths: 0, money: 0, cashCount: 0, wanted: 0, calmT: 0, inv: 0,
    toast: "", toastT: 0, colorT: 0, t: 0
  };
  const C = { band: "#c6ff3d", red: "#ff4d6d", cream: "#f3eefe", night: "#17122b", blue: "#3d7bff" };

  // Pseudo-hasard stable par îlot d'immeubles (le décor ne « clignote » pas en défilant)
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function readColors() {
    C.band = getComputedStyle(document.documentElement).getPropertyValue("--nova-band").trim() || "#c6ff3d";
  }
  function resize() {
    const r = cv.getBoundingClientRect();
    cv.width = Math.max(1, Math.round(r.width));
    cv.height = Math.max(1, Math.round(r.height));
    G.w = cv.width;
    G.h = cv.height;
    G.laneW = Math.round(Math.min(64, Math.max(46, G.w * 0.058)));
    G.roadX = Math.round(G.w / 2 - (G.laneW * LANES) / 2);
    G.carY = Math.round(G.h * 0.66);
    G.x = laneX(G.lane);
  }
  function reset() {
    G.traffic = []; G.cash = []; G.parts = [];
    G.level = 1; G.levelT = 0; G.deaths = 0; G.money = 0; G.wanted = 0; G.calmT = 0; G.inv = 0;
    G.speed = 330; G.lane = 1; G.x = laneX(1); G.nextCar = 0.8; G.nextCash = 2; G.toast = ""; G.toastT = 0;
  }
  const laneX = i => G.roadX + i * G.laneW + G.laneW / 2;

  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      G.parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 380, vy: (Math.random() - 0.5) * 380, life: 0.6, color: colors[i % colors.length] });
    }
  }
  function laneFree(l) {
    if (l < 0 || l >= LANES) return false;
    return !G.traffic.some(t => t.lane === l && t.y > G.carY - 230 && t.y < G.carY + 70);
  }
  function crash() {
    G.deaths++;
    G.inv = 1.4;
    G.wanted = Math.min(5, G.wanted + 1);
    G.calmT = 0;
    burst(G.x, G.carY, [C.red, "#ffb03d", C.cream], 26);
    G.traffic = G.traffic.filter(t => Math.abs(t.y - G.carY) > 140);
    G.toast = "💥 ACCIDENT";
    G.toastT = 1.1;
    if (api.playing && api.onDeath) { try { api.onDeath(G.deaths); } catch (e) { /* ignoré */ } }
  }

  function step(dt) {
    G.t += dt;
    if (api.playing) {
      G.levelT += dt;
      if (G.levelT >= 15) {
        G.levelT = 0;
        G.level++;
        G.speed += 35;
        G.toast = "MISSION " + G.level;
        G.toastT = 1.2;
        if (api.onLevel) { try { api.onLevel(G.level); } catch (e) { /* ignoré */ } }
      }
    }
    // La recherche retombe d'une étoile toutes les 20 s sans accident
    G.calmT += dt;
    if (G.wanted > 0 && G.calmT > 20) { G.wanted--; G.calmT = 0; }
    G.scroll += G.speed * dt;

    // Circulation et billets
    G.nextCar -= dt;
    if (G.nextCar <= 0) {
      G.traffic.push({ lane: Math.floor(Math.random() * LANES), y: -60, rel: 0.45 + Math.random() * 0.3,
        color: [C.cream, "#8f84c7", C.cream, "#b9a7ff"][Math.floor(Math.random() * 4)], decided: false, fail: false });
      G.nextCar = Math.max(0.38, 0.95 - G.level * 0.07) * (0.7 + Math.random() * 0.6);
    }
    G.nextCash -= dt;
    if (G.nextCash <= 0) {
      G.cash.push({ lane: Math.floor(Math.random() * LANES), y: -30 });
      G.nextCash = 1.8 + Math.random() * 1.8;
    }
    for (const t of G.traffic) t.y += G.speed * t.rel * dt;
    for (const c of G.cash) c.y += G.speed * dt;
    G.traffic = G.traffic.filter(t => t.y < G.h + 80);
    G.cash = G.cash.filter(c => c.y < G.h + 40 && !c.taken);

    // « IA » de Nova : esquive la voiture devant elle… sauf si le chat la déconcentre
    if (G.inv <= 0) {
      const ahead = G.traffic.filter(t => t.lane === G.lane && t.y < G.carY && G.carY - t.y < 190).sort((a, b) => b.y - a.y)[0];
      if (ahead) {
        if (!ahead.decided) { ahead.decided = true; ahead.fail = Math.random() < 0.03 + 0.55 * api.distraction; }
        if (!ahead.fail) {
          const options = [G.lane - 1, G.lane + 1].filter(laneFree);
          if (options.length) G.lane = options[Math.floor(Math.random() * options.length)];
        }
      } else {
        // Rien devant : elle va chercher le billet le plus proche si la voie est libre
        const target = G.cash.filter(c => c.y < G.carY && G.carY - c.y < 260).sort((a, b) => b.y - a.y)[0];
        if (target && Math.abs(target.lane - G.lane) === 1 && laneFree(target.lane)) G.lane = target.lane;
      }
    } else {
      G.inv -= dt;
    }
    G.x += (laneX(G.lane) - G.x) * Math.min(1, dt * 9);

    // Collisions
    if (G.inv <= 0) {
      for (const t of G.traffic) {
        if (Math.abs(laneX(t.lane) - G.x) < G.laneW * 0.55 && Math.abs(t.y - G.carY) < 50) { crash(); break; }
      }
    }
    for (const c of G.cash) {
      if (!c.taken && Math.abs(laneX(c.lane) - G.x) < 24 && Math.abs(c.y - G.carY) < 36) {
        c.taken = true;
        G.money += 100;
        burst(laneX(c.lane), c.y, [C.band, C.cream], 8);
      }
    }
    G.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt + G.speed * dt * 0.5; p.vx *= 0.94; p.vy *= 0.94; p.life -= dt; });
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

  // Voiture vue de dessus, avant vers le haut
  function car(x, y, body, opts) {
    const w = G.laneW * 0.56, h = w * 1.75;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(0, 0, 0, .35)";
    roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 7);
    ctx.fill();
    ctx.fillStyle = body;
    roundRect(-w / 2, -h / 2, w, h, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(23, 18, 43, .75)";             // pare-brise et lunette arrière
    roundRect(-w / 2 + 4, -h / 2 + h * 0.2, w - 8, h * 0.18, 3);
    ctx.fill();
    roundRect(-w / 2 + 4, h / 2 - h * 0.26, w - 8, h * 0.12, 3);
    ctx.fill();
    ctx.fillStyle = "#fff6c8";                             // phares
    ctx.fillRect(-w / 2 + 3, -h / 2, 5, 3);
    ctx.fillRect(w / 2 - 8, -h / 2, 5, 3);
    ctx.fillStyle = C.red;                                 // feux arrière
    ctx.fillRect(-w / 2 + 3, h / 2 - 3, 5, 3);
    ctx.fillRect(w / 2 - 8, h / 2 - 3, 5, 3);
    if (opts && opts.police) {
      const on = Math.floor(G.t * 8) % 2 === 0;
      ctx.fillStyle = on ? C.red : C.blue;
      ctx.fillRect(-w / 2 + 3, -4, w / 2 - 3, 7);
      ctx.fillStyle = on ? C.blue : C.red;
      ctx.fillRect(0, -4, w / 2 - 3, 7);
    }
    if (opts && opts.headlights) {                         // faisceaux des phares de Nova
      ctx.fillStyle = "rgba(255, 246, 200, .10)";
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w, -h * 1.6); ctx.lineTo(w, -h * 1.6); ctx.lineTo(w / 2, -h / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCity() {
    // Fond : trottoirs
    ctx.fillStyle = "#231c3f";
    ctx.fillRect(0, 0, G.w, G.h);
    const roadW = G.laneW * LANES, side = 16;
    const L = 230, streetH = 56;                           // un îlot + une rue transversale
    const off = G.scroll % L, base = Math.floor(G.scroll / L);
    for (let k = -1; k <= Math.ceil(G.h / L) + 1; k++) {
      const top = k * L + off - L;
      const id = base - k;
      // Rue transversale
      ctx.fillStyle = "#1a1430";
      ctx.fillRect(0, top + L - streetH, G.w, streetH);
      ctx.fillStyle = "rgba(243, 238, 254, .18)";          // passage piéton
      for (let i = 0; i < 8; i++) ctx.fillRect(G.roadX - side - 40, top + L - streetH + 6 + i * 6, 30, 3);
      for (let i = 0; i < 8; i++) ctx.fillRect(G.roadX + roadW + side + 10, top + L - streetH + 6 + i * 6, 30, 3);
      // Immeubles à gauche et à droite (toits)
      [[0, G.roadX - side], [G.roadX + roadW + side, G.w]].forEach(([a, b], s) => {
        const split = a + (b - a) * (0.35 + hash(id * 3 + s) * 0.3);
        [[a + 8, split - 4], [split + 4, b - 8]].forEach(([x1, x2], j) => {
          if (x2 - x1 < 20) return;
          const hh = hash(id * 7 + s * 3 + j);
          ctx.fillStyle = ["#2a2148", "#352a5c", "#2f2550"][Math.floor(hh * 3)];
          roundRect(x1, top + 10, x2 - x1, L - streetH - 20, 6);
          ctx.fill();
          ctx.fillStyle = "rgba(243, 238, 254, .09)";      // climatiseurs sur le toit
          ctx.fillRect(x1 + 12, top + 24, 18, 14);
          if (hh > 0.4) ctx.fillRect(x2 - 34, top + L - streetH - 50, 22, 18);
          if (hh > 0.7) {                                  // enseigne néon
            ctx.fillStyle = s ? C.red : C.band;
            ctx.globalAlpha = 0.55 + 0.45 * Math.sin(G.t * 3 + id);
            ctx.fillRect(x1 + 6, top + (L - streetH) / 2, 4, 40);
            ctx.globalAlpha = 1;
          }
        });
      });
    }
    // Chaussée et marquages
    ctx.fillStyle = "#17122b";
    ctx.fillRect(G.roadX, 0, roadW, G.h);
    ctx.fillStyle = "rgba(243, 238, 254, .14)";
    ctx.fillRect(G.roadX - 3, 0, 3, G.h);
    ctx.fillRect(G.roadX + roadW, 0, 3, G.h);
    ctx.fillStyle = "rgba(243, 238, 254, .30)";
    const dash = 46, dOff = G.scroll % dash;
    for (let i = 1; i < LANES; i++) {
      const x = G.roadX + i * G.laneW - 1;
      for (let y = -dash + dOff; y < G.h; y += dash) ctx.fillRect(x, y, 3, 22);
    }
  }

  function draw() {
    drawCity();
    // Billets
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "22px system-ui, 'Segoe UI Emoji', sans-serif";
    for (const c of G.cash) ctx.fillText("💵", laneX(c.lane), c.y);
    // Circulation
    for (const t of G.traffic) car(laneX(t.lane), t.y, t.color);
    // Police, quand Nova est recherchée
    if (G.wanted > 0) car(G.x + Math.sin(G.t * 1.7) * G.laneW * 0.6, G.carY + 120, "#0f0c1d", { police: true });
    // Nova (clignote après un accident)
    if (!(G.inv > 0 && Math.floor(G.inv * 10) % 2 === 0)) car(G.x, G.carY, C.band, { headlights: true });
    // Débris
    for (const p of G.parts) {
      ctx.globalAlpha = Math.max(0, p.life / 0.6);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
    }
    ctx.globalAlpha = 1;
    // Message (mission, accident)
    if (G.toastT > 0) {
      ctx.globalAlpha = Math.min(1, G.toastT * 2);
      ctx.font = "900 36px system-ui, 'Segoe UI', sans-serif";
      ctx.fillStyle = G.toast.indexOf("ACCIDENT") !== -1 ? C.red : C.band;
      ctx.fillText(G.toast, G.w / 2, G.h * 0.3);
      ctx.globalAlpha = 1;
    }
    // Compteur du jeu de Nova + étoiles de recherche, en haut à droite du stream
    ctx.textAlign = "start";
    const hud = "MISSION " + G.level + "  $" + G.money + "  ☠ " + G.deaths;
    const stars = "★★★★★".slice(0, G.wanted) + "☆☆☆☆☆".slice(0, 5 - G.wanted);
    ctx.font = "800 14px system-ui, 'Segoe UI', sans-serif";
    const tw = Math.max(ctx.measureText(hud).width, 90);
    ctx.fillStyle = "rgba(23, 18, 43, .8)";
    roundRect(G.w - tw - 34, 14, tw + 20, 50, 8);
    ctx.fill();
    ctx.fillStyle = C.cream;
    ctx.fillText(hud, G.w - tw - 24, 29);
    ctx.fillStyle = G.wanted ? C.red : "rgba(243, 238, 254, .45)";
    ctx.font = "800 16px system-ui, 'Segoe UI', sans-serif";
    ctx.fillText(stars, G.w - tw - 24, 50);
  }

  let last = performance.now();
  setInterval(function () {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    G.colorT += dt;
    if (G.colorT > 0.5) { G.colorT = 0; readColors(); }
    try { step(dt); draw(); } catch (e) { api.lastError = String(e && e.message || e); /* le décor ne casse jamais le jeu */ }
  }, 16);
  window.addEventListener("resize", resize);
  resize();
  reset();
  readColors();
})();
