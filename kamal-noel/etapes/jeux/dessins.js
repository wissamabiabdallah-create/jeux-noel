/* Petits dessins de Noël en formes (l'iPhone ne dessine pas les emojis dans une toile).
   Chaque fonction dessine centré sur (0,0), dans un carré de taille s. */
"use strict";
const Dessins = {
  renne(x, s, t = 0) {
    const f = (cx, cy, rx, ry, c1, c2) => { const g = x.createRadialGradient(cx - rx * 0.3, cy - ry * 0.3, 1, cx, cy, Math.max(rx, ry)); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
    // bois
    x.strokeStyle = "#a1887f"; x.lineWidth = s * 0.045; x.lineCap = "round";
    for (const k of [-1, 1]) { x.beginPath(); x.moveTo(k * s * 0.13, -s * 0.2); x.quadraticCurveTo(k * s * 0.2, -s * 0.38, k * s * 0.3, -s * 0.44); x.moveTo(k * s * 0.19, -s * 0.33); x.lineTo(k * s * 0.32, -s * 0.3); x.moveTo(k * s * 0.24, -s * 0.4); x.lineTo(k * s * 0.24, -s * 0.48); x.stroke(); }
    // oreilles
    for (const k of [-1, 1]) { x.save(); x.translate(k * s * 0.25, -s * 0.1); x.rotate(k * 0.7); f(0, 0, s * 0.1, s * 0.05, "#a1887f", "#6d4c41"); x.restore(); }
    // tête et museau
    f(0, 0, s * 0.24, s * 0.27, "#a1887f", "#6d4c41");
    f(0, s * 0.14, s * 0.15, s * 0.12, "#d7ccc8", "#a1887f");
    // nez rouge qui brille
    const n = x.createRadialGradient(-s * 0.02, s * 0.06, 1, 0, s * 0.08, s * 0.07); n.addColorStop(0, "#ff8a80"); n.addColorStop(1, "#c62828");
    x.fillStyle = n; x.beginPath(); x.arc(0, s * 0.08, s * 0.065, 0, 7); x.fill();
    // yeux
    const cl = (t % 3.2) < 0.12;
    x.fillStyle = "#3e2723";
    for (const k of [-1, 1]) { if (cl) x.fillRect(k * s * 0.09 - s * 0.03, -s * 0.07, s * 0.06, s * 0.01); else { x.beginPath(); x.arc(k * s * 0.09, -s * 0.07, s * 0.03, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(k * s * 0.09 + s * 0.01, -s * 0.08, s * 0.01, 0, 7); x.fill(); x.fillStyle = "#3e2723"; } }
    x.strokeStyle = "#3e2723"; x.lineWidth = s * 0.015; x.beginPath(); x.arc(0, s * 0.17, s * 0.05, 0.3, Math.PI - 0.3); x.stroke();
  },
  bonhomme(x, s) {
    const corps = (r, yy) => { const g = x.createRadialGradient(-r * 0.35, yy - r * 0.35, r * 0.1, 0, yy, r); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#cfdcf5"); x.fillStyle = g; x.beginPath(); x.arc(0, yy, r, 0, 7); x.fill(); };
    corps(s * 0.24, s * 0.2); corps(s * 0.17, -s * 0.13);
    x.fillStyle = "#e53935"; x.beginPath(); x.ellipse(0, s * 0.02, s * 0.17, s * 0.04, 0, 0, 7); x.fill(); x.fillRect(s * 0.05, s * 0.02, s * 0.06, s * 0.15);
    x.fillStyle = "#263238"; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * s * 0.06, -s * 0.16, s * 0.02, 0, 7); x.fill(); }
    x.fillStyle = "#ff8f00"; x.beginPath(); x.moveTo(0, -s * 0.12); x.lineTo(s * 0.13, -s * 0.1); x.lineTo(0, -s * 0.08); x.fill();
    x.fillStyle = "#212121"; x.fillRect(-s * 0.16, -s * 0.28, s * 0.32, s * 0.04); x.fillRect(-s * 0.1, -s * 0.44, s * 0.2, s * 0.17);
    x.fillStyle = "#e53935"; x.fillRect(-s * 0.1, -s * 0.31, s * 0.2, s * 0.03);
    x.fillStyle = "#263238"; for (const k of [0.15, 0.25]) { x.beginPath(); x.arc(0, s * k, s * 0.018, 0, 7); x.fill(); }
  },
  cadeau(x, s, papier) {
    const [fond, ruban] = Array.isArray(papier) ? papier : ["#e53935", "#ffd54a"], b = s * 0.3;
    const g = x.createLinearGradient(-b, -b, b, b); g.addColorStop(0, fond); g.addColorStop(1, "rgba(0,0,0,.25)");
    x.fillStyle = fond; x.fillRect(-b, -b * 0.6, b * 2, b * 1.7); x.fillStyle = g; x.fillRect(-b, -b * 0.6, b * 2, b * 1.7);
    x.fillStyle = fond; x.fillRect(-b * 1.1, -b * 0.85, b * 2.2, b * 0.4);
    x.fillStyle = ruban; x.fillRect(-b * 0.15, -b * 0.85, b * 0.3, b * 1.95); x.fillRect(-b, b * 0.15, b * 2, b * 0.25);
    x.beginPath(); x.ellipse(-b * 0.35, -b * 1.0, b * 0.35, b * 0.2, -0.5, 0, 7); x.ellipse(b * 0.35, -b * 1.0, b * 0.35, b * 0.2, 0.5, 0, 7); x.fill();
    x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(-b * 0.85, -b * 0.45, b * 0.2, b * 1.1);
  },
  sapin(x, s) {
    x.fillStyle = "#6d4c41"; x.fillRect(-s * 0.05, s * 0.25, s * 0.1, s * 0.13);
    for (let i = 0; i < 3; i++) { const w = s * (0.32 - i * 0.08), yy = s * (0.28 - i * 0.18); const g = x.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, "#1b5e20"); g.addColorStop(0.5, "#43a047"); g.addColorStop(1, "#1b5e20"); x.fillStyle = g; x.beginPath(); x.moveTo(0, yy - s * 0.3); x.lineTo(-w, yy); x.lineTo(w, yy); x.fill(); }
    const boules = [[-0.12, 0.2, "#e53935"], [0.14, 0.18, "#ffd54a"], [0.05, 0.05, "#1e88e5"], [-0.08, -0.05, "#ab47bc"], [0.07, -0.13, "#e53935"]];
    for (const [a, b, c] of boules) { x.fillStyle = c; x.beginPath(); x.arc(a * s, b * s, s * 0.03, 0, 7); x.fill(); }
    x.fillStyle = "#ffd54a"; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.035 : s * 0.08, a = i / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(Math.cos(a) * r, -s * 0.32 + Math.sin(a) * r); } x.fill();
  },
  // canne à sucre recourbée, rayée rouge et blanc
  canne(x, s, rot = 0) {
    x.save(); x.rotate(rot);
    const chemin = () => { x.beginPath(); x.moveTo(s * 0.06, s * 0.45); x.lineTo(s * 0.06, -s * 0.18); x.arc(-s * 0.08, -s * 0.18, s * 0.14, 0, Math.PI, true); x.lineTo(-s * 0.22, -s * 0.1); };
    x.lineCap = "round"; x.lineJoin = "round";
    chemin(); x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = s * 0.13; x.stroke();
    chemin(); x.strokeStyle = "#ffffff"; x.lineWidth = s * 0.11; x.stroke();
    x.setLineDash([s * 0.07, s * 0.07]); chemin(); x.strokeStyle = "#e53935"; x.lineWidth = s * 0.11; x.stroke(); x.setLineDash([]);
    chemin(); x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = s * 0.03; x.stroke();
    x.restore();
  }
};
