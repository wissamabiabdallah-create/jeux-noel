/* Kamal à Noël : ce qui sert à tous les petits jeux (son, voix, musique, autorisations, fête de fin).
   La voix est faite de fichiers (voix du jeu, prénom n° 2), joués par le même chemin que les sons :
   c'est ce qui marche sur l'iPhone sans couper la caméra. */
"use strict";
const Son = {
  ctx: null, maitre: null, musiqueGain: null, voixEnCours: null, fichiers: {}, tampons: {},
  debloquer() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.maitre = this.ctx.createGain(); this.maitre.gain.value = 1; this.maitre.connect(this.ctx.destination);
        this.musiqueGain = this.ctx.createGain(); this.musiqueGain.gain.value = 0.0; this.musiqueGain.connect(this.maitre);
      }
      this.ctx.resume();
      // les voix sont décodées tout de suite, pendant l'écran d'accueil : plus de petit silence avant la première phrase
      for (const k in this.fichiers) this.tampon(k);
      const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0);
    } catch (e) {}
  },
  charger(noms) { for (const k of noms) if (!this.fichiers[k]) { this.fichiers[k] = fetch("../voix/jeux/" + k + ".mp3").then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); if (this.ctx) this.tampon(k); } },
  async tampon(k) {
    if (this.tampons[k]) return this.tampons[k];
    if (!this.fichiers[k]) this.charger([k]);
    if (!this.decodage) this.decodage = {};
    if (!this.decodage[k]) this.decodage[k] = (async () => {   // un seul décodage par voix, même si on la demande deux fois
      const ab = await this.fichiers[k]; if (!ab || !this.ctx) { delete this.decodage[k]; return null; }
      this.tampons[k] = await new Promise((ok, ko) => this.ctx.decodeAudioData(ab.slice(0), ok, ko)).catch(() => null);
      return this.tampons[k];
    })();
    return this.decodage[k];
  },
  // dit une phrase ; la musique baisse pendant qu'elle parle
  async dire(k, { couper = true } = {}) {
    if (!this.ctx) return;
    if (this.ctx.state !== "running") { try { await this.ctx.resume(); } catch (e) {} }
    const b = await this.tampon(k); if (!b) return;
    if (couper && this.voixEnCours) { try { this.voixEnCours.stop(); } catch (e) {} }
    this.parle = (this.parle || 0) + 1;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = 1.15;
    s.buffer = b; s.connect(g).connect(this.maitre); this.voixEnCours = s;
    const t = this.ctx.currentTime; this.musiqueGain.gain.cancelScheduledValues(t); this.musiqueGain.gain.setTargetAtTime(this.volMusique * 0.3, t, 0.08);
    await new Promise(res => { s.onended = () => { this.parle = Math.max(0, this.parle - 1); this.finParole = performance.now(); if (this.voixEnCours === s) { this.voixEnCours = null; this.musiqueGain.gain.setTargetAtTime(this.volMusique, this.ctx.currentTime, 0.3); } res(); }; s.start(); });
  },
  // vrai pendant qu'une phrase est dite, et encore un petit moment après (pour laisser le temps de comprendre)
  occupe(apres = 900) { return this.parle > 0 || performance.now() - (this.finParole || -1e9) < apres; },
  note(f, d, dt = 0, type = "sine", vol = 0.12, sortie) {
    if (!this.ctx) return; const a = this.ctx.currentTime + dt, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, a); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
    o.connect(g).connect(sortie || this.maitre); o.start(a); o.stop(a + d + 0.05);
  },
  clochette(h = 0) { const base = [1047, 1319, 1568, 2093]; base.forEach((f, i) => this.note(f * Math.pow(2, h / 12), 0.9, i * 0.05, "sine", 0.07)); this.note(4186 * Math.pow(2, h / 12), 0.5, 0.18, "sine", 0.025); },
  magie() { [784, 988, 1175, 1568, 1976, 2349, 3136].forEach((f, i) => this.note(f, 0.7, i * 0.055, "triangle", 0.07)); this.note(392, 1.2, 0, "sine", 0.06); },
  pouf() { this.note(240, 0.18, 0, "triangle", 0.09); this.note(160, 0.25, 0.02, "sine", 0.08); },
  rate() { this.note(330, 0.18, 0, "sine", 0.06); this.note(262, 0.3, 0.12, "sine", 0.06); },
  fanfare() { [[523, 0], [659, .12], [784, .24], [1047, .4], [784, .55], [1047, .7]].forEach(([f, t]) => { this.note(f, .5, t, "triangle", .1); this.note(f / 2, .5, t, "sine", .05); }); },
  // « Vive le vent » (mélodie traditionnelle, domaine public), très doucement, avec des grelots
  volMusique: 0.16, musiqueOn: false,
  musique() {
    if (!this.ctx || this.musiqueOn) return; this.musiqueOn = true;
    this.musiqueGain.gain.setTargetAtTime(this.volMusique, this.ctx.currentTime, 0.5);
    const E = 659, D = 587, C = 523, G = 784, F = 698, A = 440, B = 494;
    const air = [[E,1],[E,1],[E,2],[E,1],[E,1],[E,2],[E,1],[G,1],[C,1.5],[D,.5],[E,4],[F,1],[F,1],[F,1.5],[F,.5],[F,1],[E,1],[E,1],[E,.5],[E,.5],[E,1],[D,1],[D,1],[E,1],[D,2],[G,2]];
    const temps = 0.24; let t = this.ctx.currentTime + 0.3;
    const jouer = () => {
      if (!this.musiqueOn) return;
      let u = 0;
      for (const [f, d] of air) { this.note(f, d * temps * 0.95, t - this.ctx.currentTime + u, "triangle", 0.5, this.musiqueGain); this.note(f / 2, d * temps * 0.9, t - this.ctx.currentTime + u, "sine", 0.25, this.musiqueGain); u += d * temps; }
      for (let k = 0; k < u / temps; k++) this.note(5200 + (k % 2) * 600, 0.06, t - this.ctx.currentTime + k * temps, "square", 0.05, this.musiqueGain);
      t += u + temps * 2;
      this.minuteur = setTimeout(jouer, (t - this.ctx.currentTime - 1) * 1000);
    };
    jouer();
  },
  arreterMusique() { this.musiqueOn = false; clearTimeout(this.minuteur); if (this.ctx) this.musiqueGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2); }
};
const NOMBRES = ["n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8", "n9", "n10"];

/* écran d'accueil commun : un gros bouton qui débloque le son et demande ce qu'il faut */
function accueil({ titre, emoji, texte, besoin = {}, demarrer }) {
  const d = document.createElement("div"); d.id = "accueilJeu";
  d.innerHTML = `<div class="carteJeu"><div class="grosEmoji">${emoji}</div><div class="titreJeu"><h1>${titre}</h1><p>${texte}</p></div><button id="jouer">▶️ Jouer</button><p id="aideJeu"></p></div>`;
  document.body.appendChild(d);
  $("jouer").onclick = async () => {
    Son.debloquer(); $("jouer").disabled = true;
    if (besoin.mouvement) {
      const demandes = [];
      try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") demandes.push(DeviceOrientationEvent.requestPermission().catch(() => "denied")); } catch (e) {}
      try { if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === "function") demandes.push(DeviceMotionEvent.requestPermission().catch(() => "denied")); } catch (e) {}
      const r = await Promise.all(demandes);
      if (r.includes("denied")) { $("aideJeu").textContent = "Les mouvements du téléphone sont refusés. Ferme Safari, rouvre le lien et touche Autoriser. Tu peux aussi jouer avec le doigt."; }
    }
    d.classList.add("parti"); setTimeout(() => d.remove(), 600);
    demarrer();
  };
}

/* confettis et étoiles de fête, dessinés sur une toile au-dessus de tout */
const Fete = {
  toile: null, x: null, bouts: [], actif: false,
  init() { if (this.toile) return; const c = this.toile = document.createElement("canvas"); c.id = "feteToile"; document.body.appendChild(c); this.x = c.getContext("2d"); const t = () => { const r = Math.min(1.5, devicePixelRatio || 1); c.width = innerWidth * r; c.height = innerHeight * r; this.r = r; }; t(); addEventListener("resize", t); },
  eclat(px, py, n = 26, couleurs = ["#ffd54a", "#fff3b0", "#ff8a80", "#80d8ff", "#b9f6ca"]) {
    this.init(); const r = this.r;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; this.bouts.push({ x: px * r, y: py * r, vx: Math.cos(a) * v * r, vy: Math.sin(a) * v * r - 80 * r, vie: 0.9 + Math.random() * 0.5, age: 0, c: couleurs[i % couleurs.length], t: Math.random() < 0.5 ? "etoile" : "rond", s: (3 + Math.random() * 4) * r, rot: Math.random() * 6 }); }
    this.lancer();
  },
  pluie(ms = 2500) { this.init(); const fin = performance.now() + ms; const go = () => { if (performance.now() > fin) return; for (let i = 0; i < (this.bouts.length < 420 ? 4 : 0); i++) this.bouts.push({ x: Math.random() * this.toile.width, y: -10, vx: (Math.random() - .5) * 60 * this.r, vy: (120 + Math.random() * 160) * this.r, vie: 3, age: 0, c: ["#ffd54a", "#e53935", "#43a047", "#1e88e5", "#ffffff", "#ab47bc"][Math.floor(Math.random() * 6)], t: "papier", s: (5 + Math.random() * 5) * this.r, rot: Math.random() * 6 }); requestAnimationFrame(go); }; go(); this.lancer(); },
  lancer() {
    if (this.actif) return; this.actif = true; let avant = performance.now();
    const boucle = n => {
      const dt = Math.min(0.05, (n - avant) / 1000); avant = n; const x = this.x; x.clearRect(0, 0, this.toile.width, this.toile.height);
      this.bouts = this.bouts.filter(b => (b.age += dt) < b.vie);
      for (const b of this.bouts) {
        b.vy += (b.t === "papier" ? 40 : 420) * this.r * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 6;
        const al = 1 - b.age / b.vie; x.globalAlpha = Math.max(0, al); x.fillStyle = b.c;
        const co = Math.cos(b.rot), si = Math.sin(b.rot); x.setTransform(co, si, -si, co, b.x, b.y);
        if (b.t === "etoile") { x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? b.s * 0.45 : b.s, a = i / 10 * Math.PI * 2; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); }
        else if (b.t === "papier") { x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 * Math.abs(Math.cos(b.rot))); }
        else { x.beginPath(); x.arc(0, 0, b.s * 0.6, 0, 7); x.fill(); }
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
      if (this.bouts.length) requestAnimationFrame(boucle); else { this.actif = false; x.clearRect(0, 0, this.toile.width, this.toile.height); }
    };
    requestAnimationFrame(boucle);
  }
};

/* écran de victoire */
async function victoire({ phrase, emoji = "🏆" }) {
  Fete.pluie(3500); Son.fanfare();
  const d = document.createElement("div"); d.id = "victoire";
  d.innerHTML = `<div class="carteJeu carteVictoire"><div class="trophee">${emoji}</div><h2>Bravo Kamal&nbsp;!</h2><button id="rejouer">🔄 Rejouer</button></div>`;
  document.body.appendChild(d);
  await Son.dire(phrase);
  $("rejouer").onclick = () => location.reload();
}
/* une question Oui / Non, dans une carte (rend true pour Oui) */
function demander(texte, sous = "", emoji = "❓") {
  return new Promise(ok => {
    const d = document.createElement("div"); d.className = "question";
    d.innerHTML = `<div class="carteJeu"><div class="grosEmoji">${emoji}</div><div class="titreJeu"><h1>${texte}</h1>${sous ? `<p>${sous}</p>` : ""}</div><div class="ouiNon"><button class="oui">Oui</button><button class="non">Non</button></div></div>`;
    document.body.appendChild(d);
    const fin = r => { d.remove(); ok(r); };
    d.querySelector(".oui").onclick = () => fin(true); d.querySelector(".non").onclick = () => fin(false);
  });
}
/* les décors qui ne bougent pas sont peints une seule fois sur une toile cachée, puis recopiés à chaque image
   (refaits seulement si l'écran change de taille) : moins de calcul, l'iPhone chauffe moins */
const Fond = {
  toiles: {},
  dessiner(cible, cle, peindre) {
    const r = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    let o = this.toiles[cle];
    if (!o || o.W !== W || o.H !== H) {
      const cv = document.createElement("canvas"); cv.width = Math.round(W * r); cv.height = Math.round(H * r);
      const g = cv.getContext("2d"); g.setTransform(r, 0, 0, r, 0, 0); peindre(g);
      o = this.toiles[cle] = { cv, W, H };
    }
    cible.drawImage(o.cv, 0, 0, W, H);
  }
};
const $ = id => document.getElementById(id);
// jeu ouvert depuis la page de fin (« rejouer un jeu ») : un bouton pour y revenir
if (/[?&]libre=1/.test(location.search)) setTimeout(() => {
  if (document.getElementById("retourChasse")) return;   // Mon sapin a déjà son bouton
  const b = document.createElement("button"); b.className = "maison"; b.textContent = "↩️"; b.setAttribute("aria-label", "Retour à la page de fin");
  b.style.zIndex = 60; b.onclick = () => { location.href = "fin.html?v=1"; }; document.body.appendChild(b);
}, 0);
function versionJeu(v) { const d = document.createElement("div"); d.textContent = v; d.style.cssText = "position:fixed;z-index:50;right:6px;top:max(4px,env(safe-area-inset-top));font:10px ui-monospace,Menlo,monospace;color:rgba(255,255,255,.7);text-shadow:0 0 3px #000;pointer-events:none"; document.body.appendChild(d); }
const hasard = (a, b) => a + Math.random() * (b - a);
const unDe = l => l[Math.floor(Math.random() * l.length)];
const pause = ms => new Promise(r => setTimeout(r, ms));
