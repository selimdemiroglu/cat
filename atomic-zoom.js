/**
 * Savana Felis — Kesintisiz Tünel Yakınlaştırma Laboratuvarı
 * Canlı Hayvan (1×) → Yakın Kürk & Kıl → Kemik Osteon & SEM → Canlı Hücre → 3D DNA → Moleküller → Karbon-12 Atomu (10¹⁰×)
 *
 * Her katman bir öncekinin merkezinden büyüyerek açılır (kesintisiz Powers-of-Ten optik tünel efekti).
 * İmleç-odaklı tam piksel yakınlaştırma, 1:1 sürükle-gezin (pan), 360° 3D döndürme ve Katman Kilidi içerir.
 */

(function () {
  const zoomModal = document.getElementById("zoom-modal");
  const canvas = document.getElementById("atomic-zoom-canvas");
  const stageWrap = document.querySelector(".zoom-stage-wrap");
  if (!zoomModal || !canvas || !window.AFRICA_CATS) return;

  const ctx = canvas.getContext("2d");
  const { CATS_DATA } = window.AFRICA_CATS;

  const W = 960;
  const H = 540;

  // DOM Referansları
  const titleEl = document.getElementById("zoom-modal-title");
  const catSelect = document.getElementById("zoom-cat-select");
  const lockBtn = document.getElementById("zoom-lock-btn");
  const autoDiveBtn = document.getElementById("zoom-autodive-btn");
  const closeBtn = document.getElementById("zoom-close-btn");
  const sliderEl = document.getElementById("zoom-slider");
  const stageTabsEl = document.getElementById("zoom-stage-tabs");
  const magReadout = document.getElementById("zoom-mag-readout");
  const scaleReadout = document.getElementById("zoom-scale-readout");
  const stageReadout = document.getElementById("zoom-stage-readout");
  const hintEl = document.getElementById("zoom-wheel-hint");
  const infoKicker = document.getElementById("zoom-info-kicker");
  const infoTitle = document.getElementById("zoom-info-title");
  const infoDesc = document.getElementById("zoom-info-desc");
  const speciesNoteEl = document.getElementById("zoom-species-note");
  const zoomInBtn = document.getElementById("zoom-in-btn");
  const zoomOutBtn = document.getElementById("zoom-out-btn");
  const zoomResetBtn = document.getElementById("zoom-reset-btn");

  // Tamamen yazısız, müze vitrini olmayan saf gerçek bilimsel makro & elektron mikroskobu fotoğrafları
  const SCIENTIFIC_MEDIA = {
    furLion: "https://commons.wikimedia.org/wiki/Special:FilePath/Asiatic_Lion_Mane.jpg",
    furLeopard: "https://commons.wikimedia.org/wiki/Special:FilePath/Leopard_fur.JPG",
    furCheetah: "https://commons.wikimedia.org/wiki/Special:FilePath/Cheetah_fur.JPG",
    boneOsteon: "https://commons.wikimedia.org/wiki/Special:FilePath/Osteon.jpg",
    boneSEM: "https://commons.wikimedia.org/wiki/Special:FilePath/Bertazzo_S_SEM_deproteined_bone_-_cranium_rat_-_x10k.jpg",
    cellFluorescence: "https://commons.wikimedia.org/wiki/Special:FilePath/Multicolor_fluorescence_image_of_a_living_HeLa_cell.jpg",
    cellNuclei: "https://commons.wikimedia.org/wiki/Special:FilePath/DAPI-stained_nuclei_of_HeLa_cells.jpg"
  };

  function furKeyForCat(catId) {
    if (catId === "leopard" || catId === "serval" || catId === "black-footed-cat") return "furLeopard";
    if (catId === "cheetah") return "furCheetah";
    return "furLion";
  }

  const SPECIES_MICRO_NOTES = {
    lion: "Aslanın kafatası ve çene kemikleri yoğun kortikal dokuya sahiptir; ısırma basıncı büyük otçulların boyun omurlarını kıracak düzeydedir. Yele kılları normal vücut kılından 2 kat kalındır.",
    leopard: "Leoparın köprücük ve omuz kemikleri, kendi ağırlığından ağır avları ağaç dallarına taşırken olağanüstü çekme direnci sağlar; rozet desenlerini Taqpep ve Edn3 genleri kodlar.",
    cheetah: "Çitanın son derece esnek omurgası ve hafifletilmiş uzun bacak kemikleri 120 km/sa hızda yay gibi gerilip açılır; göz altı siyah kürkü güneş parlamasını emer.",
    serval: "Servalin gövdesine oranla kedigiller arasındaki en uzun bacak kemikleri (metatarsallar), 3 metre yüksekliğe dikey sıçramasını sağlar.",
    caracal: "Karakulağın arka bacak kemikleri ve aşil tendonu havada uçan kuşları yakalamak için bir mancınık gibi çalışır; siyah kulak püskülleri yoğun eumelanin içerir.",
    "african-golden-cat": "Afrika altın kedisinin yoğun kaslı ön kol kemikleri Kongo ormanında hem tırmanma hem de ani pusu vuruşları için özelleşmiştir.",
    "african-wildcat": "Afrika yaban kedisinin genomundaki tekir kürk ve iskelet genleri, bugün dünyadaki tüm evcil kedilerin doğrudan genetik kökenidir.",
    "black-footed-cat": "Kara ayaklı kedinin minik kafatasındaki büyütülmüş işitsel bulla kemikleri, gece karanlığında yer altındaki kemirgen seslerini bile yükseltir.",
    "sand-cat": "Kum kedisinin iç kulak kemik boşlukları tüm kedigiller içinde oran olarak en genişlerden biridir; kum altındaki titreşimleri metrelerce öteden duyar.",
    "jungle-cat": "Bataklık kedisinin uzun uzuv kemikleri sazlıklar üzerinde sıçramasını kolaylaştırır; yoğun su itici alt kürkü Nil sularında ısı yalıtımı sağlar."
  };

  const STAGES = [
    {
      index: 0,
      min: 0,
      max: 16,
      is3D: false,
      name: "Canlı Hayvan",
      kicker: "Seviye 1 • Makro Görünüm (1× – 12×)",
      title: "Canlı Hayvan ve Dış Anatomi",
      desc: "İmleci gözüne, burnuna veya kürküne getirip doğrudan o noktaya yakınlaş; sürükleyerek fotoğrafın her detayını özgürce incele."
    },
    {
      index: 1,
      min: 16,
      max: 32,
      is3D: false,
      name: "Kürk ve Kıl Dokusu",
      kicker: "Seviye 2 • Aşırı Yakın Kürk & Keratin Kılı (12× – 400×)",
      title: "Gerçek Kürk Kılları ve Keratin Dokusu",
      desc: "Fotoğrafın içine daldıkça tek tek kürk kılları, pigment bantları ve ışığı yansıtan mikroskobik keratin lifleri net biçimde ortaya çıkar."
    },
    {
      index: 2,
      min: 32,
      max: 48,
      is3D: false,
      name: "Kemik ve Osteon",
      kicker: "Seviye 3 • Kemik Histolojisi & SEM (400× – 15.000×)",
      title: "Kortikal Kemik Osteon Halkaları ve Mineral Ağı",
      desc: "Kürk ve deri katmanının altındaki kemik dokusuna inildiğinde, iç içe geçmiş Haversian osteon halkaları ve 10.000× elektron mikroskobundaki kalsiyum-fosfat kemik matrisi görünür."
    },
    {
      index: 3,
      min: 48,
      max: 63,
      is3D: false,
      name: "Canlı Hücre",
      kicker: "Seviye 4 • Floresan Konfokal Mikroskop (15.000× – 200.000×)",
      title: "Hücre İskeleti, Organeller ve Çekirdek",
      desc: "Kemik kanalının içindeki canlı hücrelerin yeşil mikrotübül ağı, kırmızı enerji üreten mitokondrileri ve genetik şifreyi koruyan mavi çekirdeği ortaya çıkar."
    },
    {
      index: 4,
      min: 63,
      max: 77,
      is3D: true,
      name: "DNA Çift Sarmalı",
      kicker: "Seviye 5 • Moleküler Biyoloji (2×10⁵× – 10⁷×)",
      title: "3D DNA Çift Sarmalı ve Genetik Kod",
      desc: "Hücre çekirdeğinin derinliğinde yaklaşık 2,5 milyar baz çiftinden oluşan 3 boyutlu DNA çift sarmalı uzanır. Sürükleyerek 360° çevirebilirsin."
    },
    {
      index: 5,
      min: 77,
      max: 89,
      is3D: true,
      name: "Moleküller",
      kicker: "Seviye 6 • Nanometre Ölçeği (10⁷× – 5×10⁸×)",
      title: "Kolajen & Keratin Molekül Kümesi",
      desc: "Kemiği ve kürkü oluşturan proteinlerin Karbon (C), Azot (N), Oksijen (O), Kükürt (S) ve Hidrojen (H) atomları sıkı kovalent bağlarla kenetlenir."
    },
    {
      index: 6,
      min: 89,
      max: 100,
      is3D: true,
      name: "Karbon-12 Atomu",
      kicker: "Seviye 7 • Kuantum ve Atomik Ölçek (5×10⁸× – 10¹⁰×)",
      title: "Karbon-12 (¹²C) Kuantum Bulutu ve Çekirdek",
      desc: "Merkez Karbon atomunun içine inildiğinde 1s ve 2p kuantum olasılık bulutu, 6 elektron ve merkezde titreşen 6 proton + 6 nötronluk atom çekirdeği görünür."
    }
  ];

  // 1.500 parçacıklı 1s + 2p kuantum elektron olasılık bulutu
  const QUANTUM_CLOUD = [];
  (function buildQuantumCloud() {
    let seed = 42197;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const gauss = () => {
      const u = Math.max(1e-5, rand());
      const v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    for (let i = 0; i < 380; i++) {
      const r = Math.abs(gauss()) * 40 + 15;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      QUANTUM_CLOUD.push({
        x: r * Math.sin(ph) * Math.cos(th),
        y: r * Math.sin(ph) * Math.sin(th),
        z: r * Math.cos(ph),
        shell: 1,
        size: 1.1 + rand() * 1.4,
        phase: rand() * Math.PI * 2
      });
    }
    for (let i = 0; i < 1120; i++) {
      const lobe = i % 3;
      const sign = rand() < 0.5 ? -1 : 1;
      const axial = (70 + Math.abs(gauss()) * 56) * sign;
      const radial = Math.abs(gauss()) * 35;
      const ang = rand() * Math.PI * 2;
      let x = 0;
      let y = 0;
      let z = 0;
      if (lobe === 0) {
        x = axial;
        y = Math.cos(ang) * radial;
        z = Math.sin(ang) * radial;
      } else if (lobe === 1) {
        y = axial;
        x = Math.cos(ang) * radial;
        z = Math.sin(ang) * radial;
      } else {
        z = axial;
        x = Math.cos(ang) * radial;
        y = Math.sin(ang) * radial;
      }
      QUANTUM_CLOUD.push({
        x,
        y,
        z,
        shell: 2,
        size: 0.95 + rand() * 1.65,
        phase: rand() * Math.PI * 2
      });
    }
  })();

  const state = {
    open: false,
    catId: "lion",
    level: 0,
    targetLevel: 0,
    layerLocked: false,
    freeScale: 1,
    targetFreeScale: 1,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
    orbitYaw: 0,
    orbitPitch: 0.22,
    targetOrbitYaw: 0,
    targetOrbitPitch: 0.22,
    autoDiving: false,
    holdDir: 0,
    isDraggingSlider: false,
    dragMode: null,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    pinchDist: 0,
    time: 0,
    lastFrame: 0,
    rafId: null,
    lastSyncedStage: -1,
    lastSyncedCat: "",
    lastSyncedMag: "",
    lastSyncedLock: null,
    loadedImages: Object.create(null)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function getCat() {
    return CATS_DATA.find((c) => c.id === state.catId) || CATS_DATA[0];
  }

  function loadImg(key, url) {
    if (state.loadedImages[key]) return state.loadedImages[key];
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.src = url;
    state.loadedImages[key] = img;
    return img;
  }

  function preloadScientificLayerImages(cat) {
    loadImg(`cat:${cat.id}`, cat.image);
    Object.keys(SCIENTIFIC_MEDIA).forEach((k) => loadImg(`sci:${k}`, SCIENTIFIC_MEDIA[k]));
  }

  function currentStage(lvl) {
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (lvl >= STAGES[i].min) return STAGES[i];
    }
    return STAGES[0];
  }

  function effectivePanLimit(scale) {
    return clamp(Math.max(0.08, (scale - 0.85) / (1.85 * Math.max(1, scale))), 0.08, 0.48);
  }

  // Kesintisiz Tünel Ölçek Eğrisi: Her katman merkezden 0.34× doğar, 1.0× netleşir ve 4.2× büyüyerek kameranın yanından geçer!
  function tunnelScale(lvl, birthLvl, centerLvl, exitLvl) {
    const t = (lvl - centerLvl) / Math.max(1, exitLvl - birthLvl);
    return Math.pow(10.5, t) * state.freeScale;
  }

  // Yumuşak dairesel iris maskesi: Yeni katman öncekinin tam merkezinden organik olarak açılır (sert dikdörtgen çerçeve yok!)
  function drawTunnelImage(img, scale, ox, oy, alpha, irisFactor = 1, rot = 0, tintColor = null, tintMode = "multiply") {
    if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.005) return false;
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = W / H;
    let drawW = W;
    let drawH = H;
    if (imgAspect > canvasAspect) {
      drawW = H * imgAspect;
    } else {
      drawH = W / imgAspect;
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    // Katman yeni doğarken (irisFactor < 1) merkezden yumuşak dairesel açılım
    if (irisFactor < 0.99) {
      const r = Math.max(36, irisFactor * Math.hypot(W, H) * 0.56);
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      ctx.clip();
    }

    ctx.save();
    ctx.translate(W / 2 - ox, H / 2 - oy);
    if (rot) ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    if (tintColor) {
      ctx.globalCompositeOperation = tintMode;
      ctx.fillStyle = tintColor;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }

    ctx.restore();
    return true;
  }

  function drawMicroscopeVignette(strength = 0.48) {
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.64);
    v.addColorStop(0, "rgba(0, 0, 0, 0)");
    v.addColorStop(0.76, `rgba(6, 5, 4, ${strength * 0.42})`);
    v.addColorStop(1, `rgba(4, 3, 2, ${strength})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  function formatMagnification(lvl, freeMult) {
    const exp = (lvl / 100) * 10 + Math.log10(Math.max(1, freeMult));
    if (exp < 3) {
      const val = Math.pow(10, exp);
      return `${val < 10 ? val.toFixed(1) : Math.round(val)}×`;
    }
    if (exp < 6) {
      const val = Math.round(Math.pow(10, exp));
      return `${val.toLocaleString("tr-TR")}×`;
    }
    const power = Math.floor(exp);
    const mantissa = Math.pow(10, exp - power).toFixed(1);
    return `${mantissa} × 10^${power}×`;
  }

  function formatPhysicalScale(lvl, freeMult) {
    const expM = -(lvl / 100) * 10.5 - Math.log10(Math.max(1, freeMult));
    if (expM >= -0.3) return `${Math.pow(10, expM).toFixed(2)} m`;
    if (expM >= -2.5) return `${(Math.pow(10, expM) * 100).toFixed(1)} cm`;
    if (expM >= -3.5) return `${(Math.pow(10, expM) * 1000).toFixed(1)} mm`;
    if (expM >= -6.3) return `${(Math.pow(10, expM) * 1e6).toFixed(1)} µm`;
    if (expM >= -9.3) return `${(Math.pow(10, expM) * 1e9).toFixed(2)} nm`;
    return `${(Math.pow(10, expM) * 1e10).toFixed(2)} Å`;
  }

  function smoothAlpha(lvl, fadeInStart, fullStart, fullEnd, fadeOutEnd) {
    if (lvl <= fadeInStart || lvl >= fadeOutEnd) return 0;
    if (lvl < fullStart) {
      const t = (lvl - fadeInStart) / (fullStart - fadeInStart);
      return t * t * (3 - 2 * t);
    }
    if (lvl > fullEnd) {
      const t = 1 - (lvl - fullEnd) / (fadeOutEnd - fullEnd);
      return t * t * (3 - 2 * t);
    }
    return 1;
  }

  function getMacroScale(lvl) {
    const p = clamp(lvl / 22, 0, 1);
    return Math.pow(1 + p * 2.5, 2.0) * state.freeScale;
  }

  function getActive2DScale(lvl) {
    const st = currentStage(lvl);
    if (st.index === 0) return getMacroScale(lvl);
    if (st.index === 1) return tunnelScale(lvl, 12, 22, 35);
    if (st.index === 2) return tunnelScale(lvl, 28, 39, 52);
    if (st.index === 3) return tunnelScale(lvl, 44, 55, 67);
    return state.freeScale;
  }

  /* ========================================================================
     7 Kesintisiz Tünel Katmanı: Hayvan → Kürk → Kemik/SEM → Hücre → DNA → Molekül → Atom
     ======================================================================== */

  // 1. CANLI HAYVAN (1× – 12×)
  function drawLayer1Macro(cat, lvl, alpha) {
    if (alpha <= 0.005) return;
    const img = loadImg(`cat:${cat.id}`, cat.image);
    const sc = getMacroScale(lvl);
    const ox = state.panX * W * sc;
    const oy = state.panY * H * sc;

    const ok = drawTunnelImage(img, sc, ox, oy, alpha, 1);
    if (!ok) {
      ctx.fillStyle = "#14110E";
      ctx.fillRect(0, 0, W, H);
    }
    drawMicroscopeVignette(0.24 + clamp(lvl / 20, 0, 1) * 0.25);
  }

  // 2. GERÇEK MAKRO KÜRK DOKUSU (Merkezden organik büyüyerek açılır — türe özgü gerçek kıl fotoğrafı!)
  function drawLayer2Fur(cat, lvl, alpha) {
    if (alpha <= 0.005) return;
    const furImg = loadImg(`sci:${furKeyForCat(cat.id)}`, SCIENTIFIC_MEDIA[furKeyForCat(cat.id)]);
    const sc = tunnelScale(lvl, 12, 22, 36);
    const iris = clamp((lvl - 11) / 8, 0.28, 1);
    const ox = state.panX * W * sc * 0.7;
    const oy = state.panY * H * sc * 0.7;

    const tint =
      cat.theme && cat.id !== "leopard" && cat.id !== "cheetah" && cat.id !== "lion"
        ? cat.theme.accent
        : null;

    drawTunnelImage(furImg, sc, ox, oy, alpha, iris, 0, tint, "soft-light");
    drawMicroscopeVignette(0.45);
  }

  // 3. GERÇEK KEMİK DOKUSU: Kortikal Kemik Osteon Halkaları → 10.000× SEM Kemik Mineral Ağı (Sıfır vitrin, sıfır yazı!)
  function drawLayer3Bone(lvl, alpha) {
    if (alpha <= 0.005) return;
    const osteonImg = loadImg("sci:boneOsteon", SCIENTIFIC_MEDIA.boneOsteon);
    const boneSemImg = loadImg("sci:boneSEM", SCIENTIFIC_MEDIA.boneSEM);

    const osteonAlpha = smoothAlpha(lvl, 27, 34, 41, 47) * alpha;
    const semAlpha = smoothAlpha(lvl, 38, 44, 48, 54) * alpha;

    // 3A: Gerçek Haversian Osteon Kemik Halkaları (kürkün altından sıcak fildişi kemik tonuyla açılır)
    if (osteonAlpha > 0.005) {
      const sc = tunnelScale(lvl, 27, 36, 48);
      const iris = clamp((lvl - 26) / 8, 0.25, 1);
      const ox = state.panX * W * sc * 0.65;
      const oy = state.panY * H * sc * 0.65;
      drawTunnelImage(osteonImg, sc, ox, oy, osteonAlpha, iris, 0.02, "rgba(232, 218, 194, 0.86)", "multiply");
      drawMicroscopeVignette(0.52);
    }

    // 3B: Gerçek 10.000× SEM Kemik Mineral & Kolajen Mikroskobu (kemiğin derin gözeneklerine dalış!)
    if (semAlpha > 0.005) {
      const sc = tunnelScale(lvl, 38, 45, 55);
      const iris = clamp((lvl - 37) / 7, 0.28, 1);
      const ox = state.panX * W * sc * 0.55;
      const oy = state.panY * H * sc * 0.55;
      drawTunnelImage(boneSemImg, sc, ox, oy, semAlpha, iris, -0.04, "rgba(218, 204, 182, 0.85)", "multiply");
      drawMicroscopeVignette(0.55);
    }
  }

  // 4. CANLI HÜCRE & ÇEKİRDEK (Kemik kanalının içinden çıkan gerçek floresan konfokal mikroskop)
  function drawLayer4Cell(lvl, alpha) {
    if (alpha <= 0.005) return;
    const cellImg = loadImg("sci:cellFluorescence", SCIENTIFIC_MEDIA.cellFluorescence);
    const nucleiImg = loadImg("sci:cellNuclei", SCIENTIFIC_MEDIA.cellNuclei);

    const cellAlpha = smoothAlpha(lvl, 45, 51, 59, 65) * alpha;
    const nucleiAlpha = smoothAlpha(lvl, 55, 60, 64, 69) * alpha;

    if (cellAlpha > 0.005) {
      const sc = tunnelScale(lvl, 45, 54, 66);
      const iris = clamp((lvl - 44) / 7, 0.25, 1);
      const ox = state.panX * W * sc * 0.6;
      const oy = state.panY * H * sc * 0.6;
      drawTunnelImage(cellImg, sc, ox, oy, cellAlpha, iris, Math.sin(state.time * 0.14) * 0.015);
      drawMicroscopeVignette(0.5);
    }

    if (nucleiAlpha > 0.005) {
      const sc = tunnelScale(lvl, 55, 61, 70);
      const iris = clamp((lvl - 54) / 6, 0.25, 1);
      drawTunnelImage(nucleiImg, sc, state.panX * W * sc * 0.4, state.panY * H * sc * 0.4, nucleiAlpha * 0.85, iris, -0.03);
      drawMicroscopeVignette(0.56);
    }
  }

  // 5. FOTOGERÇEKÇİ 3D HACİMSEL DNA ÇİFT SARMALI (Arka planda flu kromatin sarmalları + önde ıslak parlak 3D atomik DNA!)
  function drawLayer5DNA(lvl, alpha) {
    if (alpha <= 0.005) return;
    const sc = tunnelScale(lvl, 60, 69, 80);

    ctx.save();
    ctx.globalAlpha = alpha;

    const bg = ctx.createRadialGradient(W / 2, H / 2, 16, W / 2, H / 2, W * 0.65);
    bg.addColorStop(0, "#102033");
    bg.addColorStop(0.55, "#070E18");
    bg.addColorStop(1, "#020408");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Arka plan derinlikli kromatin bokeh iplikleri
    ctx.save();
    ctx.translate(W / 2 - state.panX * W * 0.25, H / 2 - state.panY * H * 0.25);
    ctx.scale(sc * 0.62, sc * 0.62);
    for (let bgIdx = -1; bgIdx <= 1; bgIdx += 2) {
      ctx.save();
      ctx.translate(bgIdx * 180, bgIdx * 95);
      ctx.rotate(bgIdx * 0.52);
      ctx.strokeStyle = "rgba(74, 152, 206, 0.14)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (let i = -14; i <= 14; i++) {
        const bx = i * 28;
        const by = Math.sin(i * 0.45 + state.time * 0.5 + bgIdx) * 44;
        if (i === -14) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Ön planda fotogerçekçi 3D Van der Waals DNA Çift Sarmalı (360° döndürülebilir)
    ctx.save();
    ctx.translate(W / 2 - state.panX * W * 0.55, H / 2 - state.panY * H * 0.55);
    ctx.scale(sc, sc);
    ctx.rotate(-0.32 + state.orbitPitch * 0.65);

    const drawList = [];
    const pairs = 28;
    const spacing = 24;
    const startX = -((pairs - 1) * spacing) / 2;

    for (let i = 0; i < pairs; i++) {
      const x = startX + i * spacing;
      const phase = i * 0.44 + state.time * 0.72 + state.orbitYaw * 1.8;
      const sinP = Math.sin(phase);
      const cosP = Math.cos(phase);
      const y1 = sinP * 82;
      const z1 = cosP * 82;
      const y2 = -y1;
      const z2 = -z1;

      const isAT = i % 2 === 0;
      const steps = 6;
      for (let s = 1; s < steps; s++) {
        const f = s / steps;
        const bx = x + Math.sin(s * 1.4 + i) * 1.8;
        const by = y1 + (y2 - y1) * f;
        const bz = z1 + (z2 - z1) * f;
        const color =
          s < steps / 2
            ? isAT
              ? "#D96F3C"
              : "#3C93B8"
            : isAT
            ? "#E6B462"
            : "#54B589";
        drawList.push({ x: bx, y: by, z: bz, r: 6.4, color });
      }

      drawList.push({ x, y: y1, z: z1, r: 10.6, color: "#E0843F" });
      drawList.push({ x: x + 9, y: y1 + 4, z: z1 + 4, r: 7.6, color: "#C44D34" });
      drawList.push({ x, y: y2, z: z2, r: 10.6, color: "#4BAFD4" });
      drawList.push({ x: x + 9, y: y2 - 4, z: z2 - 4, r: 7.6, color: "#2D789C" });
    }

    drawList.sort((a, b) => a.z - b.z);
    for (const pt of drawList) {
      const persp = 520 / (520 - pt.z);
      const px = pt.x * persp;
      const py = pt.y * persp;
      const pr = pt.r * persp;
      const depthShade = clamp((pt.z + 90) / 180, 0.25, 1);

      const g = ctx.createRadialGradient(px - pr * 0.34, py - pr * 0.34, pr * 0.08, px, py, pr);
      g.addColorStop(0, `rgba(255, 252, 245, ${0.95 * depthShade})`);
      g.addColorStop(0.32, pt.color);
      g.addColorStop(0.84, "#0B121C");
      g.addColorStop(1, "rgba(4, 8, 14, 0.96)");

      ctx.fillStyle = g;
      ctx.globalAlpha = alpha * (0.45 + 0.55 * depthShade);
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    drawMicroscopeVignette(0.46);
    ctx.restore();
  }

  // 6. FOTOGERÇEKÇİ 3D ALAN-DOLDURAN MOLEKÜL KÜMESİ (Merkez Karbon atomu tam (0,0)'da)
  function drawLayer6Molecules(lvl, alpha) {
    if (alpha <= 0.005) return;
    const sc = tunnelScale(lvl, 73, 82, 92);

    ctx.save();
    ctx.globalAlpha = alpha;
    const bg = ctx.createRadialGradient(W / 2, H / 2, 18, W / 2, H / 2, W * 0.6);
    bg.addColorStop(0, "#1A1512");
    bg.addColorStop(0.6, "#0B0A09");
    bg.addColorStop(1, "#040404");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.translate(W / 2 - state.panX * W * 0.55, H / 2 - state.panY * H * 0.55);
    ctx.scale(sc, sc);

    const rawAtoms = [
      { id: 0, el: "C", x: 0, y: 0, z: 0, r: 34, color: "#4D525B", rim: "#E0843F" },
      { id: 1, el: "C", x: 64, y: -22, z: 18, r: 32, color: "#4D525B" },
      { id: 2, el: "N", x: -60, y: -32, z: -20, r: 30, color: "#346FA8" },
      { id: 3, el: "O", x: 112, y: 16, z: 34, r: 29, color: "#C64236" },
      { id: 4, el: "O", x: 80, y: -82, z: -10, r: 29, color: "#C64236" },
      { id: 5, el: "S", x: -40, y: 68, z: 26, r: 37, color: "#D48B35" },
      { id: 6, el: "C", x: -96, y: 98, z: 36, r: 31, color: "#4D525B" },
      { id: 7, el: "H", x: -102, y: -12, z: -32, r: 19, color: "#DEDBD4" },
      { id: 8, el: "H", x: -64, y: -78, z: -16, r: 19, color: "#DEDBD4" },
      { id: 9, el: "H", x: 8, y: 14, z: -56, r: 19, color: "#DEDBD4" },
      { id: 10, el: "H", x: -136, y: 74, z: 42, r: 18, color: "#DEDBD4" },
      { id: 11, el: "H", x: -86, y: 144, z: 48, r: 18, color: "#DEDBD4" }
    ];

    const rotY = state.time * 0.25 + state.orbitYaw;
    const rotX = state.orbitPitch;

    const proj = rawAtoms.map((a) => {
      const x1 = a.x * Math.cos(rotY) - a.z * Math.sin(rotY);
      const z1 = a.x * Math.sin(rotY) + a.z * Math.cos(rotY);
      const y2 = a.y * Math.cos(rotX) - z1 * Math.sin(rotX);
      const z2 = a.y * Math.sin(rotX) + z1 * Math.cos(rotX);
      const persp = 480 / (480 + z2);
      return { ...a, px: x1 * persp, py: y2 * persp, pz: z2, pr: a.r * persp };
    });

    proj
      .slice()
      .sort((a, b) => b.pz - a.pz)
      .forEach((a) => {
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.arc(a.px + 4, a.py + 5, a.pr * 1.03, 0, Math.PI * 2);
        ctx.fill();

        const g = ctx.createRadialGradient(
          a.px - a.pr * 0.35,
          a.py - a.pr * 0.35,
          a.pr * 0.06,
          a.px,
          a.py,
          a.pr
        );
        g.addColorStop(0, "#FFFFFF");
        g.addColorStop(0.24, a.color);
        g.addColorStop(0.78, "#14161A");
        g.addColorStop(1, "#060708");

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(a.px, a.py, a.pr, 0, Math.PI * 2);
        ctx.fill();

        const rim = ctx.createRadialGradient(a.px, a.py, a.pr * 0.72, a.px, a.py, a.pr);
        rim.addColorStop(0, "rgba(255, 255, 255, 0)");
        rim.addColorStop(1, a.rim ? "rgba(224, 132, 63, 0.55)" : "rgba(180, 210, 235, 0.22)");
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(a.px, a.py, a.pr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = a.el === "H" || a.el === "S" ? "rgba(18, 15, 12, 0.85)" : "rgba(250, 247, 240, 0.9)";
        ctx.font = `700 ${Math.max(10, Math.round(a.pr * 0.48))}px 'Source Sans 3', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(a.el, a.px, a.py + 1);
      });

    ctx.restore();
    drawMicroscopeVignette(0.45);
  }

  // 7. FOTOGERÇEKÇİ KARBON-12 KUANTUM BULUTU & 3D ÇEKİRDEK (97–100'de nükleon içi kuark parıltısı!)
  function drawLayer7CarbonAtom(lvl, alpha) {
    if (alpha <= 0.005) return;
    const localT = clamp((lvl - 85) / 15, 0, 1);
    const nucleusZoom = (0.65 + Math.pow(localT, 1.8) * 2.05) * state.freeScale;

    ctx.save();
    ctx.globalAlpha = alpha;

    const bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.58);
    bg.addColorStop(0, "#1A130D");
    bg.addColorStop(0.42, "#090D16");
    bg.addColorStop(1, "#020305");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.panX * W * 0.5, H / 2 - state.panY * H * 0.5);
    ctx.scale(nucleusZoom, nucleusZoom);

    const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 230);
    aura.addColorStop(0, "rgba(224, 132, 63, 0.25)");
    aura.addColorStop(0.28, "rgba(79, 185, 224, 0.16)");
    aura.addColorStop(0.7, "rgba(42, 115, 168, 0.05)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 230, 0, Math.PI * 2);
    ctx.fill();

    const rotY = state.time * 0.22 + state.orbitYaw;
    const rotX = 0.28 + state.orbitPitch;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < QUANTUM_CLOUD.length; i++) {
      const p = QUANTUM_CLOUD[i];
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const persp = 560 / (560 + z2);
      const sx = x1 * persp;
      const sy = y2 * persp;
      const shimmer = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 2.2 + p.phase));
      const depthFade = clamp((240 - z2) / 420, 0.12, 0.85);
      const dotA = shimmer * depthFade * (p.shell === 1 ? 0.42 : 0.26) * alpha;

      ctx.fillStyle =
        p.shell === 1
          ? `rgba(244, 184, 120, ${dotA.toFixed(3)})`
          : `rgba(104, 206, 240, ${dotA.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, p.size * persp, 0, Math.PI * 2);
      ctx.fill();
    }

    const orbitalPaths = [
      { rx: 86, ry: 36, tilt: 0.5 + state.orbitPitch * 0.4, speed: 2.7, off: [0, Math.PI] },
      { rx: 168, ry: 66, tilt: -0.62 + state.orbitYaw * 0.2, speed: 1.75, off: [0.4, Math.PI + 0.4] },
      { rx: 168, ry: 66, tilt: 1.08 - state.orbitYaw * 0.2, speed: -1.9, off: [1.5, Math.PI + 1.5] }
    ];
    for (const orb of orbitalPaths) {
      ctx.save();
      ctx.rotate(orb.tilt);
      for (const offset of orb.off) {
        const a = state.time * orb.speed + offset;
        const ex = Math.cos(a) * orb.rx;
        const ey = Math.sin(a) * orb.ry;
        const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 14);
        eg.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        eg.addColorStop(0.35, "rgba(110, 220, 250, 0.55)");
        eg.addColorStop(1, "rgba(80, 180, 230, 0)");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";

    // 3D Çekirdek: 6 Proton (p⁺) + 6 Nötron (n⁰)
    const nucleons = [
      { p: true, x: -8, y: -6, z: 7 },
      { p: false, x: 8, y: -8, z: -5 },
      { p: true, x: 10, y: 5, z: 6 },
      { p: false, x: -10, y: 6, z: -6 },
      { p: true, x: 0, y: -12, z: 2 },
      { p: false, x: 0, y: 11, z: 4 },
      { p: true, x: -13, y: -1, z: -3 },
      { p: false, x: 13, y: -2, z: 3 },
      { p: true, x: 3, y: 2, z: -9 },
      { p: false, x: -4, y: -2, z: 10 },
      { p: true, x: -5, y: 8, z: 7 },
      { p: false, x: 6, y: 8, z: -7 }
    ];

    const nucGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 44);
    nucGlow.addColorStop(0, "rgba(232, 134, 62, 0.65)");
    nucGlow.addColorStop(0.55, "rgba(198, 72, 42, 0.28)");
    nucGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = nucGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    const nRotY = state.time * 0.65 + state.orbitYaw * 1.4;
    const nRotX = state.orbitPitch * 1.2;
    const projNuc = nucleons.map((n, idx) => {
      const vibX = Math.sin(state.time * 15 + idx * 2.1) * 0.85;
      const vibY = Math.cos(state.time * 14 + idx * 1.7) * 0.85;
      const x1 = (n.x + vibX) * Math.cos(nRotY) - n.z * Math.sin(nRotY);
      const z1 = (n.x + vibX) * Math.sin(nRotY) + n.z * Math.cos(nRotY);
      const y2 = (n.y + vibY) * Math.cos(nRotX) - z1 * Math.sin(nRotX);
      const z2 = (n.y + vibY) * Math.sin(nRotX) + z1 * Math.cos(nRotX);
      return { p: n.p, x: x1, y: y2, z: z2, idx };
    });

    projNuc.sort((a, b) => a.z - b.z);
    for (const n of projNuc) {
      const r = 6.8 + n.z / 45;
      const ng = ctx.createRadialGradient(n.x - r * 0.32, n.y - r * 0.32, 0.8, n.x, n.y, r);
      if (n.p) {
        ng.addColorStop(0, "#FFF5D6");
        ng.addColorStop(0.35, "#D94B30");
        ng.addColorStop(0.85, "#6E180E");
        ng.addColorStop(1, "#2A0704");
      } else {
        ng.addColorStop(0, "#FFFFFF");
        ng.addColorStop(0.4, "#9BA6B5");
        ng.addColorStop(0.85, "#3A424E");
        ng.addColorStop(1, "#12151A");
      }
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Maksimum çekirdek yakınlaşmasında (96+) proton/nötron içindeki 3 kuark parıltısı
      if (localT > 0.72) {
        const qa = (localT - 0.72) / 0.28;
        const qCols = ["#FF6B6B", "#52D18A", "#5CB8FF"];
        for (let q = 0; q < 3; q++) {
          const ang = state.time * 4.5 + q * 2.094 + n.idx;
          const qx = n.x + Math.cos(ang) * r * 0.36;
          const qy = n.y + Math.sin(ang) * r * 0.36;
          ctx.fillStyle = qCols[q];
          ctx.globalAlpha = alpha * qa * 0.75;
          ctx.beginPath();
          ctx.arc(qx, qy, r * 0.17, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
      }
    }

    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(16, 14, 12, 0.86)";
    ctx.fillRect(W - 256, H - 64, 240, 48);
    ctx.fillStyle = "#E0843F";
    ctx.fillRect(W - 256, H - 64, 3, 48);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 12px 'Source Sans 3', sans-serif";
    ctx.fillText("KARBON-12 (¹²C) ATOMU", W - 242, H - 43);
    ctx.fillStyle = "#C7BFB4";
    ctx.font = "500 11px 'Source Sans 3', sans-serif";
    ctx.fillText("6 Proton (p⁺) • 6 Nötron (n⁰) • 6 Elektron (e⁻)", W - 242, H - 25);
    ctx.restore();
    ctx.restore();
  }

  function drawOpticsAndScaleBar(lvl) {
    // Sade, göz yormayan ince mikroskop odak çentikleri
    ctx.save();
    ctx.strokeStyle = state.layerLocked ? "rgba(84, 181, 137, 0.45)" : "rgba(250, 247, 240, 0.26)";
    ctx.lineWidth = 1;
    const cx = W / 2;
    const cy = H / 2;
    const gap = 16;
    const len = 10;

    ctx.beginPath();
    ctx.moveTo(cx - gap - len, cy);
    ctx.lineTo(cx - gap, cy);
    ctx.moveTo(cx + gap, cy);
    ctx.lineTo(cx + gap + len, cy);
    ctx.moveTo(cx, cy - gap - len);
    ctx.lineTo(cx, cy - gap);
    ctx.moveTo(cx, cy + gap);
    ctx.lineTo(cx, cy + gap + len);
    ctx.stroke();

    // Dinamik mikroskop ölçek çubuğu
    const expM = -(lvl / 100) * 10.5 - Math.log10(Math.max(1, state.freeScale));
    const decFrac = ((Math.abs(expM) % 1) + 1) % 1;
    const barPx = 68 + decFrac * 74;
    const bx = 20;
    const by = H - 56;

    ctx.strokeStyle = "rgba(250, 247, 240, 0.88)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, by - 5);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + barPx, by);
    ctx.lineTo(bx + barPx, by - 5);
    ctx.stroke();

    ctx.fillStyle = "rgba(250, 247, 240, 0.92)";
    ctx.font = "600 11px 'Source Sans 3', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(formatPhysicalScale(lvl, state.freeScale), bx, by - 9);
    ctx.restore();
  }

  /* ========================================================================
     UI Senkronizasyonu ve Animasyon Döngüsü
     ======================================================================== */
  function syncZoomUI(force = false) {
    const cat = getCat();
    const st = currentStage(state.level);
    const magText = formatMagnification(state.level, state.freeScale);

    if (!state.isDraggingSlider && (force || magText !== state.lastSyncedMag)) {
      sliderEl.value = String(state.level.toFixed(1));
    }

    if (force || magText !== state.lastSyncedMag) {
      magReadout.textContent = state.layerLocked ? `${magText} (${state.freeScale.toFixed(1)}× kilit)` : magText;
      scaleReadout.textContent = formatPhysicalScale(state.level, state.freeScale);
      state.lastSyncedMag = magText;
    }

    if (force || state.lastSyncedStage !== st.index || state.lastSyncedCat !== cat.id || state.lastSyncedLock !== state.layerLocked) {
      titleEl.textContent = `${cat.name} — Atoma Kadar Yakınlaştırma`;
      catSelect.value = cat.id;
      stageReadout.textContent = `${st.index + 1} / 7 • ${st.name}`;
      infoKicker.textContent = st.kicker;
      infoTitle.textContent = st.title;
      infoDesc.textContent = st.desc;
      speciesNoteEl.innerHTML = `<strong>${cat.name} Anatomi &amp; Mikro-Notu:</strong> ${
        SPECIES_MICRO_NOTES[cat.id] || cat.funFact
      }`;

      stageTabsEl.querySelectorAll(".zoom-stage-btn").forEach((btn, idx) => {
        btn.classList.toggle("active", idx === st.index);
      });

      if (lockBtn) {
        lockBtn.classList.toggle("is-locked", state.layerLocked);
        lockBtn.setAttribute("aria-pressed", String(state.layerLocked));
        lockBtn.textContent = state.layerLocked ? "🔒 Katman Kilitli (Serbest)" : "🔓 Katman Kilidi";
      }

      if (hintEl) {
        if (st.is3D) {
          hintEl.textContent = state.layerLocked
            ? "Katman Kilitli: Tekerlekle 8× serbest yaklaş • Sürükle: 360° 3D Döndür • Shift+Sürükle: Kaydır"
            : "Tekerlek / trackpad: Derinleş • Sürükle: 360° 3D Döndür • Shift+Sürükle: Kaydır";
        } else {
          hintEl.textContent = state.layerLocked
            ? "Katman Kilitli: İmleç noktasına 1×–8× yakınlaş ve sürükleyerek her yeri gez"
            : "İmleç noktasına yakınlaştır • Sürükle: Serbest Gezin • Çift tıkla: Derinleş";
        }
      }

      state.lastSyncedStage = st.index;
      state.lastSyncedCat = cat.id;
      state.lastSyncedLock = state.layerLocked;
    }

    autoDiveBtn.textContent = state.autoDiving ? "■ Dalışı Durdur" : "▶ Otomatik Dalış";
  }

  function renderFrame() {
    if (!state.open) return;
    const cat = getCat();
    const lvl = state.level;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#080706";
    ctx.fillRect(0, 0, W, H);

    // 7 Katmanlı Kesintisiz Tünel Geçişleri (alttan üste doğru: her yeni katman öncekinin merkezinden büyüyerek açılır!)
    drawLayer1Macro(cat, lvl, smoothAlpha(lvl, -5, 0, 15, 22));
    drawLayer2Fur(cat, lvl, smoothAlpha(lvl, 12, 19, 30, 36));
    drawLayer3Bone(lvl, smoothAlpha(lvl, 27, 34, 46, 53));
    drawLayer4Cell(lvl, smoothAlpha(lvl, 45, 51, 61, 68));
    drawLayer5DNA(lvl, smoothAlpha(lvl, 60, 66, 75, 82));
    drawLayer6Molecules(lvl, smoothAlpha(lvl, 73, 80, 87, 94));
    drawLayer7CarbonAtom(lvl, smoothAlpha(lvl, 85, 92, 105, 110));

    drawOpticsAndScaleBar(lvl);
  }

  function loop(now) {
    if (!state.open) {
      state.rafId = null;
      return;
    }
    const dt = Math.min(0.05, (now - (state.lastFrame || now)) / 1000);
    state.lastFrame = now;
    state.time += dt;

    if (state.open) {
      if (state.autoDiving) {
        state.layerLocked = false;
        state.targetFreeScale = 1;
        state.targetLevel = clamp(state.targetLevel + dt * 7.2, 0, 100);
        if (state.targetLevel >= 100) {
          state.autoDiving = false;
        }
      } else if (state.holdDir !== 0) {
        if (state.layerLocked) {
          state.targetFreeScale = clamp(state.targetFreeScale * (1 + state.holdDir * dt * 1.4), 1, 8);
        } else {
          state.targetLevel = clamp(state.targetLevel + state.holdDir * dt * 26, 0, 100);
        }
      }

      const diff = state.targetLevel - state.level;
      if (Math.abs(diff) > 0.015) {
        state.level += diff * Math.min(1, dt * 11);
      } else {
        state.level = state.targetLevel;
      }

      state.freeScale += (state.targetFreeScale - state.freeScale) * Math.min(1, dt * 12);

      const st = currentStage(state.level);
      const panLim = st.is3D ? 0.35 : effectivePanLimit(Math.max(1.2, getActive2DScale(state.level)));
      state.targetPanX = clamp(state.targetPanX, -panLim, panLim);
      state.targetPanY = clamp(state.targetPanY, -panLim, panLim);
      state.panX += (state.targetPanX - state.panX) * Math.min(1, dt * 12);
      state.panY += (state.targetPanY - state.panY) * Math.min(1, dt * 12);

      state.orbitYaw += (state.targetOrbitYaw - state.orbitYaw) * Math.min(1, dt * 10);
      state.orbitPitch += (state.targetOrbitPitch - state.orbitPitch) * Math.min(1, dt * 10);

      syncZoomUI(false);
      renderFrame();
    }

    state.rafId = requestAnimationFrame(loop);
  }

  /* ========================================================================
     Açma / Kapama ve Tamamen Serbest Etkileşim Kontrolleri
     ======================================================================== */
  function openAtomicZoom(catId = "lion", startTarget = 0, lockInitialLayer = false) {
    state.catId = catId;
    state.level = startTarget;
    state.targetLevel = startTarget;
    state.layerLocked = Boolean(lockInitialLayer);
    state.freeScale = 1;
    state.targetFreeScale = 1;
    state.panX = 0;
    state.panY = 0;
    state.targetPanX = 0;
    state.targetPanY = 0;
    state.orbitYaw = 0;
    state.orbitPitch = 0.22;
    state.targetOrbitYaw = 0;
    state.targetOrbitPitch = 0.22;
    state.autoDiving = false;
    state.holdDir = 0;
    state.open = true;
    state.lastFrame = performance.now();
    preloadScientificLayerImages(getCat());

    const catModal = document.getElementById("cat-modal");
    if (catModal && !catModal.hidden) {
      catModal.hidden = true;
    }

    zoomModal.hidden = false;
    document.body.style.overflow = "hidden";
    syncZoomUI(true);
    renderFrame();
    if (!state.rafId) {
      state.rafId = requestAnimationFrame(loop);
    }
    if (closeBtn && typeof closeBtn.focus === "function") {
      closeBtn.focus({ preventScroll: true });
    }
  }

  function closeAtomicZoom() {
    state.open = false;
    state.autoDiving = false;
    state.holdDir = 0;
    state.dragMode = null;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    zoomModal.hidden = true;
    document.body.style.overflow = "";
  }

  function bindHoldZoom(btn, dir) {
    let holdTimer = null;
    const stop = () => {
      clearTimeout(holdTimer);
      state.holdDir = 0;
    };
    btn.addEventListener("pointerdown", () => {
      state.autoDiving = false;
      if (state.layerLocked) {
        state.targetFreeScale = clamp(state.targetFreeScale * (dir > 0 ? 1.35 : 1 / 1.35), 1, 8);
      } else {
        state.targetLevel = clamp(state.targetLevel + dir * 7, 0, 100);
      }
      holdTimer = setTimeout(() => {
        state.holdDir = dir;
      }, 220);
    });
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointerleave", stop);
    btn.addEventListener("pointercancel", stop);
  }

  function initControls() {
    catSelect.innerHTML = CATS_DATA.map(
      (c) => `<option value="${c.id}">${c.name} (${c.scientificName})</option>`
    ).join("");

    catSelect.addEventListener("change", (e) => {
      state.catId = e.target.value;
      state.targetPanX = 0;
      state.targetPanY = 0;
      state.targetFreeScale = 1;
      preloadScientificLayerImages(getCat());
      syncZoomUI(true);
    });

    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        state.autoDiving = false;
        state.layerLocked = !state.layerLocked;
        if (!state.layerLocked) {
          state.targetFreeScale = 1;
        }
        syncZoomUI(true);
      });
    }

    sliderEl.addEventListener("pointerdown", () => {
      state.isDraggingSlider = true;
      state.autoDiving = false;
      if (state.layerLocked) {
        state.layerLocked = false;
        state.targetFreeScale = 1;
      }
    });
    const endSliderDrag = () => {
      state.isDraggingSlider = false;
    };
    sliderEl.addEventListener("pointerup", endSliderDrag);
    sliderEl.addEventListener("change", endSliderDrag);
    sliderEl.addEventListener("input", (e) => {
      state.autoDiving = false;
      state.targetLevel = Number(e.target.value);
      state.level = state.targetLevel;
      syncZoomUI(false);
    });

    stageTabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-zoom-target]");
      if (!btn) return;
      state.autoDiving = false;
      state.targetLevel = Number(btn.dataset.zoomTarget);
      state.targetFreeScale = 1;
      state.targetPanX = 0;
      state.targetPanY = 0;
    });

    autoDiveBtn.addEventListener("click", () => {
      if (state.autoDiving) {
        state.autoDiving = false;
      } else {
        state.layerLocked = false;
        state.targetFreeScale = 1;
        if (state.level >= 98) {
          state.level = 0;
          state.targetLevel = 0;
          state.targetPanX = 0;
          state.targetPanY = 0;
        }
        state.autoDiving = true;
      }
      syncZoomUI(true);
    });

    bindHoldZoom(zoomInBtn, 1);
    bindHoldZoom(zoomOutBtn, -1);

    zoomResetBtn.addEventListener("click", () => {
      state.autoDiving = false;
      state.layerLocked = false;
      state.targetLevel = 0;
      state.targetFreeScale = 1;
      state.targetPanX = 0;
      state.targetPanY = 0;
      state.targetOrbitYaw = 0;
      state.targetOrbitPitch = 0.22;
      syncZoomUI(true);
    });

    // Tam piksel imleç-odaklı tekerlek & trackpad pinch-to-zoom
    const wheelTarget = stageWrap || canvas;
    wheelTarget.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        state.autoDiving = false;

        let step;
        if (e.ctrlKey) {
          step = clamp(-e.deltaY * 0.36, -5.0, 5.0);
        } else {
          const raw = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
          step = clamp(-raw * 0.048, -3.8, 3.8);
        }

        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        if (state.layerLocked) {
          const oldSc = getActive2DScale(state.targetLevel);
          const nextFree = clamp(state.targetFreeScale * Math.pow(1.06, step), 1, 8);
          if (nextFree !== state.targetFreeScale) {
            state.targetFreeScale = nextFree;
            const newSc = getActive2DScale(state.targetLevel);
            const deltaInv = 1 / oldSc - 1 / newSc;
            state.targetPanX += nx * deltaInv;
            state.targetPanY += ny * deltaInv;
          }
        } else {
          const oldLevel = state.targetLevel;
          const nextLevel = clamp(oldLevel + step, 0, 100);
          const st = currentStage(oldLevel);
          if (!st.is3D && oldLevel < 24 && nextLevel < 26) {
            const oldSc = getMacroScale(oldLevel);
            const newSc = getMacroScale(nextLevel);
            const deltaInv = 1 / oldSc - 1 / newSc;
            state.targetPanX += nx * deltaInv;
            state.targetPanY += ny * deltaInv;
          } else if (nextLevel < 4) {
            state.targetPanX *= 0.82;
            state.targetPanY *= 0.82;
          }
          state.targetLevel = nextLevel;
        }
      },
      { passive: false }
    );

    // 1:1 Sürükle-Gezin (2D) veya 360° 3D Döndür (DNA, Molekül, Atom)
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      state.autoDiving = false;
      const st = currentStage(state.level);
      const wantPan = !st.is3D || e.shiftKey || e.button === 2;
      state.dragMode = wantPan ? "pan" : "orbit";
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      if (wantPan) {
        state.dragOriginX = state.targetPanX;
        state.dragOriginY = state.targetPanY;
      } else {
        state.dragOriginX = state.targetOrbitYaw;
        state.dragOriginY = state.targetOrbitPitch;
      }
      canvas.classList.add("is-panning");
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!state.dragMode) return;
      const rect = canvas.getBoundingClientRect();
      if (state.dragMode === "orbit") {
        const dx = (e.clientX - state.dragStartX) / rect.width;
        const dy = (e.clientY - state.dragStartY) / rect.height;
        state.targetOrbitYaw = state.dragOriginX + dx * Math.PI * 2.2;
        state.targetOrbitPitch = clamp(state.dragOriginY + dy * Math.PI * 1.4, -1.35, 1.35);
      } else {
        const sc = Math.max(1, getActive2DScale(state.level));
        const dxNorm = (e.clientX - state.dragStartX) / rect.width;
        const dyNorm = (e.clientY - state.dragStartY) / rect.height;
        state.targetPanX = state.dragOriginX - dxNorm / sc;
        state.targetPanY = state.dragOriginY - dyNorm / sc;
      }
    });

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    const stopDrag = () => {
      state.dragMode = null;
      canvas.classList.remove("is-panning");
    };
    canvas.addEventListener("pointerup", stopDrag);
    canvas.addEventListener("pointercancel", stopDrag);

    // Çift tıklama: odaklanıp derinleş
    canvas.addEventListener("dblclick", (e) => {
      state.autoDiving = false;
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (state.layerLocked) {
        if (state.targetFreeScale >= 6.5) {
          state.targetFreeScale = 1;
          state.targetPanX = 0;
          state.targetPanY = 0;
        } else {
          const oldSc = getActive2DScale(state.targetLevel);
          state.targetFreeScale = clamp(state.targetFreeScale * 2, 1, 8);
          const newSc = getActive2DScale(state.targetLevel);
          state.targetPanX += nx * (1 / oldSc - 1 / newSc);
          state.targetPanY += ny * (1 / oldSc - 1 / newSc);
        }
      } else if (state.targetLevel >= 96) {
        state.targetLevel = 0;
        state.targetPanX = 0;
        state.targetPanY = 0;
      } else {
        state.targetPanX += nx * 0.25;
        state.targetPanY += ny * 0.25;
        state.targetLevel = clamp(state.targetLevel + 15, 0, 100);
      }
    });

    // Dokunmatik iki parmak kıstırma
    canvas.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 2) {
          state.autoDiving = false;
          state.dragMode = null;
          state.pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length === 2) {
          e.preventDefault();
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (state.pinchDist > 0) {
            const delta = clamp((dist - state.pinchDist) * 0.15, -4, 4);
            if (state.layerLocked) {
              state.targetFreeScale = clamp(state.targetFreeScale * Math.pow(1.06, delta), 1, 8);
            } else {
              state.targetLevel = clamp(state.targetLevel + delta, 0, 100);
            }
          }
          state.pinchDist = dist;
        }
      },
      { passive: false }
    );

    closeBtn.addEventListener("click", closeAtomicZoom);
    zoomModal.addEventListener("click", (e) => {
      if (e.target === zoomModal) closeAtomicZoom();
    });

    window.addEventListener(
      "keydown",
      (e) => {
        if (!state.open) return;
        if (e.key === "Escape" || e.code === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          closeAtomicZoom();
          return;
        }
        if (e.target && e.target.tagName === "SELECT") return;
        if (e.key === "+" || e.key === "=" || e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          state.autoDiving = false;
          if (state.layerLocked) state.targetFreeScale = clamp(state.targetFreeScale * 1.25, 1, 8);
          else state.targetLevel = clamp(state.targetLevel + 7, 0, 100);
        }
        if (e.key === "-" || e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          state.autoDiving = false;
          if (state.layerLocked) state.targetFreeScale = clamp(state.targetFreeScale / 1.25, 1, 8);
          else state.targetLevel = clamp(state.targetLevel - 7, 0, 100);
        }
        if (e.key.toLowerCase() === "l") {
          state.layerLocked = !state.layerLocked;
          if (!state.layerLocked) state.targetFreeScale = 1;
          syncZoomUI(true);
        }
      },
      true
    );

    const navBtn = document.getElementById("nav-atomic-zoom-btn");
    const heroBtn = document.getElementById("hero-atomic-zoom-btn");
    if (navBtn) navBtn.addEventListener("click", () => openAtomicZoom("lion", 0));
    if (heroBtn) heroBtn.addEventListener("click", () => openAtomicZoom("lion", 0));
  }

  function configureDpr() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.openAtomicZoom = openAtomicZoom;

  configureDpr();
  initControls();
})();
