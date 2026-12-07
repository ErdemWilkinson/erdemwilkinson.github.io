/* dreamcycle · Sıfır metaforlu interaktif anlatım (Matematik SymPy + Python Code Arena Best-of-N)
   Gündüz normal çalışan yerel modeli, gece internetsiz konteynerde yüksek sıcaklıkla serbest bırakır;
   sabah çıktıları başka bir AI değil, deterministik kod (SymPy + 100-nokta veya 3s Python birim testleri) denetler. */
(() => {
  'use strict';
  const cv = document.getElementById('dream-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = cv.width;   // 160
  const H = cv.height;  // 160

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const PX = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255);
  };
  const C = {
    bg: PX('#0b0907'), bg2: PX('#15110e'), steel: PX('#2d2722'), steel2: PX('#463e36'),
    mute: PX('#8d8a83'), ink2: PX('#cecdc9'), ink: PX('#f6f5f1'),
    hot: PX('#ed670f'), hot2: PX('#ffa43b'),
    ember: ['#0b0907', '#3b2417', '#7a2f08', '#ed670f', '#ffa43b', '#f6f5f1'].map(PX),
    calm: ['#0b0907', '#1d1916', '#3b352f', '#8d8a83', '#cecdc9', '#f6f5f1'].map(PX),
  };

  const buf = new Uint32Array(W * H);
  const img = new ImageData(new Uint8ClampedArray(buf.buffer), W, H);
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
  const tone = (pal, v, x, y) => {
    const n = pal.length - 1, l = Math.max(0, Math.min(1, v)) * n, b = Math.floor(l);
    return b >= n ? pal[n] : (l - b > B4[(y & 3) * 4 + (x & 3)] ? pal[b + 1] : pal[b]);
  };
  const hash = (n) => {
    let h = Math.imul(n | 0, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  const MATH_CASES = [
    {
      claim: '(a + b)^2 = a^2 + b^2',
      code: 'SymPy + 100-pt numeric: LHS − RHS = 2*a*b  (≠ 0)',
      verdict: 'CONTRADICTION',
      rejected: '(a + b)^2 = a^2 + b^2',
      chosen: '(a + b)^2 = a^2 + 2ab + b^2',
      trDesc: 'Yüksek sıcaklıkta klasik kare açılımı hatası üretti. Başka bir AI değil, SymPy + 100 noktalı sayısal kontrol 2ab farkını kanıtladı → DPO verisine yazıldı.',
      enDesc: 'Classic expansion mistake under high temperature. SymPy + 100-point numeric cross-check proved the 2ab residual → exported to DPO.',
    },
    {
      claim: 'log(a + b) = log(a) + log(b)',
      code: 'SymPy + 100-pt numeric: max_err = 0.693  (≠ 0)',
      verdict: 'CONTRADICTION',
      rejected: 'log(a + b) = log(a) + log(b)',
      chosen: 'log(a·b) = log(a) + log(b); log(a + b) ayrılmaz',
      trDesc: 'Çarpım kuralını toplama karıştırdı. Hem sembolik hem 100 noktalı sayısal test çelişkiyi yakaladı → DPO çifti üretildi.',
      enDesc: 'Confused product rule with addition. Both symbolic and 100-point numeric checks caught it → DPO pair exported.',
    },
    {
      claim: 'sin^2(x) + cos^2(x) = 1',
      code: 'SymPy + 100-pt numeric: residual = 0.000',
      verdict: 'KNOWN',
      rejected: null,
      chosen: null,
      trDesc: 'Doğru özdeşlik. SymPy ve 100 noktalı kontrol 0 fark buldu → KNOWN olarak ayrıldı, DPO gerekmez.',
      enDesc: 'Exact identity. SymPy and 100-point numeric check returned 0 residual → archived as KNOWN.',
    },
    {
      claim: 'x / 0 = inf_approx?',
      code: 'parse_expr(...)  →  allowlist_reject',
      verdict: 'NOISE',
      rejected: null,
      chosen: null,
      trDesc: 'Tanımsız/saçma çıktı. Zaman aşımlı beyaz listeli ayrıştırıcı bunu NOISE diyerek çöpe attı.',
      enDesc: 'Invalid/nonsense output. Timeout-guarded allowlisted parser discarded it as NOISE.',
    },
  ];

  const CODE_CASES = [
    {
      claim: 'Best-of-N (qwen2.5:7b) · Görev: binary_search_first(arr, x)',
      code: '3s sandbox unit-test: aday #1 FAIL (off-by-one) · aday #3 PASS (6/6)',
      verdict: 'CONTRADICTION',
      rejected: 'while l < r: mid=(l+r)//2; if arr[mid]==x: return mid  # ilk indeksi kaçırır',
      chosen: 'while l < r: mid=(l+r)//2; if arr[mid]<x: l=mid+1 else: r=mid  # 6/6 PASS',
      trDesc: 'Aynı prompttan N çözüm üretildi: biri uç durumda kaldı, biri tüm birim testlerini geçti → gerçek on-policy DPO çifti ihraç edildi.',
      enDesc: 'Sampled N candidates from the exact same prompt: one failed an edge-case test, one passed all 6/6 unit tests → true on-policy DPO pair exported.',
    },
    {
      claim: 'Best-of-N (qwen2.5:7b) · Görev: merge_intervals(iv)',
      code: '3s sandbox unit-test: aday #2 FAIL (sırasız girdi) · aday #4 PASS (8/8)',
      verdict: 'CONTRADICTION',
      rejected: 'res=[iv[0]]; ...  # sort() unutulunca uç testte FAIL',
      chosen: 'iv.sort(); res=[iv[0]]; ...  # 8/8 PASS (0.04s)',
      trDesc: 'İnternetsiz konteynerde 3 sn zaman aşımlı birim testleri sıralama eksikliğini yakaladı; geçen çözüm chosen, kalan rejected oldu.',
      enDesc: '3s-timeout unit tests in the air-gapped container caught the missing sort(); passing code became chosen, failing code became rejected.',
    },
    {
      claim: 'Best-of-N (qwen2.5:7b) · Görev: is_balanced_brackets(s)',
      code: '3s sandbox unit-test: 4/4 aday PASS → DPO ihracı atlandı',
      verdict: 'KNOWN',
      rejected: null,
      chosen: null,
      trDesc: 'Sıkı DPO kapısı: tüm adaylar testi geçtiği için model bu görevi zaten biliyor → gereksiz DPO çifti yazılmadı.',
      enDesc: 'Strict DPO gate: all candidates passed, so the model already knows this task → no redundant DPO pair exported.',
    },
  ];

  const tempSlider = document.getElementById('dream-temp');
  const tempOut = document.getElementById('dream-temp-val');
  const metaEl = document.getElementById('dream-meta');
  const modeTitleEl = document.getElementById('dream-mode-title');
  const claimEl = document.getElementById('dream-claim');
  const codeEl = document.getElementById('dream-code');
  const descEl = document.getElementById('dream-why');
  const dpoEl = document.getElementById('dream-dpo');
  const lockMsgEl = document.getElementById('dream-lock-msg');
  const btnDay = document.getElementById('dream-preset-day');
  const btnNight = document.getElementById('dream-preset-night');
  const btnDomMath = document.getElementById('dream-dom-math');
  const btnDomCode = document.getElementById('dream-dom-code');
  const btnNext = document.getElementById('dream-next');
  const btnUpload = document.getElementById('dream-upload');

  let domain = 'math'; // 'math' | 'code'
  let temp = 1.15;
  let caseIdx = 0;
  let lockShake = 0;
  const isEN = () => (window.i18n && window.i18n.lang === 'en') || document.documentElement.lang === 'en';
  const activeCases = () => (domain === 'code' ? CODE_CASES : MATH_CASES);

  function syncUI() {
    const en = isEN();
    const isWild = temp >= 0.7;
    if (tempSlider) tempSlider.value = temp.toFixed(2);
    if (tempOut) tempOut.textContent = temp.toFixed(2);
    if (btnDay) btnDay.classList.toggle('is-on', !isWild);
    if (btnNight) btnNight.classList.toggle('is-on', isWild);
    if (btnDomMath) btnDomMath.classList.toggle('is-on', domain === 'math');
    if (btnDomCode) btnDomCode.classList.toggle('is-on', domain === 'code');

    if (!isWild) {
      if (metaEl) metaEl.textContent = en ? `DAY · NORMAL BOT (temp ${temp.toFixed(2)})` : `GÜNDÜZ · NORMAL BOT (temp ${temp.toFixed(2)})`;
      if (modeTitleEl) modeTitleEl.textContent = en ? 'Normal daytime mode — predictable answers, edge cases logged' : 'Gündüz modu — normal sohbet botu, takıldığı uç sorular kaydedilir';
      if (claimEl) claimEl.textContent = en ? '"(a + b)^2 = a^2 + 2ab + b^2"  (safe, standard answer)' : '"(a + b)^2 = a^2 + 2ab + b^2"  (güvenli, standart yanıt)';
      if (codeEl) {
        codeEl.textContent = en ? 'Daytime: edge cases logged to data/daylogs/' : 'Gündüz: sadece takıldığı uç sorular data/daylogs/ altına yazılır';
        codeEl.dataset.verdict = 'WAIT';
      }
      if (descEl) {
        descEl.textContent = en
          ? 'During the day the model runs at low temperature like a normal chatbot. Raise temperature above 0.7 to sample freely in the air-gapped sandbox and watch deterministic code audit it.'
          : 'Gündüz model düşük sıcaklıkta sıradan bir sohbet botu gibi çalışır. Sıcaklığı 0,7 üstüne çekip internetsiz konteynerde serbest bıraktığımızda SymPy ve birim testlerinin ne yakaladığını gör.';
      }
      if (dpoEl) dpoEl.hidden = true;
      return;
    }

    const list = activeCases();
    const cur = list[caseIdx % list.length];
    if (metaEl) {
      metaEl.textContent = domain === 'code'
        ? (en ? `CODE ARENA · BEST-OF-N (temp ${temp.toFixed(2)}) → 3s UNIT TESTS` : `CODE ARENA · BEST-OF-N (temp ${temp.toFixed(2)}) → 3s BİRİM TEST`)
        : (en ? `MATH AUDIT (temp ${temp.toFixed(2)}) → SYMPY + 100-PT NUMERIC` : `MATEMATİK (temp ${temp.toFixed(2)}) → SYMPY + 100-NOKTA KOD`);
    }
    if (modeTitleEl) {
      modeTitleEl.textContent = domain === 'code'
        ? (en ? 'Air-gapped Python Code Arena — same prompt, N candidates, deterministic unit tests' : 'İnternetsiz Python Code Arena — aynı görev, N çözüm, deterministik birim testleri')
        : (en ? 'High-temp sampling in air-gapped Docker → audited by SymPy + 100-pt numeric code' : 'İnternetsiz konteynerde yüksek sıcaklık → yapay zekâ değil SymPy + 100 noktalı kod denetler');
    }
    if (claimEl) claimEl.textContent = cur.claim;
    if (codeEl) {
      codeEl.textContent = `${cur.code}  [${cur.verdict}]`;
      codeEl.dataset.verdict = cur.verdict;
    }
    if (descEl) descEl.textContent = en ? cur.enDesc : cur.trDesc;
    if (dpoEl) {
      if (cur.verdict === 'CONTRADICTION') {
        dpoEl.hidden = false;
        dpoEl.innerHTML = `<span class="rej">rejected: ${cur.rejected}</span><span class="chs">chosen: ${cur.chosen}</span>`;
      } else {
        dpoEl.hidden = true;
      }
    }
  }

  if (tempSlider) {
    tempSlider.addEventListener('input', (e) => {
      temp = parseFloat(e.target.value);
      if (lockMsgEl) lockMsgEl.hidden = true;
      syncUI();
      if (reduce) draw(performance.now());
    });
  }
  if (btnDay) btnDay.addEventListener('click', () => { temp = 0.2; if (lockMsgEl) lockMsgEl.hidden = true; syncUI(); if (reduce) draw(performance.now()); });
  if (btnNight) btnNight.addEventListener('click', () => { temp = domain === 'code' ? 0.85 : 1.35; if (lockMsgEl) lockMsgEl.hidden = true; syncUI(); if (reduce) draw(performance.now()); });
  if (btnDomMath) btnDomMath.addEventListener('click', () => { domain = 'math'; caseIdx = 0; if (temp < 0.7) temp = 1.35; if (lockMsgEl) lockMsgEl.hidden = true; syncUI(); });
  if (btnDomCode) btnDomCode.addEventListener('click', () => { domain = 'code'; caseIdx = 0; if (temp < 0.7) temp = 0.85; if (lockMsgEl) lockMsgEl.hidden = true; syncUI(); });
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      if (temp < 0.7) temp = domain === 'code' ? 0.85 : 1.35;
      caseIdx = (caseIdx + 1) % activeCases().length;
      if (lockMsgEl) lockMsgEl.hidden = true;
      syncUI();
      if (reduce) draw(performance.now());
    });
  }
  if (btnUpload) {
    btnUpload.addEventListener('click', () => {
      lockShake = 1;
      if (lockMsgEl) {
        lockMsgEl.hidden = false;
        lockMsgEl.textContent = isEN()
          ? 'LOCKED [EVAL GATE]: Live weights are NEVER auto-edited. Exported DPO pairs train offline (Colab T4 Unsloth) and must pass benchmark.py before promotion.'
          : 'KİLİTLİ [EVAL GATE]: Canlı ağırlıklar asla otomatik değişmez. İhraç edilen DPO çiftleri çevrimdışı eğitilir (Colab T4 Unsloth) ve benchmark.py kapısını geçmeden onaylanmaz.';
      }
    });
  }
  window.addEventListener('langchange', syncUI);

  function draw(now) {
    const t = now / 1000;
    lockShake = Math.max(0, lockShake - 0.06);
    const heat = Math.max(0, Math.min(1, (temp - 0.2) / 1.25));
    const list = activeCases();
    const cur = list[caseIdx % list.length];
    const isCalm = temp < 0.7;
    const isKnown = !isCalm && cur.verdict === 'KNOWN';
    const isNoise = !isCalm && cur.verdict === 'NOISE';

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        buf[y * W + x] = (x % 16 === 0 || y % 16 === 0) ? C.bg2 : C.bg;
      }
    }

    const cx = Math.floor(W / 2) + Math.round(Math.sin(lockShake * 28) * lockShake * 3);
    const cy = Math.floor(H / 2);
    const R = 52;

    for (let a = -R; a <= R; a++) {
      for (let b = -R; b <= R; b++) {
        const d = Math.hypot(a, b);
        if (d > R) continue;
        if (d > R - 4) {
          set(cx + a, cy + b, ((a + b) & 3) === 0 ? (!isCalm ? C.hot : C.steel2) : C.steel);
        } else if (d > R - 9) {
          set(cx + a, cy + b, C.bg);
        } else {
          const ang = Math.atan2(b, a);
          const speed = 1.6 + heat * 6.5;
          const turb = Math.sin(ang * (3 + Math.round(heat * 4)) + t * speed) * (0.1 + heat * 0.35);
          const wave = 0.52 + 0.38 * Math.sin(d * (0.22 + heat * 0.14) - t * speed + turb * 4);
          const v = Math.max(0, Math.min(1, (1 - d / (R - 8)) * (0.45 + 0.65 * heat) * wave + 0.1));
          const pal = (isCalm || isKnown || isNoise) ? C.calm : C.ember;
          set(cx + a, cy + b, tone(pal, isNoise ? v * 0.45 : v, cx + a, cy + b));
        }
      }
    }

    const sparkCount = Math.round(heat * 28);
    for (let i = 0; i < sparkCount; i++) {
      const a = t * (0.8 + hash(i) * (1.2 + heat * 2)) + i * 2.1;
      const rad = R + 4 + hash(i + 11) * 18;
      const sx = cx + Math.cos(a) * rad;
      const sy = cy + Math.sin(a) * rad;
      set(sx, sy, i % 3 === 0 ? C.ink : C.hot2);
    }

    ctx.putImageData(img, 0, 0);
  }

  function loop(now) {
    draw(now);
    if (!reduce) requestAnimationFrame(loop);
  }

  syncUI();
  if (reduce) draw(performance.now());
  else requestAnimationFrame(loop);
})();
