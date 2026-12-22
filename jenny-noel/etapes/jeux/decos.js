/* Jenny à Noël · les décorations du sapin, dessinées en formes (l'iPhone ne dessine pas les emojis dans une toile).
   Decos.dessiner(ctx, forme, couleur, R) dessine centré sur (0,0) ; R est la taille de référence (le rayon d'une boule).
   Formes : boule, flocon, biscuit (bonhomme en pain d'épice), et les accessoires spéciaux :
   cloche, noeud, canne (sucre d'orge), pomme (pomme de pin), coeur, cadeau.
   Les accessoires gagnés à chaque sapin sont dans Decos.ACCESSOIRES, dans l'ordre où on les gagne. */
"use strict";
const Decos = (() => {
  const ACCESSOIRES = [
    { forme: "cloche", nom: "une cloche dorée" }, { forme: "noeud", nom: "un joli nœud rouge" }, { forme: "canne", nom: "un sucre d'orge" },
    { forme: "pomme", nom: "une pomme de pin" }, { forme: "coeur", nom: "un cœur brillant" }, { forme: "cadeau", nom: "un petit cadeau" }
  ];
  const COULEURS = ["#e53935", "#1e88e5", "#ffd54a", "#8e24aa", "#ffffff", "#fb8c00", "#43a047", "#ec407a", "#00acc1", "#c62828"];

  function boule(x, col, r) {
    x.strokeStyle = "#cfa04a"; x.lineWidth = Math.max(1.5, r * 0.12); x.beginPath(); x.moveTo(0, -r); x.lineTo(0, -r * 1.5); x.stroke();
    const g = x.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, col); g.addColorStop(1, col === "#ffffff" ? "#b0bec5" : "rgba(0,0,0,.35)");
    x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
    x.fillStyle = "#d4a937"; x.fillRect(-r * 0.35, -r * 1.15, r * 0.7, r * 0.35);
  }
  function flocon(x, R) {
    const r = R * 1.17; x.save(); x.strokeStyle = "#ffffff"; x.lineCap = "round"; x.shadowColor = "rgba(120,180,255,.9)"; x.shadowBlur = 6;
    for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.lineWidth = Math.max(2, r * 0.16); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r); x.stroke();
      x.lineWidth = Math.max(1.5, r * 0.11); x.beginPath(); x.moveTo(0, -r * 0.55); x.lineTo(r * 0.28, -r * 0.8); x.moveTo(0, -r * 0.55); x.lineTo(-r * 0.28, -r * 0.8); x.stroke(); }
    x.shadowBlur = 0; x.fillStyle = "#e3f2fd"; x.beginPath(); x.arc(0, 0, r * 0.16, 0, 7); x.fill(); x.restore();
  }
  function biscuit(x, R) {   // bonhomme en pain d'épice
    const s = R * 1.55; x.save();
    x.fillStyle = "#b8682e"; x.strokeStyle = "#7a3f14"; x.lineWidth = Math.max(1, s * 0.06);
    x.beginPath(); x.arc(0, -s * 0.58, s * 0.32, 0, 7); x.fill(); x.stroke();
    x.beginPath();
    x.moveTo(-s * 0.2, -s * 0.3); x.lineTo(-s * 0.62, -s * 0.18); x.quadraticCurveTo(-s * 0.75, -s * 0.02, -s * 0.55, s * 0.02); x.lineTo(-s * 0.24, -s * 0.04);
    x.lineTo(-s * 0.48, s * 0.62); x.quadraticCurveTo(-s * 0.36, s * 0.8, -s * 0.2, s * 0.66); x.lineTo(0, s * 0.3);
    x.lineTo(s * 0.2, s * 0.66); x.quadraticCurveTo(s * 0.36, s * 0.8, s * 0.48, s * 0.62); x.lineTo(s * 0.24, -s * 0.04);
    x.lineTo(s * 0.55, s * 0.02); x.quadraticCurveTo(s * 0.75, -s * 0.02, s * 0.62, -s * 0.18); x.lineTo(s * 0.2, -s * 0.3); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = "#ffffff"; x.lineWidth = Math.max(1.2, s * 0.07); x.lineCap = "round";
    x.beginPath(); x.moveTo(-s * 0.6, -s * 0.12); x.lineTo(-s * 0.5, -s * 0.06); x.moveTo(s * 0.6, -s * 0.12); x.lineTo(s * 0.5, -s * 0.06);
    x.moveTo(-s * 0.4, s * 0.58); x.lineTo(-s * 0.3, s * 0.6); x.moveTo(s * 0.4, s * 0.58); x.lineTo(s * 0.3, s * 0.6); x.stroke();
    x.fillStyle = "#ffffff"; x.beginPath(); x.arc(-s * 0.11, -s * 0.63, s * 0.05, 0, 7); x.arc(s * 0.11, -s * 0.63, s * 0.05, 0, 7); x.fill();
    x.beginPath(); x.arc(0, -s * 0.5, s * 0.13, 0.2, Math.PI - 0.2); x.stroke();
    x.fillStyle = "#e53935"; x.beginPath(); x.arc(0, -s * 0.12, s * 0.06, 0, 7); x.fill(); x.fillStyle = "#43a047"; x.beginPath(); x.arc(0, s * 0.08, s * 0.06, 0, 7); x.fill();
    x.restore();
  }
  function cloche(x, R) {
    const s = R * 1.5; x.save();
    x.strokeStyle = "#c62828"; x.lineWidth = Math.max(2, s * 0.1); x.beginPath(); x.moveTo(0, -s * 0.62); x.lineTo(0, -s * 0.85); x.stroke();
    const g = x.createLinearGradient(-s * 0.5, 0, s * 0.5, 0); g.addColorStop(0, "#b8860b"); g.addColorStop(0.4, "#ffe082"); g.addColorStop(1, "#a07000");
    x.fillStyle = g; x.beginPath(); x.moveTo(-s * 0.12, -s * 0.62); x.quadraticCurveTo(-s * 0.42, -s * 0.55, -s * 0.42, -s * 0.05); x.quadraticCurveTo(-s * 0.45, s * 0.25, -s * 0.6, s * 0.35);
    x.lineTo(s * 0.6, s * 0.35); x.quadraticCurveTo(s * 0.45, s * 0.25, s * 0.42, -s * 0.05); x.quadraticCurveTo(s * 0.42, -s * 0.55, s * 0.12, -s * 0.62); x.closePath(); x.fill();
    x.fillStyle = "#8d6200"; x.beginPath(); x.arc(0, s * 0.42, s * 0.12, 0, 7); x.fill();
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(-s * 0.2, -s * 0.15, s * 0.06, s * 0.22, 0.15, 0, 7); x.fill();
    x.fillStyle = "#e53935"; x.beginPath(); x.ellipse(-s * 0.14, -s * 0.85, s * 0.14, s * 0.08, -0.5, 0, 7); x.ellipse(s * 0.14, -s * 0.85, s * 0.14, s * 0.08, 0.5, 0, 7); x.fill();
    x.restore();
  }
  function noeud(x, R) {
    const s = R * 1.5; x.save(); x.fillStyle = "#d32f2f"; x.strokeStyle = "#8e0000"; x.lineWidth = Math.max(1, s * 0.05);
    for (const c of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(c * s * 0.35, -s * 0.55, c * s * 0.62, -s * 0.2); x.quadraticCurveTo(c * s * 0.7, s * 0.1, 0, 0); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(c * s * 0.05, s * 0.05); x.lineTo(c * s * 0.35, s * 0.62); x.lineTo(c * s * 0.22, s * 0.55); x.lineTo(c * s * 0.15, s * 0.7); x.closePath(); x.fill(); x.stroke(); }
    x.beginPath(); x.arc(0, 0, s * 0.13, 0, 7); x.fill(); x.stroke();
    x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.ellipse(-s * 0.35, -s * 0.22, s * 0.1, s * 0.04, -0.6, 0, 7); x.fill();
    x.restore();
  }
  function pomme(x, R) {   // pomme de pin
    const s = R * 1.5; x.save();
    for (let i = 0; i < 5; i++) for (let j = -2; j <= 2; j++) {
      const w = s * (0.36 - Math.abs(i - 2) * 0.06), yy = -s * 0.45 + i * s * 0.2, xx = j * w * 0.42;
      if (Math.abs(j) * 0.42 * w > w * 0.85) continue;
      x.fillStyle = (i + j) % 2 ? "#8d5a33" : "#a8693b"; x.strokeStyle = "#5d3a1e"; x.lineWidth = 1;
      x.beginPath(); x.ellipse(xx, yy, s * 0.1, s * 0.12, 0, 0, 7); x.fill(); x.stroke();
    }
    x.fillStyle = "#ffffff"; for (const [a, b] of [[-0.1, -0.5], [0.12, -0.3], [-0.05, -0.12]]) { x.beginPath(); x.arc(a * s, b * s, s * 0.04, 0, 7); x.fill(); }
    x.fillStyle = "#2e7d32"; x.beginPath(); x.ellipse(-s * 0.12, -s * 0.62, s * 0.16, s * 0.05, -0.4, 0, 7); x.ellipse(s * 0.12, -s * 0.62, s * 0.16, s * 0.05, 0.4, 0, 7); x.fill();
    x.restore();
  }
  function coeur(x, R) {
    const s = R * 1.4; x.save();
    const g = x.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.05, 0, 0, s * 0.7); g.addColorStop(0, "#ff8a80"); g.addColorStop(0.5, "#e53935"); g.addColorStop(1, "#b71c1c");
    x.fillStyle = g; x.beginPath(); x.moveTo(0, s * 0.55); x.bezierCurveTo(-s * 0.75, 0, -s * 0.5, -s * 0.6, 0, -s * 0.25); x.bezierCurveTo(s * 0.5, -s * 0.6, s * 0.75, 0, 0, s * 0.55); x.fill();
    x.strokeStyle = "#ffd54a"; x.lineWidth = Math.max(1.5, s * 0.06); x.stroke();
    x.fillStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.ellipse(-s * 0.25, -s * 0.2, s * 0.08, s * 0.05, -0.6, 0, 7); x.fill();
    x.restore();
  }
  function etoile(x, R) {   // petite étoile dorée à accrocher
    const r = R * 1.25; x.save(); x.shadowColor = "rgba(255,213,74,.9)"; x.shadowBlur = 8;
    const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "#fff59d"); g.addColorStop(1, "#ffb300");
    x.fillStyle = g; x.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = i / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill();
    x.shadowBlur = 0; x.strokeStyle = "#fff8e1"; x.lineWidth = Math.max(1.2, r * 0.08); x.stroke(); x.restore();
  }
  function dessiner(x, forme, col, R) {
    if (forme === "flocon") flocon(x, R);
    else if (forme === "etoile") etoile(x, R);
    else if (forme === "biscuit") biscuit(x, R);
    else if (forme === "cloche") cloche(x, R);
    else if (forme === "noeud") noeud(x, R);
    else if (forme === "pomme") pomme(x, R);
    else if (forme === "coeur") coeur(x, R);
    else if (forme === "canne" && typeof Dessins !== "undefined") Dessins.canne(x, R * 2.6, -0.25);
    else if (forme === "cadeau" && typeof Dessins !== "undefined") Dessins.cadeau(x, R * 2.6, ["#8e24aa", "#ffd54a"]);
    else boule(x, col || "#e53935", R);
  }
  // la collection gardée dans le téléphone entre la chasse et la décoration
  // une page de test peut garder ses sauvegardes à part (window.PREFIXE), sinon ce sont celles de Jenny
  let PRE = "jenny-"; try { PRE = window.PREFIXE || (window.parent !== window && window.parent.PREFIXE) || "jenny-"; } catch (e) {}
  const CLE = PRE + "collection";
  function lire() { try { const c = JSON.parse(localStorage.getItem(CLE) || "null"); if (c && Array.isArray(c.objets)) return c; } catch (e) {} return { objets: [] }; }
  function ecrire(c) { try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) {} }
  // « Mon sapin » : le sapin de Jenny, gardé dans le téléphone (monté ou pas, décorations posées et leur place)
  // et la réserve : ce qu'il a ramassé et pas encore accroché
  const CLE_SAPIN = PRE + "mon-sapin", CLE_RESERVE = PRE + "reserve";
  function monSapin() { try { const m = JSON.parse(localStorage.getItem(CLE_SAPIN) || "null"); if (m && Array.isArray(m.poses)) return m; } catch (e) {} return { monte: false, poses: [] }; }
  function garderSapin(m) { try { localStorage.setItem(CLE_SAPIN, JSON.stringify(m)); } catch (e) {} }
  function reserve() { try { const r = JSON.parse(localStorage.getItem(CLE_RESERVE) || "null"); if (Array.isArray(r)) return r; } catch (e) {} return []; }
  function garderReserve(r) { try { localStorage.setItem(CLE_RESERVE, JSON.stringify(r)); } catch (e) {} }
  function ajouterReserve(o) { const r = reserve(); r.push({ forme: o.forme, col: o.col || "" }); garderReserve(r); }
  return { dessiner, ACCESSOIRES, COULEURS, lire, ecrire, monSapin, garderSapin, reserve, garderReserve, ajouterReserve };
})();
