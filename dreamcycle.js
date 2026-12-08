/* dreamcycle · Yatay Kanıt İstasyonu (Sıfır metafor · 100 farklı sayıda sağlama)
   Orijinal 160x160 şeffaf çekirdek (1.10->1.45 yumuşak dönen beyaz kar girişi),
   kutupsuz yay-fizikli 100-nokta eğrisi, 4x4 Bayer hata taraması, dt-normalize 60/120Hz,
   IntersectionObserver + prefers-reduced-motion + tam TR/EN desteği. */
(() => {
  'use strict';
  const sec = document.getElementById('uyku');
  const winEl = sec ? sec.querySelector('.dc-win') : null;
  const coreCv = document.getElementById('dream-canvas');
  const plotCv = document.getElementById('dc-plot');
  const rootWrapEl = document.getElementById('dc-root-wrap');
  const rootCv = document.getElementById('dc-root-cv');
  const rootCtx = rootCv ? rootCv.getContext('2d') : null;
  if (!sec || !coreCv || !plotCv) return;
  const coreCtx = coreCv.getContext('2d');
  const plotCtx = plotCv.getContext('2d');
  if (!coreCtx || !plotCtx) return;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CW = coreCv.width, CH = coreCv.height; // 160x160
  const PW = plotCv.width, PH = plotCv.height; // 360x176

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const PX = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255);
  };
  const C = {
    bg: PX('#0b0907'), bg2: PX('#15110e'), steel: PX('#2d2722'), steel2: PX('#463e36'),
    ink: PX('#f6f5f1'), ink2: PX('#cecdc9'), mute: PX('#8d8a83'),
    hot: PX('#ed670f'), hot2: PX('#ffa43b'), ok: PX('#9cd47b'),
    ember: ['#0b0907', '#3b2417', '#7a2f08', '#ed670f', '#ffa43b', '#f6f5f1'].map(PX),
    calm: ['#0b0907', '#1d1916', '#3b352f', '#8d8a83', '#cecdc9', '#f6f5f1'].map(PX),
  };
  const tone = (pal, v, x, y) => {
    const n = pal.length - 1, l = Math.max(0, Math.min(1, v)) * n, b = Math.floor(l);
    return b >= n ? pal[n] : (l - b > B4[(y & 3) * 4 + (x & 3)] ? pal[b + 1] : pal[b]);
  };
  const hash = (n) => {
    let h = Math.imul(n | 0, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  // Tüm eğriler x ∈ [0.28, 3.72] aralığında matematiksel olarak %100 doğru ve kutupsuzdur
  const BANDS = [
    {
      id: 'day', max: 48, tick: 25, verdict: 'known',
      trRegime: 'GÜNDÜZ · SAKİN', enRegime: 'DAY · CALM',
      items: [
        { eq: 'sin²(x) + cos²(x) = 1', trSym: 'SymPy 1.14.0: SOL − SAĞ = 0 (100/100 eşit)', enSym: 'SymPy 1.14.0: LHS − RHS = 0 (100/100 match)', fnL: (x) => Math.sin(x) ** 2 + Math.cos(x) ** 2, fnR: () => 1, yMin: 0, yMax: 2 },
        { eq: '(x − 1)(x + 1) = x² − 1', trSym: 'SymPy 1.14.0: expand(SOL − SAĞ) = 0 (tam özdeşlik)', enSym: 'SymPy 1.14.0: expand(LHS − RHS) = 0 (exact identity)', fnL: (x) => (x - 1) * (x + 1), fnR: (x) => x * x - 1, yMin: -2, yMax: 14 },
        { eq: 'd/dx(x³ + 2x) = 3x² + 2', trSym: 'SymPy 1.14.0: diff − SAĞ = 0 (DOĞRU)', enSym: 'SymPy 1.14.0: diff − RHS = 0 (EXACT)', fnL: (x) => 3 * x * x + 2, fnR: (x) => 3 * x * x + 2, yMin: 0, yMax: 45 },
        { eq: 'e^(ln(x + 1)) = x + 1', trSym: 'SymPy 1.14.0: simplify(SOL − SAĞ) = 0 (DOĞRU)', enSym: 'SymPy 1.14.0: simplify(LHS − RHS) = 0 (EXACT)', fnL: (x) => Math.exp(Math.log(x + 1)), fnR: (x) => x + 1, yMin: 0, yMax: 5.5 },
      ],
    },
    {
      id: 'mid', max: 95, tick: 75, verdict: 'dpo',
      trRegime: 'SINIRDA · İNCE SAPMA', enRegime: 'BORDERLINE · DRIFT',
      items: [
        { eq: 'ln(x + 2) = ln(x) + ln(2)', trSym: 'SymPy 1.14.0: ln(x+2) − ln(2x) ≠ 0', enSym: 'SymPy 1.14.0: ln(x+2) − ln(2x) ≠ 0', rej: 'ln(x + 2) = ln(x) + ln(2)', chs: 'ln(2x) = ln(x) + ln(2)', fnL: (x) => Math.log(x + 2), fnR: (x) => Math.log(x) + Math.log(2), yMin: -0.7, yMax: 2.3 },
        { eq: 'sin(2x) = 2 · sin(x)', trSym: 'SymPy 1.14.0: 2sin(x)(cos(x) − 1) ≠ 0', enSym: 'SymPy 1.14.0: 2sin(x)(cos(x) − 1) ≠ 0', rej: 'sin(2x) = 2·sin(x)', chs: 'sin(2x) = 2·sin(x)·cos(x)', fnL: (x) => Math.sin(2 * x), fnR: (x) => 2 * Math.sin(x), yMin: -2.4, yMax: 2.4 },
        { eq: '√(x² + 4) = x + 2', trSym: 'SymPy 1.14.0: √(x²+4) − (x+2) ≠ 0', enSym: 'SymPy 1.14.0: √(x²+4) − (x+2) ≠ 0', rej: '√(x² + 4) = x + 2', chs: '√(x² + 4) ≠ x + 2  (x > 0)', fnL: (x) => Math.sqrt(x * x + 4), fnR: (x) => x + 2, yMin: 1.5, yMax: 6.2 },
        { eq: '1 / (x + 1) = 1/x + 1', trSym: 'SymPy 1.14.0: 1/(x+1) − (1/x + 1) ≠ 0', enSym: 'SymPy 1.14.0: 1/(x+1) − (1/x + 1) ≠ 0', rej: '1 / (x + 1) = 1/x + 1', chs: '1 / (x + 1) ≠ 1/x + 1', fnL: (x) => 1 / (x + 1), fnR: (x) => 1 / x + 1, yMin: 0, yMax: 4.8 },
      ],
    },
    {
      id: 'night', max: 132, tick: 120, verdict: 'dpo',
      trRegime: 'GECE · HALÜSİNASYON', enRegime: 'NIGHT · HALLUCINATION',
      items: [
        { eq: '(x + 1)² = x² + 1', trSym: 'SymPy 1.14.0: simplify(SOL − SAĞ) = 2x ≠ 0', enSym: 'SymPy 1.14.0: simplify(LHS − RHS) = 2x ≠ 0', rej: '(x + 1)² = x² + 1', chs: '(x + 1)² = x² + 2x + 1', fnL: (x) => (x + 1) ** 2, fnR: (x) => x * x + 1, yMin: 0, yMax: 23 },
        { eq: '(x + 1)³ = x³ + 1', trSym: 'SymPy 1.14.0: 3x² + 3x ≠ 0', enSym: 'SymPy 1.14.0: 3x² + 3x ≠ 0', rej: '(x + 1)³ = x³ + 1', chs: '(x + 1)³ = x³ + 3x² + 3x + 1', fnL: (x) => (x + 1) ** 3, fnR: (x) => x ** 3 + 1, yMin: 0, yMax: 105 },
        { eq: 'cos(x + 1) = cos(x) + cos(1)', trSym: 'SymPy 1.14.0: cos(x+1) − cos(x) − cos(1) ≠ 0', enSym: 'SymPy 1.14.0: cos(x+1) − cos(x) − cos(1) ≠ 0', rej: 'cos(x + 1) = cos(x) + cos(1)', chs: 'cos(x + 1) = cos(x)cos(1) − sin(x)sin(1)', fnL: (x) => Math.cos(x + 1), fnR: (x) => Math.cos(x) + Math.cos(1), yMin: -1.4, yMax: 1.9 },
        { eq: '2^(x + 1) = 2^x + 1', trSym: 'SymPy 1.14.0: 2^x − 1 ≠ 0', enSym: 'SymPy 1.14.0: 2^x − 1 ≠ 0', rej: '2^(x + 1) = 2^x + 1', chs: '2^(x + 1) = 2 · 2^x', fnL: (x) => Math.pow(2, x + 1), fnR: (x) => Math.pow(2, x) + 1, yMin: 0, yMax: 27 },
      ],
    },
    {
      id: 'noise', max: 200, tick: 145, verdict: 'noise',
      trRegime: 'AŞIRI · GÜRÜLTÜ', enRegime: 'EXTREME · NOISE',
      items: [
        { eq: 'x / 0 = ∞_approx + NaN?', trSym: 'parse_expr: beyaz liste reddetti (GÜRÜLTÜ)', enSym: 'parse_expr: allowlist rejected (NOISE)', noise: true },
        { eq: 'Σ_? (null_tok) == True', trSym: 'parse_expr: geçersiz sözdizimi (GÜRÜLTÜ)', enSym: 'parse_expr: invalid syntax (NOISE)', noise: true },
        { eq: '∫ dx / 0 → 42.0_fast', trSym: 'parse_expr: tanımsız ifade (GÜRÜLTÜ)', enSym: 'parse_expr: undefined expression (NOISE)', noise: true },
        { eq: 'log(−x²) ≡ 1 / False', trSym: 'parse_expr: tanım kümesi dışı (GÜRÜLTÜ)', enSym: 'parse_expr: domain error (NOISE)', noise: true },
      ],
    },
  ];

  // RTX 4050 Code Arena (BlossomsAI/Qwen2.5-Coder-7B-Instruct-Uncensored · Best-of-4 · 3s sandbox)
  // Sıcaklık bandına göre değişen 4×4 = 16 görev ve her birinde özgün 4×6 hata geometrisi
  const CODE_BANDS = [
    {
      id: 'day', max: 48, tick: 25, verdict: 'known',
      trRegime: 'GÜNDÜZ · 4/4 PASS', enRegime: 'DAY · 4/4 PASS',
      items: [
        {
          eq: 'is_palindrome(s)',
          trSym: '3s Sandbox: 4/4 aday 6/6 PASS → atlandı (0 çöp satır)',
          enSym: '3s Sandbox: 4/4 candidates 6/6 PASS → skipped (0 garbage)',
          trProbe: '4/4 PASS · model zaten biliyor · DPO yazılmadı',
          enProbe: '4/4 PASS · model already solves it · no DPO written',
          matrix: [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]],
        },
        {
          eq: 'reverse_words(sentence)',
          trSym: '3s Sandbox: tüm adaylar 6/6 geçti → çelişki yok, atlandı',
          enSym: '3s Sandbox: all 4 passed 6/6 → no contrast, skipped',
          trProbe: '4/4 PASS · tekdüze düşük sıcaklık · DPO gerekmiyor',
          enProbe: '4/4 PASS · deterministic low temp · no DPO needed',
          matrix: [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]],
        },
        {
          eq: 'two_sum_sorted(arr, k)',
          trSym: '3s Sandbox: 4/4 aday iki işaretçiyle geçti → atlandı',
          enSym: '3s Sandbox: 4/4 passed with two pointers → skipped',
          trProbe: '4/4 PASS · bilinen desen · yeni DPO çifti üretilmedi',
          enProbe: '4/4 PASS · known pattern · no DPO pair exported',
          matrix: [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]],
        },
        {
          eq: 'flatten_once(nested)',
          trSym: '3s Sandbox: 4/4 aday boş/tekil listelerde geçti → atlandı',
          enSym: '3s Sandbox: 4/4 passed empty/single lists → skipped',
          trProbe: '4/4 PASS · 0 hata · eğitim havuzuna eklenmedi',
          enProbe: '4/4 PASS · 0 faults · not added to training pool',
          matrix: [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]],
        },
      ],
    },
    {
      id: 'mid', max: 95, tick: 75, verdict: 'dpo',
      trRegime: 'SINIRDA · İNCE UÇ-DURUM', enRegime: 'BORDERLINE · EDGE CASES',
      items: [
        {
          eq: 'binary_search_first(arr, x)',
          trSym: '3s Sandbox: 2 PASS + 2 FAIL → 1 on-policy DPO çifti',
          enSym: '3s Sandbox: 2 PASS + 2 FAIL → 1 on-policy DPO pair',
          trProbe: 'FAIL T4: binary_search_first([1,2,2,2,3], 2) → 2 != 1',
          enProbe: 'FAIL T4: binary_search_first([1,2,2,2,3], 2) → 2 != 1',
          rej: 'if arr[mid] == x: return mid',
          chs: 'if arr[mid] < x: l = mid + 1 else: r = mid',
          matrix: [[1, 1, 1, 0, 1, 0], [1, 1, 1, 1, 1, 1], [1, 1, 0, 1, 1, 1], [1, 1, 1, 1, 1, 1]],
        },
        {
          eq: 'merge_intervals(iv)',
          trSym: '3s Sandbox: sırasız girdi hatası yakalandı → DPO çifti',
          enSym: '3s Sandbox: unsorted input fault caught → DPO pair',
          trProbe: 'FAIL T2: merge_intervals([[5,6],[1,3]]) → sort() eksik',
          enProbe: 'FAIL T2: merge_intervals([[5,6],[1,3]]) → missing sort()',
          trRej: 'res = [iv[0]]  # iv.sort() unutuldu',
          enRej: 'res = [iv[0]]  # missing iv.sort()',
          trChs: 'iv.sort(); res = [list(iv[0])]',
          enChs: 'iv.sort(); res = [list(iv[0])]',
          matrix: [[1, 1, 1, 1, 1, 1], [1, 0, 1, 1, 0, 1], [1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1]],
        },
        {
          eq: 'longest_unique_sub(s)',
          trSym: '3s Sandbox: sol işaretçi geri sıçradı → DPO çifti',
          enSym: '3s Sandbox: left pointer stepped back → DPO pair',
          trProbe: 'FAIL T5: longest_unique_sub("abba") → 3 != 2',
          enProbe: 'FAIL T5: longest_unique_sub("abba") → 3 != 2',
          rej: 'left = seen[ch] + 1',
          chs: 'left = max(left, seen[ch] + 1)',
          matrix: [[1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 0, 1]],
        },
        {
          eq: 'clamp_median(nums)',
          trSym: '3s Sandbox: çift uzunlukta ortalama kırıldı → DPO çifti',
          enSym: '3s Sandbox: even-length average broken → DPO pair',
          trProbe: 'FAIL T6: clamp_median([1,2,3,4]) → 3 != 2.5',
          enProbe: 'FAIL T6: clamp_median([1,2,3,4]) → 3 != 2.5',
          trRej: 'return nums[n // 2]  # çift uzunluk yok',
          enRej: 'return nums[n // 2]  # misses even n',
          trChs: 'return (nums[m-1] + nums[m]) / 2',
          enChs: 'return (nums[m-1] + nums[m]) / 2',
          matrix: [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0], [1, 0, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1]],
        },
      ],
    },
    {
      id: 'night', max: 132, tick: 120, verdict: 'dpo',
      trRegime: 'GECE · KARIŞIK ÇIKTI', enRegime: 'NIGHT · MIXED OUTPUT',
      items: [
        {
          eq: 'lru_cache_evict(cache, key)',
          trSym: '3s Sandbox: 1 PASS + 3 FAIL (pass@4 kurtardı!) → DPO',
          enSym: '3s Sandbox: 1 PASS + 3 FAIL (saved by pass@4!) → DPO',
          trProbe: 'FAIL T2: popitem(last=True) en yeniyi sildi (en eski gerek)',
          enProbe: 'FAIL T2: popitem(last=True) evicted newest (expected LRU)',
          trRej: 'cache.popitem(last=True)',
          enRej: 'cache.popitem(last=True)',
          trChs: 'cache.popitem(last=False)  # en eski',
          enChs: 'cache.popitem(last=False)  # least recent',
          matrix: [[1, 0, 1, 0, 1, 0], [1, 0, 0, 1, 0, 0], [1, 1, 0, 0, 1, 0], [1, 1, 1, 1, 1, 1]],
        },
        {
          eq: 'top_k_frequent(nums, k)',
          trSym: '3s Sandbox: 1/4 aday eşitlik kırılımını geçti → DPO',
          enSym: '3s Sandbox: 1/4 passed tie-break order → DPO',
          trProbe: 'FAIL T4: eşit frekansta deterministik sıralama bozuk',
          enProbe: 'FAIL T4: non-deterministic tie-break on equal counts',
          rej: 'sorted(cnt, key=cnt.get)[:k]',
          chs: 'sorted(cnt, key=lambda x: (-cnt[x], x))[:k]',
          matrix: [[1, 1, 1, 1, 1, 1], [0, 1, 0, 0, 1, 0], [1, 1, 0, 0, 0, 1], [1, 0, 1, 0, 0, 0]],
        },
        {
          eq: 'parse_semver(ver)',
          trSym: '3s Sandbox: ön-ek & metin karşılaştırması kırıldı → DPO',
          enSym: '3s Sandbox: string compare failed "1.10" < "1.2" → DPO',
          trProbe: 'FAIL T3: "1.10.0" > "1.2.0" string sıralamada başarısız',
          enProbe: 'FAIL T3: "1.10.0" > "1.2.0" failed string comparison',
          rej: 'return tuple(ver.split("."))',
          chs: 'return tuple(int(p) for p in ver.split("."))',
          matrix: [[1, 0, 0, 1, 0, 0], [1, 1, 0, 0, 0, 1], [1, 1, 1, 1, 1, 1], [0, 0, 1, 0, 1, 0]],
        },
        {
          eq: 'spiral_order(matrix)',
          trSym: '3s Sandbox: 1×N ve N×1 matriste çift gezinti → DPO',
          enSym: '3s Sandbox: double-visit on 1×N & N×1 matrices → DPO',
          trProbe: 'FAIL T5: [[1,2,3]] tek satırda sondan geri döndü',
          enProbe: 'FAIL T5: [[1,2,3]] walked back on single-row input',
          trRej: 'res += mat[bot][::-1]  # top<=bot yok',
          enRej: 'res += mat[bot][::-1]  # no top<=bot',
          trChs: 'if top <= bot: res += mat[bot][::-1]',
          enChs: 'if top <= bot: res += mat[bot][::-1]',
          matrix: [[0, 1, 1, 0, 0, 1], [1, 1, 1, 1, 1, 1], [1, 0, 0, 1, 0, 0], [1, 1, 0, 0, 0, 0]],
        },
      ],
    },
    {
      id: 'noise', max: 200, tick: 145, verdict: 'noise',
      trRegime: 'AŞIRI · 0/4 ÇÖP', enRegime: 'EXTREME · 0/4 DROP',
      items: [
        {
          eq: 'regex_backtrack(pattern, s)',
          trSym: '3s Sandbox: 0/4 PASS (3s timeout) → elendi, sentetik yok',
          enSym: '3s Sandbox: 0/4 PASS (3s timeout) → discarded, no synthetic',
          trProbe: 'SIGKILL · 3s hard timeout (0/4 aday geçti · 0 çöp)',
          enProbe: 'SIGKILL · 3s hard timeout (0/4 passed · 0 garbage)',
          matrix: [[1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]],
        },
        {
          eq: 'quickselect_kth(arr, k)',
          trSym: '3s Sandbox: 0/4 PASS (RecursionError / sonsuz pivot) → elendi',
          enSym: '3s Sandbox: 0/4 PASS (RecursionError / infinite pivot) → dropped',
          trProbe: 'RecursionError · pivot bölünmedi (0/4 PASS · elendi)',
          enProbe: 'RecursionError · pivot stuck (0/4 PASS · discarded)',
          matrix: [[0, 0, 1, 0, 0, 0], [1, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0]],
        },
        {
          eq: 'dijkstra_shortest(g, src)',
          trSym: '3s Sandbox: 0/4 PASS (NameError / eksik import) → elendi',
          enSym: '3s Sandbox: 0/4 PASS (NameError / missing import) → dropped',
          trProbe: 'NameError: heapq tanımsız · sentetik tamir yasak',
          enProbe: 'NameError: heapq undefined · no synthetic patching',
          matrix: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0]],
        },
        {
          eq: 'eval_rpn(tokens)',
          trSym: '3s Sandbox: 0/4 PASS (ZeroDivision / SyntaxError) → elendi',
          enSym: '3s Sandbox: 0/4 PASS (ZeroDivision / SyntaxError) → dropped',
          trProbe: 'SyntaxError & ZeroDivisionError · 0/4 aday → atıldı',
          enProbe: 'SyntaxError & ZeroDivisionError · 0/4 → discarded',
          matrix: [[1, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0]],
        },
      ],
    },
  ];

  // DOM referansları
  const domMathBtn = document.getElementById('dc-dom-math');
  const domCodeBtn = document.getElementById('dc-dom-code');
  const plotTitleEl = document.getElementById('dc-plot-title');
  const legendEl = document.getElementById('dc-legend');
  const probeKEl = document.getElementById('dc-probe-k');
  const metaEl = document.getElementById('dc-meta');
  const regimeEl = document.getElementById('dc-regime');
  const tvalEl = document.getElementById('dc-tval');
  const sliderWrapEl = document.getElementById('dc-slider-wrap');
  const dragHintEl = document.getElementById('dc-drag-hint');
  const sliderEl = document.getElementById('dc-slider');
  const ticksEl = document.getElementById('dc-ticks');
  const qcntEl = document.getElementById('dc-qcnt');
  const nextBtn = document.getElementById('dc-next');
  const pboxEl = document.getElementById('dc-pbox');
  const pkEl = document.getElementById('dc-pk');
  const peqEl = document.getElementById('dc-peq');
  const stampEl = document.getElementById('dc-stamp');
  const auditBtn = document.getElementById('dc-audit');
  const alblEl = document.getElementById('dc-albl');
  const astatEl = document.getElementById('dc-astat');
  const proofEl = document.getElementById('dc-proof');
  const dpoEl = document.getElementById('dc-dpo');
  const rejEl = document.getElementById('dc-rej');
  const chsEl = document.getElementById('dc-chs');
  const probeEl = document.getElementById('dc-probe');
  const lockBtn = document.getElementById('dc-lock');
  const lockMsgEl = document.getElementById('dc-lock-msg');

  const isEN = () => (window.i18n && window.i18n.lang === 'en') || document.documentElement.lang === 'en';
  const getBand = () => {
    const list = domain === 'code' ? CODE_BANDS : BANDS;
    return list.find((b) => tempVal <= b.max) || list[3];
  };
  const getItem = () => getBand().items[qIdx % getBand().items.length];
  const getVerdict = () => getBand().verdict;

  let domain = 'math'; // 'math' | 'code'
  let tempVal = 120;
  let lastBandId = 'night';
  let qIdx = 0;
  let audited = false;
  let scanning = false;
  let scanStart = 0;
  let auditTimer = null;
  let lockShake = 0;
  let curHeat = 0.8;
  let curOverload = 0.24;
  let emberMix = 1; // 0 = serin kül (calm) <-> 1 = sıcak kor (ember) dönen spiral geçişi
  let corePhase = 0;
  let snowPhase = 0;
  let sparkPhase = 0;
  let noiseMix = 0;
  let morphT0 = 0;
  let hoverNormX = null;
  let hoverRow = -1;
  let hoverCol = -1;
  let lastProbeTxt = '';
  let lastProbeCls = '';
  let inView = true;
  let rafId = 0;
  let lastNow = performance.now();

  const sampleOrder = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => hash(a * 41) - hash(b * 41));
  const curYL = new Float32Array(100).fill(PH / 2);
  const curYR = new Float32Array(100).fill(PH / 2);
  const velYL = new Float32Array(100);
  const velYR = new Float32Array(100);
  const plotSparks = Array.from({ length: 36 }, (_, i) => ({
    x: 10 + hash(i * 7) * (PW - 20),
    y: 10 + hash(i * 13) * (PH - 20),
    vx: (hash(i * 23) - 0.5) * 14,
    vy: 14 + hash(i * 19) * 28,
  }));

  const coreBuf = new Uint32Array(CW * CH);
  const coreImg = new ImageData(new Uint8ClampedArray(coreBuf.buffer), CW, CH);
  const plotBuf = new Uint32Array(PW * PH);
  const plotImg = new ImageData(new Uint8ClampedArray(plotBuf.buffer), PW, PH);
  const RW = rootCv ? rootCv.width : 320;
  const RH = rootCv ? rootCv.height : 72;
  const rootBuf = rootCtx ? new Uint32Array(RW * RH) : null;
  const rootImg = rootCtx ? new ImageData(new Uint8ClampedArray(rootBuf.buffer), RW, RH) : null;
  let rootInView = false;
  let secInView = true;
  let growP = reduce ? 1 : 0;
  let winRooted = false;

  function kickMorph() {
    morphT0 = performance.now();
    if (reduce) return;
    for (let i = 0; i < 100; i++) {
      const dir = (i % 2 === 0 ? 1 : -1) * (1.2 + hash(i * 31) * 1.8);
      velYL[i] += dir;
      velYR[i] -= dir;
    }
  }

  function syncSliderPos() {
    if (!sliderWrapEl) return;
    const min = sliderEl ? Number(sliderEl.min) || 20 : 20;
    const max = sliderEl ? Number(sliderEl.max) || 145 : 145;
    const r = Math.max(0, Math.min(1, (tempVal - min) / (max - min)));
    sliderWrapEl.style.setProperty('--p', `${(r * 100).toFixed(2)}%`);
    sliderWrapEl.style.setProperty('--p-num', r.toFixed(4));
  }

  function markSliderPlayed() {
    if (sliderWrapEl) sliderWrapEl.classList.remove('is-unplayed');
  }

  function updateTicks(b) {
    if (!ticksEl) return;
    ticksEl.querySelectorAll('.dc-tick').forEach((btn) => {
      btn.classList.toggle('is-on', Number(btn.dataset.temp) === b.tick);
    });
  }

  function syncUI(kick) {
    clearTimeout(auditTimer);
    auditTimer = null;
    audited = false;
    scanning = false;
    if (kick) kickMorph();

    const en = isEN();
    const isCode = domain === 'code';
    const b = getBand();
    const it = getItem();
    const v = getVerdict();
    const tv = (tempVal / 100).toFixed(2);
    const totalQ = b.items.length;

    if (domMathBtn) { domMathBtn.classList.toggle('is-on', !isCode); domMathBtn.setAttribute('aria-selected', String(!isCode)); }
    if (domCodeBtn) { domCodeBtn.classList.toggle('is-on', isCode); domCodeBtn.setAttribute('aria-selected', String(isCode)); }
    if (sliderEl) sliderEl.value = String(tempVal);
    syncSliderPos();
    if (dragHintEl) dragHintEl.textContent = en ? 'DRAG' : 'SÜRÜKLE';
    if (tvalEl) tvalEl.textContent = tv;
    if (metaEl) metaEl.textContent = en ? `TEMP ${tv} · AWAITING AUDIT` : `TEMP ${tv} · DENETİM BEKLİYOR`;
    if (regimeEl) {
      regimeEl.textContent = en ? b.enRegime : b.trRegime;
      regimeEl.className = 'dc-pill ' + (v === 'known' ? 'is-ok' : v === 'dpo' ? 'is-hot' : '');
    }
    updateTicks(b);
    if (qcntEl) qcntEl.textContent = isCode
      ? (en ? `TASK ${(qIdx % totalQ) + 1} / ${totalQ}` : `GÖREV ${(qIdx % totalQ) + 1} / ${totalQ}`)
      : (en ? `CLAIM ${(qIdx % totalQ) + 1} / ${totalQ}` : `SORU ${(qIdx % totalQ) + 1} / ${totalQ}`);
    if (pkEl) pkEl.textContent = isCode ? (en ? 'PYTHON TASK (4 CANDIDATES)' : 'PYTHON GÖREVİ (4 ADAY)') : (en ? 'MODEL CLAIM' : 'MODELİN İDDİASI');
    if (peqEl) peqEl.textContent = it.eq;
    if (pboxEl) pboxEl.className = 'dc-paper';
    if (stampEl) stampEl.className = 'dc-stamp';
    if (auditBtn) {
      auditBtn.classList.remove('is-scanning');
      auditBtn.style.setProperty('--prog', '0%');
    }
    if (alblEl) alblEl.textContent = isCode
      ? (en ? '▶ Run 3s Unit Tests' : '▶ 3s Birim Testlerini Koştur')
      : (en ? '▶ Audit with Pure Code' : '▶ Saf Kodla Denetle');
    if (astatEl) astatEl.textContent = isCode ? (en ? '4×6 TESTS' : '4×6 TEST') : (en ? '100 CHECKS' : '100 SAĞLAMA');
    if (proofEl) proofEl.textContent = isCode
      ? (en ? 'Awaiting 3s air-gapped Python subprocess unit tests.' : 'İnternetsiz 3 sn Python birim testleri bekleniyor.')
      : (en ? 'Awaiting SymPy 1.14.0 + 100-value cross-check.' : 'SymPy 1.14.0 + 100 farklı sayıda sağlama bekleniyor.');
    if (plotTitleEl) plotTitleEl.textContent = isCode
      ? (en ? 'BEST-OF-4 · 4 CANDIDATES × 6 UNIT TESTS' : 'BEST-OF-4 · 4 ADAY × 6 BİRİM TESTİ')
      : (en ? '100-VALUE CROSS-CHECK (LHS vs RHS)' : '100 FARKLI SAYIDA SAĞLAMA (SOL vs SAĞ)');
    if (legendEl) legendEl.innerHTML = isCode
      ? `<em style="color:var(--dc-ok)">━━ PASS</em> · <em class="lg-r">▞▚ FAIL</em>`
      : (en ? '<em class="lg-l">— LHS</em> · <em class="lg-r">— RHS (MODEL)</em>' : '<em class="lg-l">— SOL</em> · <em class="lg-r">— SAĞ (MODEL)</em>');
    if (probeKEl) probeKEl.textContent = isCode ? (en ? 'UNIT TEST LOG' : 'BİRİM TEST GÜNLÜĞÜ') : (en ? 'HOVER TO PICK x' : 'FAREYLE x SEÇ');
    if (dpoEl) dpoEl.hidden = true;
    lastProbeTxt = '';
    if (reduce) renderFrame(performance.now(), 0.016);
  }

  function applyAuditResult() {
    const en = isEN();
    const isCode = domain === 'code';
    const it = getItem();
    const v = getVerdict();
    const tv = (tempVal / 100).toFixed(2);

    scanning = false;
    audited = true;
    if (auditBtn) {
      auditBtn.classList.remove('is-scanning');
      auditBtn.style.setProperty('--prog', '0%');
    }
    if (alblEl) alblEl.textContent = isCode
      ? (en ? '▶ Re-run Unit Tests' : '▶ Testleri Tekrar Koştur')
      : (en ? '▶ Audit Again' : '▶ Tekrar Denetle');
    if (astatEl) astatEl.textContent = isCode ? (en ? '24 / 24 DONE' : '24 / 24 TAMAM') : (en ? '100 / 100 DONE' : '100 / 100 TAMAM');
    if (pkEl) pkEl.textContent = en ? 'PURE CODE VERDICT' : 'SAF KOD KARARI';
    if (proofEl) proofEl.textContent = en ? it.enSym : it.trSym;

    const stampTxt = v === 'known'
      ? (isCode ? (en ? '4/4 SKIP' : '4/4 ATLA') : (en ? 'EXACT' : 'DOĞRU'))
      : v === 'dpo'
        ? (en ? 'ERROR → DPO' : 'HATA → DPO')
        : (isCode ? (en ? '0/4 DROP' : '0/4 ELEN') : (en ? 'NOISE' : 'GÜRÜLTÜ'));

    if (metaEl) metaEl.textContent = `TEMP ${tv} · ${stampTxt}`;
    if (pboxEl) pboxEl.className = 'dc-paper ' + (v === 'known' ? 'is-ok' : v === 'dpo' ? 'is-dpo' : 'is-noise');
    if (stampEl) {
      stampEl.textContent = stampTxt;
      stampEl.className = 'dc-stamp is-show ' + (v === 'known' ? 'is-ok' : v === 'noise' ? 'is-noise' : '');
    }
    if (v === 'dpo' && dpoEl && rejEl && chsEl) {
      dpoEl.hidden = false;
      rejEl.textContent = 'rejected: ' + (en ? (it.enRej || it.rej) : (it.trRej || it.rej));
      chsEl.textContent = 'chosen:   ' + (en ? (it.enChs || it.chs) : (it.trChs || it.chs));
    } else if (dpoEl) {
      dpoEl.hidden = true;
    }
    if (reduce) renderFrame(performance.now(), 0.016);
  }

  function runAudit() {
    if (scanning) return;
    clearTimeout(auditTimer);
    if (reduce) {
      applyAuditResult();
      return;
    }
    const en = isEN();
    const isCode = domain === 'code';
    const tv = (tempVal / 100).toFixed(2);
    audited = false;
    scanning = true;
    scanStart = performance.now();
    if (auditBtn) auditBtn.classList.add('is-scanning');
    if (alblEl) alblEl.textContent = isCode
      ? (en ? '⋯ RUNNING 24 UNIT TESTS' : '⋯ 24 BİRİM TESTİ KOŞUYOR')
      : (en ? '⋯ TESTING 100 VALUES' : '⋯ 100 SAYI TEST EDİLİYOR');
    if (metaEl) metaEl.textContent = isCode
      ? (en ? `TEMP ${tv} · 3s SANDBOX` : `TEMP ${tv} · 3s SANDBOX`)
      : (en ? `TEMP ${tv} · AUDITING` : `TEMP ${tv} · 100 SAYIDA SAĞLAMA`);
    auditTimer = setTimeout(applyAuditResult, 540);
  }

  // Olaylar
  if (sliderEl) {
    sliderEl.addEventListener('pointerdown', markSliderPlayed, { once: true });
    sliderEl.addEventListener('keydown', markSliderPlayed, { once: true });
    sliderEl.addEventListener('input', (e) => {
      markSliderPlayed();
      tempVal = Number(e.target.value);
      syncSliderPos();
      const b = getBand();
      if (b.id !== lastBandId) {
        lastBandId = b.id;
        qIdx = 0;
        syncUI(true);
      } else {
        lastBandId = b.id;
        clearTimeout(auditTimer);
        auditTimer = null;
        const wasScanning = scanning;
        scanning = false;
        if (auditBtn) { auditBtn.classList.remove('is-scanning'); auditBtn.style.setProperty('--prog', '0%'); }
        if (wasScanning) {
          const en = isEN();
          const isCode = domain === 'code';
          if (alblEl) alblEl.textContent = isCode
            ? (en ? '▶ Run 3s Unit Tests' : '▶ 3s Birim Testlerini Koştur')
            : (en ? '▶ Audit with Pure Code' : '▶ Saf Kodla Denetle');
          if (astatEl) astatEl.textContent = isCode ? (en ? '4×6 TESTS' : '4×6 TEST') : (en ? '100 CHECKS' : '100 SAĞLAMA');
        }
        const tv = (tempVal / 100).toFixed(2);
        if (tvalEl) tvalEl.textContent = tv;
        if (metaEl) metaEl.textContent = `TEMP ${tv} · ${audited ? (isEN() ? 'AUDITED' : 'DENETLENDİ') : (isEN() ? 'AWAITING AUDIT' : 'DENETİM BEKLİYOR')}`;
        updateTicks(b);
        if (reduce) renderFrame(performance.now(), 0.016);
      }
    });
  }

  if (ticksEl) {
    ticksEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.dc-tick');
      if (!btn) return;
      markSliderPlayed();
      tempVal = Number(btn.dataset.temp);
      syncSliderPos();
      lastBandId = getBand().id;
      qIdx = 0;
      syncUI(true);
    });
  }

  if (domMathBtn) {
    domMathBtn.addEventListener('click', () => {
      if (domain === 'math') return;
      domain = 'math';
      qIdx = 0;
      lastBandId = getBand().id;
      syncUI(true);
    });
  }
  if (domCodeBtn) {
    domCodeBtn.addEventListener('click', () => {
      if (domain === 'code') return;
      domain = 'code';
      qIdx = 0;
      lastBandId = getBand().id;
      syncUI(true);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      qIdx++;
      syncUI(true);
    });
  }

  if (auditBtn) auditBtn.addEventListener('click', runAudit);

  if (lockBtn) {
    lockBtn.addEventListener('click', () => {
      lockShake = 1;
      if (lockMsgEl) lockMsgEl.hidden = !lockMsgEl.hidden;
      if (reduce) renderFrame(performance.now(), 0.016);
    });
  }

  const setPointer = (e) => {
    const r = plotCv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    hoverNormX = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const ny = Math.max(0, Math.min(0.999, (e.clientY - r.top) / r.height));
    hoverRow = Math.floor(ny * 4);
    const px = hoverNormX * PW;
    hoverCol = px >= 32 ? Math.min(5, Math.floor((px - 32) / 52)) : -1;
    if (reduce) renderFrame(performance.now(), 0.016);
  };
  const clearPointer = () => {
    hoverNormX = null;
    hoverRow = -1;
    hoverCol = -1;
    if (reduce) renderFrame(performance.now(), 0.016);
  };
  plotCv.addEventListener('pointermove', setPointer);
  plotCv.addEventListener('pointerdown', setPointer);
  plotCv.addEventListener('pointerleave', clearPointer);
  plotCv.addEventListener('pointercancel', clearPointer);

  window.addEventListener('langchange', () => {
    const wasAudited = audited;
    syncUI(false);
    if (wasAudited) applyAuditResult();
  });

  // Çekirdek (orijinal 160x160 şeffaf + yumuşak kor tutuşma geçişi + 1.10->1.45 dönen iç kar)
  function drawCore(t, dt) {
    coreBuf.fill(0);
    const step60 = dt * 60;
    lockShake = Math.max(0, lockShake - 0.06 * step60);
    const temp = tempVal / 100;
    const targetHeat = Math.max(0, Math.min(1, (temp - 0.2) / 1.25));
    curHeat = reduce ? targetHeat : curHeat + (targetHeat - curHeat) * Math.min(1, 1 - Math.pow(0.91, step60));
    const heat = curHeat;
    const targetOv = Math.max(0, Math.min(1, (temp - 1.10) / 0.35));
    curOverload = reduce ? targetOv : curOverload + (targetOv - curOverload) * Math.min(1, 1 - Math.pow(0.945, step60));
    const ov = curOverload;
    const isCalm = temp < 0.7;
    const isKnown = audited && getVerdict() === 'known';
    const targetEmber = (isCalm || isKnown) ? 0 : 1;
    emberMix = reduce ? targetEmber : emberMix + (targetEmber - emberMix) * Math.min(1, 1 - Math.pow(0.92, step60));
    const em = emberMix;

    // Fazı t*hız yerine kare kare entegre et: hız düşerken geri/deli dönüş asla olmaz!
    const speed = 1.6 + heat * 6.5 + ov * 5.5 + (scanning ? 3.5 : 0);
    if (!reduce) {
      corePhase += dt * speed;
      snowPhase += dt * (1.2 + ov * 2.2);
      sparkPhase += dt * (1.0 + heat * 1.8 + ov * 3.0);
    }

    const tickId = reduce ? 0 : ((t * 26) | 0);
    const cx = 80 + (reduce ? 0 : Math.round(Math.sin(lockShake * 28) * lockShake * 3) + (ov > 0.06 ? Math.round((hash(tickId * 13) - 0.5) * 5 * ov) : 0));
    const cy = 80 + (reduce ? 0 : (ov > 0.06 ? Math.round((hash(tickId * 29) - 0.5) * 3.5 * ov) : 0));
    const R = 52;
    const set = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < CW && y < CH) coreBuf[y * CW + x] = col; };
    const snowReach = R * Math.min(1, ov * 1.25);

    for (let bY = -R - 4; bY <= R + 4; bY++) {
      const bandKey = ((bY + 80) >> 2) + tickId * 7;
      const rowShift = (!reduce && ov > 0.10 && hash(bandKey) < ov * 0.38) ? Math.round((hash(bandKey + 99) - 0.5) * 18 * ov) : 0;
      for (let a = -R - 4; a <= R + 4; a++) {
        const ang = Math.atan2(bY, a);
        const rWarp = (!reduce && ov > 0.05) ? Math.sin(ang * 9 + t * 17) * 3.0 * ov : 0;
        const d = Math.hypot(a, bY) + rWarp;
        if (d > R) continue;
        const px = cx + a + rowShift, py = cy + bY;

        if (ov > 0.03 && d < snowReach) {
          const localFade = Math.max(0, Math.min(1, (snowReach - d) / 14)) * ov;
          const rotA = ang + (reduce ? 0 : snowPhase);
          const rx = Math.round(Math.cos(rotA) * d), ry = Math.round(Math.sin(rotA) * d);
          const corrupt = hash((rx * 37 + ry * 101 + (tickId >> 1) * 17) | 0);
          if (corrupt < localFade * 0.22) continue;
          if (corrupt > 1 - localFade * 0.11) {
            set(px, py, corrupt > 1 - localFade * 0.065 ? C.ink : C.hot2);
            continue;
          }
        }

        // B · Dönen Spiral geçişi (serin kül <-> sıcak kor)
        const bayer = B4[((py & 3) * 4) + (px & 3)];
        const spiral = (((ang + Math.PI) / (Math.PI * 2)) + (d / R) * 0.6 + (reduce ? 0 : t * 0.45)) % 1;
        const localHot = Math.max(0, Math.min(1, em * 1.4 - spiral * 0.4));
        const useEmber = em >= 0.99 || (em > 0.01 && bayer < localHot);

        if (d > R - 4) {
          const ringHot = bayer < em;
          set(px, py, ((a + bY) & 3) === 0 ? (ringHot ? (ov > 0.55 && ((tickId + a) & 1) ? C.hot2 : C.hot) : C.steel2) : C.steel);
        } else if (d > R - 9) {
          set(px, py, C.bg);
        } else {
          const turb = Math.sin(ang * (3 + Math.round(heat * 4) + Math.round(ov * 4)) + corePhase) * (0.1 + heat * 0.35 + ov * 0.42);
          const wave = 0.52 + 0.38 * Math.sin(d * (0.22 + heat * 0.14 + ov * 0.16) - corePhase + turb * 4);
          const v = Math.max(0, Math.min(1, (1 - d / (R - 8)) * (0.45 + 0.65 * heat + ov * 0.22) * wave + 0.1));
          set(px, py, tone(useEmber ? C.ember : C.calm, v, px, py));
        }
      }
    }

    const sparkCount = reduce ? 0 : Math.round(heat * 28 + ov * 24) + (scanning ? 8 : 0);
    for (let i = 0; i < sparkCount; i++) {
      const a = sparkPhase * (0.55 + hash(i) * 1.15) + i * 2.1;
      const rad = R + 4 + hash(i + 11) * (18 + ov * 9);
      set(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, i % 3 === 0 ? C.ink : C.hot2);
    }
    coreCtx.putImageData(coreImg, 0, 0);
  }

  // 100 Farklı Sayıda Sağlama Grafiği (Bayer gölgeli + dt-normalize yay fiziği)
  function drawPlot(now, t, dt) {
    const step60 = dt * 60;
    const b = getBand();
    const it = getItem();
    const scrollX = reduce ? 0 : ((t * 14) | 0);
    for (let y = 0; y < PH; y++) {
      for (let x = 0; x < PW; x++) {
        plotBuf[y * PW + x] = (((x + scrollX) % 36 === 0) || (y % 28 === 0)) ? C.bg2 : C.bg;
      }
    }
    const setP = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) plotBuf[y * PW + x] = col; };
    const segFade = (x0, y0, x1, y1, col, vis) => {
      if (vis <= 0.01) return;
      const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const px = (x0 + (x1 - x0) * k) | 0;
        const py = (y0 + (y1 - y0) * k) | 0;
        if (vis >= 0.99 || B4[(py & 3) * 4 + (px & 3)] < vis) setP(px, py, col);
      }
    };

    const temp = tempVal / 100;
    const preNoise = Math.max(0, Math.min(1, (temp - 1.0) / 0.33));
    const fullRamp = Math.max(0, Math.min(1, (temp - 1.33) / 0.12));
    const targetNoise = it.noise ? (0.58 + fullRamp * 0.42) : (Math.pow(preNoise, 1.75) * 0.36);
    noiseMix = reduce ? targetNoise : noiseMix + (targetNoise - noiseMix) * Math.min(1, 1 - Math.pow(0.915, step60));
    if (noiseMix > 0.012) {
      const nTick = reduce ? 0 : ((t * (16 + noiseMix * 16)) | 0);
      const isFull = it.noise;
      for (let y = 6; y < PH - 6; y++) {
        const ey = Math.abs(y / PH - 0.5) * 2;
        const ey2 = ey * ey;
        for (let x = 6; x < PW - 6; x++) {
          const ex = Math.abs(x / PW - 0.5) * 2;
          const edgeW = isFull ? 1 : (0.24 + 0.76 * Math.max(ex * ex, ey2));
          const thr = 1 - noiseMix * 0.24 * edgeW;
          const r = hash(((x * 23 + y * 97 + nTick) | 0));
          if (r > thr) {
            const col = r > 0.988 ? C.hot2 : (r > 0.935 ? C.hot : (r > 0.86 ? C.mute : C.steel2));
            setP(x, y, col);
          }
        }
      }
      // Gürültü eşiğine yaklaşırken (1.18–1.32) nadir 1px yatay parazit çizgileri
      if (!isFull && !reduce && preNoise > 0.55) {
        const lineCount = Math.round((preNoise - 0.55) * 7);
        for (let k = 0; k < lineCount; k++) {
          const sy = 10 + Math.floor(hash(nTick * 11 + k * 37) * (PH - 20));
          const sx = 10 + Math.floor(hash(nTick * 17 + k * 53) * (PW - 48));
          const slen = 6 + Math.floor(hash(nTick * 29 + k * 13) * 18 * preNoise);
          for (let dx = 0; dx < slen; dx++) {
            if (((dx + nTick) & 1) === 0) setP(sx + dx, sy, dx % 4 === 0 ? C.hot2 : C.hot);
          }
        }
      }
    }

    const scanP = scanning ? Math.min(1, (now - scanStart) / 540) : (audited ? 1 : 0);
    const sampledCount = Math.floor(scanP * 100);
    if (scanning && auditBtn && astatEl) {
      auditBtn.style.setProperty('--prog', `${sampledCount}%`);
      astatEl.textContent = `${sampledCount} / 100`;
    }
    const sampledMask = new Uint8Array(100);
    const recentMask = new Uint8Array(100);
    for (let k = 0; k < sampledCount; k++) sampledMask[sampleOrder[k]] = 1;
    if (scanning) for (let k = Math.max(0, sampledCount - 8); k < sampledCount; k++) recentMask[sampleOrder[k]] = 1;

    const drift = reduce ? 0 : Math.sin(t * 0.55) * 0.22;
    const xMin = 0.5 + drift, xSpan = 3.0;
    const probeNorm = hoverNormX !== null ? hoverNormX : (reduce ? 0.5 : ((t * 0.20) % 1));
    const probeIdx = Math.floor(probeNorm * 99);
    const morphEl = (now - morphT0) / 1000;
    let pXVal = 0, pLVal = 0, pRVal = 0, pPx = 0, pYL = 0, pYR = 0;
    let prevPx = 0, prevYL = 0, prevYR = 0;

    const mapY = (val, yMin, yMax) => {
      const n = (val - yMin) / Math.max(0.001, yMax - yMin);
      return Math.max(12, Math.min(PH - 12, PH - 14 - n * (PH - 28)));
    };

    for (let i = 0; i < 100; i++) {
      const px = 12 + Math.floor((i / 99) * (PW - 24));
      const xv = xMin + (i / 99) * xSpan;
      let tgtYL, tgtYR, vL = 0, vR = 0;
      if (it.noise) {
        const nTick = reduce ? 0 : ((t * 12) | 0);
        tgtYL = 14 + hash(((i * 17 + nTick) | 0)) * (PH - 28);
        tgtYR = 14 + hash(((i * 31 + nTick) | 0)) * (PH - 28);
      } else {
        vL = it.fnL(xv);
        vR = it.fnR(xv);
        tgtYL = Number.isFinite(vL) ? mapY(vL, it.yMin, it.yMax) : PH / 2;
        tgtYR = Number.isFinite(vR) ? mapY(vR, it.yMin, it.yMax) : PH / 2;
      }

      if (reduce) {
        curYL[i] = tgtYL;
        curYR[i] = tgtYR;
      } else {
        const stiff = (morphEl >= i * 0.0022) ? (it.noise ? 0.10 : 0.14) : 0.025;
        const damp = Math.pow(it.noise ? 0.72 : 0.76, step60);
        velYL[i] = (velYL[i] + (tgtYL - curYL[i]) * stiff * step60) * damp;
        velYR[i] = (velYR[i] + (tgtYR - curYR[i]) * stiff * step60) * damp;
        curYL[i] = Math.max(8, Math.min(PH - 8, curYL[i] + velYL[i] * step60));
        curYR[i] = Math.max(8, Math.min(PH - 8, curYR[i] + velYR[i] * step60));
      }

      const yL = curYL[i] | 0, yR = curYR[i] | 0;
      const top = Math.min(yL, yR), bot = Math.max(yL, yR);
      const isS = sampledMask[i] === 1, isR = recentMask[i] === 1;

      const waveVis = Math.max(0, Math.min(1, (0.96 - noiseMix) / 0.50));
      if (waveVis > 0.01) {
        // 4x4 Bayer dokulu fark dolgusu (dalga çözülürken yumuşakça erir)
        if (bot - top > 2) {
          const density = (isR ? 0.85 : (isS ? 0.55 : 0.22)) * waveVis;
          const col = isR ? C.hot2 : (isS ? C.hot : C.steel2);
          for (let y = top; y <= bot; y++) {
            if (B4[(y & 3) * 4 + (px & 3)] < density) setP(px, y, col);
          }
        }
        const rCol = bot - top <= 2 ? C.ok : (isS ? C.hot2 : C.hot);
        if (i > 0) {
          segFade(prevPx, prevYL, px, yL, C.ink, waveVis);
          segFade(prevPx, prevYR, px, yR, rCol, waveVis);
        }
        if (waveVis >= 0.99 || B4[(yL & 3) * 4 + (px & 3)] < waveVis) setP(px, yL, C.ink);
        if (waveVis >= 0.99 || B4[(yR & 3) * 4 + (px & 3)] < waveVis) setP(px, yR, rCol);
        if (isR && waveVis > 0.35) {
          for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
            setP(px + dx, yL + dy, C.ink);
            setP(px + dx, yR + dy, bot - top <= 2 ? C.ok : C.hot2);
          }
        }
      }
      prevPx = px; prevYL = yL; prevYR = yR;
      if (i === probeIdx) { pXVal = xv; pLVal = vL; pRVal = vR; pPx = px; pYL = yL; pYR = yR; }
    }

    const activeSparks = reduce ? 0
      : (b.verdict === 'dpo' && audited && !it.noise) ? 20
      : (!it.noise && preNoise > 0.08) ? Math.round(preNoise * 32)
      : 0;
    if (activeSparks > 0) {
      for (let i = 0; i < activeSparks; i++) {
        const s = plotSparks[i];
        s.y -= s.vy * dt * (0.65 + preNoise * 0.6);
        s.x += s.vx * dt;
        if (s.y < 6) { s.y = PH - 8; s.x = 10 + hash(((i * 31 + (t * 60)) | 0)) * (PW - 20); }
        if (s.x < 8) s.x = PW - 10;
        if (s.x > PW - 8) s.x = 10;
        const sc = i % 5 === 0 ? C.ink : (i % 3 === 0 ? C.hot2 : (i % 2 === 0 ? C.hot : C.mute));
        setP(s.x, s.y, sc);
        if (preNoise > 0.65 && (i & 3) === 0) setP(s.x + 1, s.y, C.hot);
      }
    }

    // Sadece metin değiştiğinde DOM'u güncelle (sıfır 60fps reflow)
    const en = isEN();
    let nextTxt = '', nextCls = 'dc-probe-val';
    if (it.noise) {
      nextTxt = en ? 'parse_expr: UNDEFINED (NOISE)' : 'parse_expr: TANIMSIZ (GÜRÜLTÜ)';
      nextCls = 'dc-probe-val is-hot';
    } else {
      for (let y = 4; y < PH - 4; y += 3) setP(pPx, y, C.steel2);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        setP(pPx + dx, pYL + dy, C.ink);
        setP(pPx + dx, pYR + dy, Math.abs(pLVal - pRVal) < 0.02 ? C.ok : C.hot2);
      }
      const diff = Math.abs(pLVal - pRVal);
      const isEq = diff < 0.02;
      nextTxt = en
        ? `x=${pXVal.toFixed(2)} · LHS=${pLVal.toFixed(2)} · RHS=${pRVal.toFixed(2)} · Δ=${isEq ? '0.00' : diff.toFixed(2)}`
        : `x=${pXVal.toFixed(2)} · SOL=${pLVal.toFixed(2)} · SAĞ=${pRVal.toFixed(2)} · FARK=${isEq ? '0.00' : diff.toFixed(2)}`;
      nextCls = 'dc-probe-val ' + (isEq ? 'is-ok' : (audited ? 'is-hot' : ''));
    }
    if (probeEl && (nextTxt !== lastProbeTxt || nextCls !== lastProbeCls)) {
      probeEl.textContent = nextTxt;
      probeEl.className = nextCls;
      lastProbeTxt = nextTxt;
      lastProbeCls = nextCls;
    }

    plotCtx.putImageData(plotImg, 0, 0);
  }

  // Kod Testi (Python Best-of-4 · Sezgisel Sinyal Hattı & Kırık Devre Matrisi)
  function drawCodeMatrix(now, t) {
    const it = getItem();
    const v = getVerdict();
    const en = isEN();
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) plotBuf[y * PW + x] = (x % 36 === 0 || y % 44 === 0) ? C.bg2 : C.bg;
    const setP = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < PW && y < PH) plotBuf[y * PW + x] = col; };
    const rectP = (x0, y0, w, h, col) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) setP(x, y, col); };
    const hLine = (x0, x1, y, col) => { for (let x = x0; x <= x1; x++) setP(x, y, col); };
    const vLine = (x, y0, y1, col) => { for (let y = y0; y <= y1; y++) setP(x, y, col); };

    const scanP = scanning ? Math.min(1, (now - scanStart) / 540) : (audited ? 1 : 0);
    const totalDone = Math.floor(scanP * 24);
    if (scanning && auditBtn && astatEl) {
      auditBtn.style.setProperty('--prog', `${Math.floor(scanP * 100)}%`);
      astatEl.textContent = `${totalDone} / 24`;
    }

    const cellW = 46, cellH = 26, gx = 32, gy = 18, gapX = 6, gapY = 12;
    const activePulse = reduce ? 0 : ((Math.sin(t * 9) + 1) * 0.5);
    const tick = reduce ? 0 : ((t * 14) | 0);

    // Gürültü eşiğine yaklaşırken arka planda kenarlardan içeri sızan ince statik partiküller
    const temp = tempVal / 100;
    const preNoise = Math.max(0, Math.min(1, (temp - 1.0) / 0.35));
    if (preNoise > 0.08) {
      const nTick = reduce ? 0 : ((t * (14 + preNoise * 12)) | 0);
      const baseD = Math.pow(preNoise, 1.55) * 0.14;
      for (let y = 4; y < PH - 4; y += 2) {
        const ey = Math.abs(y / PH - 0.5) * 2;
        for (let x = 4; x < PW - 4; x += 2) {
          const ex = Math.abs(x / PW - 0.5) * 2;
          const thr = 1 - baseD * (0.2 + 0.8 * Math.max(ex * ex, ey * ey));
          const r = hash(((x * 29 + y * 83 + nTick) | 0));
          if (r > thr) setP(x, y, r > 0.96 ? C.hot2 : (r > 0.91 ? C.hot : C.steel2));
        }
      }
    }

    for (let r = 0; r < 4; r++) {
      const y = gy + r * (cellH + gapY);
      const midY = y + (cellH >> 1);
      const isRowHov = hoverRow === r;
      const rowAllPass = it.matrix[r].every(Boolean);
      const rowDone = totalDone >= (r + 1) * 6;

      // Sol aday göstergesi: bütün satır temizse kilitli adaçayı çubuğu, kırıksa parçalı kor köşeler
      if (rowDone && rowAllPass) {
        rectP(9, y + 5, 13, 16, C.ok);
        rectP(11, y + 7, 9, 12, C.bg);
        rectP(13, y + 9, 5, 8, C.ok);
        rectP(14, y + 12, 3, 2, C.ink);
        hLine(22, gx - 1, midY, C.ok);
        hLine(22, gx - 1, midY - 1, C.ok);
      } else if (rowDone) {
        // Kırık kor köşeleri
        hLine(9, 13, y + 5, C.hot); hLine(17, 21, y + 5, C.hot);
        hLine(9, 13, y + 20, C.hot); hLine(17, 21, y + 20, C.hot);
        vLine(9, y + 5, y + 9, C.hot); vLine(9, y + 16, y + 20, C.hot);
        vLine(21, y + 5, y + 9, C.hot); vLine(21, y + 16, y + 20, C.hot);
        rectP(14, y + 12, 3, 2, (tick + r) % 3 === 0 ? C.hot2 : C.hot);
        hLine(22, 26, midY, C.steel);
      } else {
        rectP(10, y + 6, 12, 14, isRowHov ? C.ink : C.steel2);
        rectP(12, y + 8, 8, 10, C.bg);
        rectP(15, y + 12, 2, 2, isRowHov ? C.hot2 : C.steel2);
        hLine(22, gx - 1, midY, C.steel);
      }

      for (let c = 0; c < 6; c++) {
        const idx = r * 6 + c;
        const x = gx + c * (cellW + gapX);
        const done = idx < totalDone;
        const running = scanning && idx === totalDone;
        const ok = it.matrix[r][c] === 1;
        const isCellHov = isRowHov && hoverCol === c;

        // Hücreler arası sinyal köprüsü
        if (c > 0) {
          const prevOk = it.matrix[r][c - 1] === 1;
          const linkCol = done && ok && prevOk ? C.ok : (done ? C.steel : C.bg2);
          hLine(x - gapX, x - 1, midY, linkCol);
          if (done && ok && prevOk) hLine(x - gapX, x - 1, midY - 1, C.ok);
        }

        if (done && ok) {
          // PASS · Sakin, kapalı, kesintisiz kilitli sinyal hattı (tik işareti yok, saf his!)
          const frameCol = isCellHov ? C.ink : C.ok;
          hLine(x, x + cellW - 1, y, frameCol);
          hLine(x, x + cellW - 1, y + cellH - 1, frameCol);
          vLine(x, y, y + cellH - 1, frameCol);
          vLine(x + cellW - 1, y, y + cellH - 1, frameCol);
          rectP(x + 1, y + 1, cellW - 2, cellH - 2, C.bg);

          // Hafif Bayer adaçayı zemin + ortada kesintisiz parlak sinyal rayı
          for (let py = y + 3; py < y + cellH - 3; py++) {
            for (let px = x + 3; px < x + cellW - 3; px++) {
              if (B4[(py & 3) * 4 + (px & 3)] < (isCellHov ? 0.30 : 0.18)) setP(px, py, C.ok);
            }
          }
          // Kesintisiz kilitli sinyal hattı (soldan sağa bütün)
          hLine(x + 2, x + cellW - 3, midY - 2, C.ok);
          hLine(x + 2, x + cellW - 3, midY - 1, C.ink);
          hLine(x + 2, x + cellW - 3, midY, C.ink);
          hLine(x + 2, x + cellW - 3, midY + 1, C.ok);
          // Merkez kilit düğümü (3x6 dikey kristal çentik)
          rectP(x + (cellW >> 1) - 1, midY - 4, 3, 8, C.ok);
          rectP(x + (cellW >> 1), midY - 3, 1, 6, C.ink);
        } else if (done && !ok) {
          // FAIL · Parçalı kor köşeleri + çapraz parazit tarama + kopmuş/kıvılcımlı sinyal (X yok, saf arıza hissi!)
          const brCol = isCellHov ? C.hot2 : C.hot;
          rectP(x, y, cellW, cellH, C.bg);
          // Kırık üst/alt köşe kelepçeleri (ortası açık/kopuk)
          hLine(x, x + 11, y, brCol); hLine(x + cellW - 12, x + cellW - 1, y, brCol);
          hLine(x, x + 11, y + cellH - 1, brCol); hLine(x + cellW - 12, x + cellW - 1, y + cellH - 1, brCol);
          vLine(x, y, y + 7, brCol); vLine(x, y + cellH - 8, y + cellH - 1, brCol);
          vLine(x + cellW - 1, y, y + 7, brCol); vLine(x + cellW - 1, y + cellH - 8, y + cellH - 1, brCol);

          // Çapraz tehlike/parazit Bayer dokusu
          for (let py = y + 3; py < y + cellH - 3; py++) {
            for (let px = x + 3; px < x + cellW - 3; px++) {
              if (((px + py) % 6) < 2 && B4[(py & 3) * 4 + (px & 3)] < 0.56) {
                setP(px, py, C.hot);
              }
            }
          }
          // Soldan gelip ortada kopan/sıçrayan sinyal hattı + canlı kıvılcım aralığı
          const midX = x + (cellW >> 1);
          const jitter = reduce ? 0 : (hash(idx * 19 + tick) > 0.65 ? (hash(idx * 7 + tick) > 0.5 ? 1 : -1) : 0);
          hLine(x + 3, midX - 7, midY, C.hot2);
          hLine(x + 3, midX - 7, midY - 1, C.hot);
          // Kopuş dikey sıçraması
          vLine(midX - 7, midY - 5 + jitter, midY + 4 + jitter, C.hot2);
          setP(midX - 6, midY - 4 + jitter, C.ink);
          // Sağ tarafta ölü/düşmüş hat parçası
          hLine(midX + 6, x + cellW - 4, midY + 3, C.steel2);
          // Kıvılcım parçacıkları (boşlukta)
          if (reduce || ((tick + idx) & 1) === 0) {
            setP(midX - 2, midY - 2 + jitter, C.ink);
            setP(midX + 1, midY + 2 - jitter, C.hot2);
          } else {
            setP(midX, midY - 3, C.hot2);
            setP(midX - 1, midY + 1, C.ink);
          }
        } else if (running) {
          // Tarama anı: kor ışıklı adımlı dolum + beyaz tarayıcı çubuğu
          hLine(x, x + cellW - 1, y, C.hot2);
          hLine(x, x + cellW - 1, y + cellH - 1, C.hot2);
          vLine(x, y, y + cellH - 1, C.hot2);
          vLine(x + cellW - 1, y, y + cellH - 1, C.hot2);
          rectP(x + 2, y + 2, cellW - 4, cellH - 4, C.bg);
          const fillW = Math.max(4, Math.floor((cellW - 8) * (0.28 + 0.72 * activePulse)));
          rectP(x + 4, y + 5, fillW, cellH - 10, C.hot);
          vLine(x + 4 + fillW - 1, y + 4, y + cellH - 5, C.ink);
        } else {
          // Bekleme slotu: temiz koyu yuva + merkez bekleme noktası
          const slotCol = isCellHov ? C.ink2 : (isRowHov ? C.steel2 : C.steel);
          hLine(x, x + cellW - 1, y, slotCol);
          hLine(x, x + cellW - 1, y + cellH - 1, slotCol);
          vLine(x, y, y + cellH - 1, slotCol);
          vLine(x + cellW - 1, y, y + cellH - 1, slotCol);
          rectP(x + 1, y + 1, cellW - 2, cellH - 2, C.bg2);
          rectP(x + (cellW >> 1) - 1, midY - 1, 2, 2, isCellHov ? C.hot2 : C.steel2);
        }
      }
    }

    let nextTxt = en ? '3s isolated sandbox · 4 candidates × 6 tests ready' : '3s izole sandbox · 4 aday × 6 birim testi hazır';
    let nextCls = 'dc-probe-val';
    if (audited) {
      if (hoverRow >= 0 && hoverRow < 4) {
        const row = it.matrix[hoverRow], passN = row.filter(Boolean).length;
        if (hoverCol >= 0 && hoverCol < 6) {
          const cOk = row[hoverCol] === 1;
          nextTxt = en
            ? `CANDIDATE #${hoverRow + 1} · T${hoverCol + 1}: ${cOk ? 'PASS (signal intact)' : 'FAIL (fault / severed)'} · ${passN}/6`
            : `ADAY #${hoverRow + 1} · T${hoverCol + 1}: ${cOk ? 'PASS (hat bütün)' : 'FAIL (kopuk / hata)'} · ${passN}/6`;
          nextCls = 'dc-probe-val ' + (cOk ? 'is-ok' : 'is-hot');
        } else {
          nextTxt = en
            ? `CANDIDATE #${hoverRow + 1}: ${passN}/6 ${passN === 6 ? 'PASS (chosen)' : 'FAIL (rejected)'}`
            : `ADAY #${hoverRow + 1}: ${passN}/6 ${passN === 6 ? 'PASS (chosen)' : 'FAIL (rejected)'}`;
          nextCls = 'dc-probe-val ' + (passN === 6 ? 'is-ok' : 'is-hot');
        }
      } else {
        nextTxt = en ? it.enProbe : it.trProbe;
        nextCls = 'dc-probe-val ' + (v === 'known' ? 'is-ok' : 'is-hot');
      }
    }
    if (probeEl && (nextTxt !== lastProbeTxt || nextCls !== lastProbeCls)) {
      probeEl.textContent = nextTxt;
      probeEl.className = nextCls;
      lastProbeTxt = nextTxt;
      lastProbeCls = nextCls;
    }
    plotCtx.putImageData(plotImg, 0, 0);
  }

  // pixelart.js (drawVineBand) ile birebir aynı palet ve 3px piksel zanaatıyla
  // dreamcycle kartından #uyku penceresine scroll ile uzayan örülü 3'lü sarmaşık geçişi
  const V_STEM = PX('#6e2f08');
  const V_LEAF = [PX('#b24d0a'), PX('#ed670f'), PX('#ffb98a')];
  const V_SPARK = PX('#f6f5f1');

  function drawGrowingRoots(t, dt) {
    if (!rootCtx || !rootBuf || !rootWrapEl) return;
    const rect = rootWrapEl.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const targetP = reduce ? 1 : Math.max(0.14, Math.min(1, (vh * 0.86 - rect.top) / (vh * 0.48)));
    growP = reduce ? 1 : growP + (targetP - growP) * Math.min(1, 1 - Math.pow(0.86, dt * 60));

    const nextRooted = growP > 0.84;
    if (winEl && nextRooted !== winRooted) {
      winRooted = nextRooted;
      winEl.classList.toggle('is-rooted', winRooted);
    }

    rootBuf.fill(0);
    const setR = (x, y, col) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < RW && y < RH) rootBuf[y * RW + x] = col; };

    const cx = (RW / 2) | 0;
    const maxY = Math.floor(growP * (RH - 1));

    // 1. Üst kenar (#dc-card alt sınırı) sarmaşık tutunması
    const topSpan = Math.floor(Math.min(1, growP * 1.8) * 115);
    for (let dx = -topSpan; dx <= topSpan; dx++) {
      const x = cx + dx;
      const dist = Math.abs(dx) / Math.max(1, topSpan);
      const y = Math.round(2 + Math.sin(x * 0.19) * 1.4 + (1 - dist) * 2.5);
      setR(x, y, V_STEM);
      if (Math.abs(dx) % 5 === 0) {
        const len = 2 + Math.floor(hash(x * 13) * 3);
        for (let k = 1; k <= len; k++) {
          const w = k < len ? 1 : 0;
          for (let o = -w; o <= w; o++) setR(x + o, y + k, o === 0 ? V_LEAF[1] : V_LEAF[hash(x * 7 + k) < 0.25 ? 2 : 0]);
        }
      }
    }

    // 2. 3 adet örülü dikey sarmaşık kolu (pixelart.js drawVineBand'in dikey ikizi)
    for (let pass = 0; pass < 3; pass++) {
      const ph = pass * 2.1;
      const freq = 0.16 + pass * 0.045;
      const swayT = reduce ? 0 : t * (0.9 + pass * 0.2);
      for (let y = 2; y <= maxY; y++) {
        const yn = y / (RH - 1);
        const env = 8 + Math.pow(Math.abs(yn - 0.52) * 2, 1.5) * 26;
        const x = Math.round(
          cx + Math.sin(y * freq + ph + swayT * 0.6) * env * 0.55
             + Math.sin(y * 0.06 + ph * 2.7) * env * 0.45
        );
        setR(x, y, V_STEM);
        if (y % 4 === pass) {
          const dir = (Math.floor(y / 4) % 2 === 0) ? -1 : 1;
          const len = 3 + Math.floor(hash(y * 19 + pass * 7) * 4);
          for (let k = 1; k <= len; k++) {
            const wid = k < 2 ? 0 : k < len ? 1 : 0;
            for (let o = -wid; o <= wid; o++) {
              setR(x + dir * k, y + o, o === 0 ? V_LEAF[1] : V_LEAF[hash(y * 31 + k + pass) < 0.25 ? 2 : 0]);
            }
          }
          if (hash(y * 41 + pass * 11) < 0.22) {
            const blink = !reduce && Math.sin(t * 3.5 + y * 0.4 + pass) > 0.35;
            setR(x + dir * (len + 1), y, blink ? V_SPARK : V_LEAF[2]);
          }
        }
      }
      if (growP < 0.98 && maxY > 4) {
        const yn = maxY / (RH - 1);
        const env = 8 + Math.pow(Math.abs(yn - 0.52) * 2, 1.5) * 26;
        const tx = Math.round(cx + Math.sin(maxY * freq + ph + swayT * 0.6) * env * 0.55 + Math.sin(maxY * 0.06 + ph * 2.7) * env * 0.45);
        setR(tx, maxY, V_SPARK);
        setR(tx, maxY - 1, V_LEAF[2]);
      }
    }

    // 3. Alt kenar (#uyku penceresine tutunma)
    if (growP > 0.78) {
      const botP = (growP - 0.78) / 0.22;
      const botSpan = Math.floor(botP * 110);
      for (let dx = -botSpan; dx <= botSpan; dx++) {
        const x = cx + dx;
        const y = RH - 3 - Math.round(Math.sin(x * 0.21) * 1.2);
        setR(x, y, V_STEM);
        if (Math.abs(dx) % 5 === 0) {
          const len = 2 + Math.floor(hash(x * 23) * 3);
          for (let k = 1; k <= len; k++) setR(x, y - k, k === 1 ? V_LEAF[1] : V_LEAF[2]);
        }
      }
    }

    // 4. Örülü damardan aşağı süzülen tek piksel kıvılcımlar
    if (!reduce && maxY > 12) {
      for (let i = 0; i < 6; i++) {
        const sy = ((t * (22 + i * 5) + i * 13) % maxY) | 0;
        const yn = sy / (RH - 1);
        const env = 8 + Math.pow(Math.abs(yn - 0.52) * 2, 1.5) * 26;
        const sx = Math.round(cx + Math.sin(sy * 0.18 + i * 2.1) * env * 0.5);
        setR(sx, sy, i % 2 === 0 ? V_SPARK : V_LEAF[2]);
      }
    }

    rootCtx.putImageData(rootImg, 0, 0);
  }

  function renderFrame(now, dt) {
    const t = now / 1000;
    if (rootInView) drawGrowingRoots(t, dt);
    if (secInView) {
      drawCore(t, dt);
      if (domain === 'code') drawCodeMatrix(now, t);
      else drawPlot(now, t, dt);
    }
  }

  function loop(now) {
    rafId = 0;
    if (!inView || document.hidden) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
    lastNow = now;
    renderFrame(now, dt);
    if (!reduce) rafId = requestAnimationFrame(loop);
  }

  function ensureLoop() {
    if (reduce || !inView || document.hidden || rafId) return;
    lastNow = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const ent of entries) {
        if (ent.target === rootWrapEl) rootInView = ent.isIntersecting;
        if (ent.target === sec) secInView = ent.isIntersecting;
      }
      inView = rootInView || secInView;
      if (inView) ensureLoop();
    }, { rootMargin: '160px 0px' });
    if (rootWrapEl) io.observe(rootWrapEl);
    io.observe(sec);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) ensureLoop();
  });

  syncUI(false);
  if (reduce) renderFrame(performance.now(), 0.016);
  else ensureLoop();
})();
