/* Mayez à Noël · le beau sapin en 3D (étape 4)
   Un sapin en six étages aux bords en festons, avec de la neige sur les branches, des boules brillantes,
   une guirlande qui clignote, une étoile dorée qui brille et trois cadeaux au pied.
   Tout est fabriqué en formes three.js, sans image à télécharger. Hauteur : 1 unité (on l'agrandit à la pose).
   Utilisation : const s = BeauSapin.fabriquer(THREE); scene.add(s); puis s.userData.animer(dt) à chaque image. */
"use strict";
const BeauSapin = (() => {
  // un « hasard » qui dépend seulement de la position : les sommets en double restent collés
  function bruit(u) { const v = Math.sin(Math.round(u * 1000) / 1000 * 12.9898) * 43758.5453; return v - Math.floor(v); }
  function aleaGraine(g) { let s = g; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // une lumière d'ambiance pour que les boules brillent (un dégradé chaud fait au pinceau, pas d'image)
  function environnement(THREE, renderer) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
    let g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#fff6e0"); g.addColorStop(0.45, "#c9b79c"); g.addColorStop(0.55, "#6b5444"); g.addColorStop(1, "#2a1f19");
    x.fillStyle = g; x.fillRect(0, 0, 256, 128);
    for (const [px, py, r, col] of [[60, 30, 26, "rgba(255,255,255,.95)"], [190, 40, 18, "rgba(255,230,180,.9)"], [130, 20, 12, "rgba(255,255,255,.8)"]]) {
      g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
    }
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding;
    const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromEquirectangular(t).texture;   // pas de dispose : avec 8th Wall, libérer ces programmes casse le rendu suivant
    return env;
  }

  // une texture ronde et douce, pour les halos et les reflets
  function halo(THREE, couleur) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, couleur); g.addColorStop(0.25, couleur.replace(/[\d.]+\)$/, ".45)")); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  }

  function fabriquer(THREE, options = {}) {
    const hasard = aleaGraine(options.graine || 7);
    const sapin = new THREE.Group(), anim = [];
    const H = 1;                    // hauteur totale (sans l'étoile)
    const BAS = 0.17 * H;           // où commencent les branches

    /* ---- le tronc et la jupe rouge ---- */
    const bois = new THREE.MeshStandardMaterial({ color: 0x6b4630, roughness: 0.95 });
    const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, BAS + 0.05, 12), bois); tronc.position.y = (BAS + 0.05) / 2; sapin.add(tronc);
    const jupe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.035, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.6, side: THREE.DoubleSide }));
    jupe.position.y = 0.018; sapin.add(jupe);
    const bordJupe = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 8, 48), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    bordJupe.rotation.x = Math.PI / 2; bordJupe.position.y = 0.005; sapin.add(bordJupe);

    /* ---- le feuillage : 6 étages en cône, le bord du bas en festons qui retombent ---- */
    const ETAGES = [];   // pour chaque étage : y du bord, y de la pointe, rayon
    const nbE = 6;
    for (let i = 0; i < nbE; i++) {
      const k = i / (nbE - 1);
      const yb = BAS + k * 0.58, haut = 0.27 - k * 0.07, r = (0.47 - k * 0.33) * 0.86;
      ETAGES.push({ yb, yh: yb + haut, r });
    }
    const tons = [0x1b6e34, 0x22803d, 0x1f7a3a, 0x2a8f47, 0x268a43, 0x2f9a4d];
    const sommets = [];   // les pointes des festons, pour la neige et les boules
    ETAGES.forEach((E, i) => {
      const seg = 22 - i * 2, h = E.yh - E.yb;
      const geo = new THREE.ConeGeometry(E.r, h, seg, 4, false);
      const P = geo.attributes.position, v = new THREE.Vector3();
      for (let j = 0; j < P.count; j++) {
        v.fromBufferAttribute(P, j);
        const t = (h / 2 - v.y) / h;                        // 0 à la pointe, 1 au bord
        const a = Math.atan2(v.z, v.x), feston = Math.cos(a * seg / 2);
        if (t > 0.99 && Math.hypot(v.x, v.z) > E.r * 0.5) {   // le bord : les festons retombent, un peu irréguliers
          const tombe = (feston > 0 ? 1 : 0.35) * h * 0.18 * (0.8 + bruit(a * 3.1 + i) * 0.4);
          v.y -= tombe; v.x *= 1 + feston * 0.06; v.z *= 1 + feston * 0.06;
        } else if (t > 0.05 && t < 0.99) {                     // le flanc : un peu bosselé
          const b = 1 + (bruit(a * 7.3 + v.y * 40 + i) - 0.5) * 0.08; v.x *= b; v.z *= b;
        }
        P.setXYZ(j, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const cols = new Float32Array(P.count * 3), base = new THREE.Color(tons[i]);
      for (let j = 0; j < P.count; j++) { const t = Math.min(1, (h / 2 - P.getY(j)) / h), f = 0.55 + 0.6 * t; cols[j * 3] = base.r * f; cols[j * 3 + 1] = base.g * f; cols[j * 3 + 2] = base.b * f; }
      geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
      const etage = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, flatShading: true }));
      etage.position.y = E.yb + h / 2; etage.rotation.y = i * 0.7; sapin.add(etage);
      for (let f = 0; f < seg / 2; f++) {                        // une pointe de feston sur deux
        const a = f / (seg / 2) * Math.PI * 2 + i * 0.7;
        sommets.push({ x: Math.cos(-a) * E.r * 1.04, z: Math.sin(-a) * E.r * 1.04, y: E.yb - h * 0.16, i, a: -a });
      }
    });
    const cime = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0x33a052, roughness: 0.75, flatShading: true })); cime.position.y = ETAGES[nbE - 1].yh + 0.03; sapin.add(cime);
    // le rayon du feuillage à une hauteur donnée (l'étage le plus large à cette hauteur)
    const rayonA = y => { let r = 0.05; for (const E of ETAGES) if (y >= E.yb && y <= E.yh) r = Math.max(r, E.r * (E.yh - y) / (E.yh - E.yb)); return r; };

    /* ---- la neige : des petits paquets blancs sur le haut des festons ---- */
    const blanc = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    const neige = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), blanc, sommets.length); let nn = 0;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3(), sc = new THREE.Vector3();
    for (const S of sommets) {
      if (hasard() < 0.35) continue;
      const E = ETAGES[S.i], hh = E.yh - E.yb, y = E.yb + hh * 0.06, r = E.r * 0.9, l = 0.024 + hasard() * 0.012;
      e.set(0, -S.a + Math.PI / 2, 0); q.setFromEuler(e); m.compose(v3.set(Math.cos(S.a) * r, y, Math.sin(S.a) * r), q, sc.set(l, 0.014, l * 0.8)); neige.setMatrixAt(nn++, m);
    }
    neige.count = nn; sapin.add(neige);
    const capuche = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.07, 12), blanc); capuche.position.y = ETAGES[nbE - 1].yh - 0.025; sapin.add(capuche);

    /* ---- les boules : brillantes, accrochées au bout des festons ---- */
    const couleursBoules = [0xe53935, 0x1e88e5, 0xffc107, 0x8e24aa, 0xeceff1, 0xfb8c00, 0xd81b60, 0x00acc1];
    const reflet = options.reflet || null;
    const sphere = new THREE.SphereGeometry(1, 22, 16), attache = new THREE.CylinderGeometry(0.4, 0.4, 0.5, 8);
    const or = new THREE.MeshStandardMaterial({ color: 0xd4a937, metalness: 1, roughness: 0.3, envMap: reflet });
    const libres = sommets.filter(S => S.i < nbE - 1).sort(() => hasard() - 0.5).slice(0, 28);
    const boules = new THREE.InstancedMesh(sphere, new THREE.MeshStandardMaterial({ metalness: 0.5, roughness: 0.15, envMap: reflet, envMapIntensity: 1.2 }), libres.length);
    const attaches = new THREE.InstancedMesh(attache, or, libres.length), coul = new THREE.Color();
    libres.forEach((S, i) => {
      const r = 0.026 - S.i * 0.002;
      m.compose(v3.set(S.x, S.y - r * 0.9, S.z), q.identity(), sc.setScalar(r)); boules.setMatrixAt(i, m); boules.setColorAt(i, coul.setHex(couleursBoules[i % couleursBoules.length]));
      m.compose(v3.set(S.x, S.y - r * 0.9 + r * 1.05, S.z), q, sc.setScalar(r * 0.55)); attaches.setMatrixAt(i, m);
    });
    sapin.add(boules, attaches);

    /* ---- la guirlande : une spirale de petites lumières qui clignotent ---- */
    const lumGeo = new THREE.SphereGeometry(1, 10, 8), teintes = [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff, 0xffffff, 0xff80ab];
    const lumieres = [], tours = 5, nbL = 80, y0 = BAS + 0.05, y1 = ETAGES[nbE - 1].yh - 0.06;
    const guirlande = new THREE.InstancedMesh(lumGeo, new THREE.MeshBasicMaterial(), nbL);
    for (let i = 0; i < nbL; i++) {
      const k = i / nbL, y = y0 + k * (y1 - y0), r = rayonA(y) * 1.03 + 0.008;
      const a = k * tours * Math.PI * 2;
      m.compose(v3.set(Math.cos(a) * r, y, Math.sin(a) * r), q.identity(), sc.setScalar(0.012)); guirlande.setMatrixAt(i, m);
      lumieres.push({ c: new THREE.Color(teintes[i % teintes.length]), phase: hasard() * 6.28, v: 2 + hasard() * 3 });
      guirlande.setColorAt(i, lumieres[i].c);
    }
    sapin.add(guirlande);
    anim.push((dt, t) => { for (let i = 0; i < nbL; i++) { const l = lumieres[i]; guirlande.setColorAt(i, coul.copy(l.c).multiplyScalar(0.6 + 0.4 * Math.max(0, Math.sin(t * l.v + l.phase)))); } guirlande.instanceColor.needsUpdate = true; });

    /* ---- l'étoile dorée, avec son halo ---- */
    const forme = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.032 : 0.075, a = i / 10 * Math.PI * 2 + Math.PI / 2; const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? forme.lineTo(px, py) : forme.moveTo(px, py); }
    const etoileGeo = new THREE.ExtrudeGeometry(forme, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2 }); etoileGeo.center();
    const etoile = new THREE.Mesh(etoileGeo, new THREE.MeshStandardMaterial({ color: 0xffd54a, metalness: 0.8, roughness: 0.25, emissive: 0xffb300, emissiveIntensity: 0.6, envMap: options.reflet || null }));
    etoile.position.y = ETAGES[nbE - 1].yh + 0.13; sapin.add(etoile);
    const lueur = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(THREE, "rgba(255,236,150,1)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    lueur.scale.setScalar(0.38); lueur.position.copy(etoile.position); sapin.add(lueur);
    anim.push((dt, t) => { etoile.rotation.y = Math.sin(t * 0.8) * 0.6; lueur.material.opacity = 0.65 + 0.3 * Math.sin(t * 2.2); lueur.scale.setScalar(0.34 + 0.05 * Math.sin(t * 2.2)); });

    /* ---- des paillettes qui montent doucement autour du sapin ---- */
    const NP = 30, paillettes = [], pPos = new Float32Array(NP * 3);
    for (let i = 0; i < NP; i++) paillettes.push({ a: hasard() * 6.28, r: 0.3 + hasard() * 0.25, y: hasard() * H, v: 0.04 + hasard() * 0.06 });
    const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const nuage = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: halo(THREE, "rgba(255,248,220,1)"), size: 0.045, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    nuage.frustumCulled = false; sapin.add(nuage);
    anim.push((dt, t) => { paillettes.forEach((d, i) => { d.y += d.v * dt; if (d.y > H * 1.1) d.y = 0.1; d.a += dt * 0.3; const r = d.r * (1 - d.y / (H * 1.3)) + 0.08; pPos[i * 3] = Math.cos(d.a) * r; pPos[i * 3 + 1] = d.y; pPos[i * 3 + 2] = Math.sin(d.a) * r; }); pGeo.attributes.position.needsUpdate = true; nuage.material.opacity = 0.7 + 0.3 * Math.sin(t * 4); });

    /* ---- trois cadeaux au pied ---- */
    const cadeaux = [[0xe53935, 0xffd54a, 0.36, 0.22, 0.6, 0.1], [0x1e88e5, 0xffffff, -0.38, 0.2, -0.4, 0.08], [0x43a047, 0xe53935, 0.08, 0.44, 0.2, 0.09]];
    for (const [c1, c2, px, pz, rot, t] of cadeaux) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.BoxGeometry(t * 1.2, t, t * 1.2), new THREE.MeshStandardMaterial({ color: c1, roughness: 0.5 })));
      const ruban = new THREE.MeshStandardMaterial({ color: c2, roughness: 0.35, metalness: 0.3 });
      const r1 = new THREE.Mesh(new THREE.BoxGeometry(t * 1.22, t * 1.02, t * 0.22), ruban), r2 = new THREE.Mesh(new THREE.BoxGeometry(t * 0.22, t * 1.02, t * 1.22), ruban); g.add(r1, r2);
      for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.TorusGeometry(t * 0.18, t * 0.06, 6, 14), ruban); n.position.set(s * t * 0.15, t * 0.56, 0); n.rotation.set(0, s * 0.5, s * 0.6); g.add(n); }
      g.position.set(px, t / 2, pz); g.rotation.y = rot; sapin.add(g);
    }

    /* ---- l'ombre douce par terre ---- */
    const c = document.createElement("canvas"); c.width = c.height = 128; const cx = c.getContext("2d");
    const og = cx.createRadialGradient(64, 64, 0, 64, 64, 64); og.addColorStop(0, "rgba(0,0,0,.55)"); og.addColorStop(0.6, "rgba(0,0,0,.25)"); og.addColorStop(1, "rgba(0,0,0,0)"); cx.fillStyle = og; cx.fillRect(0, 0, 128, 128);
    const ombre = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.002; ombre.renderOrder = -1; sapin.add(ombre);

    let temps = 0;
    sapin.userData.etoile = etoile;
    sapin.userData.animer = dt => { temps += dt; for (const f of anim) f(dt, temps); };
    return sapin;
  }

  return { fabriquer, environnement };
})();
