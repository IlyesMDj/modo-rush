/* MODO RUSH — boutique : personnaliser Nova (casque, accessoire) et le thème du chat.
   Monnaie : les 🪙, gagnées à chaque live. Tout est gardé dans le navigateur (localStorage). */
(function () {
  "use strict";

  const KEY = "modorush.shop";
  const START_COINS = 60;
  const ITEMS = [
    // Casque de Nova
    { id: "band-lime",  cat: "casque", name: "Lime",   price: 0,  color: "#c6ff3d" },
    { id: "band-red",   cat: "casque", name: "Rouge",  price: 20, color: "#ff4d6d" },
    { id: "band-white", cat: "casque", name: "Blanc",  price: 20, color: "#f3eefe" },
    { id: "band-cyan",  cat: "casque", name: "Cyan",   price: 30, color: "#3dd8ff" },
    { id: "band-gold",  cat: "casque", name: "Doré",   price: 50, color: "#ffc83d" },
    // Accessoire de Nova
    { id: "acc-none",    cat: "accessoire", name: "Rien",      price: 0,  emoji: "" },
    { id: "acc-bow",     cat: "accessoire", name: "Nœud",      price: 15, emoji: "🎀", spot: "side" },
    { id: "acc-glasses", cat: "accessoire", name: "Lunettes",  price: 25, emoji: "🕶️", spot: "eyes" },
    { id: "acc-cap",     cat: "accessoire", name: "Casquette", price: 25, emoji: "🧢", spot: "top" },
    { id: "acc-crown",   cat: "accessoire", name: "Couronne",  price: 40, emoji: "👑", spot: "top" },
    // Thème du chat
    { id: "theme-nuit",   cat: "theme", name: "Nuit",   price: 0,  swatch: ["#2a2148", "#c6ff3d"] },
    { id: "theme-clair",  cat: "theme", name: "Clair",  price: 20, swatch: ["#f3eefe", "#6b3dff"] },
    { id: "theme-neon",   cat: "theme", name: "Néon",   price: 30, swatch: ["#0d0d1f", "#3dd8ff"] },
    { id: "theme-bonbon", cat: "theme", name: "Bonbon", price: 30, swatch: ["#3a1534", "#ff8ad8"] },
    { id: "theme-matrix", cat: "theme", name: "Matrix", price: 45, swatch: ["#00140a", "#3dff7a"] }
  ];
  const CATS = [["casque", "🎧 CASQUE DE NOVA"], ["accessoire", "✨ ACCESSOIRE DE NOVA"], ["theme", "💬 THÈME DU CHAT"]];
  const DEFAULT = { coins: START_COINS, owned: ["band-lime", "acc-none", "theme-nuit"], eq: { casque: "band-lime", accessoire: "acc-none", theme: "theme-nuit" } };

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.eq && Array.isArray(s.owned) && typeof s.coins === "number") return s;
    } catch (e) { /* stockage indisponible ou abîmé */ }
    return JSON.parse(JSON.stringify(DEFAULT));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ignoré */ } }
  function sfx(n, l) { try { if (window.SFX) window.SFX.play(n, l); } catch (e) { /* ignoré */ } }

  let st = load();
  const byId = id => ITEMS.find(i => i.id === id);

  function renderCoins() {
    document.querySelectorAll(".coins").forEach(n => { n.textContent = "🪙 " + st.coins; });
  }

  // Applique les choix équipés au jeu
  function apply() {
    const band = byId(st.eq.casque) || ITEMS[0];
    document.documentElement.style.setProperty("--nova-band", band.color);
    const acc = byId(st.eq.accessoire);
    const el = document.getElementById("nova-acc");
    if (el) {
      el.textContent = (acc && acc.emoji) || "";
      el.className = "acc " + ((acc && acc.spot) || "");
    }
    const panel = document.getElementById("chat-panel");
    if (panel) panel.dataset.theme = (st.eq.theme || "theme-nuit").replace("theme-", "");
    renderCoins();
  }

  function render() {
    const box = document.getElementById("shop-items");
    if (!box) return;
    box.innerHTML = "";
    CATS.forEach(([cat, label]) => {
      const h = document.createElement("h3");
      h.textContent = label;
      box.appendChild(h);
      const row = document.createElement("div");
      row.className = "shop-row";
      ITEMS.filter(i => i.cat === cat).forEach(i => {
        const owned = st.owned.indexOf(i.id) !== -1;
        const equipped = st.eq[cat] === i.id;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "item" + (equipped ? " eq" : "") + (!owned && i.price > st.coins ? " locked" : "");
        const prev = document.createElement("span");
        prev.className = "prev";
        if (i.color) prev.style.background = i.color;
        else if (i.swatch) prev.style.background = "linear-gradient(135deg," + i.swatch[0] + " 50%," + i.swatch[1] + " 50%)";
        else prev.textContent = i.emoji || "∅";
        const name = document.createElement("span");
        name.className = "name";
        name.textContent = i.name;
        const act = document.createElement("span");
        act.className = "act";
        act.textContent = equipped ? "✓ Équipé" : owned ? "Équiper" : "🪙 " + i.price;
        b.append(prev, name, act);
        b.addEventListener("click", () => choose(i));
        row.appendChild(b);
      });
      box.appendChild(row);
    });
    renderCoins();
  }

  function say(text) {
    const m = document.getElementById("shop-msg");
    if (m) m.textContent = text;
  }

  function choose(i) {
    const owned = st.owned.indexOf(i.id) !== -1;
    if (!owned) {
      if (i.price > st.coins) {
        say("Pas assez de 🪙 : joue un live pour en gagner.");
        sfx("wrong");
        return;
      }
      st.coins -= i.price;
      st.owned.push(i.id);
      say("« " + i.name + " » acheté et équipé !");
      sfx("combo", 5);
    } else {
      say("« " + i.name + " » équipé.");
      sfx("click");
    }
    st.eq[i.cat] = i.id;
    save();
    apply();
    render();
  }

  window.SHOP = {
    apply: apply,
    render: function () { say(""); render(); },
    // Ajoute des 🪙 et renvoie le gain arrondi
    earn: function (n) {
      n = Math.max(0, Math.round(n));
      st.coins += n;
      save();
      renderCoins();
      return n;
    },
    coins: function () { return st.coins; }
  };

  apply();
})();
