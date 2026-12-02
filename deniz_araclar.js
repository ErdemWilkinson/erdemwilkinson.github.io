/* ==========================================================
   03 Vox-Offshore · 04 Vox-Subsea — gövdeler (mm, CAD: +x sağ, +y burun, +z yukarı)
   Gemini şartnamesi + alt ajan düzeltmeleri (gorseller_3d/deniz/TARTISMA.md):
   Offshore: ponton Ø48→Ø56 (Ø48 aracı taşımıyordu), kol z 38..50 / 0° dihedral,
             kol kökü r 66, 14° eğim y −19'dan, ESC taban önünde, başlık ±26,5, dikmeler y ±35.
   Subsea:   dikey iticiler nasel halkasında (48 mm kanal NACA0018'e sığmıyor), LED podu y 92,
             firar kenarı y −36, pil/kızak tüpe sığacak ölçüde, köpük kabuğun içinde.
   ========================================================== */

export function buildVehicles(C, ENV) {
  const { THREE, scene, mkKit, toonMat, registerExplode, enableShadows, M, tex } = C;
  const D2R = Math.PI / 180;
  const links = [];

  /* ---------- yardımcılar ---------- */
  const grid = (nu, nv, fn, wrap = false) => {
    const cols = wrap ? nv : nv + 1;
    const pos = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j < cols; j++) pos.push(...fn(i / nu, j / nv, i, j));
    const idx = [];
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * cols + j;
        const b = i * cols + ((j + 1) % cols);
        const c = (i + 1) * cols + j;
        const d = (i + 1) * cols + ((j + 1) % cols);
        idx.push(a, c, b, b, c, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const lerpT = (T, y) => {
    if (y <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++)
      if (y <= T[i][0]) return T[i - 1][1] + ((y - T[i - 1][0]) / (T[i][0] - T[i - 1][0])) * (T[i][1] - T[i - 1][1]);
    return T[T.length - 1][1];
  };
  // bölüm (kesit) halkalarından kapalı gövde: kesit(y) → [[x,z],...] ; uçları yelpazeyle kapatılır
  const loft = (ys, sec) => {
    const n = sec(ys[0]).length;
    const g = grid(ys.length - 1, n, (u, v, i, j) => {
      const y = ys[i];
      const p = sec(y)[j];
      return [p[0], y, p[1]];
    }, true);
    const pos = Array.from(g.attributes.position.array);
    const idx = Array.from(g.index.array);
    [0, ys.length - 1].forEach((si, e) => {
      const ring = sec(ys[si]);
      const cx = ring.reduce((s, p) => s + p[0], 0) / n;
      const cz = ring.reduce((s, p) => s + p[1], 0) / n;
      const ci = pos.length / 3;
      pos.push(cx, ys[si], cz);
      for (let j = 0; j < n; j++) {
        const a = si * n + j;
        const b = si * n + ((j + 1) % n);
        if (e === 0) idx.push(ci, a, b);
        else idx.push(ci, b, a);
      }
    });
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setIndex(idx);
    return G.toNonIndexed();
  };
  const finalize = (g) => {
    g.computeVertexNormals();
    return g;
  };
  // (y,z) profili x boyunca kalınlık d ile (yüzgeçler)
  const profileYZ = (pts, d) => {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).applyMatrix4(
      new THREE.Matrix4().set(0, 0, 1, -d / 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)
    );
  };
  // eksenli pervane (CAD eksen: 'z' dikey, 'y' yatay itici); kanat skew'lu ince levha
  const bladeShape = (R) => {
    const s = new THREE.Shape();
    s.moveTo(0.18 * R, -0.1 * R);
    s.quadraticCurveTo(0.6 * R, -0.32 * R, 0.98 * R, -0.12 * R);
    s.quadraticCurveTo(1.02 * R, 0.06 * R, 0.85 * R, 0.16 * R);
    s.quadraticCurveTo(0.5 * R, 0.2 * R, 0.18 * R, 0.1 * R);
    s.closePath();
    return s;
  };
  const makeProp = (K, parent, c, R, blades, dir, axis, mat, store) => {
    const o = parent.userData.o || [0, 0, 0];
    const pg = new THREE.Group();
    pg.position.copy(K.V(c[0] - o[0], c[1] - o[1], c[2] - o[2]));
    const spin = new THREE.Group();
    if (axis === 'y') pg.rotation.x = Math.PI / 2; // sahnede +Y ekseni → +Z (burun) ekseni
    pg.add(spin);
    const k = K.k;
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2 * R * k, 0.2 * R * k, 0.25 * R * k, 12), mat));
    const bg = new THREE.ExtrudeGeometry(bladeShape(R * k), { depth: 0.04 * R * k, bevelEnabled: false });
    bg.rotateX(Math.PI / 2);
    for (let b = 0; b < blades; b++) {
      const w = new THREE.Group();
      w.rotation.y = (b * Math.PI * 2) / blades;
      const bl = new THREE.Mesh(bg, mat);
      bl.rotation.x = 0.32 * dir;
      w.add(bl);
      spin.add(w);
    }
    parent.add(pg);
    store.push({ group: spin, dir });
    return pg;
  };
  const ledMat = () => new THREE.MeshBasicMaterial({ color: 0xf6f5f1 });
  const lineMat = (hex, op) => new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false });
  const faceMat = (hex, op) =>
    new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });

  // zemine/dalgaya yapışan dörtgen ızgara (köşeler [x,z]; n×n hücre; her kenar s dilim)
  const drapedQuad = (n, s, hex, op) => {
    const lines = 2 * (n + 1);
    const arr = new Float32Array(lines * s * 2 * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const m = new THREE.LineSegments(g, lineMat(hex, op));
    m.frustumCulled = false;
    m.renderOrder = 2;
    const bil = (Cn, u, v) => {
      const [a, b, c, d] = Cn;
      return [
        a[0] * (1 - u) * (1 - v) + b[0] * u * (1 - v) + c[0] * u * v + d[0] * (1 - u) * v,
        a[1] * (1 - u) * (1 - v) + b[1] * u * (1 - v) + c[1] * u * v + d[1] * (1 - u) * v,
      ];
    };
    m.userData.update = (Cn, hf, yOff) => {
      let k = 0;
      const put = (u, v) => {
        const [x, z] = bil(Cn, u, v);
        arr[k++] = x;
        arr[k++] = hf(x, z) + yOff;
        arr[k++] = z;
      };
      for (let L = 0; L <= n; L++)
        for (let q = 0; q < s; q++) {
          put(L / n, q / s);
          put(L / n, (q + 1) / s);
          put(q / s, L / n);
          put((q + 1) / s, L / n);
        }
      g.attributes.position.needsUpdate = true;
    };
    m.userData.bil = bil;
    return m;
  };
  // mercekten 4 köşeye görüş çizgileri + çok soluk yüzler
  const frustum = (hex) => {
    const g = new THREE.Group();
    const lp = new Float32Array(8 * 3);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    const ln = new THREE.LineSegments(lg, lineMat(hex, 0.3));
    const fp = new Float32Array(12 * 3);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    const fc = new THREE.Mesh(fg, faceMat(hex, 0.045));
    [ln, fc].forEach((o) => {
      o.frustumCulled = false;
      g.add(o);
    });
    g.userData.update = (L, P) => {
      for (let i = 0; i < 4; i++) {
        lp.set([L.x, L.y, L.z, P[i].x, P[i].y, P[i].z], i * 6);
        const q = P[(i + 1) % 4];
        fp.set([L.x, L.y, L.z, P[i].x, P[i].y, P[i].z, q.x, q.y, q.z], i * 9);
      }
      lg.attributes.position.needsUpdate = true;
      fg.attributes.position.needsUpdate = true;
    };
    return g;
  };
  const tmpV = new THREE.Vector3();
  const lensWorld = (obj, localScene) => obj.localToWorld(tmpV.copy(localScene)).clone();
  const rayDir = (obj, h, v) => new THREE.Vector3(Math.tan(h * D2R), Math.tan(v * D2R), 1).transformDirection(obj.matrixWorld);
  const hitPlane = (L, d, y) => {
    const t = (y - L.y) / Math.min(-1e-4, d.y);
    return new THREE.Vector3(L.x + d.x * t, y, L.z + d.z * t);
  };

  /* =====================================================================
     03 · VOX-OFFSHORE Mk.I  (360 mm, k = 0.009)
     ===================================================================== */
  const off = (() => {
    const K = mkKit(0.0076);
    const root = new THREE.Group();
    root.userData.o = [0, 0, 0];
    const parts = [];
    const props = [];
    const mDark = toonMat(0x231e1a, { flatShading: true });
    const mShell = toonMat(0xed670f, { flatShading: true });
    const mEPP = toonMat(0xcecdc9);
    const W = K.grp(root);
    links.push(W);

    // ---- gövde: alt antrasit kabuk (V-omurga) + turuncu üst kabuk (14° arka eğim y −19'dan)
    const wT = [[-105, 42], [-98, 49], [-84, 54], [-60, 57.5], [60, 57.5], [78, 54], [90, 46], [99, 36], [105, 24]];
    const zbT = [[-105, 8], [-98, 4], [-84, 2.5], [74, 2.5], [90, 5], [99, 10], [105, 16]];
    const ztT = [[-105, 42.6], [-19, 64], [80, 64], [92, 60], [100, 54], [105, 46]];
    const ys = [-105, -98, -84, -60, -19, 20, 60, 74, 84, 92, 99, 105];
    const hull = K.grp(root);
    K.geo(
      hull,
      finalize(
        loft(ys, (y) => {
          const w = lerpT(wT, y);
          const zb = lerpT(zbT, y);
          const pad = Math.min(42.5, w * 0.74);
          const ch = zb + (w - pad) * 0.325; // 18° V
          return [[-w, 34], [-w, ch], [-pad, zb], [pad, zb], [w, ch], [w, 34]];
        })
      ),
      mDark
    );
    K.box(hull, -6, 6, -108, -105, 22, 30, M.matSilver); // M6 ePTFE basınç valfi (arka duvar)
    K.box(hull, -3.5, 3.5, -108.4, -108, 23.5, 28.5, M.matBone, false);

    const top = K.grp(root, [0, 0, 50]);
    K.geo(
      top,
      finalize(
        loft(ys, (y) => {
          const w = lerpT(wT, y);
          const zt = lerpT(ztT, y);
          return [[w, 34], [w * 0.97, zt - 9], [w * 0.78, zt - 1.5], [w * 0.42, zt], [-w * 0.42, zt], [-w * 0.78, zt - 1.5], [-w * 0.97, zt - 9], [-w, 34]];
        })
      ),
      mShell
    );
    const strobeMat = ledMat();
    K.cyl(top, 0, -85, 46.5, 10, 5, strobeMat, false, 12); // strob (arka eğimde)
    registerExplode(parts, top, [0, 1.0, 0]);

    // ---- 5083 Al ısı tabanı + akış yönlü kanatçıklar (V omurganın düz tabanı)
    const base = K.grp(root, [0, 0, -2]);
    K.box(base, -42.5, 42.5, -70, 70, 0, 2.5, M.matSilver);
    for (let i = 0; i < 13; i++) {
      const x = -39 + 6.5 * i;
      K.box(base, x - 0.6, x + 0.6, -68, 68, -3, 0, M.matSilver, false);
    }
    registerExplode(parts, base, [0, -0.3, 0]);

    // ---- pil (4S 21700, hücreler y boyunca), ESC taban önünde, FC tepsisi, P4 + bakır köprü
    const bat = K.grp(root, [0, -5, 14]);
    K.box(bat, -43, 43, -42, 32, 3, 24.5, toonMat(0x2a2420), true, 2);
    K.box(bat, -12, 12, -42.6, 32.6, 24.5, 25.4, M.matHot, false);
    registerExplode(parts, bat, [0, 0.3, -0.25]);
    const esc = K.grp(root, [0, 52, 4]);
    K.box(esc, -15, 15, 37, 67, 2.5, 4, M.matBone);
    K.board(esc, -18, 18, 34, 70, 4, 5.6, 0x15291e, tex.texGreen());
    for (let i = 0; i < 4; i++) K.box(esc, -14 + i * 7.5, -9 + i * 7.5, 40, 46, 5.6, 6.8, M.matDark, false);
    registerExplode(parts, esc, [0, 0.22, 0.25]);
    const fc = K.grp(root, [0, 0, 27]);
    K.box(fc, -50, 50, -30, 30, 25, 26.5, M.matCarbon);
    K.board(fc, -18, 18, -18, 18, 27, 28.6, 0x1c1814, tex.texDark());
    K.box(fc, 14.5, 18, -4, 4, 28.6, 31, M.matBone);
    registerExplode(parts, fc, [0, 0.5, 0]);
    const p4 = K.grp(root, [0, 0, 40]);
    K.box(p4, -20, 20, -46, 22, 36.5, 37.5, M.matCopper);
    K.board(p4, -25, 25, -25, 25, 38, 39.6, 0x15110e, tex.texP4());
    K.box(p4, -5, 5, -1, 9, 39.6, 40.5, M.matDark);
    [-21, 21].forEach((xc) => K.box(p4, xc - 2.5, xc + 2.5, -16.5, 16.5, 39.6, 42, M.matDark));
    K.box(p4, -24, -8, -24, -8, 39.6, 46, M.matSilver);
    registerExplode(parts, p4, [0, 0.72, 0]);

    // ---- kollar: 16×12 karbon, r 66..168, z 38..50, 0° dihedral; motor 2507 + 7035 iki kanat
    [45, 135, 225, 315].forEach((deg) => {
      const a = deg * D2R;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const front = uy > 0;
      const dir = deg === 45 || deg === 225 ? 1 : -1;
      const mx = ux * 180;
      const my = uy * 180;
      const arm = K.grp(root);
      K.bar(arm, ux * 117, uy * 117, 44, 102, 16, 12, a, M.matCarbon);
      K.bar(arm, ux * 76, uy * 76, 44, 18, 22, 16, a, M.matCarbon); // contalı soket
      K.cyl(arm, mx, my, 46, 36, 4, M.matCarbon);
      K.bar(arm, ux * 146, uy * 146, 50.6, 14, 5, 1.2, a, front ? M.matBoneLed : M.matHotLed, false);
      const mot = K.grp(arm, [mx, my, 50]);
      K.cyl(mot, mx, my, 50, 28, 3, M.matDark);
      K.cyl(mot, mx, my, 53, 31, 15, M.matDark);
      K.cyl(mot, mx, my, 68, 24, 1, front ? M.matHot : M.matCopper, false);
      K.cyl(mot, mx, my, 68, 5, 7, M.matSilver, false, 10);
      registerExplode(parts, mot, [0, 0.25, 0]);
      const pg = makeProp(K, arm, [mx, my, 75], 88.9, 2, dir, 'z', M.matBladeV2, props);
      registerExplode(parts, pg, [0, 0.5, 0]);
      registerExplode(parts, arm, [-ux * 0.55, 0, uy * 0.55]);
    });

    // ---- pontonlar Ø56×310 EPP + turuncu görünürlük bandı + 4 karbon dikme (y ±35)
    const PR = [[0, -155], [14.6, -150], [20.4, -145], [24, -140], [26.3, -135], [27.6, -130], [28, -125], [28, 125], [27.6, 130], [26.3, 135], [24, 140], [20.4, 145], [14.6, 150], [0, 155]];
    [-1, 1].forEach((s) => {
      const pon = K.grp(root, [s * 105, 0, -38]);
      K.geo(pon, new THREE.LatheGeometry(PR.map(([r, y]) => new THREE.Vector2(r, y)), 24).translate(s * 105, 0, -38), mEPP);
      K.geo(pon, new THREE.CylinderGeometry(28.4, 28.4, 12, 24, 1, true).translate(s * 105, 112, -38), M.matHot, false);
      [-1, 1].forEach((t) => {
        K.cable(pon, [[s * 50, t * 35, 4.9], [s * 75, t * 35, -3], [s * 100, t * 35, -11]], 0x231e1a, 9);
        K.box(pon, Math.min(s * 97, s * 113), Math.max(s * 97, s * 113), t * 35 - 7, t * 35 + 7, -13, -8, M.matCarbon);
      });
      registerExplode(parts, pon, [-s * 0.45, -0.55, 0]);
    });

    // ---- burun kamera podu: SC2336 + Ø25 CPL + Hydro-Hood, pivot (0,108,6), nadirden 20° öne (ufkun 70° altı)
    const cam = K.grp(root, [0, 108, 6]);
    K.box(cam, -31, 31, 96, 112, 14, 19, M.matCarbon, true, 2);
    [-1, 1].forEach((t) => K.box(cam, Math.min(t * 28, t * 31), Math.max(t * 28, t * 31), 100, 116, -2, 14, M.matCarbon));
    const piv = new THREE.Group();
    piv.userData.o = [0, 0, 0];
    piv.rotation.x = 70 * D2R;
    cam.add(piv);
    K.box(piv, -20, 20, -18, 12, -16, 16, M.matCarbon, true, 4);
    K.geo(piv, new THREE.CylinderGeometry(11, 11, 4, 20).translate(0, 14, 0), M.matDark);
    K.geo(piv, new THREE.CylinderGeometry(12.5, 12.5, 1, 24).translate(0, 16.5, 0), M.matGlass, false);
    K.box(piv, -26.5, 26.5, 12, 34, 19.5, 21, M.matCarbon); // üst siperlik (15°'lik damlalık ucu)
    K.box(piv, -26.5, 26.5, 12, 30, -21, -19.5, M.matCarbon);
    [-1, 1].forEach((t) => K.box(piv, Math.min(t * 25, t * 26.5), Math.max(t * 25, t * 26.5), 12, 30, -21, 21, M.matCarbon));
    registerExplode(parts, cam, [0, -0.15, 0.55]);

    // ---- GPS/pusula yüzgeci + 868 MHz λ/4 kırbaç anten (30° geriye yatık)
    const gps = K.grp(root, [0, -40, 70]);
    K.geo(gps, profileYZ([[-58, 54.3], [-24, 62.8], [-30, 80], [-52, 80]], 8), M.matCarbon);
    K.box(gps, -14, 14, -55, -27, 80, 84, M.matCarbon, true, 4);
    K.box(gps, -11, 11, -52, -30, 84, 86, M.matBone, true, 1);
    K.cable(gps, [[0, -50, 82], [0, -93, 156]], 0x231e1a, 3);
    K.sphere(gps, [0, -93, 156], 5, M.matHot);
    registerExplode(parts, gps, [0, 1.35, -0.15]);

    enableShadows(root);
    root.position.set(0, 0.12, -0.6);
    root.visible = false;
    scene.add(root);

    // ---- su yüzeyindeki örnek hedefler: can yelekli yüzücü + güneş parlaması
    const swim = new THREE.Group();
    const vest = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 8, 14), toonMat(0xed670f));
    vest.rotation.x = Math.PI / 2;
    swim.add(vest);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), toonMat(0xcecdc9));
    head.position.y = 0.06;
    swim.add(head);
    const armR = new THREE.Group();
    armR.position.set(-0.05, 0.03, 0);
    const armM = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.12, 0.018), toonMat(0xcecdc9));
    armM.position.y = 0.06;
    armR.add(armM);
    swim.add(armR);
    let SW = [0.28, 1.25];
    let placed = false;
    swim.visible = false;
    scene.add(swim);
    const glintMat = new THREE.PointsMaterial({ color: 0xf6f5f1, size: 7, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false });
    const glintGeo = new THREE.BufferGeometry();
    glintGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.05, 0, 0, -0.05, 0, 0, 0, 0, 0.05, 0, 0, -0.05], 3));
    const glint = new THREE.Points(glintGeo, glintMat);
    glint.visible = false;
    scene.add(glint);
    let GL = [-0.55, 1.75];

    // ---- kamera izi: tam kare yamuk (bone) + merkezdeki 480×480 pencerede 3×3 karo (turuncu)
    const holo = new THREE.Group();
    const fpLine = drapedQuad(1, 10, 0xf6f5f1, 0.55);
    const tiles = drapedQuad(3, 6, 0xed670f, 0.8);
    const hit = drapedQuad(1, 4, 0xed670f, 1);
    const fr = frustum(0xf6f5f1);
    holo.add(fpLine, tiles, hit, fr);
    holo.visible = false;
    scene.add(holo);
    const LENS = new THREE.Vector3(0, 0, 17 * K.k); // piv yerel sahne: lens ekseni +Z

    const tick = (t, dt, scan) => {
      ENV.updateSea(t);
      root.position.y = 0.12 + Math.sin(t * 1.9) * 0.045;
      root.rotation.z = Math.sin(t * 1.2) * 0.02;
      root.rotation.x = 0.05 + Math.sin(t * 0.8) * 0.015; // rüzgâra hafif burun yatışı
      root.updateMatrixWorld(true);
      props.forEach(({ group, dir }) => (group.rotation.y += dt * 30 * dir));
      strobeMat.color.setHex(t % 1.4 < 0.12 ? 0xf6f5f1 : 0x3b342d);
      const wy = (x, z) => ENV.SEA_Y + ENV.wave(x, z, t);
      swim.position.set(SW[0], wy(SW[0], SW[1]) - 0.01, SW[1]);
      armR.rotation.z = 0.35 + Math.sin(t * 5) * 0.45;
      glint.position.set(GL[0], wy(GL[0], GL[1]) + 0.02, GL[1]);
      glintMat.opacity = Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.1)) * 1.0;
      holo.visible = scan;
      if (!scan) return;
      const L = lensWorld(piv, LENS);
      const cn = [[-33.2, -20.2], [33.2, -20.2], [33.2, 20.2], [-33.2, 20.2]].map(([h, v]) => hitPlane(L, rayDir(piv, h, v), ENV.SEA_Y));
      fr.userData.update(L, cn);
      fpLine.userData.update(cn.map((p) => [p.x, p.z]), wy, 0.025);
      const wn = [[-9.3, -9.3], [9.3, -9.3], [9.3, 9.3], [-9.3, 9.3]].map(([h, v]) => hitPlane(L, rayDir(piv, h, v), ENV.SEA_Y));
      const W4 = wn.map((p) => [p.x, p.z]);
      tiles.userData.update(W4, wy, 0.03);
      if (!placed && t > 0.5) {
        placed = true; // hedefler yer: yüzücü orta karoda, parlama tam karenin uzak-sol köşesine yakın
        SW = tiles.userData.bil(W4, 0.5, 0.5);
        GL = fpLine.userData.bil(cn.map((p) => [p.x, p.z]), 0.22, 0.78);
      }
      // yüzücünün düştüğü karo turuncu çerçeve ile işaretlenir (yanıp söner)
      const i = 1;
      const j = 1;
      const b = (u, v) => tiles.userData.bil(W4, u, v);
      hit.userData.update([b(i / 3, j / 3), b((i + 1) / 3, j / 3), b((i + 1) / 3, (j + 1) / 3), b(i / 3, (j + 1) / 3)], wy, 0.04);
      hit.material.opacity = 0.5 + 0.5 * Math.sin(t * 6);
    };
    const show = (on) => {
      root.visible = on;
      swim.visible = on;
      glint.visible = on;
      if (!on) holo.visible = false;
    };
    return { root, parts, tick, show };
  })();

  /* =====================================================================
     04 · VOX-SUBSEA  (340 mm, k = 0.0095)
     ===================================================================== */
  const sub = (() => {
    const K = mkKit(0.0095);
    const root = new THREE.Group();
    root.userData.o = [0, 0, 0];
    const parts = [];
    const props = [];
    const DS = THREE.DoubleSide;
    const mTop = toonMat(0x2c2621, { side: DS });
    const mBelly = toonMat(0xcecdc9, { side: DS });
    const mTube = toonMat(0x5c554e, { side: DS });
    const mDuct = toonMat(0x3b342d, { side: DS });
    const mAcryl = new THREE.MeshBasicMaterial({ color: 0xcecdc9, transparent: true, opacity: 0.16, depthWrite: false, side: DS });
    const mBlade = toonMat(0x8a827a, { side: DS });
    const mWing = toonMat(0x3b342d, { side: DS });

    // ---- merkez gövde (Myring): üst koyu, alt açık (karşı-gölgeleme, site paletinde)
    const RP = [[3, -170], [12, -150], [30, -120], [46, -95], [51, -60], [51, 100], [50, 120], [48, 135]].map(([r, y]) => new THREE.Vector2(r, y));
    const shellTop = K.grp(root, [0, 0, 30]);
    K.geo(shellTop, new THREE.LatheGeometry(RP, 24, -Math.PI / 2, Math.PI).scale(1, 1, 1.12), mTop);
    K.ribbon(shellTop, [-100, -60, 0, 60, 100, 120].map((y) => [y, (y < -95 ? 46 : y > 120 ? 48 : y > 100 ? 50 : 51) * 1.12 + 0.6]), 0, 14, M.matHot);
    K.geo(shellTop, profileYZ([[-98, 50], [-150, 14], [-170, 6], [-172, 30], [-160, 60], [-128, 58]], 4), mTop); // dikey kuyruk yüzgeci
    registerExplode(parts, shellTop, [0, 0.55, 0]);
    const belly = K.grp(root, [0, 0, -30]);
    K.geo(belly, new THREE.LatheGeometry(RP, 24, Math.PI / 2, Math.PI).scale(1, 1, 0.98), mBelly);
    registerExplode(parts, belly, [0, -0.45, 0]);

    // ---- vatoz kanatları NACA0018 (üst koyu / alt açık), yatay kuyruk
    const LE = [[46, 135], [80, 122], [110, 104], [135, 86], [155, 66]];
    const TE = [[46, -105], [50, -95], [62, -62], [80, -36], [134, -36], [146, 20], [155, 60]];
    const naca = (x) => 0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1015 * x ** 4;
    const n03 = naca(0.3);
    const wing = K.grp(root);
    [-1, 1].forEach((s) => {
      [1, -1].forEach((side) => {
        const g = grid(36, 20, (u, v) => {
          const x = 46 + (155 - 46) * (1 - Math.cos((u * Math.PI) / 2));
          const le = lerpT(LE, x);
          const te = lerpT(TE, x);
          const c = Math.max(1, le - te);
          const z = side * 0.09 * c * (naca(v) / n03);
          return [s * x, le - v * c, z];
        });
        K.geo(wing, g, side > 0 ? mWing : mBelly, side > 0);
      });
    });
    {
      const r = [[6, -170], [20, -160], [60, -152], [60, -140], [36, -115], [30, -108]];
      const pts = [...r, ...r.slice().reverse().map(([x, y]) => [-x, y])];
      const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
      K.geo(shellTop, new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: false }).translate(0, 0, -2), mTop);
    }

    // ---- basınç tüpü (6061-T6, +x+z çeyreği kesik pencere), iç pil + elektronik kızağı
    const tube = K.grp(root);
    K.geo(tube, new THREE.CylinderGeometry(43, 43, 200, 40, 1, true, Math.PI / 2, 1.5 * Math.PI).translate(0, 27, 0), mTube);
    const bat = K.grp(tube);
    K.box(bat, -22, 22, -60, 86, -32, -10.5, toonMat(0x2a2420), true, 2);
    K.box(bat, -8, 8, -60.6, 86.6, -33, -31.5, M.matHot, false);
    registerExplode(parts, bat, [0, -0.2, 0]);
    const sled = K.grp(tube);
    K.box(sled, -27, 27, -50, 95, -9, -7, M.matDark);
    K.board(sled, -25, 25, 30, 80, -7, -5.4, 0x15110e, tex.texP4());
    K.board(sled, -25, 25, -45, 25, -7, -5.4, 0x15291e, tex.texGreen());
    [-36, -18, 0, 18].forEach((y) => K.box(sled, -20, 20, y, y + 12, -5.4, 2, M.matDark)); // 4× FOC ESC
    K.box(sled, -24, -8, 50, 66, -5.4, 4, M.matSilver);
    registerExplode(parts, sled, [0, 0.14, 0]);

    // ---- ön: tutucu halka + Ø86 akrilik kubbe + −20° kamera (gözbebeği kubbe merkezinde)
    const dome = K.grp(root, [0, 140, 0]);
    K.geo(dome, new THREE.LatheGeometry([[42, 125], [47, 125], [47, 131], [42, 131], [42, 125]].map(([r, y]) => new THREE.Vector2(r, y)), 32), M.matSilver);
    K.geo(dome, new THREE.SphereGeometry(43, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 127, 0), mAcryl, false);
    registerExplode(parts, dome, [0, 0, 0.4]);
    const cam = K.grp(root, [0, 127, 0]);
    const piv = new THREE.Group();
    piv.userData.o = [0, 0, 0];
    piv.rotation.x = 20 * D2R;
    cam.add(piv);
    K.box(piv, -18, 18, -17, -9, -16, 16, M.matPcbGreen);
    K.geo(piv, new THREE.CylinderGeometry(7, 7, 9, 16).translate(0, -4.5, 0), M.matDark);
    K.geo(piv, new THREE.CylinderGeometry(5, 5, 0.6, 16).translate(0, 0.2, 0), M.matGlass, false);
    registerExplode(parts, cam, [0, 0, 0.22]);

    // ---- arka kapak: çift O-ring flanşı, 4 epoksi dolgulu rakor, vakum portu
    const cap = K.grp(root, [0, -84, 0]);
    K.geo(cap, new THREE.CylinderGeometry(43, 43, 22, 32).translate(0, -84, 0), mTube);
    K.geo(cap, new THREE.CylinderGeometry(45, 45, 3, 32).translate(0, -74.5, 0), M.matSilver);
    [[-18, 14], [18, 14], [-18, -14], [18, -14]].forEach(([x, z]) => K.geo(cap, new THREE.CylinderGeometry(8.5, 8.5, 9, 6).translate(x, -99.5, z), M.matSilver));
    K.geo(cap, new THREE.CylinderGeometry(5, 5, 6, 8).translate(0, -98, -24), M.matBone);
    registerExplode(parts, cap, [0, 0, -0.35]);

    // ---- sintaktik köpük eyeri (kabuğun içinde)
    const foam = K.grp(root, [0, 0, 48]);
    {
      const sh = new THREE.Shape();
      sh.absellipse(0, 0, 48, 54, 0, Math.PI, false);
      sh.absarc(0, 0, 44, Math.PI, 0, true);
      K.geo(
        foam,
        new THREE.ExtrudeGeometry(sh, { depth: 175, bevelEnabled: false, curveSegments: 24 }).applyMatrix4(
          new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, -80, 0, 1, 0, 0, 0, 0, 0, 1)
        ),
        M.matBone
      );
    }
    registerExplode(parts, foam, [0, 0.32, 0]);

    // ---- omurga kızağı + 316L trim barı + PZT-5H hidrofon
    const skid = K.grp(root, [0, 0, -52]);
    [-1, 1].forEach((s) => K.box(skid, Math.min(s * 28, s * 36), Math.max(s * 28, s * 36), -90, 95, -59, -49, M.matDark));
    [-60, 10, 80].forEach((y) => K.box(skid, -36, 36, y - 6, y + 6, -49, -43, M.matDark));
    K.box(skid, -12, 12, -60, 13.6, -57, -49, M.matSilver);
    K.box(skid, -12, 12, 14.4, 60, -57, -49, M.matSilver);
    K.cyl(skid, 0, 86, -59, 24, 10, M.matDark, true, 20);
    K.cyl(skid, 0, 86, -59.6, 25, 1.2, M.matBone, false, 20);
    registerExplode(parts, skid, [0, -0.6, 0]);

    // ---- kanat ucu LED podları (±140, 92), 12° içe; ışık konileri
    const leds = [];
    [-1, 1].forEach((s) => {
      const g = K.grp(root, [s * 140, 92, 0]);
      const rz = s * 12 * D2R;
      K.geo(g, new THREE.CapsuleGeometry(12, 6, 4, 14).rotateZ(rz).translate(s * 140, 92, 0), mTop);
      const lm = ledMat();
      K.geo(g, new THREE.CircleGeometry(10, 20).rotateX(-Math.PI / 2).translate(0, 15.3, 0).rotateZ(rz).translate(s * 140, 92, 0), lm, false);
      const L = 230;
      const cone = K.geo(
        g,
        new THREE.ConeGeometry(L * Math.tan(30 * D2R), L, 24, 1, true).rotateZ(Math.PI).translate(0, L / 2 + 15, 0).rotateZ(rz).translate(s * 140, 92, 0),
        faceMat(0xf6f5f1, 0.04),
        false
      );
      cone.renderOrder = 2;
      leds.push({ lm, cone });
      registerExplode(parts, g, [-s * 0.3, 0, 0.05]);
    });

    // ---- 2 dikey itici: kanat kökündeki nasel halkası içinde Kort kanal + 5 kanat skew pervane
    const navs = [];
    [-1, 1].forEach((s) => {
      const cx = s * 76;
      K.geo(
        wing,
        new THREE.LatheGeometry([[26, -26], [31, -20], [34, -8], [34, 8], [31, 20], [26, 26]].map(([r, h]) => new THREE.Vector2(r, h)), 28)
          .rotateX(Math.PI / 2)
          .translate(cx, 15, 0),
        mTop
      );
      const th = K.grp(root, [cx, 15, 0]);
      K.arcBand(th, cx, 15, -24, 48, 21.6, 26, 0, Math.PI * 2, mDuct);
      K.cyl(th, cx, 15, -12, 14, 24, M.matDark, true, 14);
      [-1, 1].forEach((zz) => {
        K.box(th, cx - 21, cx + 21, 14.2, 15.8, zz * 25 - 0.6, zz * 25 + 0.6, M.matSilver, false);
        K.box(th, cx - 0.8, cx + 0.8, -6, 36, zz * 25 - 0.6, zz * 25 + 0.6, M.matSilver, false);
      });
      makeProp(K, th, [cx, 15, 4], 20.5, 5, s, 'z', mBlade, props);
      registerExplode(parts, th, [-s * 0.2, 0.3, 0]);
      navs.push(th);
    });
    // ---- 2 yatay itici: firar kenarı arkasında, (±108, −59), kısa dikme ile
    const bubbleSrc = [];
    [-1, 1].forEach((s) => {
      const cx = s * 108;
      const th = K.grp(root, [cx, -59, 0]);
      K.geo(
        th,
        new THREE.LatheGeometry([[21.6, -76], [24, -78], [26, -72], [26, -46], [24, -42], [21.6, -42], [21.6, -76]].map(([r, y]) => new THREE.Vector2(r, y)), 28).translate(cx, 0, 0),
        mDuct
      );
      K.geo(th, new THREE.CylinderGeometry(9, 9, 34, 14).translate(cx, -63, 0), M.matDark);
      K.geo(th, new THREE.ConeGeometry(9, 9, 14).rotateZ(Math.PI).translate(cx, -84.5, 0), M.matDark);
      K.box(th, cx - 21, cx + 21, -42, -40.5, -0.7, 0.7, M.matSilver, false);
      K.box(th, cx - 0.7, cx + 0.7, -42, -40.5, -21, 21, M.matSilver, false);
      K.box(th, Math.min(cx - s * 3, cx + s * 3), Math.max(cx - s * 3, cx + s * 3), -44, -30, 24, 28, mTop); // dikme
      makeProp(K, th, [cx, -60, 0], 20.5, 5, s, 'y', mBlade, props);
      registerExplode(parts, th, [-s * 0.28, 0, -0.25]);
      bubbleSrc.push(th);
    });

    enableShadows(root);
    root.position.set(0, -0.5, -0.95);
    root.visible = false;
    scene.add(root);

    // ---- örnek hedef: tabanda diz çökmüş dalgıç (turuncu tüp) + yükselen kabarcıklar
    const diver = new THREE.Group();
    const dk = toonMat(0x2c2621);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.05), dk);
    torso.position.y = 0.1;
    diver.add(torso);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), toonMat(0xed670f));
    tank.position.set(0, 0.11, -0.04);
    diver.add(tank);
    const dhead = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), toonMat(0xcecdc9));
    dhead.position.y = 0.19;
    diver.add(dhead);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.04, 0.12), dk);
    legs.position.set(0, 0.03, -0.03);
    diver.add(legs);
    [-1, 1].forEach((s) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.008, 0.08), toonMat(0xcecdc9));
      fin.position.set(s * 0.02, 0.01, -0.12);
      diver.add(fin);
    });
    const DV = [0.32, 1.55];
    diver.position.set(DV[0], ENV.bedH(DV[0], DV[1]), DV[1]);
    diver.rotation.y = 2.4;
    diver.visible = false;
    scene.add(diver);
    const NB = 70;
    const bubPos = new Float32Array(NB * 3);
    const bubGeo = new THREE.BufferGeometry();
    bubGeo.setAttribute('position', new THREE.BufferAttribute(bubPos, 3));
    const bubbles = new THREE.Points(bubGeo, new THREE.PointsMaterial({ color: 0xf6f5f1, size: 3, sizeAttenuation: false, transparent: true, opacity: 0.7, depthWrite: false }));
    bubbles.frustumCulled = false;
    bubbles.visible = false;
    scene.add(bubbles);
    // hidrofon dinleme halkaları (süzülme penceresinde)
    const rings = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), faceMat(0xf6f5f1, 0.4));
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 3;
      m.visible = false;
      scene.add(m);
      return m;
    });

    const holo = new THREE.Group();
    const fpLine = drapedQuad(1, 12, 0xf6f5f1, 0.5);
    const g6 = drapedQuad(6, 4, 0xed670f, 0.55);
    const hit = drapedQuad(1, 6, 0xed670f, 1);
    const fr = frustum(0xf6f5f1);
    holo.add(fpLine, g6, hit, fr);
    holo.visible = false;
    scene.add(holo);
    const HYD = K.V(0, 86, -61);
    const bedHit = (L, d) => {
      let p = L.clone();
      for (let i = 0; i < 80; i++) {
        p = L.clone().addScaledVector(d, i * 0.06);
        if (p.y <= ENV.bedH(p.x, p.z) || Math.abs(p.x) > 2.8 || Math.abs(p.z) > 2.8) break;
      }
      p.x = Math.max(-2.8, Math.min(2.8, p.x));
      p.z = Math.max(-2.8, Math.min(2.8, p.z));
      return p;
    };
    const T = 7.0; // darbe-ve-süzül döngüsü: 1,6 s itki, 5,4 s süzülme (0 rpm, hidrofon dinler)
    let spinV = 0;
    const tick = (t, dt, scan) => {
      ENV.updateBed(t);
      const ph = t % T;
      const burst = ph < 1.6;
      spinV += ((burst ? 22 : 0) - spinV) * Math.min(1, dt * (burst ? 3 : 1.2));
      props.forEach(({ group, dir }) => (group.rotation.y += dt * spinV * dir));
      root.position.y = -0.5 + Math.sin(t * 0.9) * 0.03;
      root.rotation.x = burst ? -0.03 : Math.sin(t * 0.6) * 0.015;
      root.rotation.z = Math.sin(t * 0.7) * 0.012;
      root.updateMatrixWorld(true);
      // bulanık suda LED kısma: dalgıç kabarcıkları görüşe girince ışık %40'a iner
      const dim = 0.55 + 0.45 * (0.5 + 0.5 * Math.cos((t / 14) * Math.PI * 2));
      leds.forEach(({ lm, cone }) => {
        lm.color.setRGB(0.96 * dim + 0.1, 0.94 * dim + 0.1, 0.9 * dim + 0.1);
        cone.material.opacity = 0.055 * dim;
        cone.visible = scan;
      });
      // kabarcıklar: dalgıçtan sürekli, iticilerden yalnız itkide
      const base = diver.position;
      for (let i = 0; i < NB; i++) {
        let x;
        let y;
        let z;
        if (i < 40) {
          const f = ((t * 0.35 + i / 40) % 1 + 1) % 1;
          x = base.x + Math.sin(i * 7.1 + t * 2) * 0.03 * (1 + f * 2);
          y = base.y + 0.22 + f * 2.6;
          z = base.z + Math.cos(i * 3.3 + t * 2) * 0.03 * (1 + f * 2);
        } else {
          const src = bubbleSrc[i % 2];
          const p = src.localToWorld(tmpV.copy(K.V(0, -36, 0)));
          const f = ((ph * 0.9 + (i - 40) / 30) % 1.6) / 1.6;
          const on = burst || ph < 2.6;
          x = p.x + Math.sin(i * 5.7) * 0.05 * f;
          y = on ? p.y + f * 0.25 : -99;
          z = p.z - f * 0.9;
        }
        bubPos.set([x, y, z], i * 3);
      }
      bubGeo.attributes.position.needsUpdate = true;
      const hp = root.localToWorld(tmpV.copy(HYD)).clone();
      rings.forEach((m, k) => {
        const f = ((ph - 1.9 - k * 0.6) / 2.2) % 1.0;
        const on = !burst && ph > 1.9 + k * 0.6;
        m.visible = on;
        if (!on) return;
        const ff = (f + 1) % 1;
        m.position.copy(hp);
        m.scale.setScalar(0.06 + ff * 0.6);
        m.material.opacity = 0.45 * (1 - ff);
      });
      holo.visible = scan;
      if (!scan) return;
      const L = lensWorld(piv, new THREE.Vector3(0, 0, 0));
      const cn = [[-59.7, -61], [59.7, -61], [59.7, -14], [-59.7, -14]].map(([h, v]) => bedHit(L, rayDir(piv, h, v)));
      fr.userData.update(L, cn);
      const C4 = cn.map((p) => [p.x, p.z]);
      fpLine.userData.update(C4, ENV.bedH, 0.025);
      g6.userData.update(C4, ENV.bedH, 0.03);
      const d = 0.13;
      hit.userData.update([[DV[0] - d, DV[1] - d], [DV[0] + d, DV[1] - d], [DV[0] + d, DV[1] + d], [DV[0] - d, DV[1] + d]], ENV.bedH, 0.045);
      hit.material.opacity = 0.5 + 0.5 * Math.sin(t * 6);
    };
    const show = (on) => {
      root.visible = on;
      diver.visible = on;
      bubbles.visible = on;
      if (!on) {
        holo.visible = false;
        rings.forEach((m) => (m.visible = false));
      }
    };
    return { root, parts, tick, show };
  })();

  /* ---------- site ile arayüz ---------- */
  const META = {
    offshore: {
      badge: 'VOX-OFFSHORE // DENİZ-SAR',
      kicker: 'SU ÜSTÜ ARAMA · 360 MM · IP67 · YÜZER',
      title: 'Vox-Offshore',
      desc: 'Denizin 20–80 m üstünde arayan kapalı gövdeli dron. Turuncu üst kabuk, alüminyum ısı tabanı ve iki EPP ponton: pili biterse suya konar, batmaz. Burundaki SC2336 kamera nadirden 20° öne bakar; CPL filtre su parlamasını keser. ESP32-P4’te VoxHOD-Offshore (SeaDronesSee ile eğitildi) yüzücü adayı bulur, dron +25° dönüp parlamayı eler, Flâneur rüzgâra göre rotayı ve eve dönüşü seçer.',
      specs: [
        ['Tespit', 'VoxHOD-Offshore · 74,7 KB · 155 ms (P4)'],
        ['Rota', 'Flâneur · 1,65 ms · simülasyonda %97,3'],
        ['Gövde', '360 mm · 2507 + 7″ · IP67'],
        ['Kütle / süre (hesap)', '≈1.050 g · ≈32 dk sakin'],
      ],
      note: 'Patlatılmış Görünüm ve Dron Bilgisi ile kabuğu, ısı tabanını, pontonları ve kamera podunu inceleyebilirsin.',
      actionLabelOn: '◎ Kamera İzi: AÇIK',
      actionLabelOff: '◎ Kamera İzi: KAPALI',
    },
    subsea: {
      badge: 'VOX-SUBSEA // MİNİ-AUV',
      kicker: 'SU ALTI ARAMA · 340 MM · 0–50 M · SESSİZ',
      title: 'Vox-Subsea',
      desc: 'Vatoz kanatlı, torpido gövdeli küçük insansız denizaltı. Pil ve elektronik 6061 alüminyum basınç tüpünde; önde Ø86 mm akrilik kubbe göz, kanat uçlarında kameradan uzak iki LED. Darbe-ve-süzül: iticiler kısa çalışır, sonra 0 rpm süzülür ve pasif hidrofon dinler. Arızada motorları keser, +50 g yüzerlikle kendiliğinden yüzeye çıkar.',
      specs: [
        ['Tespit', 'VoxHOD-Subsea · hazırlanıyor (v1.1)'],
        ['Hareket', 'Flâneur · darbe ve süzül · simülasyonda %97,4'],
        ['Gövde', '340 × 310 mm · 4 Kort itici'],
        ['Derinlik / süre (hesap)', '0–50 m · ≈4 saat'],
      ],
      note: 'Patlatılmış Görünüm ve Dron Bilgisi ile kubbeyi, basınç tüpünü, iticileri ve kızağı inceleyebilirsin.',
      actionLabelOn: '◎ Kamera ve Işık: AÇIK',
      actionLabelOff: '◎ Kamera ve Işık: KAPALI',
    },
  };
  const INFO = {
    offshore: {
      title: 'Vox-Offshore · Tüm Araç',
      rows: [
        ['Dingil açıklığı', '360 mm (X düzeni, motorlar ±127,3 mm)'],
        ['Dış ölçü (pervaneli)', '432 × 432 × 152 mm (anten hariç)'],
        ['Pervane ve motor', '7″ (7035) iki kanat · 4× 2507 1500 KV'],
        ['Kollar', '16×12 mm oval karbon · 0° dihedral'],
        ['Kabuk', 'ASA-CF · turuncu üst, antrasit V-alt · O-ring z 34'],
        ['Isı tabanı', '5083 Al 140×85 mm · akış yönlü kanatçık'],
        ['Pontonlar', '2× Ø56×310 mm EPP · su hattı ≈−28 mm'],
        ['Kamera', 'SC2336, f 4 mm · nadirden 20° · 66°×40° · CPL'],
        ['Çözünürlük (hesap)', '20 m’de 1,45 cm/px · 60 m’de 4,35 cm/px'],
        ['Pil', '4S 21700 4500 mAh (64,8 Wh) · hücreler boyuna'],
        ['Model (ölçüldü)', 'VoxHOD-Offshore nano · 74,7 KB · P4’te 155,4 ms/karo'],
        ['Doğruluk (SeaDronesSee)', 'FV_SOUP 191 KB: karo başına 0,3 yanlış alarmda %88,9 yüzücü'],
        ['Tek kart (ölçüldü)', 'VoxHOD-Offshore + Flâneur + ses modeli P4’te birlikte: 268,8 KB arena'],
        ['Kütle (hesap)', '≈1.050 g · itki/ağırlık ≈4,2'],
        ['Uçuş süresi (hesap)', '≈32 dk sakin · ≈24 dk 45 km/s rüzgâr'],
      ],
      flow: 'Akış: kamera → P4 (VoxHOD aday) → +25° dön, 3 kare doğrula (parlama kayar, kişi kalmaz) → GPS konumu 868 MHz ile · Flâneur rüzgâr-pil bütçesiyle rota ve eve dönüş → F405.',
      note: 'Tasarım şartnamesinden; ölçü denetiminde ponton Ø48→Ø56 (Ø48 aracı taşımıyordu) ve çözünürlük tablosu düzeltildi. Kütle ve süre hesaptır.',
    },
    subsea: {
      title: 'Vox-Subsea · Tüm Araç',
      rows: [
        ['Boyut', '340 × 310 × 118 mm · vatoz kanat + torpido gövde'],
        ['Basınç tüpü', '6061-T6 · Ø86/78 × 200 mm · çift O-ring'],
        ['Göz', 'Ø86 mm akrilik kubbe · kamera −20° · dikey 82°'],
        ['Işık', '2× 500 lm, kanat uçlarında ±140 mm · 12° içe'],
        ['Karanlık bölge (hesap)', 'önde ≈0,10 m · ışıklar ≈0,6 m’de kesişir'],
        ['İtki', '2 yatay + 2 dikey Kort kanallı · 5 kanat skew'],
        ['Kulak', 'PZT-5H pasif hidrofon · 100 Hz–40 kHz'],
        ['Pil', '4S 21700 5000 mAh (74 Wh) · tüpün altında'],
        ['Yüzerlik', '+50 g pozitif · ağırlık merkezi altta, dik durur'],
        ['Model', 'VoxHOD-Subsea v1.1 hazırlanıyor · ilk deneme (SeaClear) %9,7, yetersiz'],
        ['Hareket (simülasyon)', 'Flâneur-Subsea: 1.000 görülmemiş bölümde %97,4'],
        ['Kütle (hesap)', '≈2,80 kg · 0–50 m'],
        ['Görev süresi (hesap)', '≈4 saat darbe-ve-süzül'],
      ],
      flow: 'Akış: kubbe kamera → P4 (VoxHOD-Subsea, hazırlanıyor) · süzülmede hidrofon → Flâneur yön · sızıntı, basınç ya da pil → motorlar kesilir, araç kendiliğinden yüzeye çıkar.',
      note: 'Tasarım şartnamesinden; dikey iticiler kanada sığmadığı için nasel halkasına alındı, LED podları öne çekildi. Şartnamedeki “45 cm karanlık koni” hesapta ≈10 cm çıktı.',
    },
  };

  const S = { offshore: off, subsea: sub };
  const api = {
    scan: true,
    META,
    INFO,
    links,
    cam: { offshore: [0.7, 1.02, 6.6], subsea: [-0.62, 0.98, 6.2] },
    has: (k) => k === 'offshore' || k === 'subsea',
    show(k) {
      off.show(k === 'offshore');
      sub.show(k === 'subsea');
      ENV.seaRoot.visible = k === 'offshore';
      ENV.bedRoot.visible = k === 'subsea';
    },
    explode(a) {
      [off, sub].forEach((v) => v.parts.forEach(({ obj, base, offset }) => obj.position.copy(base).addScaledVector(offset, a)));
      links.forEach((g) => (g.visible = a < 0.03));
    },
    tick(k, t, dt) {
      S[k].tick(t, dt, api.scan);
    },
  };
  ENV.seaRoot.visible = false;
  ENV.bedRoot.visible = false;
  return api;
}
