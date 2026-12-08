/* Dil değiştirme: TR / EN.
   Sayfadaki (ve JS'in sonradan ürettiği) Türkçe metinleri bir sözlükle İngilizceye çevirir.
   Özgün Türkçe metin her düğümde saklanır, TR'ye dönünce geri yazılır.
   Tercih localStorage'da ('lang') ya da ?lang=en ile belirlenir. */
(() => {
  'use strict';

  const DICT = {
    /* ---------- üst menü / hero ---------- */
    'Erdem Aslan · Gömülü Sistemler, TinyML, Web ve Mobil': 'Erdem Aslan · Embedded Systems, TinyML, Web and Mobile',
    '3D model': '3D model',
    'İşler': 'Work',
    'Süreç': 'Process',
    'Disket': 'Floppy',
    'Geçmiş': 'History',
    'E-posta gönder': 'Send email',
    'E-posta': 'Email',
    'Junior yazılım geliştirici · staj ve freelance işlere açığım': 'Junior software developer · open to internships and freelance work',
    'Gömülü sistemlerde': 'I build AI',
    'yapay zekâ geliştiriyorum.': 'for embedded systems.',
    'Ben Erdem. ESP32 için C ile yazılım yazıyor ve tam int8 modeller eğitiyorum. Web ve mobilde TypeScript, React ve Kotlin kullanıyorum. Aşağıda projelerimi, ölçtüğüm sayıları ve henüz denemediğim şeyleri bulabilirsin.':
      "I'm Erdem. I write C software for the ESP32 and train full-int8 models. On web and mobile I use TypeScript, React and Kotlin. Below you'll find my projects, the numbers I measured, and the things I haven't tried yet.",
    'İşlere bak ↓': 'See my work ↓',
    'Dosya': 'File',
    'Düzen': 'Edit',
    'Görünüm': 'View',
    'Tara': 'Scan',
    '▶ otomatik tara': '▶ auto scan',
    '■ durdur': '■ stop',
    '↻ yeni arazi': '↻ new terrain',
    'Bir karonun üstünde dur.': 'Hover over a tile.',
    'Bir karonun üstünde dur ya da tıkla (321 ms / karo).': 'Hover over a tile or click it (321 ms / tile).',
    "197 KB · int8 · 24 karo. Bu bir simülasyon: kişiyi bulma olasılığı (%83,9) ve karo başına yanlış alarm (0,35) VoxHOD v3'ün HERIDAL test sonuçlarından, karo süresi (321 ms) ESP32-P4 ölçümünden alındı.":
      "197 KB · int8 · 24 tiles. This is a simulation: the chance of finding a person (83.9%) and the false alarms per tile (0.35) come from VoxHOD v3's HERIDAL test results; the tile time (321 ms) comes from an ESP32-P4 measurement.",
    'görülmemiş satırda tam doğru': 'exact match on unseen lines',
    "int8, HERIDAL'da %83,9 kişi": 'int8, 83.9% of people found on HERIDAL',
    'ESP32-P4 · karo başına': 'ESP32-P4 · per tile',
    '%77,3': '77.3%',
    'int8, arama-kurtarma kişi tespiti': 'int8, search-and-rescue person detection',
    'dünyanın en küçük dedektörlerinden biri': 'one of the smallest detectors in the world',

    /* ---------- 3D atölye ---------- */
    '3D atölye': '3D workshop',
    'Dronlar ve makeshift-flipper': 'Drones and makeshift-flipper',
    'sürükle: döndür · tekerlek: yakınlaştır': 'drag: rotate · wheel: zoom',
    '⊞ Patlatılmış Görünüm': '⊞ Exploded View',
    '⊟ Birleştir': '⊟ Assemble',
    '◎ Arama Konisi: AÇIK': '◎ Search Cone: ON',
    '◎ Arama Konisi: KAPALI': '◎ Search Cone: OFF',
    '◎ Flâneur Oto-Rota: AÇIK': '◎ Flâneur Auto-Route: ON',
    '◎ Flâneur Oto-Rota: KAPALI': '◎ Flâneur Auto-Route: OFF',
    '▶ LCD Ekran Değiştir': '▶ Switch LCD Screen',
    '↗ Oklar: AÇIK': '↗ Arrows: ON',
    '↗ Oklar: KAPALI': '↗ Arrows: OFF',
    '↻ Kamerayı Sıfırla': '↻ Reset Camera',
    '4S LiPo Batarya': '4S LiPo Battery',
    '1850 mAh · XT60 Güç': '1850 mAh · XT60 Power',
    'ESP32-P4 v1.3 Kartı': 'ESP32-P4 v1.3 Board',
    'VoxHOD v3 · 197 KB int8': 'VoxHOD v3 · 197 KB int8',
    '4-in-1 45A ESC + FC': '4-in-1 45A ESC + FC',
    'STM32 · 3-Faz Motor Sürücü': 'STM32 · 3-Phase Motor Driver',
    'M10 GPS + 5.8GHz Anten': 'M10 GPS + 5.8GHz Antenna',
    'SAR Koordinat & Telemetri': 'SAR Coordinates & Telemetry',
    'Ön FPV Kamera (+Z)': 'Front FPV Camera (+Z)',
    'İleri Görüş · Seyir': 'Forward View · Navigation',
    'Alt Nadir Kamera (-Y)': 'Lower Nadir Camera (-Y)',
    'Aşağı Tarama · MIPI-CSI': 'Downward Scan · MIPI-CSI',
    '2S Mikro LiPo + Kanopi': '2S Micro LiPo + Canopy',
    'Hafif Güç Paketi': 'Lightweight Power Pack',
    'Flâneur RL Kartı': 'Flâneur RL Board',
    '60,8 KB · PPO Arama Politikası': '60.8 KB · PPO Search Policy',
    'VoxHOD Nano Kartı': 'VoxHOD Nano Board',
    '75 KB · 151 ms · 218 KB Arena': '75 KB · 151 ms · 218 KB Arena',
    'Kanallı Koruma (Ducted)': 'Ducted Prop Guards',
    '4× Dar Alan Pervane Koruması': '4× Tight-Space Prop Shrouds',
    'Ön Seyir Kamerası (+Z)': 'Front Nav Camera (+Z)',
    'ToF Engel Algılama': 'ToF Obstacle Sensing',
    '15×15 Flâneur Tarama': '15×15 Flâneur Scan',
    'Pico-LCD-1.3 Ekran': 'Pico-LCD-1.3 Display',
    '240×240 IPS · Joystick + 4 Tuş': '240×240 IPS · Joystick + 4 Keys',
    'ESP32-C6-DEV-KIT-N8': 'ESP32-C6-DEV-KIT-N8',
    'Wi-Fi 6 · BLE 5 · 8 MB Flash': 'Wi-Fi 6 · BLE 5 · 8 MB Flash',
    'TP4056 + MT3608 Güç': 'TP4056 + MT3608 Power',
    'USB-C Şarj · 5V Boost': 'USB-C Charger · 5V Boost',
    '46×18 Perfboard Omurga': '46×18 Perfboard Spine',
    '118×46 mm · 64 Lehimli Tel': '118×46 mm · 64 Soldered Wires',
    'RC522 NFC (13.56 MHz)': 'RC522 NFC (13.56 MHz)',
    'SPI · Açık Okuma Yüzü': 'SPI · Open Reading Face',
    'RDM6300 + 125 kHz Bobin': 'RDM6300 + 125 kHz Coil',
    'Bobin İçi RFID · Karton/LiPo': 'In-Coil RFID · Cardboard/LiPo',
    'HAVA ARACI · TINYML PAYLOAD': 'AIRCRAFT · TINYML PAYLOAD',
    'ESP32-P4 üzerinde 197 KB tam int8 kişi tespit modeli (VoxHOD v3) ve 60,8 KB arama politikası (Flâneur) taşımak üzere kurgulanmış dört pervaneli arama-kurtarma drone konsepti.':
      'A four-propeller search-and-rescue drone concept built to carry a 197 KB full-int8 person detector (VoxHOD v3) and a 60.8 KB search policy (Flâneur) on an ESP32-P4.',
    '1. NESİL SAHA ARACI · AÇIK X-ŞASİ': '1ST-GEN FIELD VEHICLE · OPEN X-FRAME',
    '4S 1850 mAh LiPo, 4-in-1 45A ESC (3-faz kablolu), STM32 uçuş kontrolcüsü, M10 GPS direği ve MIPI-CSI şerit kablosuyla alt nadir kameraya bağlı ESP32-P4 v1.3 kartı. Ön FPV kamera ileri (+Z), alt gimbal tam aşağı (-Y) bakar.':
      '4S 1850 mAh LiPo, 4-in-1 45A ESC (3-phase wired), STM32 flight controller, M10 GPS mast, and an ESP32-P4 v1.3 board linked to the downward nadir camera by a MIPI-CSI ribbon cable. The front FPV camera looks forward (+Z); the lower gimbal looks straight down (-Y).',
    'Dedektör': 'Detector',
    'Hız (ESP32-P4)': 'Speed (ESP32-P4)',
    '321 ms/karo · 332 KB Arena': '321 ms/tile · 332 KB arena',
    'HERIDAL Yakalama': 'HERIDAL Catch Rate',
    '%83,9 @ 0,35 yanlış alarm': '83.9% @ 0.35 false alarms',
    'Çift Kamera': 'Dual Camera',
    'Ön FPV (+Z) · Alt Nadir (-Y)': 'Front FPV (+Z) · Lower Nadir (-Y)',
    'Patlatılmış Görünüm ve Oklar düğmesiyle 4-in-1 ESC, Uçuş Kontrolcüsü, ESP32-P4 v1.3 kartı ve MIPI-CSI bağlantısını tek tek inceleyebilirsin.':
      'Use Exploded View and the Arrows toggle to inspect the 4-in-1 ESC, flight controller, ESP32-P4 v1.3 board, and MIPI-CSI link up close.',
    'NANO (75 KB) + POSIBRAIN (60.8 KB) // MİKRO-SAR': 'NANO (75 KB) + POSIBRAIN (60.8 KB) // MICRO-SAR',
    '2. NESİL MİKRO KEŞİF · KANALLI (DUCTED)': '2ND-GEN MICRO RECON · DUCTED',
    'Ağır gimbal ve açık pervaneler yerine orman-içi/dar alan taraması için 4 kanallı koruma halkası, 2S mikro LiPo, gömülü alt kamera ve üst üste VOXHOD NANO (75 KB) + POSIBRAIN RL (60,8 KB) çift kart mimarisi.':
      'Instead of a heavy gimbal and open propellers: four ducted guard rings for under-canopy and tight-space scanning, a 2S micro LiPo, an embedded lower camera, and a stacked dual-board architecture of VOXHOD NANO (75 KB) + POSIBRAIN RL (60.8 KB).',
    'Toplam Flash (2 Model)': 'Total Flash (2 Models)',
    '135,8 KB (Yarım Posi ile 96,8 KB)': '135.8 KB (96.8 KB with half Posi)',
    'Toplam Tensor Arena': 'Total Tensor Arena',
    '218 KB (paylaşımlı) / ~230 KB (ayrı)': '218 KB (shared) / ~230 KB (separate)',
    'ESP32-P4 (569 KB boş)': 'ESP32-P4 (569 KB free)',
    '✅ %38–40 SRAM · ~153 ms/adım': '✅ 38–40% SRAM · ~153 ms/step',
    'ESP32-S3 (350 KB boş)': 'ESP32-S3 (350 KB free)',
    '✅ %62–66 SRAM (Wi-Fi açıkken %87)': '✅ 62–66% SRAM (87% with Wi-Fi on)',
    'Sonuç: KALDIRIYOR. İki model birlikte tek bir VoxHOD v3’ten (197 KB) bile hafiftir; Patlatılmış Görünüm ve Oklar ile iki kartı yakından inceleyebilirsin.':
      'Result: IT FITS. The two models together are lighter than even a single VoxHOD v3 (197 KB); use Exploded View and Arrows to inspect both boards closely.',
    'GERÇEK BOM · 46×18 PERFBOARD + 26 PARÇA': 'REAL BOM · 46×18 PERFBOARD + 26 PARTS',
    'Repodaki (hardware/perfboard/bare_stack.html) kasasız mimari: 118×46 mm perfboard üstünde Waveshare ESP32-C6-DEV-KIT-N8, Pico-LCD-1.3, TP4056 ve MT3608; altında karton-LiPo sandviçi, RC522 ve bobin içi RDM6300.':
      'The caseless architecture in the repo (hardware/perfboard/bare_stack.html): a Waveshare ESP32-C6-DEV-KIT-N8, Pico-LCD-1.3, TP4056 and MT3608 on a 118×46 mm perfboard; underneath a cardboard-LiPo sandwich, an RC522 and an in-coil RDM6300.',
    'Üst Yüz': 'Top Face',
    'Güç & Sürücü': 'Power & Driver',
    'Omurga & Sandviç': 'Spine & Sandwich',
    '46×18 Perfboard (64 tel) + Karton/LiPo': '46×18 Perfboard (64 wires) + Cardboard/LiPo',
    'Açık Okuma Yüzü': 'Open Reading Face',
    'RC522 (13.56MHz) + RDM6300 Bobin İçi': 'RC522 (13.56MHz) + RDM6300 In-Coil',
    'Patlatılmış Görünüm ve Oklar düğmesiyle RC522, RDM6300, TP4056, MT3608 ve ESP32-C6 katmanlarını tek tek inceleyebilirsin.':
      'Use Exploded View and the Arrows toggle to inspect the RC522, RDM6300, TP4056, MT3608, and ESP32-C6 layers one by one.',

    /* ---------- 3D atölye · v2 dronlar (VoxScout + VoxHOD Nano) ---------- */
    'GENİŞ ALAN ARAMA · 250 MM · DUR-TARA-İLERLE': 'WIDE-AREA SEARCH · 250 MM · STOP-SCAN-ADVANCE',
    'VoxHOD v3’ün halefi. 250 mm alüminyum kollu gövde, 4S 1300 mAh LiPo, F405 uçuş kartı + 4-in-1 ESC yığını ve direkte pusulalı M10 GPS. Yapay zekâ ESP32-P4-NANO’da: VoxHOD tarar, VoxScout doğrular, Flâneur bir sonraki arama noktasını seçip uçuş kartına UART ile yollar. Kamera 80° aşağı bakar.':
      'The successor to VoxHOD v3. A 250 mm frame with aluminium arms, 4S 1300 mAh LiPo, an F405 flight controller + 4-in-1 ESC stack, and an M10 GPS with compass on a mast. The AI runs on an ESP32-P4-NANO: VoxHOD scans, VoxScout confirms, and Flâneur picks the next search point and sends it to the flight controller over UART. The camera looks 80° down.',
    'Tespit Zinciri': 'Detection Chain',
    '321 ms/karo (VoxHOD v3)': '321 ms/tile (VoxHOD v3)',
    'Arama Politikası': 'Search Policy',
    'Flâneur · 60,8 KB · <2 ms': 'Flâneur · 60.8 KB · <2 ms',
    'Uçuş': 'Flight',
    'F405 + M10 GPS · konum tut / eve dön': 'F405 + M10 GPS · position hold / return home',
    'Patlatılmış Görünüm ve Oklar ile F405 + ESC yığınını, ESP32-P4-NANO’yu, GPS direğini ve 80° kamerayı tek tek inceleyebilirsin.':
      'Use Exploded View and Arrows to inspect the F405 + ESC stack, the ESP32-P4-NANO, the GPS mast, and the 80° camera one by one.',
    'YAKIN ARAMA · 90 MM · AĞAÇ ALTI': 'CLOSE-RANGE SEARCH · 90 MM · UNDER CANOPY',
    '90 mm koruma halkalı mikro dron: 1S 400 mAh LiPo (BT2.0), 8520 fırçalı motorlar ve tek taşıyıcı kart üstünde ESP32-S3 uçuş kartı + sürücüler. Göz XIAO ESP32S3 Sense: VoxHOD Nano (75 KB) 40° öne-aşağı bakan kamerayla kişi arar; lens yerden 15 mm yukarıda.':
      'A 90 mm micro drone with prop guards: 1S 400 mAh LiPo (BT2.0), 8520 brushed motors, and an ESP32-S3 flight board + drivers on a single carrier board. The eye is a XIAO ESP32S3 Sense: VoxHOD Nano (75 KB) searches for people through a camera tilted 40° forward-down; the lens sits 15 mm above the ground.',
    'Hız (ESP32-S3)': 'Speed (ESP32-S3)',
    '~151 ms/karo': '~151 ms/tile',
    '151 ms/karo (Nano)': '151 ms/tile (Nano)',
    'VOXHOD NANO (75 KB) // MİKRO-SAR': 'VOXHOD NANO (75 KB) // MICRO-SAR',
    'Dron bilgisi paneli': 'Drone info panel',
    'Kütle (hesap)': 'Mass (calculated)',
    'Uçuş Süresi (hesap)': 'Flight Time (calculated)',
    '≈4–5 dk': '≈4–5 min',
    'Patlatılmış Görünüm ve Oklar ile taşıyıcı kartı, XIAO göz kartını ve 40° kamerayı tek tek inceleyebilirsin.':
      'Use Exploded View and Arrows to inspect the carrier board, the XIAO eye board, and the 40° camera one by one.',
    '1300 mAh · XT60 arkada': '1300 mAh · XT60 at the rear',
    'F405 Uçuş Kartı + 4in1 ESC': 'F405 Flight Controller + 4in1 ESC',
    'INAV · konum tut / eve dön': 'INAV · position hold / return home',
    'M10 GPS + Pusula': 'M10 GPS + Compass',
    'Direkten uçuş kartına kablo': 'Cable down the mast to the flight controller',
    'ELRS 900 MHz Alıcı': 'ELRS 900 MHz Receiver',
    'Anten Wi-Fi’dan uzak, dik': 'Antenna away from Wi-Fi, perpendicular',
    'OV5647 Kamera (80° aşağı)': 'OV5647 Camera (80° down)',
    'MIPI-CSI · TPU sönümleyici': 'MIPI-CSI · TPU damper',
    '400 mAh · hover ~4,9 A': '400 mAh · ~4.9 A hover',
    'Tek Taşıyıcı Kart': 'Single Carrier Board',
    'S3 uçuş + 2×DRV8833 + boost': 'S3 flight + 2×DRV8833 + boost',
    'Koruma Halkaları': 'Prop Guards',
    '55 mm pervane · 8520 motor': '55 mm props · 8520 motors',
    'OV2640 Kamera (40°)': 'OV2640 Camera (40°)',
    'Lens yerden 15 mm': 'Lens 15 mm above ground',
    "▤ Dron Bilgisi: AÇIK": "▤ Drone Info: ON",
    "▤ Dron Bilgisi: KAPALI": "▤ Drone Info: OFF",
    "VoxScout · Tüm Dron": "VoxScout · Whole Drone",
    "VoxHOD Nano · Tüm Dron": "VoxHOD Nano · Whole Drone",
    "Dingil açıklığı": "Wheelbase",
    "250 mm (X düzeni, motorlar ±88,4 mm)": "250 mm (X layout, motors at ±88.4 mm)",
    "Dış ölçü (pervaneli)": "Overall size (with props)",
    "303,8 × 303,8 × 130,5 mm": "303.8 × 303.8 × 130.5 mm",
    "Pervane": "Propellers",
    "5″ (127 mm) · 3 kanat · uçlar arası ~50 mm": "5″ (127 mm) · 3 blades · ~50 mm between tips",
    "Kollar ve motorlar": "Arms and motors",
    "10×10 mm alüminyum, 81 mm · 4× 2205": "10×10 mm aluminium, 81 mm · 4× 2205",
    "Pil": "Battery",
    "4S 1300 mAh · 75×35×33 mm · altta kayışla": "4S 1300 mAh · 75×35×33 mm · strapped underneath",
    "Uçuş elektroniği": "Flight electronics",
    "F405 + 4in1 ESC yığını (30,5 mm) · ELRS 900 MHz": "F405 + 4in1 ESC stack (30.5 mm) · ELRS 900 MHz",
    "Yapay zekâ kartı": "AI board",
    "Kamera": "Camera",
    "OV5647 · yatayın 80° altı · TPU sönümleyici": "OV5647 · 80° below horizontal · TPU damper",
    "M10 + pusula · 55 mm direk, kablosu uçuş kartına": "M10 + compass · 55 mm mast, cabled to the flight controller",
    "≈480 g · 500 g sınırının altında": "≈480 g · under the 500 g limit",
    "Uçuş süresi (hesap)": "Flight time (calculated)",
    "≈6–7 dk": "≈6–7 min",
    "Akış: kamera → P4 (VoxHOD tarar, VoxScout doğrular) → Flâneur sıradaki arama noktasını seçer → UART → F405 uçar.": "Flow: camera → P4 (VoxHOD scans, VoxScout confirms) → Flâneur picks the next search point → UART → the F405 flies there.",
    "Ölçüler tasarım dosyalarından; kütle ve süre hesaptır, tartılmadı.": "Dimensions come from the design files; mass and flight time are calculated, not weighed.",
    "90 mm (X düzeni, motorlar ±31,8 mm)": "90 mm (X layout, motors at ±31.8 mm)",
    "Dış ölçü (halkalı)": "Overall size (with guards)",
    "127 × 127 × 52,5 mm": "127 × 127 × 52.5 mm",
    "55 mm · 2 kanat · koruma halkalı": "55 mm · 2 blades · with prop guards",
    "Motorlar": "Motors",
    "4× 8520 fırçalı · 2× DRV8833": "4× 8520 brushed · 2× DRV8833",
    "1S 400 mAh · BT2.0 · plakanın altında": "1S 400 mAh · BT2.0 · under the plate",
    "Elektronik": "Electronics",
    "Tek taşıyıcı kart: ESP32-S3 uçuş + IMU + MT3608": "Single carrier board: ESP32-S3 flight + IMU + MT3608",
    "Göz": "Eye",
    "XIAO ESP32S3 Sense · OV2640, 40° öne-aşağı": "XIAO ESP32S3 Sense · OV2640, 40° forward-down",
    "Lens yüksekliği": "Lens height",
    "yerden ~15 mm": "~15 mm above ground",
    "VoxHOD v3’ün halefi. 250 mm alüminyum kollu gövde, 4S 1300 mAh LiPo, F405 uçuş kartı + 4-in-1 ESC yığını ve direkte pusulalı M10 GPS. Yapay zekâ ESP32-P4-NANO’da. İki kamera: üstteki tam karşıya (0°) bakar, Flâneur engelleri görüp rotayı seçer; alttaki 54° öne-aşağı bakar, VoxHOD önündeki kare alanı tarar, VoxScout doğrular.": "Successor of VoxHOD v3. 250 mm aluminium-arm frame, 4S 1300 mAh LiPo, F405 flight controller + 4-in-1 ESC stack and an M10 GPS with compass on a mast. The AI runs on the ESP32-P4-NANO. Two cameras: the top one looks straight ahead (0°) so Flâneur can see obstacles and pick the route; the bottom one looks 54° forward-down, VoxHOD scans the square area in front and VoxScout confirms.",
    "Patlatılmış Görünüm ve Dron Bilgisi ile F405 + ESC yığınını, ESP32-P4-NANO’yu, GPS direğini ve iki kamerayı inceleyebilirsin.": "Use Exploded View and Drone Info to inspect the F405 + ESC stack, the ESP32-P4-NANO, the GPS mast and both cameras.",
    "90 mm koruma halkalı mikro dron: 1S 400 mAh LiPo (BT2.0), 8520 fırçalı motorlar ve tek taşıyıcı kart üstünde ESP32-S3 uçuş kartı + sürücüler. İki kamera: köprüdeki üst kamera tam karşıya (0°) bakar; XIAO ESP32S3 Sense’in OV2640’ı 54° öne-aşağı bakar ve VoxHOD Nano (75 KB) önündeki kare alanda kişi arar.": "90 mm micro drone with prop guards: 1S 400 mAh LiPo (BT2.0), 8520 brushed motors and one carrier board with the ESP32-S3 flight controller + drivers. Two cameras: the top camera on the bridge looks straight ahead (0°); the XIAO ESP32S3 Sense OV2640 looks 54° forward-down and VoxHOD Nano (75 KB) searches the square area in front for people.",
    "Patlatılmış Görünüm ve Dron Bilgisi ile taşıyıcı kartı, XIAO göz kartını ve iki kamerayı inceleyebilirsin.": "Use Exploded View and Drone Info to inspect the carrier board, the XIAO eye board and both cameras.",
    "Kamera 1 (üst-ön)": "Camera 1 (top-front)",
    "Kamera 2 (alt-ön)": "Camera 2 (bottom-front)",
    "Flâneur · tam karşı 0° · dikey ±30°, yatay ±36°": "Flâneur · straight ahead 0° · vertical ±30°, horizontal ±36°",
    "OV5647 · yatayın 54° altı (−26°…−82°) · SAR tarama": "OV5647 · 54° below horizontal (−26°…−82°) · SAR scan",
    "Kör nokta": "Blind spot",
    "yok: iki görüş 4° örtüşür, ~0,5 m öteden kesintisiz": "none: the two views overlap by 4°, continuous from ~0.5 m",
    "Akış: alt kamera → P4 (VoxHOD tarar, VoxScout doğrular) · üst kamera → Flâneur engel ve rota → UART → F405 uçar.": "Flow: bottom camera → P4 (VoxHOD scans, VoxScout confirms) · top camera → Flâneur obstacles and route → UART → F405 flies.",
    "127 × 127 × 63,5 mm": "127 × 127 × 63.5 mm",
    "ufuk 0° · halkaların 3 mm üstündeki köprüde": "horizon 0° · on a bridge 3 mm above the guards",
    "XIAO ESP32S3 Sense · OV2640, yatayın 54° altı": "XIAO ESP32S3 Sense · OV2640, 54° below horizontal",
    "alt lens yerden ~13 mm": "bottom lens ~13 mm above ground",
    "Akış: OV2640 → XIAO (VoxHOD Nano, 75 KB) → tespit → UART → S3 uçuş kartı · üst kamera → S3 (engel).": "Flow: OV2640 → XIAO (VoxHOD Nano, 75 KB) → detection → UART → S3 flight board · top camera → S3 (obstacles).",
    "≈58 g · itki/ağırlık 1,59": "≈58 g · thrust-to-weight 1.59",
    "Akış: OV2640 → XIAO (VoxHOD Nano, 75 KB) → tespit → UART → S3 uçuş kartı.": "Flow: OV2640 → XIAO (VoxHOD Nano, 75 KB) → detection → UART → S3 flight board.",

    /* ---------- işler ---------- */
    'İşler ve ölçümler': 'Work and measurements',
    'Ürettiğim, ölçtüğüm ve sınırlarını yazdığım projeler': 'Projects I built, measured, and wrote the limits of',
    'TinyML · Türkçe OCR': 'TinyML · Turkish OCR',
    'Tek satır basılı Türkçe metni okuyan, tam int8 evrişimli CTC tanıyıcı. Üç boyutta Hugging Face\'te yayında.':
      'A full-int8 convolutional CTC recognizer that reads a single line of printed Turkish text. Published on Hugging Face in three sizes.',
    'eğitimde görülmemiş 12.093 satırda tam doğru': 'exact match on 12,093 lines unseen in training',
    "Nano, ESP32-P4'te satır başına": 'Nano, per line on the ESP32-P4',
    'ölçüldü': 'measured',
    'Gerçek sahne metninde (TS-TR) %56,2, basılı belge satırlarında %46,5 tam doğru.': '56.2% exact on real scene text (TS-TR), 46.5% on printed document lines.',
    "BiLSTM yerine evrişimli çıkış: int8'e geçişteki kayıp 26–48 puandan yaklaşık 1 puana indi.": 'A convolutional output instead of a BiLSTM: the int8 conversion loss dropped from 26–48 points to about 1 point.',
    "Small ve Nano, Base'den kanal budanarak elde edildi; sıfırdan eğitilen kontrolleri üç test setinde geçti (McNemar, p ≤ 0,016).":
      'Small and Nano were obtained by channel-pruning Base; they beat from-scratch controls on three test sets (McNemar, p ≤ 0.016).',
    '240 gerçek fotoğrafta kart ile bilgisayar arasındaki fark en fazla 1,7 puan.': 'On 240 real photos, the gap between the board and the computer is at most 1.7 points.',
    'sınır': 'limits',
    'Yalnızca tek satır okur; satırları sayfada bulmak ayrı bir adım.': 'Reads only a single line; finding the lines on a page is a separate step.',
    'Basılı belge satırlarında doğruluk hâlâ yarının altında.': 'Accuracy on printed document lines is still below half.',
    'TinyML · Arama-kurtarma': 'TinyML · Search and rescue',
    'Drone görüntüsünde kişi bulan, tamamen sıfırdan kurulup eğitilmiş, çapasız (CenterNet tarzı) dedektör. Yalnızca TFLite Micro işlemleri kullanır.':
      'A person detector for drone imagery, built and trained entirely from scratch, anchor-free (CenterNet style). Uses only TFLite Micro ops.',
    'v3 int8 · 136.547 parametre · nano 75 KB': 'v3 int8 · 136,547 parameters · nano 75 KB',
    "HERIDAL'da (3.507 karo) bulunan kişi, karo başına 0,35 yanlış alarm": 'people found on HERIDAL (3,507 tiles), 0.35 false alarms per tile',
    "ESP32-P4'te karo başına · nano 151 ms": 'per tile on the ESP32-P4 · nano 151 ms',
    'Nicemleme farkındalıklı eğitim (QAT) ile int8 sürüm float modelden en fazla yarım puan geride.': 'With quantization-aware training (QAT), the int8 version trails the float model by at most half a point.',
    "Yayımlanan dosyalar ESP32-P4'te birebir ölçüldü.": 'The published files were measured one-to-one on the ESP32-P4.',
    "Ticari olmayan VoxHOD-NC (v2): Türk drone görüntülerinde bulunan kişi oranı %32,9'dan %62,2'ye çıktı.": 'Non-commercial VoxHOD-NC (v2): the share of people found in Turkish drone footage rose from 32.9% to 62.2%.',
    "VoxHOD-Offshore (SeaDronesSee, CC0): 191 KB FV_SOUP görülmemiş testte karo başına 0,3 yanlış alarmda yüzücülerin %88,9'unu (8–16 px küçüklerde %97,9) yakaladı.":
      'VoxHOD-Offshore (SeaDronesSee, CC0): 191 KB FV_SOUP caught 88.9% of swimmers (97.9% for small 8–16 px targets) at 0.3 false alarms per tile on unseen test data.',
    'ESP32-P4 üçlü yığın (gerçek kartta ölçüldü): VoxHOD-Offshore Nano (74,7 KB · 155,4 ms) + Flâneur (60,2 KB · 1,65 ms) + Türkçe ses modeli (177,6 KB · 630,5 ms) tek çipte 268,8 KB arenayla birlikte çalışıyor.':
      'ESP32-P4 triple stack (measured on real hardware): VoxHOD-Offshore Nano (74.7 KB · 155.4 ms) + Flâneur (60.2 KB · 1.65 ms) + Turkish voice model (177.6 KB · 630.5 ms) run together on one chip within a 268.8 KB arena.',
    "1 km'de 3-tohum ort. (en iyi tohum %83,7 · kural %80,6)": '3-seed avg at 1 km (best seed 83.7% · rule 80.6%)',
    'ölçülmedi / geçemedi': "not measured / didn't pass",
    'Henüz uçuşta denenmedi.': 'Not yet tested in flight.',
    "Başka bir kamerada (WiSARD) oran %61,3'e düşüyor.": 'On another camera (WiSARD) the rate drops to 61.3%.',
    "Damıtma (8'e karşı 8 koşu) ve SARD verisi eşiği geçemedi, yayımlanmadı.": "Distillation (8-vs-8 runs) and SARD data didn't pass the threshold and were not published.",
    'TinyML · Deniz ve su altı arama-kurtarma': 'TinyML · Offshore and subsea search and rescue',
    'VoxHOD ailesinin deniz üstü (yüzücü) ve su altı (dalgıç) kolları. Aynı ESP32-P4 çipinde Flâneur ve Türkçe ses modeliyle birlikte çalışacak şekilde tam int8 olarak eğitildi.':
      'The offshore (swimmer) and subsea (diver) branches of the VoxHOD family. Trained as full-int8 models to run alongside Flâneur and the Turkish voice model on the same ESP32-P4 chip.',
    'Offshore 191 KB FV_SOUP · 8–16 px küçük yüzücüde %97,9': 'Offshore 191 KB FV_SOUP · 97.9% on small 8–16 px swimmers',
    "Offshore Nano · ESP32-P4'te 155,4 ms/karo": 'Offshore Nano · 155.4 ms/tile on ESP32-P4',
    'ESP32-P4 üçlü yığın toplam arena (Offshore + Flâneur + Ses)': 'ESP32-P4 triple-stack total arena (Offshore + Flâneur + Voice)',
    "SeaDronesSee (CC0) görülmemiş testte karo başına 0,3 yanlış alarmda yüzücülerin %88,9'unu, 8–16 px küçük hedeflerde %97,9'unu yakaladı.":
      'Caught 88.9% of swimmers (97.9% for small 8–16 px targets) at 0.3 false alarms per tile on unseen SeaDronesSee (CC0) test data.',
    'Gerçek ESP32-P4 kartında üçlü yığın birlikte ölçüldü: Offshore Nano (155,4 ms) + Flâneur (1,65 ms) + Türkçe ses (630,5 ms).':
      'Triple stack measured together on a real ESP32-P4 board: Offshore Nano (155.4 ms) + Flâneur (1.65 ms) + Turkish voice (630.5 ms).',
    'sınır / devam ediyor': 'limits / in progress',
    "VoxHOD-Subsea (SeaClear, Lokrum görülmemiş test) ilk denemede %9,7 yakalamada kaldı; v1.1 veri ve eğitim hattı hazırlanıyor.":
      'VoxHOD-Subsea (SeaClear, Lokrum unseen test) reached 9.7% recall on the first attempt; v1.1 data and training pipeline are in progress.',
    'Henüz gerçek deniz uçuşunda / dalışında denenmedi.': 'Not yet tested in real sea flight or diving.',
    'Offshore Model ↗': 'Offshore Model ↗',
    'Subsea Model ↗': 'Subsea Model ↗',
    'Canlı Demo ↗': 'Live Demo ↗',
    'v4 FV_SOUP_V2 · 74,7 KB Nano (TERRA_FN_KD)': 'v4 FV_SOUP_V2 · 74.7 KB Nano (TERRA_FN_KD)',
    'HERIDAL @ 0,3 yanlış alarm (Nano %83,3 · WiSARD %67,7)': 'HERIDAL @ 0.3 false alarms (Nano 83.3% · WiSARD 67.7%)',
    'Nano ESP32-P4 · v4 335,7 ms · 211,9 KB arena': 'Nano ESP32-P4 · v4 335.7 ms · 211.9 KB arena',
    "v4 ısı haritası (191 KB FV_SOUP_V2): HERIDAL'da 0,3 yanlış alarmda %84,1 yakalama, başka kamera (WiSARD) %67,7.":
      'v4 heat-only (191 KB FV_SOUP_V2): 84.1% recall at 0.3 FA on HERIDAL, 67.7% on another camera (WiSARD).',
    "74,7 KB Nano (TERRA_FN_KD): %80 yakalamada 0,193 FA/karo, 4.000 boş NOMAD karosunda 0,73 FA, ESP32-P4'te 155,1 ms/karo.":
      '74.7 KB Nano (TERRA_FN_KD): 0.193 FA/tile at 80% recall, 0.73 FA across 4,000 empty NOMAD tiles, 155.1 ms/tile on ESP32-P4.',
    'ESP32-P4 üçlü yığın (gerçek kartta ölçüldü): VoxHOD-Offshore Nano (74,7 KB · 155,4 ms) + Flâneur (60,5 KB · 1,65 ms) + DictarisASR (176,9 KB · 630,5 ms) tek çipte 268,8 KB arenayla çalışıyor.':
      'ESP32-P4 triple stack (measured on real hardware): VoxHOD-Offshore Nano (74.7 KB · 155.4 ms) + Flâneur (60.5 KB · 1.65 ms) + DictarisASR (176.9 KB · 630.5 ms) run together on one chip in a 268.8 KB arena.',
    "Su altı sürümü (VoxHOD-Subsea v0.1-alpha) görülmemiş Lokrum testinde %16,7 yakalamada.":
      'Underwater variant (VoxHOD-Subsea v0.1-alpha) reaches 16.7% recall on unseen Lokrum test.',
    'Offshore 191 KB FV_SOUP_V2 · 8–16 px yüzücüde %98,3': 'Offshore 191 KB FV_SOUP_V2 · 98.3% on 8–16 px swimmers',
    'OFF_PICO_KD (SIMD) · 0,185 FA/karo · %84,6 @ 0,3 FA': 'OFF_PICO_KD (SIMD) · 0.185 FA/tile · 84.6% @ 0.3 FA',
    '%80 yakalamada karo başına yanlış alarm (4.512 karo)': 'false alarms per tile at 80% recall (4,512 tiles)',
    'SeaDronesSee (CC0 → Apache 2.0) 4.512 görülmemiş karoda FV_SOUP_V2 %90,7 yakalama (8–16 px küçüklerde %98,3) ve 0,089 FA/karo elde etti.':
      'On 4,512 unseen SeaDronesSee (CC0 → Apache 2.0) tiles, FV_SOUP_V2 achieved 90.7% recall (98.3% on 8–16 px targets) and 0.089 FA/tile.',
    '55,0 KB OFF_PICO_KD (w=0.375 SIMD hizalı) modeli 74,7 KB Nano performansını yakaladı (0,185 FA/karo · %84,6 @ 0,3 FA).':
      '55.0 KB OFF_PICO_KD (w=0.375 SIMD-aligned) matched 74.7 KB Nano performance (0.185 FA/tile · 84.6% @ 0.3 FA).',
    'Gerçek ESP32-P4 kartında üçlü yığın (Offshore Nano + Flâneur + DictarisASR) toplam 268,8 KB arenada birlikte ölçüldü.':
      'Triple stack (Offshore Nano + Flâneur + DictarisASR) measured together on a real ESP32-P4 within a 268.8 KB arena.',
    "VoxHOD-Subsea v0.1-alpha (SeaClear, görülmemiş Lokrum testi): t=0,20'de %16,7 yakalama (deneysel taban).":
      'VoxHOD-Subsea v0.1-alpha (SeaClear, unseen Lokrum test): 16.7% recall at t=0.20 (experimental baseline).',
    "Full int8 · ESP32-P4'te 1,65 ms · 12,0 KB arena": 'Full int8 · 1.65 ms on ESP32-P4 · 12.0 KB arena',
    "Nano int8 · 0,89 ms · 2×2 km'de %60,7 (kural %34,0)": 'Nano int8 · 0.89 ms · 60.7% on 2×2 km (rule 34.0%)',
    'Offshore Nano · Subsea %97,3 · Terra 1 km %82,8': 'Offshore Nano · Subsea 97.3% · Terra 1 km 82.8%',
    '2×2 km Terra (2400 s pil, 1.000 görülmemiş tohum): 21,5 KB Nano %60,7 ile en iyi elle yazılmış kuralı (%34,0) +26,7 puan (1,79×) geçti.':
      '2×2 km Terra (2,400 s battery, 1,000 unseen seeds): 21.5 KB Nano hit 60.7%, beating the best hand-written rule (34.0%) by +26.7 pts (1.79×).',
    'Offshore (sürüklenme, rüzgâr, parlama) 21,5 KB Nano %97,8; Subsea (3B derinlik, akıntı, hidrofon) %97,3 (0,03 yanlış bildirim).':
      'Offshore (leeway drift, wind, sun glint) 21.5 KB Nano 97.8%; Subsea (3D depth, currents, hydrophone) 97.3% (0.03 wrong reports).',
    "Hız ve bellek gerçek ESP32-P4'te ölçüldü: Full 1,652 ms / 12,0 KB arena, Nano 0,888 ms / 10,9 KB arena.":
      'Speed and memory measured on real ESP32-P4: Full 1.652 ms / 12.0 KB arena, Nano 0.888 ms / 10.9 KB arena.',
    'TinyML · Çevrim dışı Türkçe ASR': 'TinyML · Offline Turkish ASR',
    "95 bin ticari-temiz ses klibiyle eğitilmiş, 5 kademeli Pareto ailesi: 84,7 KB'tan 272,6 KB'a kadar açık sözcüklü tam int8 Türkçe CTC konuşma tanıyıcılar (fısıltı komut hattı dahil).":
      'A 5-tier Pareto family trained on 95k commercial-clean clips: open-vocabulary full-int8 Turkish CTC speech recognizers from 84.7 KB to 272.6 KB (including a whispered-command pipeline).',
    'Pico · 100 KB altı Türkçe ASR (FLEURS %40,52 CER)': 'Pico · sub-100 KB Turkish ASR (FLEURS 40.52% CER)',
    "Flagship · ESP32-P4'te 630,5 ms / 4 sn (6,34× RT)": 'Flagship · 630.5 ms / 4 s on ESP32-P4 (6.34× RT)',
    'v2.5 Large · FLEURS %27,76 int8 · 44,9 KB arena': 'v2.5 Large · FLEURS 27.76% int8 · 44.9 KB arena',
    '5 kademeli int8 aile: v2.5 Large (272,6 KB · %27,76 FLEURS), Mid (221,9 KB · %29,69), Flagship (176,9 KB · %31,03), Slim (137,4 KB · %33,07) ve Pico (84,7 KB).':
      '5-tier int8 family: v2.5 Large (272.6 KB · 27.76% FLEURS), Mid (221.9 KB · 29.69%), Flagship (176.9 KB · 31.03%), Slim (137.4 KB · 33.07%), and Pico (84.7 KB).',
    "v2 Flagship gerçek ESP32-P4'te doğrulandı: 4 sn ses için 630,5 ms (6,34× gerçek zamanlı) ve 44,9 KB tensor arena.":
      'v2 Flagship verified on real ESP32-P4: 630.5 ms per 4 s audio (6.34× real-time) and 44.9 KB tensor arena.',
    'stride=2, ReLU6 ve 0-byte InterCTC ile tamamen mikrodenetleyici işlemlerine uygun.':
      'Built with stride=2, ReLU6, and 0-byte InterCTC for full microcontroller op compatibility.',
    'ölçülmedi / sınır': 'not measured / limits',
    'Fısıltılı özel komut veri seti henüz kaydedilmedi.': 'The custom whispered-command dataset has not been recorded yet.',
    'Büyük bulut ASR modellerinin yerini tutmaz; gömülü cihazlar için hafif çevrim dışı taban.':
      'Not a replacement for large cloud ASR models; a lightweight offline baseline for embedded devices.',
    'Yerel LLM · Uyku mekaniği · SymPy + DPO': 'Local LLM · Sleep mechanism · SymPy + DPO',
    'Yerel dil modelleri için internete kapalı (air-gapped) Gündüz/Gece/Sabah durum makinesi. Model gece karantina konteynerinde yüksek entropide hipotez üretir, sabah SymPy ile denetlenir, çelişkiler DPO çifti olarak dışa aktarılır.':
      'An air-gapped Day/Night/Morning state machine for local LLMs. At night the model generates hypotheses at high entropy inside a quarantined container; in the morning SymPy audits them and exports contradictions as DPO pairs.',
    '4 faz': '4 phases',
    'AWAKE → DREAM → AUDIT → EVOLVE durum makinesi': 'AWAKE → DREAM → AUDIT → EVOLVE state machine',
    'Qwen2.5-0.5B 10 tur: 9 KNOWN · 13 DPO · 17 NOISE': 'Qwen2.5-0.5B 10 rounds: 9 KNOWN · 13 DPO · 17 NOISE',
    '4/4 kilit': '4/4 locked',
    'konteyner · non-root · internet kapalı · salt-okunur FS': 'container · non-root · air-gapped · read-only FS',
    "Qwen2.5-0.5B-Instruct (Q4_K_M) + SymPy 1.14.0 ile 10 turluk air-gapped Docker karantina testi: 9 KNOWN, 13 CONTRADICTION (DPO'ya aktarıldı), 17 NOISE.":
      '10-round air-gapped Docker quarantine test with Qwen2.5-0.5B-Instruct (Q4_K_M) + SymPy 1.14.0: 9 KNOWN, 13 CONTRADICTION (exported to DPO), 17 NOISE.',
    'Deterministik LHS − RHS == 0 SymPy alt süreci zaman aşımı ve beyaz liste korumalı.':
      'Deterministic LHS − RHS == 0 SymPy subprocess guarded by timeouts and an allowlist.',
    'Canlı ağırlıklara dokunmaz; tüm DPO çiftleri dış benchmark kapısında (PENDING_BENCHMARK) bekler.':
      'Never touches live weights; all DPO pairs wait at the external benchmark gate (PENDING_BENCHMARK).',
    'yapmaz': 'does not',
    'Genel sohbet üslubunu veya olgusal bilgi eksikliğini düzeltmez (deterministik doğrulayıcı yok).':
      'Does not fix general chat style or factual gaps (no deterministic oracle exists for those).',
    'Otomatik fine-tuning veya otomatik model değişimi yapmaz; çevrimdışı LoRA/DPO verisi üretir.':
      'Does not auto-train or auto-swap models; exports verified datasets for offline LoRA/DPO training.',
    'Canlı Uyku Döngüsü ↓': 'Live Sleep Cycle ↓',
    'Uyku mekaniği · dreamcycle': 'Sleep mechanism · dreamcycle',
    'Yerel dil modeli uyurken kendi hatalarını nasıl ayıklıyor?': 'How does a local LLM audit its own mistakes while sleeping?',
    'Model gündüz uç örnekleri kaydeder, gece internetsiz Linux sandbox içinde yüksek entropide hipotez üretir, sabah SymPy denklemleri kontrol eder ve yalnızca doğrulanan çelişkiler DPO eğitim çifti olarak paketlenir.':
      'By day the model logs edge cases, by night it samples hypotheses at high entropy inside an air-gapped Linux sandbox, by morning SymPy checks every equation, and only verified contradictions pack into DPO pairs.',
    '01 Gündüz': '01 Day',
    '02 Gece': '02 Night',
    '03 Sabah': '03 Morning',
    '04 Evrim': '04 Evolve',
    '↻ sonraki örnek': '↻ next sample',
    'Model uyurken kendi çelişkilerini nasıl yakalıyor?': 'How does a local LLM catch its own contradictions while sleeping?',
    "Karantina kapaklarını kapat, çekirdeğin yüksek entropide ürettiği iddiayı gör, SymPy'nin cebirsel kanıtını izle ve canlı ağırlık kapısının neden kilitli olduğunu kendin dene.":
      'Seal the quarantine blast doors, watch the core emit a high-entropy claim, run the SymPy algebraic proof, and try the locked live-weight upload gate yourself.',
    '01 · AI CORE (AIR-GAPPED)': '01 · AI CORE (AIR-GAPPED)',
    '02 · SYMPY HAVA KİLİDİ': '02 · SYMPY AIRLOCK',
    '03 · DPO & KİLİT': '03 · DPO & LOCK',
    '◎ SymPy Denetle': '◎ Run SymPy Audit',
    '↻ Başka İddia': '↻ Another Claim',
    '⛒ Canlı Ağırlığa Yükle': '⛒ Upload to Live Weights',
    'MODEL İDDİASI': 'MODEL CLAIM',
    'SYMPY KANITI': 'SYMPY PROOF',
    'dreamcycle · deterministik öz-denetim': 'dreamcycle · deterministic self-audit',
    'Modeli bilerek halüsinasyona sokup hatalarını saf kodla ayıklamak': 'Deliberately pushing a local model into hallucinations, then filtering mistakes with pure code',
    'Ortada mistik bir “uyku” yok. Gündüz sıradan bir sohbet botu gibi çalışan modeli gece internetsiz konteynerde yüksek sıcaklıkla (temp 1,0 → 1,45) bilerek serbest bırakıyoruz; sabah ürettiklerini başka bir yapay zekâya değil, doğrudan deterministik matematik koduna (SymPy) denetletiyoruz.':
      'There is no mystical "sleep" here. A model that runs like a normal chatbot by day is deliberately pushed to high temperature (temp 1.0 → 1.45) inside an air-gapped container at night; in the morning, deterministic math code (SymPy)—not another AI—audits what it produced.',
    'SICAKLIK (TEMP)': 'TEMPERATURE (TEMP)',
    'Gündüz (0.20)': 'Day (0.20)',
    'Gece (1.35)': 'Night (1.35)',
    '01 · Gündüz:': '01 · Day:',
    'Normal sohbet botu. Takıldığı uç soruları günlüğe yazar.': 'Normal chatbot. Logs edge cases it struggles with.',
    '02 · Gece (Delirtme):': '02 · Night (High-Temp):',
    '03 · Sabah (Saf Kod):': '03 · Morning (Pure Code):',
    'MODELİN ÜRETTİĞİ ÇIKTI': 'RAW MODEL OUTPUT',
    'SYMPY KODUNUN KARARI (AI DEĞİL)': 'SYMPY CODE VERDICT (NOT AI)',
    'Yerel LLM · SymPy + Python Code Arena · DPO': 'Local LLM · SymPy + Python Code Arena · DPO',
    'Yerel dil modelleri için internete kapalı (air-gapped) Linux Docker sandbox içinde çalışan deterministik doğrulama ve on-policy DPO veri üretim düzeneği. Kodda 3 sn zaman aşımlı birim testleri, matematikte SymPy 1.14.0 + 100 farklı sayıda sağlama kullanır.':
      'Air-gapped Linux Docker verification and on-policy DPO dataset generation harness for local LLMs. Uses 3s-timeout unit tests for Python code and SymPy 1.14.0 + 100-value numeric checks for math.',
    '%70 → %90': '70% → 90%',
    'RTX 4050 train pass@1 (7/10) → pass@4 (9/10) · 7 DPO': 'RTX 4050 train pass@1 (7/10) → pass@4 (9/10) · 7 DPO',
    'Qwen2.5-0.5B SymPy 1.14.0: 9 KNOWN · 13 DPO · 17 NOISE': 'Qwen2.5-0.5B SymPy 1.14.0: 9 KNOWN · 13 DPO · 17 NOISE',
    'internal · read_only · UID 1000 · cap_drop: ALL · 3s': 'internal · read_only · UID 1000 · cap_drop: ALL · 3s',
    'doğrulandı': 'verified',
    'RTX 4050 Code Arena pilotu (BlossomsAI/Qwen2.5-Coder-7B-Instruct-Uncensored, Q4_K_M, 10 train / 6 holdout, Best-of-4, temp=0,75, 15dk 28sn): train pass@1 7/10 (%70) → pass@4 9/10 (%90), 7 sıkı on-policy DPO çifti ve 0 çöp satır.':
      'RTX 4050 Code Arena pilot (BlossomsAI/Qwen2.5-Coder-7B-Instruct-Uncensored, Q4_K_M, 10 train / 6 holdout, Best-of-4, temp=0.75, 15m 28s): train pass@1 7/10 (70%) → pass@4 9/10 (90%), 7 strict on-policy DPO pairs and 0 garbage rows.',
    'Qwen2.5-0.5B-Instruct (Q4_K_M) + SymPy 1.14.0 10 turluk air-gapped test: 9 KNOWN, 13 CONTRADICTION → DPO, 17 NOISE.':
      '10-round air-gapped test with Qwen2.5-0.5B-Instruct (Q4_K_M) + SymPy 1.14.0: 9 KNOWN, 13 CONTRADICTION → DPO, 17 NOISE.',
    '200 görevlik (150 train / 50 holdout) algoritmik & uç-durum suite üreteci, Colab T4 Unsloth DPO eğitimi ve PENDING_BENCHMARK Eval Gate eklendi.':
      'Added 200-task (150 train / 50 holdout) algorithmic & edge-case suite generator, Colab T4 Unsloth DPO training, and PENDING_BENCHMARK Eval Gate.',
    'Canlı ağırlıklara asla otomatik dokunmaz; DPO çiftleri çevrimdışı eğitim + benchmark kapısı sonrası onaylanır.':
      'Never edits live weights automatically; DPO pairs require offline training + benchmark gate approval.',
    'Canlı Mekanik ↓': 'Live Mechanics ↓',
    'ÇEK': 'PULL',
    'KAPAT': 'CLOSE',
    'Matematik (SymPy)': 'Math (SymPy)',
    'Kod Testi (Python)': 'Code Test (Python)',
    'dreamcycle · deterministik kanıt istasyonu': 'dreamcycle · deterministic verification station',
    'Model gece serbestçe yazar, sabah saf kod kanıtlar': 'The model samples freely at night; pure code verifies by morning',
    'Ortada mistik bir “uyku” yok. Gündüz sıradan çalışan modeli gece internetsiz Linux Docker konteynerinde yüksek sıcaklıkla serbest bırakıyoruz; sabah ürettiklerini başka bir yapay zekâ değil, doğrudan':
      'There is no mystical "sleep" here. A model that runs normally by day is pushed to high temperature inside an air-gapped Linux Docker container at night; in the morning, deterministic',
    'SymPy 1.14.0 + 100 farklı sayıda sağlama': 'SymPy 1.14.0 + 100-value cross-checking',
    'veya': 'or',
    '3 sn Python birim testleri': '3s Python unit tests',
    'denetleyip yalnızca kanıtlı hatalardan DPO çifti çıkarıyor.': '—not another AI—audits the outputs and exports DPO pairs only from proven mistakes.',
    '0.25 · Gündüz': '0.25 · Day',
    '0.75 · Sınırda': '0.75 · Borderline',
    '1.20 · Gece': '1.20 · Night',
    '1.45 · Gürültü': '1.45 · Noise',
    '↻ Başka Soru': '↻ Next Claim',
    '100 FARKLI SAYIDA SAĞLAMA (SOL vs SAĞ)': '100-VALUE CROSS-CHECK (LHS vs RHS)',
    '— SOL': '— LHS',
    '— SAĞ (MODEL)': '— RHS (MODEL)',
    'FAREYLE x SEÇ': 'HOVER TO PICK x',
    'RTX 4050 pilot (': 'RTX 4050 pilot (',
    'train pass@1 7/10 (%70) → pass@4 9/10 (%90) · 7 DPO / 0 çöp': 'train pass@1 7/10 (70%) → pass@4 9/10 (90%) · 7 DPO / 0 garbage',
    'Canlı ağırlıklar kilitli — internetsiz Docker (': 'Live weights locked — DPO pairs produced inside air-gapped Docker (',
    ') içinde üretilen DPO çiftleri çevrimdışı eğitilip': ') are trained offline and never promoted without passing',
    'kapısını geçmeden asla güncellenmez.': 'gate.',
    "Fısıltı dahil çevrim dışı Türkçe sesli komutlar için TinyML hattı. ESP32-P4'te 177,6 KB int8 ses modeli 4 sn ses için 630,5 ms (6,34× gerçek zamanlı · 44,9 KB arena) ölçüldü; nihai komut veri seti kayıt aşamasında.":
      'TinyML pipeline for offline Turkish voice commands, including whispered speech. Measured on ESP32-P4: 177.6 KB int8 voice model runs in 630.5 ms per 4 s audio (6.34× real-time · 44.9 KB arena); final command dataset is still being recorded.',
    'İki bilgisayar arasında dosya, klasör ve uygulama açma komutlarını tek hamlede gönderip karşı tarafta açan Beamer çatallaması.':
      'Beamer fork that sends files, folders, and app launch commands to another PC and opens them there in one move.',
    'Python · Masaüstü aracı': 'Python · Desktop tool',
    'Türkçe trend veri setleri': 'Turkish trend datasets',
    "Hugging Face'te Türkçe trend tahmini (24 ay, 66 milyon satır) ve konu kümeleri (turkish-trend-topics) veri setleri.":
      'Turkish trend forecasting (24 months, 66M rows) and topic cluster (turkish-trend-topics) datasets on Hugging Face.',
    'Yer istasyonu · İkinci aşama': 'Ground station · Second stage',
    "VoxHOD'un büyük kardeşi. Google'ın EfficientNet-B0 gövdesine (ImageNet) VoxHOD'un tespit başlığı eklenip tüm ağ HERIDAL ile eğitildi. Mikrodenetleyici için değil.":
      "VoxHOD's bigger sibling. Google's EfficientNet-B0 backbone (ImageNet) with VoxHOD's detection head, the whole network trained on HERIDAL. Not for microcontrollers.",
    '5,2 MB': '5.2 MB',
    'int8 · 4,4 milyon parametre': 'int8 · 4.4 million parameters',
    'aynı yakalama oranında daha az yanlış alarm': 'fewer false alarms at the same catch rate',
    'cihaz hızı henüz ölçülmedi': 'on-device speed not measured yet',
    'Aynı veriyle eğitilmiş VoxHOD modellerine göre 4–5 kat daha az yanlış alarm (int8).': '4–5× fewer false alarms than VoxHOD models trained on the same data (int8).',
    'Kazancın kaynağı boyut değil, ImageNet ön eğitimi.': 'The gain comes from ImageNet pretraining, not size.',
    'ölçülmedi': 'not measured',
    'Cihazdaki hızı.': 'Speed on the device.',
    'Tek eğitim koşusu; tekrar sayısı yok.': 'A single training run; no repeats.',
    'Tek bir ESP32-C6 üzerinde Flipper Zero benzeri el cihazı. OLED menü arayüzü, Wi-Fi ve BLE araçları, RFID ve IR sürücüleri.':
      'A Flipper Zero-style handheld on a single ESP32-C6. OLED menu interface, Wi-Fi and BLE tools, RFID and IR drivers.',
    '1 çip': '1 chip',
    'ESP32-C6, tamamı C ile': 'ESP32-C6, all in C',
    'tarama, erişim noktası, pasif izleme, kanal haritası, BLE radarı': 'scanning, access point, passive monitoring, channel map, BLE radar',
    "her push'ta derleme ve mantık testleri": 'build and logic tests on every push',
    'donanımda çalışıyor': 'works on hardware',
    'Ekran, tuşlar, menüler ve çip üzerindeki Wi-Fi ve BLE araçları gerçek donanımda.': 'The display, buttons, menus and the on-chip Wi-Fi and BLE tools run on real hardware.',
    "GitHub Actions her push'ta yazılımı ESP32-C6 için derliyor, bilgisayar tarafındaki mantık testlerini çalıştırıyor.": 'GitHub Actions builds the firmware for the ESP32-C6 on every push and runs the host-side logic tests.',
    'doğrulanmadı': 'not verified',
    'RFID ve IR sürücüleri yazıldı, monte edilmiş donanımda doğrulanmadı.': 'RFID and IR drivers are written but not verified on assembled hardware.',
    "Yalnızca 2,4 GHz; C6'da 5 GHz radyo yok.": '2.4 GHz only; the C6 has no 5 GHz radio.',
    'Yerel LLM · Yorumlanabilirlik': 'Local LLM · Interpretability',
    "Bilgisayarındaki dil modelini yükler; hangi attention head'in ve davranış yönünün ne yaptığını gösterir, seçtiğin parçaları ölçüp susturur ve sonucu yeni bir model dosyası olarak kaydeder. Bulut API'si, hesap ve telemetri yok.":
      'Loads the language model on your computer; shows what each attention head and behavior direction does, measures and silences the parts you pick, and saves the result as a new model file. No cloud API, no account, no telemetry.',
    'iki head kesilince " Paris" olasılığı (SmolLM2-135M, CPU)': 'probability of " Paris" after cutting two heads (SmolLM2-135M, CPU)',
    'Llama, Qwen2 ve Gemma2 aileleri': 'Llama, Qwen2 and Gemma2 families',
    'bulut çağrısı · telemetri': 'cloud calls · telemetry',
    'doğrulandı': 'verified',
    'Head ablation ve davranış yönü ortogonalizasyonu; tensör şekilleri korunur, çıktı GGUF uyumlu.': 'Head ablation and behavior-direction orthogonalization; tensor shapes are preserved, output is GGUF-compatible.',
    'Gerçek ağırlıklarda: Qwen2.5-0.5B ve SmolLM2-135M.': 'On real weights: Qwen2.5-0.5B and SmolLM2-135M.',
    'Android uygulaması modeli cihazda çalıştırır (llama.cpp, GGUF), sunucusuz.': 'The Android app runs the model on-device (llama.cpp, GGUF), serverless.',
    'yok': 'missing',
    "Yapısal budama v0.1'de yok.": 'Structured pruning is not in v0.1.',
    'Diğer mimariler reddedilir.': 'Other architectures are rejected.',
    'Pekiştirmeli öğrenme · Simülasyon': 'Reinforcement learning · Simulation',
    "Bir kurtarma drone'u için arama beyni. İnsanın yerini bilmeden harita taramayı sıfır ağırlıktan, hızlı ve görselsiz bir simülasyonda öğreniyor; sonra int8'e nicemleniyor.":
      'A search brain for a rescue drone. Without knowing where the person is, it learns to sweep a map from zero weights in a fast, image-free simulation, then gets quantized to int8.',
    'int8 · 52 bin parametre': 'int8 · 52k parameters',
    'yarım genişlik, elle yazılmış kuralla başa baş': 'half width, on par with the hand-written rule',
    'tek dronda en iyi kuralı küçük farkla geçti': 'beat the best rule by a small margin with a single drone',
    'sonuç': 'result',
    'int8 boyutları gerçek dosya boyutları.': 'int8 sizes are real file sizes.',
    'Öğrenen ajan, en iyi elle yazılmış kuralı (yüksek irtifada tara) simülasyonda küçük bir farkla geçti.': 'The learning agent beat the best hand-written rule (sweep at high altitude) in simulation by a small margin.',
    'başarısız / ölçülmedi': 'failed / not measured',
    "Her şey simülasyon: drone'da ya da mikrodenetleyicide hiç çalışmadı.": 'Everything is simulation: it never ran on a drone or a microcontroller.',
    "Çoklu dron, başarı olasılığı head'i ve budama denemeleri başarısız ya da kötü çıktı.": 'Multi-drone, success-probability head and pruning experiments failed or came out poor.',
    'Diğer': 'Other',
    'Diğer projeler': 'Other projects',
    'Küçük ama bitmiş sistemler.': 'Small but finished systems.',
    'Belediye BT teknisyenleri için USB destek terminali. ESP32-P4 seri bağlantıyla dinleyiciye sinyal gönderir; DeepSeek ajanı yalnızca beyaz listedeki araçları çağırır ve bir şey değiştirmeden önce onay ister.':
      'A USB support terminal for municipal IT technicians. An ESP32-P4 sends a signal to the listener over a serial link; a DeepSeek agent calls only whitelisted tools and asks for approval before changing anything.',
    'oyna': 'play',
    'Gezegen ölçeğinde evrim simülasyonu. Her tohum kendi kimyasına sahip bir gezegen üretir; 38 organ tipine sahip canlılar mutasyon ve seçilimle evrimleşir. Android sürümü kapalı testte.':
      'A planet-scale evolution simulation. Each seed produces a planet with its own chemistry; creatures with 38 organ types evolve through mutation and selection. The Android version is in closed testing.',
    'Bir DM ile bir oyuncu için çevrim içi D&D 5e masası. Bitti.': 'An online D&D 5e table for one DM and one player. Finished.',
    'Belirti anketine göre olası hastalıkları sıralayan Android uygulaması. Bitirme projem.': 'An Android app that ranks likely conditions from a symptom survey. My graduation project.',
    'Fısıltı dahil çevrim dışı Türkçe sesli komutlar için eğitim hattı. Komut veri seti henüz kaydedilmedi.':
      'A training pipeline for offline Turkish voice commands, including whispered speech. The command dataset has not been recorded yet.',
    'köprü': 'bridge',
    "İki laptopu tek masaüstü yapar: ana PC'nin ekranını ikinci laptopa 60 FPS uzatır.": "Turns two laptops into one desktop: extends the main PC's screen to the second laptop at 60 FPS.",
    'Türkçe trend veri seti': 'Turkish trends dataset',
    "Hugging Face'te Türkçe trend tahmini veri seti: 24 ay, 66 milyon satır.": 'A Turkish trend-forecasting dataset on Hugging Face: 24 months, 66 million rows.',
    'Python · veri hattı': 'Python · data pipeline',

    /* ---------- süreç çarkı ---------- */
    'Bir modeli karta nasıl indiriyorum': 'How I get a model onto the board',
    'AŞAMA': 'STAGE',
    'AYIR': 'SPLIT',
    'KUR': 'BUILD',
    'BUDA': 'PRUNE',
    'NİCEMLE': 'QUANT',
    'ELE': 'FILTER',
    'ÖLÇ': 'MEASURE',
    'REPO TELEMETRİSİ': 'REPO TELEMETRY',
    'Kaynaktan Bağımsız Test Ayrımı': 'Source-Independent Test Split',
    'Test metriklerinin eğitim dağılımını sızdırmaması için veri setlerini kaynağa ve sahneye göre en baştan ayırıyorum.': "I split the datasets by source and scene from the very start so the test metrics don't leak the training distribution.",
    'InviolusOCR; eğitimde hiç görülmemiş 12.093 satırda (%77,3), gerçek sahne metinlerinde (TS-TR, %56,2) ve basılı belgelerde (%46,5) ayrı ayrı ölçüldü.':
      'InviolusOCR was measured separately on 12,093 lines never seen in training (77.3%), on real scene text (TS-TR, 56.2%) and on printed documents (46.5%).',
    'Kartın İşlemlerine Göre Mimari': "Architecture Built Around the Board's Ops",
    'Modeli önce GPU’da şişirip sonra karta sıkıştırmaya çalışmak yerine doğrudan TFLite Micro işlemlerine uygun kuruyorum.': 'Instead of bloating the model on a GPU and then squeezing it onto the board, I build it directly around the operations TFLite Micro supports.',
    'InviolusOCR’da BiLSTM yerine evrişimli CTC çıkışı kullanmak, int8’e geçişteki doğruluk kaybını 26–48 puandan yaklaşık 1 puana indirdi.':
      'In InviolusOCR, using a convolutional CTC output instead of a BiLSTM cut the accuracy loss at the int8 conversion from 26–48 points to about 1 point.',
    'Yapısal Kanal Budama': 'Structured Channel Pruning',
    'Büyük modeli eğittikten sonra kanalları yapısal olarak budayıp aynı süre sıfırdan eğitilen kontrol modelleriyle kıyaslıyorum.': 'After training the large model I prune channels structurally and compare against control models trained from scratch for the same time.',
    'Small (298 KB) ve Nano (171 KB), Base’den kanal budanarak üretildi ve üç test setinde de sıfırdan eğitilen kontrolleri eşleştirilmiş testte geçti (McNemar, p ≤ 0,016).':
      'Small (298 KB) and Nano (171 KB) were produced by channel-pruning Base, and beat the from-scratch controls on all three test sets in a paired test (McNemar, p ≤ 0.016).',
    'Tam int8 ve QAT': 'Full int8 and QAT',
    'Nicemleme farkındalıklı eğitim (QAT) ile hem ağırlıkları hem aktivasyonları tam int8’e indirip float modelle farkı ölçüyorum.': 'With quantization-aware training (QAT) I take both weights and activations down to full int8 and measure the gap to the float model.',
    'VoxHOD v3 tam int8 olarak 197 KB (136.547 parametre) yer kaplıyor ve QAT sayesinde float modelden en fazla yarım puan geride kalıyor.':
      'VoxHOD v3 takes 197 KB as full int8 (136,547 parameters) and, thanks to QAT, trails the float model by at most half a point.',
    'Önceden Konmuş Eşik Kapısı': 'Pre-Set Threshold Gate',
    'Her fikir önceden belirlenmiş bir eşiği geçerse yayımlanıyor; geçemeyen denemeler repoda açıkça başarısız olarak yazılıyor.': 'Each idea ships only if it passes a threshold set beforehand; experiments that fail are written up in the repo as failures.',
    'VoxHOD’da büyük öğretmenden damıtma (8’e karşı 8 koşu) ve SARD verisi eşiği geçemedi; Flâneur’de çoklu dron ve budama denemeleri başarısız çıktı.':
      "In VoxHOD, distillation from a large teacher (8-vs-8 runs) and the SARD data didn't pass the threshold; in Flâneur, the multi-drone and pruning experiments failed.",
    'Gerçek Kartta Hız ve Sınırlar': 'Speed and Limits on a Real Board',
    'Yayımlanan TFLite dosyasını ESP32-P4 veya ESP32-C6 kartına yükleyip milisaniye ve doğruluk farkını birebir ölçüyorum.': 'I load the published TFLite file onto an ESP32-P4 or ESP32-C6 and measure the milliseconds and the accuracy gap one-to-one.',
    'ESP32-P4’te VoxHOD karo başına 321 ms (nano 151 ms), InviolusOCR Nano ~420 ms. Henüz uçuşta veya monte donanımda denenmeyenler README’de açıkça yazılı.':
      'On the ESP32-P4, VoxHOD takes 321 ms per tile (nano 151 ms), InviolusOCR Nano ~420 ms. What has not yet been tried in flight or on assembled hardware is written plainly in the README.',

    /* ---------- disket ---------- */
    'Modellerim bir diskete sığar mı?': 'Do my models fit on a floppy disk?',
    "1,44 MB'lık bir disket bugün çok küçük. Yine de ana TinyML modellerimin 7'si birden tek bir diskete sığıyor. Modelleri seçip toplamı kendin gör.":
      'A 1.44 MB floppy is tiny today. Still, 7 of my core TinyML models fit on a single one together. Pick the models and see the total yourself.',
    'Flâneur Nano (yarım genişlik)': 'Flâneur Nano (half width)',
    'int8 · 2×2 km %60,7 · Offshore %97,8': 'int8 · 2×2 km 60.7% · Offshore 97.8%',
    'ESP32-P4: 0,89 ms · 10,9 KB arena': 'ESP32-P4: 0.89 ms · 10.9 KB arena',
    'int8 · SIMD w=0.375 · %84,6 @ 0,3 FA': 'int8 · SIMD w=0.375 · 84.6% @ 0.3 FA',
    'SeaDronesSee 0,185 FA/karo': 'SeaDronesSee 0.185 FA/tile',
    'int8 · 52 bin parametre · Terra/Deniz/Su altı': 'int8 · 52k params · Terra/Offshore/Subsea',
    'ESP32-P4: 1,65 ms · 12,0 KB arena': 'ESP32-P4: 1.65 ms · 12.0 KB arena',
    'int8 · %83,3 @ 0,3 FA · 0,193 FA/karo': 'int8 · 83.3% @ 0.3 FA · 0.193 FA/tile',
    'ESP32-P4: 155,1 ms / karo · 211,9 KB arena': 'ESP32-P4: 155.1 ms / tile · 211.9 KB arena',
    'int8 · 100 KB altı açık sözcüklü Türkçe ASR': 'int8 · sub-100 KB open-vocab Turkish ASR',
    'FLEURS %40,52 · CV %45,13 CER': 'FLEURS 40.52% · CV 45.13% CER',
    'int8 · Türkçe CTC ASR · FLEURS %31,03 CER': 'int8 · Turkish CTC ASR · FLEURS 31.03% CER',
    'ESP32-P4: 630,5 ms / 4 sn (6,34× RT)': 'ESP32-P4: 630.5 ms / 4 s (6.34× RT)',
    'int8 · HERIDAL %84,1 @ 0,3 FA · WiSARD %67,7': 'int8 · HERIDAL 84.1% @ 0.3 FA · WiSARD 67.7%',
    'ESP32-P4: 335,7 ms / karo': 'ESP32-P4: 335.7 ms / tile',
    'Doğrulama modu': 'Verification mode',
    'Model sıcaklığı': 'Model temperature',
    'Model sıcaklığına göre değişen çekirdek görseli': 'Core visual reacting to model temperature',
    'Denklemin sol ve sağ tarafını 100 noktada karşılaştıran grafik': '100-value plot comparing LHS and RHS of the equation',
    'int8 dosya boyutları': 'int8 file sizes',
    '0 model': '0 models',
    'Soldan en az bir model seç.': 'Pick at least one model on the left.',
    'Flâneur (yarım genişlik)': 'Flâneur (half width)',
    'int8 · 13,7 bin parametre · simülasyon': 'int8 · 13.7k parameters · simulation',
    'simülasyon (kuralla başa baş)': 'simulation (on par with the rule)',
    'Flâneur (tam)': 'Flâneur (full)',
    'int8 · 52 bin parametre · simülasyon': 'int8 · 52k parameters · simulation',
    'simülasyon (1 km’de kuralı geçti)': 'simulation (beat the rule at 1 km)',
    'int8 · arama-kurtarma kişi tespiti': 'int8 · search-and-rescue person detection',
    'ESP32-P4: 151 ms / karo': 'ESP32-P4: 151 ms / tile',
    'int8 · Türkçe satır OCR (budanmış)': 'int8 · Turkish line OCR (pruned)',
    'ESP32-P4: ~420 ms / satır': 'ESP32-P4: ~420 ms / line',
    'int8 · 136.547 parametre · HERIDAL %83,9': 'int8 · 136,547 parameters · HERIDAL 83.9%',
    'ESP32-P4: 321 ms / karo': 'ESP32-P4: 321 ms / tile',
    'ESP32-P4: 760 ms / satır': 'ESP32-P4: 760 ms / line',
    'int8 · %77,3 görülmemiş satırda tam doğru': 'int8 · 77.3% exact on unseen lines',
    'referans int8 model': 'reference int8 model',
    'VoxScout (yer istasyonu)': 'VoxScout (ground station)',
    'int8 · EfficientNet-B0 · 4,4M parametre': 'int8 · EfficientNet-B0 · 4.4M parameters',
    '4–5× daha az yanlış alarm (yer istasyonu)': '4–5× fewer false alarms (ground station)',

    /* ---------- kayıt ---------- */
    'Kod dışında da bir geçmişim var': "There's a history beyond code",
    'Kaydırdıkça dosyalar yana akar. Birine tıklarsan oraya gider.': 'As you scroll, the files slide sideways. Click one to jump to it.',
    '↓ kaydır': '↓ scroll',
    'DENEYİM · SÖZLEŞMELİ / STAJYER': 'EXPERIENCE · CONTRACT / INTERN',
    'SAHA VERİSİ · İŞ BİRLİĞİ': 'FIELD DATA · COLLABORATION',
    'EĞİTİM · ÖN LİSANS': 'EDUCATION · ASSOCIATE DEGREE',
    'DENEYİM · TAM ZAMANLI': 'EXPERIENCE · FULL-TIME',
    'BAŞLANGIÇ · ALGORİTMA & ARDUINO': 'BEGINNINGS · ALGORITHMS & ARDUINO',
    'OCAK 2027': 'JAN 2027',
    'OME Marketing (Dubai, uzaktan) için Expo (React Native) ve Supabase kullanarak "Onaylı Emlak" emlak pazaryeri mobil uygulamasını geliştirdim ve Stripe ödeme entegrasyonunu ekledim.':
      'For OME Marketing (Dubai, remote) I built the "Onaylı Emlak" real-estate marketplace mobile app with Expo (React Native) and Supabase, and added the Stripe payment integration.',
    'OME Marketing · Dubai (Uzaktan)': 'OME Marketing · Dubai (Remote)',
    'Hava Kuvvetlerinde 21 yıl görev yapmış Ferhat Tatık’ın çektiği Türk drone görüntüleriyle VoxHOD-NC (v2) dalını eğittim; o görüntülerde bulunan kişi oranı %32,9’dan %62,2’ye çıktı.':
      'I trained the VoxHOD-NC (v2) branch on Turkish drone footage shot by Ferhat Tatık, who served 21 years in the Air Force; the share of people found in that footage rose from 32.9% to 62.2%.',
    'Türk drone görüntüleri · yanlış alarm hâlâ yüksek, deneysel': 'Turkish drone footage · false alarms still high, experimental',
    'Karadeniz Teknik Üniversitesi Trabzon MYO Bilgisayar Programcılığı programında C#, Python, Kotlin/Android, SQL Server ve Orange3 ile makine öğrenmesi iş akışları üzerine çalıştım.':
      "In the Computer Programming program at Karadeniz Technical University Trabzon Vocational School I worked on machine-learning workflows with C#, Python, Kotlin/Android, SQL Server and Orange3.",
    'Karadeniz Teknik Üniversitesi': 'Karadeniz Technical University',
    'Bilgisayar Programcılığı · Ocak 2027 mezuniyet beklentisi': 'Computer Programming · expected graduation January 2027',
    'Ankara’da Infrew bünyesinde geliri artırmaya yönelik satış planları hazırlayıp uyguladım; şirketin web sitesi ve çevrimiçi yayınları için teknik ve ticari içerik yazdım.':
      "At Infrew in Ankara I prepared and carried out sales plans aimed at growing revenue, and wrote technical and commercial content for the company's website and online publications.",
    'Satış Uzmanı · Ocak 2022 – Ocak 2024': 'Sales Specialist · Jan 2022 – Jan 2024',
    'Gençlik ve Spor Bakanlığı’nın Sinop’taki devlet destekli "Kod Adı 2023" programında temel algoritmaları öğrendim ve Arduino ile ilk donanım adımlarımı burada attım.':
      'In the Ministry of Youth and Sports’ state-backed "Kod Adı 2023" program in Sinop I learned basic algorithms and took my first hardware steps with Arduino.',
    'Ekim 2018 – Nisan 2019': 'Oct 2018 – Apr 2019',
    'Expo büyüsü': 'Expo sorcery',
    'Stripe sabrı': 'Stripe patience',
    'Saat dilimi uyumu': 'Time-zone harmony',
    'int8 nicemleme': 'int8 quantization',
    'Yanlış alarm affı': 'False-alarm forgiveness',
    'Drone görüntü açlığı': 'Drone-footage hunger',
    'Staj motivasyonu': 'Internship motivation',
    'Orange3 sevgisi': 'Orange3 love',
    'Sabah dersi': 'Morning lectures',
    'İkna gücü': 'Persuasion',
    'Excel dayanıklılığı': 'Excel endurance',
    'Telefon ezberi': 'Phone-script memory',
    'Arduino LED yakma': 'Arduino LED blinking',
    'Algoritma sezgisi': 'Algorithm intuition',
    'Kablo karmaşası': 'Cable chaos',

    /* ---------- notlar ---------- */
    'Notlar': 'Notes',
    'Kısaca bilmen gerekenler': 'What you should know, briefly',
    'Bir başlığa tıkla, kısa notu oku.': 'Click a heading to read the short note.',
    'Başarısız denemeleri de yazıyorum': 'I write up the failed attempts too',
    "Gömülü ML'de iyi görünen bir model int8'e inince ya da kamera değişince çökebilir. Her sürüm önceden belirlediğim bir eşiği geçerse yayımlanıyor. VoxHOD'da damıtma ve SARD verisi geçemedi; Flâneur'de çoklu dron ve budama kötü çıktı. Bunları README'ye yazmak, modeli kullanacak kişinin haftalarını kurtarır.":
      "In embedded ML, a model that looks good can fall apart when it goes to int8 or the camera changes. Each release ships only if it passes a threshold I set beforehand. In VoxHOD, distillation and the SARD data didn't pass; in Flâneur, multi-drone and pruning came out poor. Writing that in the README saves whoever uses the model weeks.",
    "200 KB'ın altına böyle sığıyor": "That's how it fits under 200 KB",
    "İlk günden kartın desteklediği işlemlere göre tasarlayarak: çapasız başlık, yalnızca TFLite Micro işlemleri, eğitim sırasında nicemleme (QAT) ve yapısal kanal budama. OCR'da BiLSTM'i evrişimli bir çıkışla değiştirmek, int8 kaybını 26–48 puandan yaklaşık 1 puana indirdi.":
      'By designing for the operations the board supports from day one: anchor-free head, only TFLite Micro ops, quantization-aware training (QAT) and structured channel pruning. In the OCR model, replacing the BiLSTM with a convolutional output cut the int8 loss from 26–48 points to about 1 point.',
    'Yalnızca gömülü değilim': "I'm not only embedded",
    'TypeScript, React, Vite, Node.js/Express, WebSocket, WebRTC, React Native (Expo), Kotlin (Jetpack Compose), Firebase, Supabase ve Stripe ile çalışıyorum. OME Marketing için emlak pazaryeri uygulaması, Açık Masa, Shaman ve evosim bu taraftan.':
      'I work with TypeScript, React, Vite, Node.js/Express, WebSocket, WebRTC, React Native (Expo), Kotlin (Jetpack Compose), Firebase, Supabase and Stripe. The real-estate marketplace app for OME Marketing, Açık Masa, Shaman and evosim are on this side.',
    'Şu an aradığım iş': "The job I'm looking for right now",
    "Junior yazılım geliştirici rolleri, staj, freelance işler ve iş birlikleri; uzaktan da olur. Karadeniz Teknik Üniversitesi Bilgisayar Programcılığı ön lisansından staj zorunluluğunun ardından Ocak 2027'de mezun olmayı bekliyorum. En kolay ulaşım: e-posta ya da GitHub.":
      'Junior software developer roles, internships, freelance work and collaborations; remote is fine. I expect to graduate from the Computer Programming associate degree at Karadeniz Technical University in January 2027, after the mandatory internship. Easiest way to reach me: email or GitHub.',
    'Kahve dayanıklılığı': 'Coffee endurance',
    'LARPER': 'LARPER',
    'Kablo düzeni': 'Cable management',
    'ÖLÇ.': 'MEASURE.',
    'BUDA.': 'PRUNE.',
    'KARTA': 'FLASH',
    'YAZ.': 'IT.',
    'Junior yazılım geliştirici, staj ya da freelance iş arıyorum. Gömülü sistemler, TinyML, web ve mobil üzerinde çalışabilirim; uzaktan da olur. Neyi ölçtüğümü de neyi ölçemediğimi de açıkça yazarım. Benimle çalışmak isterseniz:':
      "I'm looking for a junior software developer role, an internship or freelance work. I can work on embedded systems, TinyML, web and mobile; remote is fine. I write down what I measured and what I couldn't measure, plainly. If you'd like to work with me:",
    'e-posta': 'email',
    'yalan': 'lie',
    '© 2026 Erdem Aslan · Elle yazılmış HTML, CSS ve JS. Çerçeve yok, takip yok.': '© 2026 Erdem Aslan · Hand-written HTML, CSS and JS. No framework, no tracking.',

    /* ---------- imleç etiketleri, açılış, öznitelikler ---------- */
    'sürükle': 'drag',
    'tara': 'scan',
    'dosyaya git': 'go to file',
    'yaz': 'write',
    'git': 'go',
    'aç ↗': 'open ↗',
    'aç / kapat': 'open / close',
    'etiketi sök': 'peel the label',
    'etiketi geri yapıştır': 'stick the label back',
    'yükleniyor': 'loading',
    'ready: ölçülen ve ölçülmeyen her şey açık.': 'ready: everything measured and unmeasured is out in the open.',
    'Bölümler': 'Sections',
    'Erdem Aslan, başa dön': 'Erdem Aslan, back to top',
    'Kısayollar': 'Shortcuts',
    'Drone görüntüsünde insan arama canlandırması': 'Person-search animation on drone footage',
    '3D model seçimi': '3D model selection',
    '3 boyutlu etkileşimli model alanı': 'Interactive 3D model area',
    'Süreç aşamaları': 'Process stages',
    'Önceki aşama': 'Previous stage',
    'Sonraki aşama': 'Next stage',
    'Erdem Aslan: halftone portre': 'Erdem Aslan: halftone portrait',
    'Karakter istatistikleri': 'Character stats',
    'Erdem Wilkinson. Etiketi sökersen arkasında Erdem Aslan yazıyor': 'Erdem Wilkinson. Peel the label and Erdem Aslan is underneath',
    'Erdem Aslan: ESP32 için C (ESP-IDF) yazılımı, mikrodenetleyicide çalışan tam int8 modeller, web ve mobil uygulamalar. Ölçülen ve ölçülmeyen her şey açıkça yazılı.':
      'Erdem Aslan: C (ESP-IDF) firmware for the ESP32, full-int8 models running on microcontrollers, web and mobile apps. Everything measured and unmeasured is written plainly.',
    /* ---------- deniz ailesi ve 2026-12-02 depo güncellemesi ---------- */
    "v1.0 ısı haritası dosyaları: 75 KB'lık nano, %80 bulma oranında yanlış alarmı 0,50'den 0,23'e indirdi; ESP32-P4'te karo başına 155 ms ölçüldü.": 'v1.0 heat-only files: the 75 KB nano cut false alarms at 80% recall from 0.50 to 0.23; measured at 155 ms per tile on the ESP32-P4.',
    "VoxHOD-Offshore (SeaDronesSee, CC0): görülmemiş testte karo başına 0,3 yanlış alarmda yüzücülerin %88,9'u bulundu; P4'te Flâneur ve ses modeliyle aynı kartta çalışıyor.": 'VoxHOD-Offshore (SeaDronesSee, CC0): found 88.9% of swimmers at 0.3 false alarms per tile on the unseen test; runs on one P4 together with Flâneur and a voice model.',
    "Su altı sürümü (VoxHOD-Subsea) ilk denemede %9,7'de kaldı; v1.1 hazırlanıyor.": 'The underwater version (VoxHOD-Subsea) reached only 9.7% in its first try; v1.1 is in progress.',
    "int8 · 52 bin parametre · ESP32-P4'te 1,65 ms": 'int8 · 52k parameters · 1.65 ms on the ESP32-P4',
    "yarım genişlik · P4'te 0,89 ms · kuralla başa baş": 'half width · 0.89 ms on the P4 · on par with the rule',
    "1 km'de int8 başarı · en iyi kural %80,6": 'int8 success on 1 km · best rule 80.6%',
    "Hız ve bellek gerçek ESP32-P4'te ölçüldü: 1,65 ms, 12 KB arena.": 'Speed and memory measured on a real ESP32-P4: 1.65 ms, 12 KB arena.',
    'Yeni deniz üstü ve su altı ortamlarında 1.000 görülmemiş bölümde %97,3 ve %97,4 başarı (simülasyon).': 'In the new offshore and underwater environments: 97.3% and 97.4% success over 1,000 unseen episodes (simulation).',
    "Politika yalnızca simülasyonda sınandı; gerçek bir drone'da uçmadı.": 'The policy was only tested in simulation; it has not flown on a real drone.',
    'ESP32-P4 üzerinde 197 KB tam int8 kişi tespit modeli (VoxHOD v3) ve 60,2 KB arama politikası (Flâneur) taşımak üzere kurgulanmış dört pervaneli arama-kurtarma drone konsepti.': 'A four-propeller search-and-rescue drone concept built to carry a 197 KB full-int8 person detector (VoxHOD v3) and a 60.2 KB search policy (Flâneur) on an ESP32-P4.',
    'Flâneur · 60,2 KB · 1,65 ms (P4)': 'Flâneur · 60.2 KB · 1.65 ms (P4)',
    'VOX-OFFSHORE // DENİZ-SAR': 'VOX-OFFSHORE // SEA-SAR',
    'VOX-SUBSEA // MİNİ-AUV': 'VOX-SUBSEA // MINI-AUV',
    'SU ÜSTÜ ARAMA · 360 MM · IP67 · YÜZER': 'ABOVE-WATER SEARCH · 360 MM · IP67 · FLOATS',
    'SU ALTI ARAMA · 340 MM · 0–50 M · SESSİZ': 'UNDERWATER SEARCH · 340 MM · 0–50 M · QUIET',
    'Denizin 20–80 m üstünde arayan kapalı gövdeli dron. Turuncu üst kabuk, alüminyum ısı tabanı ve iki EPP ponton: pili biterse suya konar, batmaz. Burundaki SC2336 kamera nadirden 20° öne bakar; CPL filtre su parlamasını keser. ESP32-P4’te VoxHOD-Offshore (SeaDronesSee ile eğitildi) yüzücü adayı bulur, dron +25° dönüp parlamayı eler, Flâneur rüzgâra göre rotayı ve eve dönüşü seçer.': 'A closed-hull drone that searches 20–80 m above the sea. Orange top shell, aluminium heat-sink base and two EPP pontoons: if the battery runs out it lands on the water and floats. The SC2336 camera in the nose looks 20° forward of straight down; a CPL filter cuts sea glare. On the ESP32-P4, VoxHOD-Offshore (trained on SeaDronesSee) finds swimmer candidates, the drone turns +25° to rule out glare, and Flâneur picks the route and the way home for the wind.',
    'Vatoz kanatlı, torpido gövdeli küçük insansız denizaltı. Pil ve elektronik 6061 alüminyum basınç tüpünde; önde Ø86 mm akrilik kubbe göz, kanat uçlarında kameradan uzak iki LED. Darbe-ve-süzül: iticiler kısa çalışır, sonra 0 rpm süzülür ve pasif hidrofon dinler. Arızada motorları keser, +50 g yüzerlikle kendiliğinden yüzeye çıkar.': 'A small uncrewed submarine with ray-like wings and a torpedo body. Battery and electronics sit in a 6061 aluminium pressure tube; a Ø86 mm acrylic dome eye at the front and two LEDs on the wing tips, away from the camera. Burst-and-glide: the thrusters run briefly, then it glides at 0 rpm while a passive hydrophone listens. On a fault it cuts the motors and rises to the surface on +50 g of buoyancy.',
    'Tespit': 'Detection',
    'Rota': 'Route',
    'Gövde': 'Body',
    'Hareket': 'Motion',
    'Kütle / süre (hesap)': 'Mass / time (calc.)',
    'Derinlik / süre (hesap)': 'Depth / time (calc.)',
    'VoxHOD-Offshore · 74,7 KB · 155 ms (P4)': 'VoxHOD-Offshore · 74.7 KB · 155 ms (P4)',
    'Flâneur · 1,65 ms · simülasyonda %97,3': 'Flâneur · 1.65 ms · 97.3% in simulation',
    '≈1.050 g · ≈32 dk sakin': '≈1,050 g · ≈32 min calm',
    'VoxHOD-Subsea · hazırlanıyor (v1.1)': 'VoxHOD-Subsea · in progress (v1.1)',
    'Flâneur · darbe ve süzül · simülasyonda %97,4': 'Flâneur · burst and glide · 97.4% in simulation',
    '340 × 310 mm · 4 Kort itici': '340 × 310 mm · 4 Kort-nozzle thrusters',
    '0–50 m · ≈4 saat': '0–50 m · ≈4 hours',
    'Patlatılmış Görünüm ve Dron Bilgisi ile kabuğu, ısı tabanını, pontonları ve kamera podunu inceleyebilirsin.': 'Use Exploded View and Drone Info to look at the shell, the heat-sink base, the pontoons and the camera pod.',
    'Patlatılmış Görünüm ve Dron Bilgisi ile kubbeyi, basınç tüpünü, iticileri ve kızağı inceleyebilirsin.': 'Use Exploded View and Drone Info to look at the dome, the pressure tube, the thrusters and the skid.',
    '◎ Kamera İzi: AÇIK': '◎ Camera Footprint: ON',
    '◎ Kamera İzi: KAPALI': '◎ Camera Footprint: OFF',
    '◎ Kamera ve Işık: AÇIK': '◎ Camera and Light: ON',
    '◎ Kamera ve Işık: KAPALI': '◎ Camera and Light: OFF',
  };

  /* ---------- sayı ve kalıp çevirileri (dinamik metinler) ---------- */
  const numFix = (s) => s.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\.(\d{3})(?!\d)/g, '$1,$2');
  const PATS = [
    [/^(\d+)\/(\d+) insan$/, (m) => `${m[1]}/${m[2]} humans`],
    [/^AŞAMA \/\/ (\d+) \/ (\d+)$/, (m) => `STAGE // ${m[1]} / ${m[2]}`],
    [/^(\d+) model seçili$/, (m) => `${m[1]} models selected`],
    [/^(\d+)% \/ 1,44 MB$/, (m) => `${m[1]}% / 1.44 MB`],
    [/^%([\d.,]+)$/, (m) => `${numFix(m[1])}%`],
    [/^([\d.,]+) (KB|MB)$/, (m) => `${numFix(m[1])} ${m[2]}`],
    [/^karo #(\d+) · ESP32-P4 ölçüyor \(321 ms\)\.\.\.$/, (m) => `tile #${m[1]} · ESP32-P4 measuring (321 ms)...`],
    [/^karo #(\d+) · 321 ms · İNSAN BULUNDU \(int8\) · honk$/, (m) => `tile #${m[1]} · 321 ms · HUMAN FOUND (int8) · honk`],
    [/^karo #(\d+) · 321 ms · yanlış alarm \(0,35\/karo\)$/, (m) => `tile #${m[1]} · 321 ms · false alarm (0.35/tile)`],
    [/^karo #(\d+) · 321 ms · kaçırıldı \(%16,1 pay\)$/, (m) => `tile #${m[1]} · 321 ms · missed (16.1% share)`],
    [/^karo #(\d+) · 321 ms · temiz$/, (m) => `tile #${m[1]} · 321 ms · clean`],
    [/^Seçtiğin (\d+) modelin tamamı tek bir 1,44 MB diskete sığıyor; geriye ([\d,]+) KB boş yer kalıyor\.$/, (m) => `All ${m[1]} models you picked fit on a single 1.44 MB floppy; ${numFix(m[2])} KB left over.`],
    [/^Yer istasyonu modeli \(VoxScout, 5,2 MB\) eklendiğinde toplam (\d+) disket gerekiyor; mikrodenetleyici modellerinin tamamı ise tek diskete sığıyor\.$/,
      (m) => `With the ground-station model (VoxScout, 5.2 MB) added you need ${m[1]} floppies in total; all the microcontroller models still fit on one.`],
  ];

  const norm = (s) => s.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  const MAP = new Map(Object.entries(DICT).map(([k, v]) => [norm(k), v]));

  function tr(text) {
    const lead = text.match(/^\s*/)[0];
    const trail = text.match(/\s*$/)[0];
    let core = norm(text);
    if (!core) return null;
    let wrapped = false;
    if (core.length > 2 && core[0] === '“' && core[core.length - 1] === '”') { core = core.slice(1, -1); wrapped = true; }
    let out = MAP.get(core);
    if (out === undefined) {
      for (const [re, fn] of PATS) {
        const m = core.match(re);
        if (m) { out = fn(m); break; }
      }
    }
    if (out === undefined) return null;
    if (wrapped) out = `“${out}”`;
    return lead + out + trail;
  }

  /* ---------- durum ---------- */
  const KEY = 'lang';
  let lang = 'tr';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const saved = localStorage.getItem(KEY);
    lang = q === 'en' || q === 'tr' ? q : saved === 'en' || saved === 'tr' ? saved : 'en';
  } catch (e) { lang = 'en'; }

  const orig = new WeakMap(); // düğüm -> {tr, en}
  const origAttr = new WeakMap(); // eleman -> {attr: {tr, en}}
  const ATTRS = ['aria-label', 'alt', 'title', 'data-cur'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CANVAS']);

  function okNode(n) {
    const p = n.parentElement;
    return p && !SKIP.has(p.tagName) && !p.closest('[data-no-i18n]');
  }

  function applyText(n) {
    if (lang !== 'en' || !okNode(n)) return;
    const v = n.nodeValue;
    const o = orig.get(n);
    if (o && o.en === v) return;
    const e = tr(v);
    if (e !== null && e !== v) { orig.set(n, { tr: v, en: e }); n.nodeValue = e; }
  }

  function applyAttrs(el) {
    if (lang !== 'en' || el.nodeType !== 1) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute(a);
      const rec = origAttr.get(el) || {};
      if (rec[a] && rec[a].en === v) continue;
      const e = tr(v);
      if (e !== null && e !== v) {
        rec[a] = { tr: v, en: e };
        origAttr.set(el, rec);
        el.setAttribute(a, e);
      }
    }
  }

  function walk(root) {
    if (root.nodeType === 3) { applyText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) applyAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) applyText(n);
      else applyAttrs(n);
      n = tw.nextNode();
    }
  }

  function restore(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = tw.nextNode();
    while (n) {
      if (n.nodeType === 3) {
        const o = orig.get(n);
        if (o && n.nodeValue === o.en) n.nodeValue = o.tr;
      } else {
        const rec = origAttr.get(n);
        if (rec) {
          for (const a in rec) if (n.getAttribute(a) === rec[a].en) n.setAttribute(a, rec[a].tr);
          origAttr.delete(n);
        }
      }
      n = tw.nextNode();
    }
  }

  let titleTr = '';
  let descTr = '';
  function setMeta() {
    const m = document.querySelector('meta[name="description"]');
    if (!titleTr) titleTr = document.title;
    if (m && !descTr) descTr = m.getAttribute('content') || '';
    if (lang === 'en') {
      const t = tr(titleTr);
      if (t) document.title = t;
      if (m) { const d = tr(descTr); if (d) m.setAttribute('content', d); }
    } else {
      document.title = titleTr;
      if (m) m.setAttribute('content', descTr);
    }
  }

  const mo = new MutationObserver((muts) => {
    if (lang !== 'en') return;
    for (const mu of muts) {
      if (mu.type === 'characterData') applyText(mu.target);
      else if (mu.type === 'childList') mu.addedNodes.forEach((n) => walk(n));
      else if (mu.type === 'attributes') applyAttrs(mu.target);
    }
  });
  function observe() {
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ---------- düğme ---------- */
  let btn = null;
  function paintBtn() {
    if (!btn) return;
    btn.querySelectorAll('[data-l]').forEach((s) => s.classList.toggle('on', s.dataset.l === lang));
    btn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
  }

  function setLang(l, save) {
    lang = l;
    document.documentElement.lang = l;
    if (save !== false) { try { localStorage.setItem(KEY, l); } catch (e) { /* yoksay */ } }
    if (l === 'en') walk(document.body);
    else restore(document.body);
    setMeta();
    paintBtn();
    window.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  function mountBtn() {
    const host = document.querySelector('.nav-right');
    if (!host) return;
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-btn';
    btn.setAttribute('aria-label', 'Dil / Language');
    btn.setAttribute('data-no-i18n', '');
    btn.innerHTML = '<span data-l="tr">TR</span><i></i><span data-l="en">EN</span>';
    btn.addEventListener('click', () => setLang(lang === 'en' ? 'tr' : 'en'));
    host.insertBefore(btn, host.firstChild);
    paintBtn();
  }

  window.i18n = { t: (s) => (lang === 'en' ? tr(s) || s : s), get lang() { return lang; }, set: setLang };

  function start() {
    mountBtn();
    document.documentElement.lang = lang;
    observe();
    if (lang === 'en') { walk(document.body); setMeta(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
