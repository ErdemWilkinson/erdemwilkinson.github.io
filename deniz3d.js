/* ==========================================================
   DENİZ AİLESİ — 03 Vox-Offshore (su üstü) · 04 Vox-Subsea (su altı)
   Kaynak: Tartışma/site/OFFSHORE_VE_SUBSEA_ADAPTE_CANLI_SPEC.md (Gemini, 2026-12-02)
   Ölçüler alt ajan denetiminden geçirildi (gorseller_3d/deniz/TARTISMA.md).
   models3d.js'deki mkKit ile aynı CAD sözleşmesi: mm, +x sağ, +y burun, +z yukarı.
   ========================================================== */

import { buildVehicles } from './deniz_araclar.js';

export function buildMarine(C) {
  const { THREE, scene, toonMat, addCadEdge } = C;
  const SIZE = 5.6;
  const HALF = SIZE / 2;

  /* ---------------- ortak: düz-gölgeli, tepe renkli yüzey ---------------- */
  const flatMat = (opts = {}) =>
    new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: C.toonGrad, flatShading: true, ...opts });
  const hexes = (arr) => arr.map((h) => new THREE.Color(h));

  /* ================= DENİZ (Offshore) ================= */
  const seaRoot = new THREE.Group();
  const SEA_Y = -1.78;
  const SEA_BASE = -2.42;
  const SEGS = 40;
  const wave = (x, z, t) =>
    0.05 * Math.sin(1.7 * x + 1.1 * t) +
    0.034 * Math.sin(2.3 * z - 1.4 * t + 0.6) +
    0.018 * Math.sin(3.4 * (x + z) + 2.0 * t);
  const seaGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEGS, SEGS);
  seaGeo.rotateX(-Math.PI / 2);
  const seaCol = new Float32Array(seaGeo.attributes.position.count * 3);
  seaGeo.setAttribute('color', new THREE.BufferAttribute(seaCol, 3));
  const SEA_C = hexes(['#0b0907', '#120e0c', '#1d1814', '#2c2621', '#8a827a']);
  const seaMesh = new THREE.Mesh(seaGeo, flatMat());
  seaMesh.receiveShadow = true;
  seaRoot.add(seaMesh);
  // kesit duvarları: suyun derinliğe doğru koyulaşan yan yüzü
  const edgePts = [];
  for (let i = 0; i < SEGS; i++) {
    const a = -HALF + (i * SIZE) / SEGS;
    const b = a + SIZE / SEGS;
    edgePts.push([a, HALF, b, HALF], [b, -HALF, a, -HALF], [HALF, b, HALF, a], [-HALF, a, -HALF, b]);
  }
  const skirtGeo = new THREE.BufferGeometry();
  const skirtPos = new Float32Array(edgePts.length * 18);
  const skirtColA = new Float32Array(edgePts.length * 18);
  skirtGeo.setAttribute('position', new THREE.BufferAttribute(skirtPos, 3));
  skirtGeo.setAttribute('color', new THREE.BufferAttribute(skirtColA, 3));
  const cTop = new THREE.Color('#2c2621');
  const cBot = new THREE.Color('#0b0907');
  for (let q = 0; q < edgePts.length; q++) {
    [cTop, cBot, cTop, cTop, cBot, cBot].forEach((c, v) => skirtColA.set([c.r, c.g, c.b], (q * 6 + v) * 3));
  }
  const skirt = new THREE.Mesh(skirtGeo, flatMat({ side: THREE.DoubleSide }));
  skirt.frustumCulled = false;
  seaRoot.add(skirt);
  const seaBottom = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), toonMat(0x0b0907));
  seaBottom.rotation.x = Math.PI / 2;
  seaBottom.position.y = SEA_BASE;
  seaRoot.add(seaBottom);
  const updateSea = (t) => {
    const p = seaGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const h = wave(x, z, t);
      p.setY(i, SEA_Y + h);
      const k = h > 0.088 ? 4 : h > 0.045 ? 3 : h > 0.0 ? 2 : h > -0.045 ? 1 : 0;
      seaCol.set([SEA_C[k].r, SEA_C[k].g, SEA_C[k].b], i * 3);
    }
    p.needsUpdate = true;
    seaGeo.attributes.color.needsUpdate = true;
    seaGeo.computeVertexNormals();
    edgePts.forEach(([x0, z0, x1, z1], q) => {
      const y0 = SEA_Y + wave(x0, z0, t);
      const y1 = SEA_Y + wave(x1, z1, t);
      skirtPos.set([x0, y0, z0, x0, SEA_BASE, z0, x1, y1, z1, x1, y1, z1, x0, SEA_BASE, z0, x1, SEA_BASE, z1], q * 18);
    });
    skirtGeo.attributes.position.needsUpdate = true;
    skirtGeo.computeVertexNormals();
  };
  scene.add(seaRoot);

  /* ================= DENİZ TABANI (Subsea) ================= */
  const bedRoot = new THREE.Group();
  const BED_BASE = -2.3;
  const WATER_TOP = 1.55;
  const bedH = (x, z) =>
    -1.74 +
    x * 0.035 -
    z * 0.05 +
    0.16 * Math.exp(-((x - 1.4) ** 2 + (z + 1.2) ** 2) * 0.5) +
    0.1 * Math.exp(-((x + 1.5) ** 2 + (z - 1.3) ** 2) * 0.6) +
    0.022 * Math.sin(5.2 * x + 1.4 * z) +
    0.012 * Math.sin(9.0 * x - 2.0 * z);
  const bedGeo = new THREE.PlaneGeometry(SIZE, SIZE, 44, 44);
  bedGeo.rotateX(-Math.PI / 2);
  {
    const p = bedGeo.attributes.position;
    const col = new Float32Array(p.count * 3);
    const SAND = hexes(['#2c2621', '#3b342d', '#463e36', '#5c554e']);
    for (let i = 0; i < p.count; i++) {
      const y = bedH(p.getX(i), p.getZ(i));
      p.setY(i, y);
      const k = y > -1.56 ? 3 : y > -1.68 ? 2 : y > -1.8 ? 1 : 0;
      col.set([SAND[k].r, SAND[k].g, SAND[k].b], i * 3);
    }
    bedGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    bedGeo.computeVertexNormals();
  }
  const bedMesh = new THREE.Mesh(bedGeo, flatMat());
  bedMesh.receiveShadow = true;
  bedRoot.add(bedMesh);
  {
    const v = [];
    const c = [];
    const top = new THREE.Color('#3b342d');
    const bot = new THREE.Color('#15110e');
    const quad = (x0, z0, x1, z1) => {
      const y0 = bedH(x0, z0);
      const y1 = bedH(x1, z1);
      v.push(x0, y0, z0, x0, BED_BASE, z0, x1, y1, z1, x1, y1, z1, x0, BED_BASE, z0, x1, BED_BASE, z1);
      [top, bot, top, top, bot, bot].forEach((k) => c.push(k.r, k.g, k.b));
    };
    for (let i = 0; i < 44; i++) {
      const a = -HALF + (i * SIZE) / 44;
      const b = a + SIZE / 44;
      quad(a, HALF, b, HALF);
      quad(b, -HALF, a, -HALF);
      quad(HALF, b, HALF, a);
      quad(-HALF, a, -HALF, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    bedRoot.add(new THREE.Mesh(g, flatMat({ side: THREE.DoubleSide })));
    const bottom = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), toonMat(0x0b0907));
    bottom.rotation.x = Math.PI / 2;
    bottom.position.y = BED_BASE;
    bedRoot.add(bottom);
  }
  // kayalar (düz gölgeli, ışık alan üst yüz) ve sallanan yosun
  const ROCKS = [];
  const rockMat = toonMat(0x463e36);
  const rockMat2 = toonMat(0x3b342d);
  [[-1.7, -0.9, 0.24], [1.9, 1.6, 0.3], [-0.9, 2.1, 0.18], [2.2, -1.9, 0.2], [-2.1, 1.4, 0.15], [0.6, -2.2, 0.17]].forEach(([x, z, s], i) => {
    const m = addCadEdge(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 2 ? rockMat : rockMat2));
    m.scale.set(1.25, 0.62, 1);
    m.rotation.y = i * 1.3;
    m.position.set(x, bedH(x, z) + s * 0.28, z);
    ROCKS.push({ x, z, y: bedH(x, z) + s * 0.28, s });
    m.castShadow = true;
    bedRoot.add(m);
  });
  const kelp = [];
  const kelpMat = toonMat(0x463e36);
  [[-2.3, -2.2], [-2.0, -2.35], [2.35, 0.4], [2.15, 0.15], [-0.4, 2.45], [1.2, 2.3]].forEach(([x, z], i) => {
    const g = new THREE.Group();
    g.position.set(x, bedH(x, z), z);
    let parent = g;
    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Group();
      seg.position.y = s === 0 ? 0 : 0.16;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.17, 0.012), kelpMat);
      leaf.position.y = 0.085;
      seg.add(leaf);
      parent.add(seg);
      kelp.push({ seg, ph: i * 0.9 + s * 0.45 });
      parent = seg;
    }
    bedRoot.add(g);
  });
  // su sütunu: soluk mavi hacim + yüzey çizgisi (akvaryum kesiti gibi)
  const waterBox = new THREE.Mesh(
    new THREE.BoxGeometry(SIZE, WATER_TOP - BED_BASE, SIZE),
    new THREE.MeshBasicMaterial({ color: 0x463e36, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.BackSide })
  );
  waterBox.position.y = (WATER_TOP + BED_BASE) / 2;
  bedRoot.add(waterBox);
  const waterEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(SIZE, WATER_TOP - BED_BASE, SIZE)),
    new THREE.LineBasicMaterial({ color: 0xcecdc9, transparent: true, opacity: 0.18, depthWrite: false })
  );
  waterEdges.position.copy(waterBox.position);
  bedRoot.add(waterEdges);
  const surfGeo = new THREE.PlaneGeometry(SIZE, SIZE, 14, 14);
  surfGeo.rotateX(-Math.PI / 2);
  const surf = new THREE.Mesh(
    surfGeo,
    new THREE.MeshBasicMaterial({ color: 0xcecdc9, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide })
  );
  surf.position.y = WATER_TOP;
  bedRoot.add(surf);
  // asılı partiküller (marine snow)
  const SNOW = 240;
  const snowPos = new Float32Array(SNOW * 3);
  const snowSeed = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < SNOW; i++) snowSeed.push([rnd() * SIZE - HALF, rnd(), rnd() * SIZE - HALF, rnd() * 6.28]);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xcecdc9, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.38, depthWrite: false })
  );
  snow.frustumCulled = false;
  bedRoot.add(snow);
  const updateBed = (t) => {
    kelp.forEach(({ seg, ph }) => {
      seg.rotation.z = Math.sin(t * 0.9 + ph) * 0.12;
      seg.rotation.x = Math.cos(t * 0.7 + ph) * 0.06;
    });
    const span = WATER_TOP - BED_BASE - 0.3;
    snowSeed.forEach(([x, f, z, ph], i) => {
      const y = BED_BASE + 0.2 + ((((f - t * 0.012) % 1) + 1) % 1) * span;
      snowPos.set([x + Math.sin(t * 0.3 + ph) * 0.06, y, z + Math.cos(t * 0.25 + ph) * 0.06], i * 3);
    });
    snowGeo.attributes.position.needsUpdate = true;
    const sp = surfGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setY(i, 0.03 * Math.sin(sp.getX(i) * 2 + t) * Math.cos(sp.getZ(i) * 1.7 - t * 0.8));
    sp.needsUpdate = true;
  };
  scene.add(bedRoot);
  // kameranın gördüğü yüzey: taban + kayaların üstü (iz ve ızgara kayanın içinden değil üstünden geçer)
  const topH = (x, z) => {
    let h = bedH(x, z);
    for (const r of ROCKS) {
      const u = (x - r.x) / (1.2 * r.s), w = (z - r.z) / (1.2 * r.s), q = 1 - u * u - w * w;
      if (q > 0) h = Math.max(h, r.y + 0.62 * r.s * Math.sqrt(q) + 0.015);
    }
    return h;
  };

  return buildVehicles(C, { seaRoot, bedRoot, wave, SEA_Y, bedH, topH, updateSea, updateBed, WATER_TOP });
}

