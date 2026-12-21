/**
 * Savana Felis — 13 Katmanlı Yüksek Performanslı (60 FPS) Makro → Atomaltı → Planck Ötesi → Nihai Boyut Zoom Laboratuvarı
 * Offscreen sprite önbellekleme, otomatik görsel boyut optimizasyonu ve tam piksel imleç-kilitli optik kamera.
 */

(function () {
  const zoomModal = document.getElementById("zoom-modal");
  const canvas = document.getElementById("atomic-zoom-canvas");
  const stageWrap = document.querySelector(".zoom-stage-wrap");
  if (!zoomModal || !canvas || !window.AFRICA_CATS) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const { CATS_DATA } = window.AFRICA_CATS;

  const W = 960;
  const H = 540;
  const MAX_LEVEL = 146;
  const ASSET_VER = "v4";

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

  function resolveLocalAsset(relPath) {
    try {
      return new URL(`${relPath}?${ASSET_VER}`, document.baseURI).href;
    } catch (_) {
      return `${relPath}?${ASSET_VER}`;
    }
  }

  const SCIENTIFIC_MEDIA = {
    furLion: "https://commons.wikimedia.org/wiki/Special:FilePath/Asiatic_Lion_Mane.jpg",
    furLeopard: "https://commons.wikimedia.org/wiki/Special:FilePath/Leopard_fur.JPG",
    furCheetah: "https://commons.wikimedia.org/wiki/Special:FilePath/Cheetah_fur.JPG",
    boneOsteon: "https://commons.wikimedia.org/wiki/Special:FilePath/Osteon.jpg",
    boneSEM: "https://commons.wikimedia.org/wiki/Special:FilePath/Bertazzo_S_SEM_deproteined_bone_-_cranium_rat_-_x10k.jpg",
    cellFluorescence: "https://commons.wikimedia.org/wiki/Special:FilePath/Multicolor_fluorescence_image_of_a_living_HeLa_cell.jpg",
    cellNuclei: "https://commons.wikimedia.org/wiki/Special:FilePath/DAPI-stained_nuclei_of_HeLa_cells.jpg",
    quantumCore: resolveLocalAsset("assets/images/quantum-core.jpg"),
    quantumBeyond: resolveLocalAsset("assets/images/quantum-beyond.jpg")
  };

  const SPECIES_PROFILES = {
    lion: {
      furKey: "furLion",
      eumelaninRatio: 0.28,
      primaryTone: "#D89A3A",
      secondaryTone: "#7A4716",
      geneTag: "Panthera leo • ASIP / MC1R (Yele Pigmenti)",
      note: "Aslanın kafatası ve çene kemikleri yoğun kortikal dokuya sahiptir; ısırma basıncı büyük otçulların boyun omurlarını kıracak düzeydedir. Yele kılları normal vücut kılından 2 kat kalındır."
    },
    leopard: {
      furKey: "furLeopard",
      eumelaninRatio: 0.62,
      primaryTone: "#C7832D",
      secondaryTone: "#23170D",
      geneTag: "Panthera pardus • Taqpep / Edn3 (Rozet Deseni)",
      note: "Leoparın köprücük ve omuz kemikleri, kendi ağırlığından ağır avları ağaç dallarına taşırken olağanüstü çekme direnci sağlar; rozet desenlerini Taqpep ve Edn3 genleri kodlar."
    },
    cheetah: {
      furKey: "furCheetah",
      eumelaninRatio: 0.48,
      primaryTone: "#E3B24C",
      secondaryTone: "#1F1810",
      geneTag: "Acinonyx jubatus • ACTN3 & MYH4 (Hız Kas Lifi)",
      note: "Çitanın son derece esnek omurgası ve hafifletilmiş uzun bacak kemikleri 120 km/sa hızda yay gibi gerilip açılır; göz altı siyah kürkü yüksek eumelanin ile güneş parlamasını emer."
    },
    serval: {
      furKey: "furLeopard",
      eumelaninRatio: 0.54,
      primaryTone: "#D99F4B",
      secondaryTone: "#291E12",
      geneTag: "Leptailurus serval • HOXD11 (Uzun Metatarsal)",
      note: "Servalin gövdesine oranla kedigiller arasındaki en uzun bacak kemikleri (metatarsallar), 3 metre yüksekliğe dikey sıçramasını sağlar."
    },
    caracal: {
      furKey: "furLion",
      eumelaninRatio: 0.34,
      primaryTone: "#C66434",
      secondaryTone: "#4D1F10",
      geneTag: "Caracal caracal • FGF5 & Eumelanin Püskülü",
      note: "Karakulağın arka bacak kemikleri ve aşil tendonu havada uçan kuşları yakalamak için bir mancınık gibi çalışır; siyah kulak püskülleri yoğun eumelanin içerir."
    },
    "african-golden-cat": {
      furKey: "furLion",
      eumelaninRatio: 0.44,
      primaryTone: "#AD5432",
      secondaryTone: "#4A2316",
      geneTag: "Caracal aurata • Polimorfik Orman Aleli",
      note: "Afrika altın kedisinin yoğun kaslı ön kol kemikleri Kongo ormanında hem tırmanma hem de ani pusu vuruşları için özelleşmiştir."
    },
    "african-wildcat": {
      furKey: "furCheetah",
      eumelaninRatio: 0.46,
      primaryTone: "#A9987F",
      secondaryTone: "#443A2E",
      geneTag: "Felis lybica • DKK4 (Tekir Çizgi Atası)",
      note: "Afrika yaban kedisinin genomundaki tekir kürk ve iskelet genleri, bugün dünyadaki tüm evcil kedilerin doğrudan genetik kökenidir."
    },
    "black-footed-cat": {
      furKey: "furLeopard",
      eumelaninRatio: 0.58,
      primaryTone: "#C8A97C",
      secondaryTone: "#1E1610",
      geneTag: "Felis nigripes • Hiper-Metabolizma & Bulla Geni",
      note: "Kara ayaklı kedinin minik kafatasındaki büyütülmüş işitsel bulla kemikleri, gece karanlığında yer altındaki kemirgen seslerini bile yükseltir."
    },
    "sand-cat": {
      furKey: "furLion",
      eumelaninRatio: 0.22,
      primaryTone: "#DFC08E",
      secondaryTone: "#8B6C42",
      geneTag: "Felis margarita • AQP2 (Susuz Çöl Adaptasyonu)",
      note: "Kum kedisinin iç kulak kemik boşlukları tüm kedigiller içinde oran olarak en genişlerden biridir; pati altındaki yoğun kıl tabakası 50°C kumu yalıtır."
    },
    "jungle-cat": {
      furKey: "furLion",
      eumelaninRatio: 0.36,
      primaryTone: "#B69362",
      secondaryTone: "#52412B",
      geneTag: "Felis chaus • Hidrofobik Alt Kürk & Lipit Tabaka",
      note: "Bataklık kedisinin uzun uzuv kemikleri sazlıklar üzerinde sıçramasını kolaylaştırır; yoğun su itici alt kürkü Nil sularında ısı yalıtımı sağlar."
    }
  };

  function getProfile(catId) {
    return SPECIES_PROFILES[catId] || SPECIES_PROFILES.lion;
  }

  const STAGES = [
    {
      index: 0,
      min: 0,
      max: 12,
      is3D: false,
      name: "Canlı Hayvan",
      kicker: "Seviye 1 • Makro Görünüm (1× – 18×)",
      title: "Canlı Hayvan ve Dış Anatomi",
      desc: "İmleci tam olarak gözüne, burnuna, kulağına veya kürkündeki bir beneğe getirip tekerleği çevir: kamera doğrudan imlecin altındaki piksele kilitlenerek 18× derinleşir."
    },
    {
      index: 1,
      min: 12,
      max: 23,
      is3D: false,
      name: "Kürk & Kıl Kökleri",
      kicker: "Seviye 2 • Yakın Kürk Dokusu (18× – 300×)",
      title: "Türe Özgü Kürk Kılları ve Folikül Katmanı",
      desc: "Seçtiğin bölgeden kürkün içine daldıkça koruyucu üst kıllar, ısı yalıtımlı alt tüy lifleri ve kıl kökleri makro ölçekte ayrışır."
    },
    {
      index: 2,
      min: 23,
      max: 34,
      is3D: false,
      name: "Kütikül & Melanin",
      kicker: "Seviye 3 • Taramalı Kıl Yüzeyi (300× – 4.500×)",
      title: "Keratin Kütikül Pulları ve Melanin Granülleri",
      desc: "Tek bir kıl telinin yüzeyindeki üst üste binmiş mikroskobik keratin pulları ile kürk rengini belirleyen koyu eumelanin ve altın feomelanin pigment kesecikleri görünür."
    },
    {
      index: 3,
      min: 34,
      max: 45,
      is3D: false,
      name: "Kemik & Damar",
      kicker: "Seviye 4 • Kemik Histolojisi & SEM (4.500× – 25.000×)",
      title: "Haversian Osteon Halkaları, SEM Matrisi & Alyuvarlar",
      desc: "Deri altındaki kortikal kemik osteon halkaları, 10.000× elektron mikroskobundaki kalsiyum-fosfat gözenekleri ve kemik kılcal damarından akan canlı alyuvarlar ortaya çıkar."
    },
    {
      index: 4,
      min: 45,
      max: 56,
      is3D: false,
      name: "Canlı Hücre",
      kicker: "Seviye 5 • Konfokal Floresan Mikroskop (25.000× – 250.000×)",
      title: "Hücre İskeleti, Mitokondriler ve Çekirdek",
      desc: "Canlı bir kemik/deri hücresinin yeşil mikrotübül ağı, ATP enerjisi üreten parlak mitokondrileri ve genetik arşivi koruyan mavi çekirdeği görünür."
    },
    {
      index: 5,
      min: 56,
      max: 66,
      is3D: true,
      name: "Kromozomlar (2n=38)",
      kicker: "Seviye 6 • Kedigil Karyotipi (250.000× – 3×10⁶×)",
      title: "38 Kromozom ve Çözülen Kromatin İplikleri",
      desc: "Hücre çekirdeğinin içinde kedigillere özgü 19 çift (2n=38) yoğunlaşmış kromozom yer alır; histon boncukları çözülerek DNA zincirini serbest bırakır. Sürükleyerek 3D çevirebilirsin."
    },
    {
      index: 6,
      min: 66,
      max: 76,
      is3D: true,
      name: "DNA Çift Sarmalı",
      kicker: "Seviye 7 • Moleküler Biyoloji (3×10⁶× – 5×10⁷×)",
      title: "3D DNA Çift Sarmalı ve Baz Çiftleri",
      desc: "Yaklaşık 2,5 milyar nükleotid baz çiftinden (A–T, G–C) oluşan 3 boyutlu çift sarmal bu türün av yeteneklerini ve kürk desenini kodlar. Sürükleyerek 360° döndür."
    },
    {
      index: 7,
      min: 76,
      max: 86,
      is3D: true,
      name: "Protein & Molekül",
      kicker: "Seviye 8 • Nanometre Ölçeği (5×10⁷× – 10⁹×)",
      title: "Keratin & Kolajen Molekül Kümesi",
      desc: "Kürkü ve kemiği ören proteinlerin Karbon (C), Azot (N), Oksijen (O), Kükürt (S) ve Hidrojen (H) atomları sıkı kovalent bağlarla 3 boyutlu örgü kurar."
    },
    {
      index: 8,
      min: 86,
      max: 96,
      is3D: true,
      name: "Karbon-12 Atomu",
      kicker: "Seviye 9 • Atomik Ölçek (10⁹× – 10¹²×)",
      title: "Karbon-12 (¹²C) Kuantum Bulutu ve Çekirdek",
      desc: "Merkez Karbon atomunun 1s ve 2p kuantum olasılık bulutu, dalga-parçacık ikiliğindeki 6 elektron ve merkezde titreşen 6 proton + 6 nötronluk çekirdek."
    },
    {
      index: 9,
      min: 96,
      max: 105,
      is3D: true,
      name: "Proton & Kuarklar",
      kicker: "Seviye 10 • Atomaltı Parçacık Fiziği (10¹²× – 10¹⁶×)",
      title: "Protonun İçi: Yukarı (u), Aşağı (d) Kuarklar & Gluonlar",
      desc: "Atomun da ötesine geçtik! Tek bir protonun içinde güçlü nükleer kuvveti taşıyan gluon akı tüpleriyle birbirine kenetlenmiş 2 Yukarı (u) ve 1 Aşağı (d) kuark ışık hızına yakın titreşir."
    },
    {
      index: 10,
      min: 105,
      max: 114,
      is3D: true,
      name: "Planck & Sicimler",
      kicker: "Seviye 11 • Planck Ölçeği (10¹⁶× – 10³⁵×)",
      title: "Kuantum Köpüğü, Calabi-Yau Kıvrımları ve Kozmik Sicimler",
      desc: "1,6 × 10⁻³⁵ metre sınırında uzay-zaman pürüzsüzlüğünü yitirir; kuantum köpüğü kabarcıkları ve 11 boyutlu uzayda titreşen 1D enerji sicimleri tekilliğe doğru bükülür."
    },
    {
      index: 11,
      min: 114,
      max: 132,
      is3D: false,
      name: "Mutlak Öz (∞×)",
      kicker: "Seviye 12 • Planck Ötesi Tekillik (< 10⁻³⁵ m)",
      title: "Evrenin Temel Yapı Taşı: (oh)",
      desc: "Tüm fizik yasalarının, kuarkların ve kozmik sicimlerin en derininde yatan nihai gerçekliğe ulaştın. Yakınlaştırıp sürükleyerek detaylı inceleyebilirsin."
    },
    {
      index: 12,
      min: 132,
      max: 146,
      is3D: false,
      name: "En Son Boyut (∞²×)",
      kicker: "Seviye 13 • Mutlak Final — Ötesi Yok (∞²×)",
      title: "Her Şeyin En Sonu: Nihai Gerçeklik",
      desc: "(oh) tekilliğini bile delip geçerek evrenin gerçek en dip katmanına ulaştın. Bundan daha derini yok — yakınlaştırıp sürükleyerek detaylı inceleyebilirsin."
    }
  ];

  /* ========================================================================
     OFFSCREEN SPRITE ATLAS (Kasmayı Sıfırlayan GPU Dostu Ön-Render Önbelleği)
     ======================================================================== */
  function makeSphereSprite(size, baseColor, rimColor = null, label = null, darkLabel = false) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const gctx = c.getContext("2d");
    const r = size * 0.44;
    const cx = size / 2;
    const cy = size / 2;

    const grad = gctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.06, cx, cy, r);
    grad.addColorStop(0, "#FFFDF8");
    grad.addColorStop(0.28, baseColor);
    grad.addColorStop(0.82, "#12151B");
    grad.addColorStop(1, "rgba(4, 6, 10, 0.98)");
    gctx.fillStyle = grad;
    gctx.beginPath();
    gctx.arc(cx, cy, r, 0, Math.PI * 2);
    gctx.fill();

    if (rimColor) {
      const rim = gctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      rim.addColorStop(0, "rgba(255,255,255,0)");
      rim.addColorStop(1, rimColor);
      gctx.fillStyle = rim;
      gctx.beginPath();
      gctx.arc(cx, cy, r, 0, Math.PI * 2);
      gctx.fill();
    }

    if (label) {
      gctx.fillStyle = darkLabel ? "rgba(18, 15, 12, 0.88)" : "rgba(250, 247, 240, 0.92)";
      gctx.font = `700 ${Math.round(r * 0.56)}px 'Source Sans 3', sans-serif`;
      gctx.textAlign = "center";
      gctx.textBaseline = "middle";
      gctx.fillText(label, cx, cy + 1);
    }
    return c;
  }

  function makeGlowDot(size, inner, outer) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const gctx = c.getContext("2d");
    const r = size / 2;
    const g = gctx.createRadialGradient(r, r, 0.5, r, r, r);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, outer);
    g.addColorStop(1, "rgba(0,0,0,0)");
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  const SPRITES = {
    dna: {
      "#D96F3C": makeSphereSprite(36, "#D96F3C"),
      "#3C93B8": makeSphereSprite(36, "#3C93B8"),
      "#E6B462": makeSphereSprite(36, "#E6B462"),
      "#54B589": makeSphereSprite(36, "#54B589"),
      "#E0843F": makeSphereSprite(44, "#E0843F"),
      "#C44D34": makeSphereSprite(36, "#C44D34"),
      "#4BAFD4": makeSphereSprite(44, "#4BAFD4"),
      "#2D789C": makeSphereSprite(36, "#2D789C")
    },
    mol: {
      C0: makeSphereSprite(96, "#4D525B", "rgba(224, 132, 63, 0.65)", "C", false),
      C: makeSphereSprite(96, "#4D525B", "rgba(180, 210, 235, 0.22)", "C", false),
      N: makeSphereSprite(96, "#346FA8", "rgba(180, 210, 235, 0.22)", "N", false),
      O: makeSphereSprite(96, "#C64236", "rgba(180, 210, 235, 0.22)", "O", false),
      S: makeSphereSprite(96, "#D48B35", "rgba(255, 224, 150, 0.3)", "S", true),
      H: makeSphereSprite(64, "#DEDBD4", "rgba(255, 255, 255, 0.25)", "H", true)
    },
    proton: makeSphereSprite(32, "#D94B30"),
    neutron: makeSphereSprite(32, "#9BA6B5"),
    dotGold: makeGlowDot(16, "rgba(255, 216, 156, 0.95)", "rgba(244, 174, 96, 0.4)"),
    dotCyan: makeGlowDot(16, "rgba(166, 234, 255, 0.95)", "rgba(86, 194, 238, 0.38)"),
    electron: makeGlowDot(32, "rgba(255, 255, 255, 0.98)", "rgba(100, 216, 250, 0.52)"),
    atp: makeGlowDot(28, "rgba(160, 255, 210, 0.85)", "rgba(60, 220, 150, 0.25)"),
    rbc: (function () {
      const c = document.createElement("canvas");
      c.width = 48;
      c.height = 36;
      const g = c.getContext("2d");
      const rg = g.createRadialGradient(19, 14, 2, 24, 18, 20);
      rg.addColorStop(0, "#7E1216");
      rg.addColorStop(0.42, "#B82026");
      rg.addColorStop(0.75, "#E0423B");
      rg.addColorStop(1, "#520A0D");
      g.fillStyle = rg;
      g.beginPath();
      g.ellipse(24, 18, 20, 13.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(62, 6, 10, 0.55)";
      g.beginPath();
      g.ellipse(24, 18, 8.5, 5.2, 0, 0, Math.PI * 2);
      g.fill();
      return c;
    })()
  };

  // Vinyet maskesi tek seferlik ön-render (her frame gradient oluşturmayı yok eder)
  const VIGNETTE_CANVAS = (function () {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const gctx = c.getContext("2d");
    const v = gctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.64);
    v.addColorStop(0, "rgba(0, 0, 0, 0)");
    v.addColorStop(0.76, "rgba(6, 5, 4, 0.42)");
    v.addColorStop(1, "rgba(4, 3, 2, 0.95)");
    gctx.fillStyle = v;
    gctx.fillRect(0, 0, W, H);
    return c;
  })();

  function makeRng(seedStart) {
    let seed = seedStart;
    return () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  // Optimize edilmiş 480 yüksek kaliteli kuantum olasılık noktası (eski 1500 yerine — 10× hızlı!)
  const QUANTUM_CLOUD = [];
  (function buildQuantumCloud() {
    const rand = makeRng(42197);
    const gauss = () => {
      const u = Math.max(1e-5, rand());
      const v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };

    for (let i = 0; i < 130; i++) {
      const r = Math.abs(gauss()) * 40 + 16;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      QUANTUM_CLOUD.push({
        x: r * Math.sin(ph) * Math.cos(th),
        y: r * Math.sin(ph) * Math.sin(th),
        z: r * Math.cos(ph),
        shell: 1,
        size: 4 + rand() * 4.5,
        phase: rand() * Math.PI * 2
      });
    }
    for (let i = 0; i < 350; i++) {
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
        size: 3.6 + rand() * 5,
        phase: rand() * Math.PI * 2
      });
    }
  })();

  const RBC_CELLS = [];
  const SEA_QUARKS = [];
  const FOAM_NODES = [];
  const CUTICLE_CACHE = Object.create(null);

  (function buildMicroData() {
    const rand = makeRng(91827);
    for (let i = 0; i < 18; i++) {
      RBC_CELLS.push({
        lane: (rand() - 0.5) * 145,
        offset: rand() * 1200,
        speed: 38 + rand() * 52,
        scale: 0.65 + rand() * 0.55,
        tilt: rand() * Math.PI,
        wobble: rand() * Math.PI * 2
      });
    }
    for (let i = 0; i < 38; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 32 + rand() * 195;
      SEA_QUARKS.push({
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad * 0.85,
        z: (rand() - 0.5) * 180,
        r: 2.4 + rand() * 3.6,
        speed: 1.5 + rand() * 3.2,
        phase: rand() * Math.PI * 2,
        hue: i % 3
      });
    }
    for (let i = 0; i < 28; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 50 + rand() * 310;
      FOAM_NODES.push({
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad * 0.68,
        r: 16 + rand() * 40,
        phase: rand() * Math.PI * 2,
        freq: 0.7 + rand() * 1.7
      });
    }
  })();

  // Kıl Kütikülü & Melanin dokusunu tür başına TEK SEFERDE offscreen canvas'a çiz (20× hız kazancı!)
  function getCuticleCanvas(catId) {
    if (CUTICLE_CACHE[catId]) return CUTICLE_CACHE[catId];
    const prof = getProfile(catId);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");

    const bg = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.62);
    bg.addColorStop(0, "#231912");
    bg.addColorStop(0.55, "#120D09");
    bg.addColorStop(1, "#070504");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(W / 2, H / 2);
    g.rotate(-0.24);

    for (let s = -2; s <= 2; s++) {
      const sy = s * 112;
      const shaftH = s === 0 ? 82 : 60;
      const grad = g.createLinearGradient(0, sy - shaftH / 2, 0, sy + shaftH / 2);
      grad.addColorStop(0, prof.secondaryTone);
      grad.addColorStop(0.32, prof.primaryTone);
      grad.addColorStop(0.6, "#F3DFBA");
      grad.addColorStop(0.82, prof.primaryTone);
      grad.addColorStop(1, "#120C08");

      g.fillStyle = grad;
      g.globalAlpha = s === 0 ? 0.94 : 0.48;
      g.fillRect(-W, sy - shaftH / 2, W * 2, shaftH);

      g.lineWidth = 1.6;
      for (let x = -W; x < W; x += 28) {
        const wave = Math.sin(x * 0.03 + s * 1.4) * 5;
        g.strokeStyle = "rgba(20, 12, 6, 0.42)";
        g.beginPath();
        g.moveTo(x, sy - shaftH / 2);
        g.quadraticCurveTo(x + 12 + wave, sy, x - 3, sy + shaftH / 2);
        g.stroke();

        g.strokeStyle = "rgba(255, 240, 208, 0.16)";
        g.beginPath();
        g.moveTo(x + 2, sy - shaftH / 2);
        g.quadraticCurveTo(x + 14 + wave, sy, x - 1, sy + shaftH / 2);
        g.stroke();
      }
    }

    const rand = makeRng(5132 + catId.length * 97);
    for (let i = 0; i < 72; i++) {
      const mx = (rand() - 0.5) * W * 1.15;
      const my = (rand() - 0.5) * H * 1.15;
      const rx = 4 + rand() * 8.5;
      const ry = 2.4 + rand() * 4.2;
      const isEu = rand() < prof.eumelaninRatio;
      g.save();
      g.translate(mx, my);
      g.rotate((rand() - 0.5) * 0.7);
      const mg = g.createRadialGradient(-rx * 0.25, -ry * 0.25, 0.6, 0, 0, rx);
      if (isEu) {
        mg.addColorStop(0, "#6E5845");
        mg.addColorStop(0.45, "#231912");
        mg.addColorStop(1, "#090705");
      } else {
        mg.addColorStop(0, "#FFF2CF");
        mg.addColorStop(0.45, "#D98A36");
        mg.addColorStop(1, "#6E3A12");
      }
      g.globalAlpha = 0.5 + rand() * 0.45;
      g.fillStyle = mg;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    g.restore();
    CUTICLE_CACHE[catId] = c;
    return c;
  }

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
    cursorNx: 0,
    cursorNy: 0,
    cursorActive: false,
    reticlePulse: 0,
    portalNx: 0,
    portalNy: 0,
    subFocusX: 0,
    subFocusY: 0,
    targetSubFocusX: 0,
    targetSubFocusY: 0,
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
    lastHudAt: 0,
    rafId: null,
    lastSyncedStage: -1,
    lastSyncedCat: "",
    lastSyncedMag: "",
    lastSyncedLock: null,
    loadedImages: Object.create(null),
    scaledBitmaps: Object.create(null)
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function getCat() {
    return CATS_DATA.find((c) => c.id === state.catId) || CATS_DATA[0];
  }

  // Büyük (4000px+) Wikimedia fotoğraflarını bir kez 1280px'e küçültüp GPU belleğine önbellekle!
  function buildScaledBitmap(key, img) {
    if (!img || !img.naturalWidth || state.scaledBitmaps[key]) return;
    const maxDim = 1280;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (w <= maxDim && h <= maxDim) {
      state.scaledBitmaps[key] = img;
      return;
    }
    const ratio = maxDim / Math.max(w, h);
    const oc = document.createElement("canvas");
    oc.width = Math.round(w * ratio);
    oc.height = Math.round(h * ratio);
    const octx = oc.getContext("2d");
    octx.drawImage(img, 0, 0, oc.width, oc.height);
    state.scaledBitmaps[key] = oc;
  }

  function loadImg(key, url) {
    if (state.scaledBitmaps[key]) return state.scaledBitmaps[key];
    if (state.loadedImages[key]) {
      const existing = state.loadedImages[key];
      if (existing.complete && existing.naturalWidth > 0) {
        buildScaledBitmap(key, existing);
        return state.scaledBitmaps[key] || existing;
      }
      return existing;
    }
    const img = new Image();
    if (/^https?:\/\//i.test(url) && !url.startsWith(window.location.origin)) {
      img.referrerPolicy = "no-referrer";
    }
    img.decoding = "async";
    img.onload = () => {
      buildScaledBitmap(key, img);
      if (state.open) renderFrame();
    };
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
    if (scale <= 1.01) return 0;
    return clamp((scale - 1) / (2 * scale), 0, 0.495);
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

  function tunnelScale(lvl, birthLvl, centerLvl, exitLvl) {
    const t = (lvl - centerLvl) / Math.max(1, exitLvl - birthLvl);
    return Math.pow(11.5, t) * state.freeScale;
  }

  function getMacroScale(lvl) {
    const p = clamp(lvl / 14, 0, 1.35);
    return Math.pow(18, p) * state.freeScale;
  }

  function getFinaleScale(lvl) {
    if (lvl <= 129) {
      const p = clamp((lvl - 114) / 15, 0, 1);
      return (0.78 + p * 0.30) * state.freeScale;
    }
    const exitP = clamp((lvl - 129) / 6, 0, 1);
    return (1.08 + exitP * exitP * 2.4) * state.freeScale;
  }

  function getBeyondScale(lvl) {
    const p = clamp((lvl - 132) / 12, 0, 1);
    return (0.76 + p * 0.24) * state.freeScale;
  }

  function getActive2DScale(lvl) {
    const st = currentStage(lvl);
    if (st.index === 0) return getMacroScale(lvl);
    if (st.index === 1) return tunnelScale(lvl, 10, 17, 26);
    if (st.index === 2) return tunnelScale(lvl, 21, 28, 37);
    if (st.index === 3) return tunnelScale(lvl, 32, 39, 48);
    if (st.index === 4) return tunnelScale(lvl, 43, 50, 59);
    if (st.index === 11) return getFinaleScale(lvl);
    if (st.index === 12) return getBeyondScale(lvl);
    return state.freeScale;
  }

  function isDrawableReady(src) {
    if (!src) return false;
    if (src instanceof HTMLCanvasElement) return src.width > 0 && src.height > 0;
    return Boolean(src.complete && src.naturalWidth > 0);
  }

  function drawableSize(src) {
    if (src instanceof HTMLCanvasElement) return [src.width, src.height];
    return [src.naturalWidth, src.naturalHeight];
  }

  function drawTunnelImage(src, scale, ox, oy, alpha, irisFactor = 1, rot = 0, tintColor = null, tintMode = "multiply", portalX = W / 2, portalY = H / 2) {
    if (!isDrawableReady(src) || alpha <= 0.005) return false;
    const [nw, nh] = drawableSize(src);
    const imgAspect = nw / nh;
    const canvasAspect = W / H;
    let drawW = W;
    let drawH = H;
    if (imgAspect > canvasAspect) drawW = H * imgAspect;
    else drawH = W / imgAspect;

    ctx.save();
    ctx.globalAlpha = alpha;

    if (irisFactor < 0.99) {
      const r = Math.max(28, irisFactor * Math.hypot(W, H) * 0.62);
      ctx.beginPath();
      ctx.arc(portalX, portalY, r, 0, Math.PI * 2);
      ctx.clip();
    }

    ctx.save();
    ctx.translate(W / 2 - ox, H / 2 - oy);
    if (rot) ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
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

  function drawMicroscopeVignette(strength = 0.45) {
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.drawImage(VIGNETTE_CANVAS, 0, 0, W, H);
    ctx.restore();
  }

  function getExponent(lvl, freeMult) {
    const bonus = Math.log10(Math.max(1, freeMult));
    if (lvl <= 96) return (lvl / 96) * 12 + bonus;
    if (lvl <= 105) return 12 + ((lvl - 96) / 9) * 4 + bonus;
    return 16 + ((lvl - 105) / 9) * 19 + bonus;
  }

  function formatMagnification(lvl, freeMult) {
    if (lvl >= 133.0) return "∞²× (Nihai)";
    if (lvl >= 115.0) return "∞× (Tekillik)";
    const exp = getExponent(lvl, freeMult);
    if (exp < 3) {
      const val = Math.pow(10, exp);
      return `${val < 10 ? val.toFixed(1) : Math.round(val)}×`;
    }
    if (exp < 6) {
      return `${Math.round(Math.pow(10, exp)).toLocaleString("tr-TR")}×`;
    }
    const power = Math.floor(exp);
    const mantissa = Math.pow(10, exp - power).toFixed(1);
    return `${mantissa} × 10^${power}×`;
  }

  function formatPhysicalScale(lvl, freeMult) {
    if (lvl >= 133.0) return "0 m (Ötesi Yok)";
    if (lvl >= 115.0) return "< 1,6 × 10⁻³⁵ m";
    const expM = -getExponent(lvl, freeMult);
    if (expM >= -0.3) return `${Math.pow(10, expM).toFixed(2)} m`;
    if (expM >= -2.5) return `${(Math.pow(10, expM) * 100).toFixed(1)} cm`;
    if (expM >= -3.5) return `${(Math.pow(10, expM) * 1000).toFixed(1)} mm`;
    if (expM >= -6.3) return `${(Math.pow(10, expM) * 1e6).toFixed(1)} µm`;
    if (expM >= -9.3) return `${(Math.pow(10, expM) * 1e9).toFixed(2)} nm`;
    if (expM >= -12.3) return `${(Math.pow(10, expM) * 1e12).toFixed(2)} pm`;
    if (expM >= -15.6) return `${(Math.pow(10, expM) * 1e15).toFixed(2)} fm`;
    const p = Math.floor(expM);
    const m = Math.pow(10, expM - p).toFixed(1);
    return `${m} × 10^${p} m`;
  }

  function portalCenter(lvl, startLvl, settleSpan = 7) {
    const settle = clamp((lvl - startLvl) / settleSpan, 0, 1);
    const ease = 1 - Math.pow(1 - settle, 2);
    return [W * (0.5 + state.portalNx * (1 - ease)), H * (0.5 + state.portalNy * (1 - ease))];
  }

  /* ========================================================================
     12 OPTİMİZE KATMAN (60 FPS)
     ======================================================================== */

  function drawLayer1Macro(cat, lvl, alpha) {
    if (alpha <= 0.005) return;
    const img = loadImg(`cat:${cat.id}`, cat.image);
    const sc = getMacroScale(lvl);
    const ok = drawTunnelImage(img, sc, state.panX * W * sc, state.panY * H * sc, alpha, 1);
    if (!ok) {
      ctx.fillStyle = "#14110E";
      ctx.fillRect(0, 0, W, H);
    }
    drawMicroscopeVignette(0.24 + clamp(lvl / 14, 0, 1) * 0.28);
  }

  function drawLayer2Fur(cat, lvl, alpha) {
    if (alpha <= 0.005) return;
    const prof = getProfile(cat.id);
    const furImg = loadImg(`sci:${prof.furKey}`, SCIENTIFIC_MEDIA[prof.furKey]);
    const sc = tunnelScale(lvl, 10, 17, 26);
    const iris = clamp((lvl - 9.5) / 6.5, 0.22, 1);
    const [px, py] = portalCenter(lvl, 10, 6);
    const tint = cat.id !== "leopard" && cat.id !== "cheetah" && cat.id !== "lion" ? prof.primaryTone : null;
    drawTunnelImage(furImg, sc, state.panX * W * sc * 0.85, state.panY * H * sc * 0.85, alpha, iris, 0, tint, "soft-light", px, py);
    drawMicroscopeVignette(0.45);
  }

  function drawLayer3CuticleMelanin(cat, lvl, alpha) {
    if (alpha <= 0.005) return;
    const cuticleImg = getCuticleCanvas(cat.id);
    const sc = tunnelScale(lvl, 21, 28, 37);
    const iris = clamp((lvl - 20.5) / 6.5, 0.2, 1);
    const [px, py] = portalCenter(lvl, 21, 6);
    drawTunnelImage(cuticleImg, sc, state.panX * W * sc * 0.65, state.panY * H * sc * 0.65, alpha, iris, 0, null, "multiply", px, py);
    drawMicroscopeVignette(0.48);
  }

  function drawLayer4BoneBlood(lvl, alpha) {
    if (alpha <= 0.005) return;
    const osteonImg = loadImg("sci:boneOsteon", SCIENTIFIC_MEDIA.boneOsteon);
    const boneSemImg = loadImg("sci:boneSEM", SCIENTIFIC_MEDIA.boneSEM);
    const [px, py] = portalCenter(lvl, 32, 6);

    const osteonAlpha = smoothAlpha(lvl, 31, 35, 40, 44) * alpha;
    const semAlpha = smoothAlpha(lvl, 38, 41, 44, 48) * alpha;

    if (osteonAlpha > 0.005) {
      const sc = tunnelScale(lvl, 31, 37, 45);
      const iris = clamp((lvl - 31) / 5.5, 0.22, 1);
      drawTunnelImage(osteonImg, sc, state.panX * W * sc * 0.65, state.panY * H * sc * 0.65, osteonAlpha, iris, 0.02, "rgba(232, 218, 194, 0.86)", "multiply", px, py);
    }

    if (semAlpha > 0.005) {
      const sc = tunnelScale(lvl, 38, 42, 49);
      const iris = clamp((lvl - 38) / 5, 0.25, 1);
      drawTunnelImage(boneSemImg, sc, state.panX * W * sc * 0.55, state.panY * H * sc * 0.55, semAlpha, iris, -0.03, "rgba(218, 204, 182, 0.85)", "multiply", W / 2, H / 2);
    }

    // Ön-renderlı alyuvar sprite'ları (0 gradient tahsisi!)
    const rbcAlpha = smoothAlpha(lvl, 33, 37, 42, 46) * alpha;
    if (rbcAlpha > 0.01) {
      const sc = Math.min(2.4, tunnelScale(lvl, 32, 39, 48) * 0.9);
      ctx.save();
      ctx.globalAlpha = rbcAlpha * 0.82;
      ctx.translate(W / 2 - state.panX * W * sc * 0.4, H / 2 - state.panY * H * sc * 0.4);
      ctx.scale(sc, sc);
      ctx.rotate(-0.18);
      for (const c of RBC_CELLS) {
        const cx = ((c.offset + state.time * c.speed) % 1200) - 600;
        const cy = c.lane + Math.sin(state.time * 1.8 + c.wobble) * 9;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.tilt + Math.sin(state.time + c.wobble) * 0.22);
        const sw = 48 * c.scale;
        const sh = 36 * c.scale;
        ctx.drawImage(SPRITES.rbc, -sw / 2, -sh / 2, sw, sh);
        ctx.restore();
      }
      ctx.restore();
    }

    drawMicroscopeVignette(0.5);
  }

  function drawLayer5Cell(lvl, alpha) {
    if (alpha <= 0.005) return;
    const cellImg = loadImg("sci:cellFluorescence", SCIENTIFIC_MEDIA.cellFluorescence);
    const nucleiImg = loadImg("sci:cellNuclei", SCIENTIFIC_MEDIA.cellNuclei);
    const [px, py] = portalCenter(lvl, 43, 6);

    const cellAlpha = smoothAlpha(lvl, 43, 47, 53, 57) * alpha;
    const nucleiAlpha = smoothAlpha(lvl, 50, 53, 56, 60) * alpha;

    if (cellAlpha > 0.005) {
      const sc = tunnelScale(lvl, 43, 49, 58);
      const iris = clamp((lvl - 43) / 5.5, 0.24, 1);
      drawTunnelImage(cellImg, sc, state.panX * W * sc * 0.6, state.panY * H * sc * 0.6, cellAlpha, iris, 0, null, "multiply", px, py);
    }

    if (nucleiAlpha > 0.005) {
      const sc = tunnelScale(lvl, 50, 54, 61);
      const iris = clamp((lvl - 50) / 5, 0.24, 1);
      drawTunnelImage(nucleiImg, sc, state.panX * W * sc * 0.45, state.panY * H * sc * 0.45, nucleiAlpha * 0.88, iris, 0, null, "multiply", W / 2, H / 2);
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha * 0.72;
    for (let i = 0; i < 14; i++) {
      const a = state.time * 0.55 + i * 0.9;
      const r = 65 + (i % 5) * 42 + Math.sin(state.time * 2 + i) * 12;
      const sx = W / 2 + Math.cos(a) * r * 1.25;
      const sy = H / 2 + Math.sin(a * 1.1) * r * 0.72;
      ctx.drawImage(SPRITES.atp, sx - 14, sy - 14, 28, 28);
    }
    ctx.restore();
    drawMicroscopeVignette(0.48);
  }

  function drawLayer6Chromosomes(cat, lvl, alpha) {
    if (alpha <= 0.005) return;
    const prof = getProfile(cat.id);
    const sc = tunnelScale(lvl, 54, 61, 69);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#060D1A";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.subFocusX * W * 0.55, H / 2 - state.subFocusY * H * 0.55);
    ctx.scale(sc, sc);

    const rotY = state.time * 0.18 + state.orbitYaw;
    const rotX = state.orbitPitch;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const chroms = [
      { x: 0, y: 0, z: 10, s: 1.15, tilt: -0.25, col: "#4FA8E8" },
      { x: -175, y: -78, z: -45, s: 0.82, tilt: 0.42, col: "#6D7BE8" },
      { x: 185, y: -62, z: -30, s: 0.86, tilt: -0.68, col: "#48C4B4" },
      { x: -155, y: 105, z: 35, s: 0.78, tilt: 0.85, col: "#52B0DC" },
      { x: 162, y: 98, z: -55, s: 0.74, tilt: 0.22, col: "#8574E6" },
      { x: 15, y: -155, z: -80, s: 0.65, tilt: 1.12, col: "#4298D8" },
      { x: -24, y: 158, z: -70, s: 0.62, tilt: -1.05, col: "#54C79B" }
    ];

    const projected = chroms.map((c) => {
      const x1 = c.x * cosY - c.z * sinY;
      const z1 = c.x * sinY + c.z * cosY;
      const y2 = c.y * cosX - z1 * sinX;
      const z2 = c.y * sinX + z1 * cosX;
      const p = 520 / (520 + z2);
      return { ...c, px: x1 * p, py: y2 * p, pz: z2, ps: c.s * p };
    });

    projected.sort((a, b) => b.pz - a.pz);

    for (const c of projected) {
      ctx.save();
      ctx.translate(c.px, c.py);
      ctx.rotate(c.tilt + Math.sin(state.time * 0.6 + c.x) * 0.08);
      ctx.scale(c.ps, c.ps);

      ctx.strokeStyle = c.col;
      ctx.lineWidth = 17;
      ctx.lineCap = "round";
      for (const armSign of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(armSign * 28, -76);
        ctx.quadraticCurveTo(armSign * 5, 0, armSign * 34, 78);
        ctx.stroke();

        // Telomer uçları
        ctx.fillStyle = "#F5B864";
        ctx.beginPath();
        ctx.arc(armSign * 28, -76, 8.5, 0, Math.PI * 2);
        ctx.arc(armSign * 34, 78, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.drawImage(SPRITES.dotGold, -18, -18, 36, 36);
      ctx.restore();
    }

    ctx.strokeStyle = "rgba(116, 208, 245, 0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const hx = (t - 0.5) * 260;
      const hy = Math.sin(t * Math.PI * 4 + state.time * 1.4) * 32;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "rgba(10, 14, 22, 0.86)";
    ctx.fillRect(W - 316, H - 64, 300, 48);
    ctx.fillStyle = "#4FA8E8";
    ctx.fillRect(W - 316, H - 64, 3, 48);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 12px 'Source Sans 3', sans-serif";
    ctx.fillText("FELIDAE KARYOTİPİ • 2n = 38 KROMOZOM", W - 302, H - 43);
    ctx.fillStyle = "#A9C8E4";
    ctx.font = "500 11px 'Source Sans 3', sans-serif";
    ctx.fillText(prof.geneTag, W - 302, H - 25);

    drawMicroscopeVignette(0.45);
    ctx.restore();
  }

  // 7. 3D DNA — Sprite Blit ile 10× Hızlı (0 radialGradient/frame!)
  function drawLayer7DNA(lvl, alpha) {
    if (alpha <= 0.005) return;
    const sc = tunnelScale(lvl, 64, 71, 79);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#060D17";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.subFocusX * W * 0.55, H / 2 - state.subFocusY * H * 0.55);
    ctx.scale(sc, sc);
    ctx.rotate(-0.32 + state.orbitPitch * 0.65);

    const drawList = [];
    const pairs = 24;
    const spacing = 26;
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
      const steps = 5;
      for (let s = 1; s < steps; s++) {
        const f = s / steps;
        const bx = x + Math.sin(s * 1.4 + i) * 1.5;
        const by = y1 + (y2 - y1) * f;
        const bz = z1 + (z2 - z1) * f;
        const color = s < steps / 2 ? (isAT ? "#D96F3C" : "#3C93B8") : isAT ? "#E6B462" : "#54B589";
        drawList.push({ x: bx, y: by, z: bz, r: 7.2, sprite: SPRITES.dna[color] });
      }

      drawList.push({ x, y: y1, z: z1, r: 12, sprite: SPRITES.dna["#E0843F"] });
      drawList.push({ x: x + 9, y: y1 + 4, z: z1 + 4, r: 8.4, sprite: SPRITES.dna["#C44D34"] });
      drawList.push({ x, y: y2, z: z2, r: 12, sprite: SPRITES.dna["#4BAFD4"] });
      drawList.push({ x: x + 9, y: y2 - 4, z: z2 - 4, r: 8.4, sprite: SPRITES.dna["#2D789C"] });
    }

    drawList.sort((a, b) => a.z - b.z);
    for (let i = 0; i < drawList.length; i++) {
      const pt = drawList[i];
      const persp = 520 / (520 - pt.z);
      const px = pt.x * persp;
      const py = pt.y * persp;
      const pr = pt.r * persp;
      const depthShade = clamp((pt.z + 90) / 180, 0.3, 1);
      ctx.globalAlpha = alpha * (0.45 + 0.55 * depthShade);
      ctx.drawImage(pt.sprite, px - pr, py - pr, pr * 2, pr * 2);
    }

    ctx.restore();
    drawMicroscopeVignette(0.45);
    ctx.restore();
  }

  // 8. 3D MOLEKÜL — Ön-renderlı Element Sprite'ları!
  function drawLayer8Molecules(lvl, alpha) {
    if (alpha <= 0.005) return;
    const sc = tunnelScale(lvl, 74, 81, 89);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#0A0807";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.subFocusX * W * 0.55, H / 2 - state.subFocusY * H * 0.55);
    ctx.scale(sc, sc);

    const rawAtoms = [
      { id: 0, sp: SPRITES.mol.C0, x: 0, y: 0, z: 0, r: 38 },
      { id: 1, sp: SPRITES.mol.C, x: 64, y: -22, z: 18, r: 36 },
      { id: 2, sp: SPRITES.mol.N, x: -60, y: -32, z: -20, r: 34 },
      { id: 3, sp: SPRITES.mol.O, x: 112, y: 16, z: 34, r: 33 },
      { id: 4, sp: SPRITES.mol.O, x: 80, y: -82, z: -10, r: 33 },
      { id: 5, sp: SPRITES.mol.S, x: -40, y: 68, z: 26, r: 42 },
      { id: 6, sp: SPRITES.mol.C, x: -96, y: 98, z: 36, r: 35 },
      { id: 7, sp: SPRITES.mol.H, x: -102, y: -12, z: -32, r: 22 },
      { id: 8, sp: SPRITES.mol.H, x: -64, y: -78, z: -16, r: 22 },
      { id: 9, sp: SPRITES.mol.H, x: 8, y: 14, z: -56, r: 22 },
      { id: 10, sp: SPRITES.mol.H, x: -136, y: 74, z: 42, r: 21 },
      { id: 11, sp: SPRITES.mol.H, x: -86, y: 144, z: 48, r: 21 }
    ];
    const bonds = [
      [0, 1], [0, 2], [0, 5], [0, 9], [1, 3], [1, 4], [2, 7], [2, 8], [5, 6], [6, 10], [6, 11]
    ];

    const rotY = state.time * 0.25 + state.orbitYaw;
    const rotX = state.orbitPitch;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    const proj = rawAtoms.map((a) => {
      const vib = Math.sin(state.time * 4.5 + a.id * 1.3) * 1.2;
      const x1 = (a.x + vib) * cosY - a.z * sinY;
      const z1 = (a.x + vib) * sinY + a.z * cosY;
      const y2 = a.y * cosX - z1 * sinX;
      const z2 = a.y * sinX + z1 * cosX;
      const persp = 480 / (480 + z2);
      return { sp: a.sp, px: x1 * persp, py: y2 * persp, pz: z2, pr: a.r * persp };
    });

    ctx.strokeStyle = "rgba(220, 200, 175, 0.36)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (const [ia, ib] of bonds) {
      ctx.moveTo(proj[ia].px, proj[ia].py);
      ctx.lineTo(proj[ib].px, proj[ib].py);
    }
    ctx.stroke();

    proj
      .slice()
      .sort((a, b) => b.pz - a.pz)
      .forEach((a) => {
        ctx.drawImage(a.sp, a.px - a.pr, a.py - a.pr, a.pr * 2, a.pr * 2);
      });

    ctx.restore();
    drawMicroscopeVignette(0.45);
    ctx.restore();
  }

  // 9. KARBON-12 ATOMU — Sprite Kuantum Bulutu (15× Hızlı!)
  function drawLayer9CarbonAtom(lvl, alpha) {
    if (alpha <= 0.005) return;
    const sc = tunnelScale(lvl, 84, 91, 99);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#060810";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.subFocusX * W * 0.5, H / 2 - state.subFocusY * H * 0.5);
    ctx.scale(sc, sc);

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
      const sz = p.size * persp;
      const shimmer = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 2.1 + p.phase));
      ctx.globalAlpha = alpha * shimmer * (p.shell === 1 ? 0.52 : 0.34);
      ctx.drawImage(p.shell === 1 ? SPRITES.dotGold : SPRITES.dotCyan, sx - sz, sy - sz, sz * 2, sz * 2);
    }

    ctx.globalAlpha = alpha;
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
        ctx.drawImage(SPRITES.electron, Math.cos(a) * orb.rx - 15, Math.sin(a) * orb.ry - 15, 30, 30);
      }
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";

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

    const nRotY = state.time * 0.65 + state.orbitYaw * 1.4;
    const nRotX = state.orbitPitch * 1.2;
    const nCosY = Math.cos(nRotY);
    const nSinY = Math.sin(nRotY);
    const nCosX = Math.cos(nRotX);
    const nSinX = Math.sin(nRotX);

    const projNuc = nucleons.map((n, idx) => {
      const vibX = Math.sin(state.time * 14 + idx * 2.1) * 0.8;
      const vibY = Math.cos(state.time * 13 + idx * 1.7) * 0.8;
      const x1 = (n.x + vibX) * nCosY - n.z * nSinY;
      const z1 = (n.x + vibX) * nSinY + n.z * nCosY;
      const y2 = (n.y + vibY) * nCosX - z1 * nSinX;
      const z2 = (n.y + vibY) * nSinX + z1 * nCosX;
      return { p: n.p, x: x1, y: y2, z: z2 };
    });

    projNuc.sort((a, b) => a.z - b.z);
    for (const n of projNuc) {
      const r = 8 + n.z / 45;
      ctx.drawImage(n.p ? SPRITES.proton : SPRITES.neutron, n.x - r, n.y - r, r * 2, r * 2);
    }
    ctx.restore();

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
  }

  // 10. PROTONUN İÇİ: 3 KUARK & GLUON AKI TÜPLERİ
  function drawLayer10Quarks(lvl, alpha) {
    if (alpha <= 0.005) return;
    const sc = tunnelScale(lvl, 94, 100.5, 108);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#0B0412";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.subFocusX * W * 0.5, H / 2 - state.subFocusY * H * 0.5);
    ctx.scale(sc, sc);

    ctx.strokeStyle = "rgba(255, 170, 120, 0.28)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 198, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.globalCompositeOperation = "lighter";
    const seaCols = ["#FF6B7A", "#4CE39A", "#56B9FF"];
    const seaAng = state.time * 0.4 + state.orbitYaw;
    const cosSA = Math.cos(seaAng);
    const sinSA = Math.sin(seaAng);
    for (const q of SEA_QUARKS) {
      const pulse = Math.pow(Math.max(0, Math.sin(state.time * q.speed + q.phase)), 3);
      if (pulse < 0.1) continue;
      const sx = q.x * cosSA - q.z * sinSA;
      const sy = q.y * Math.cos(state.orbitPitch) + q.z * Math.sin(state.orbitPitch) * 0.35;
      ctx.fillStyle = seaCols[q.hue];
      ctx.globalAlpha = alpha * pulse * 0.55;
      ctx.beginPath();
      ctx.arc(sx, sy, q.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = alpha;

    const qBase = [
      { label: "u", sub: "+⅔e", ang: 0, color: "#FF5C6C", sp: SPRITES.mol.O },
      { label: "u", sub: "+⅔e", ang: (Math.PI * 2) / 3, color: "#4EE092", sp: SPRITES.dna["#54B589"] },
      { label: "d", sub: "−⅓e", ang: (Math.PI * 4) / 3, color: "#58BAFF", sp: SPRITES.mol.N }
    ];

    const qPos = qBase.map((q, idx) => {
      const orbitA = q.ang + state.time * 1.15 + state.orbitYaw * 1.3;
      const rad = 88 + Math.sin(state.time * 4.2 + idx * 2.1) * 13;
      return {
        ...q,
        x: Math.cos(orbitA) * rad,
        y: Math.sin(orbitA) * rad * Math.sin(0.65 + state.orbitPitch),
        z: Math.sin(orbitA) * rad * 0.65
      };
    });

    const pairs = [[0, 1], [1, 2], [2, 0]];
    for (let pi = 0; pi < pairs.length; pi++) {
      const A = qPos[pairs[pi][0]];
      const B = qPos[pairs[pi][1]];
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;

      ctx.strokeStyle = pi === 0 ? "#FFC896" : pi === 1 ? "#A8F5D4" : "#B4C4FF";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const f = s / 24;
        const amp = Math.sin(f * Math.PI) * 14;
        const coil = Math.sin(f * Math.PI * 10 - state.time * 14 + pi * 2) * amp;
        const px = A.x + dx * f + nx * coil;
        const py = A.y + dy * f + ny * coil;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "source-over";

    qPos
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((q) => {
        const pr = 26 + q.z * 0.06;
        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.arc(q.x, q.y, pr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.arc(q.x - pr * 0.28, q.y - pr * 0.28, pr * 0.32, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#100810";
        ctx.font = "800 18px 'Source Sans 3', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(q.label, q.x, q.y - 2);
        ctx.font = "700 10px 'Source Sans 3', sans-serif";
        ctx.fillText(q.sub, q.x, q.y + 12);
      });

    ctx.restore();

    ctx.fillStyle = "rgba(18, 8, 22, 0.88)";
    ctx.fillRect(W - 276, H - 64, 260, 48);
    ctx.fillStyle = "#FF5C6C";
    ctx.fillRect(W - 276, H - 64, 3, 48);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 12px 'Source Sans 3', sans-serif";
    ctx.fillText("PROTON (p⁺) KUARK & GLUON AĞI", W - 262, H - 43);
    ctx.fillStyle = "#E5B4C8";
    ctx.font = "500 11px 'Source Sans 3', sans-serif";
    ctx.fillText("2 Yukarı (u) + 1 Aşağı (d) • Güçlü Kuvvet", W - 262, H - 25);

    drawMicroscopeVignette(0.45);
    ctx.restore();
  }

  // 11. PLANCK KUANTUM KÖPÜĞÜ & KOZMİK SİCİMLER
  function drawLayer11PlanckStrings(lvl, alpha) {
    if (alpha <= 0.005) return;
    const localT = clamp((lvl - 103) / 13, 0, 1);
    const sc = (0.65 + Math.pow(localT, 1.55) * 2.4) * state.freeScale;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#080514";
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2 - state.subFocusX * W * 0.45, H / 2 - state.subFocusY * H * 0.45);
    ctx.scale(sc, sc);
    ctx.rotate(state.orbitYaw * 0.55);
    ctx.globalCompositeOperation = "lighter";

    ctx.lineWidth = 1.4;
    for (const f of FOAM_NODES) {
      const pulse = 0.45 + 0.55 * Math.sin(state.time * f.freq + f.phase);
      ctx.strokeStyle = `rgba(130, 108, 255, ${(0.22 * pulse * alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * (0.75 + pulse * 0.35), 0, Math.PI * 2);
      ctx.stroke();
    }

    const tiltScale = 0.68 + Math.sin(state.orbitPitch) * 0.22;
    for (let ring = 0; ring < 7; ring++) {
      const baseR = 34 + ring * 30;
      const harmonic = 3 + (ring % 4) * 2;
      const speed = (ring % 2 === 0 ? 1 : -1) * (1.8 + ring * 0.25);
      ctx.strokeStyle =
        ring % 2 === 0
          ? `rgba(245, 178, 92, ${((0.6 - ring * 0.05) * alpha).toFixed(3)})`
          : `rgba(148, 120, 255, ${((0.55 - ring * 0.05) * alpha).toFixed(3)})`;
      ctx.lineWidth = ring < 3 ? 2.6 : 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * Math.PI * 2;
        const vib = Math.sin(theta * harmonic + state.time * speed + ring) * (8 + ring * 1.4);
        const r = baseR + vib;
        const x = Math.cos(theta) * r;
        const y = Math.sin(theta) * r * tiltScale;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    const flare = clamp((lvl - 110) / 5, 0, 1);
    const coreR = 54 + flare * 160;
    ctx.drawImage(SPRITES.dotGold, -coreR, -coreR, coreR * 2, coreR * 2);
    ctx.restore();

    ctx.fillStyle = "rgba(14, 10, 28, 0.88)";
    ctx.fillRect(W - 286, H - 64, 270, 48);
    ctx.fillStyle = "#B48CFF";
    ctx.fillRect(W - 286, H - 64, 3, 48);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 12px 'Source Sans 3', sans-serif";
    ctx.fillText("PLANCK ÖLÇEĞİ • 1,6 × 10⁻³⁵ m", W - 272, H - 43);
    ctx.fillStyle = "#C9BDF0";
    ctx.font = "500 11px 'Source Sans 3', sans-serif";
    ctx.fillText("Kuantum Köpüğü & Titreşen Kozmik Sicimler", W - 272, H - 25);

    drawMicroscopeVignette(0.4);
    ctx.restore();
  }

  // 12. MAX ZOOM FİNALİ: MUTLAK TEKİLLİK — (oh) (shadowBlur olmadan 60 FPS + tüm Mac'lerde garanti yükleme!)
  function drawLayer12Finale(lvl, alpha) {
    if (alpha <= 0.005) return;
    const img = loadImg("sci:quantumCore", SCIENTIFIC_MEDIA.quantumCore);
    const localT = clamp((lvl - 111.5) / 8.5, 0, 1);
    const sc = getFinaleScale(lvl);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#090708";
    ctx.fillRect(0, 0, W, H);

    // Kozmik arka plan parıltısı (shadowBlur olmadan ultra hızlı!)
    ctx.drawImage(SPRITES.dotGold, W / 2 - 280, H / 2 + 24 - 280, 560, 560);

    ctx.save();
    ctx.translate(W / 2, H / 2 + 24);
    ctx.rotate(state.time * 0.16);
    ctx.strokeStyle = "rgba(224, 132, 63, 0.25)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 245, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    if (isDrawableReady(img)) {
      const [nw, nh] = drawableSize(img);
      const padH = H * 0.78;
      const aspect = nw / nh;
      let drawH = padH;
      let drawW = drawH * aspect;
      if (drawW > W * 0.84) {
        drawW = W * 0.84;
        drawH = drawW / aspect;
      }

      const ox = state.panX * W * sc;
      const oy = state.panY * H * sc;

      ctx.save();
      const iris = clamp(localT * 1.45, 0.12, 1);
      if (iris < 0.99) {
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 + 24, Math.max(24, iris * Math.hypot(W, H) * 0.56), 0, Math.PI * 2);
        ctx.clip();
      }

      ctx.translate(W / 2 - ox, H / 2 + 24 - oy);
      ctx.scale(sc, sc);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.strokeStyle = "rgba(245, 198, 132, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else {
      ctx.fillStyle = "#E8C391";
      ctx.font = "700 14px 'Source Sans 3', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Planck Altı Tekillik Yükleniyor...", W / 2, H / 2 + 24);
    }

    const flash = Math.max(0, 1 - Math.abs(lvl - 114.2) / 2.2);
    if (flash > 0.02) {
      ctx.save();
      ctx.globalAlpha = flash * 0.68;
      ctx.drawImage(SPRITES.dotGold, W / 2 - 420, H / 2 - 320, 840, 640);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha * clamp((lvl - 114.5) / 2.5, 0, 1);
    ctx.fillStyle = "rgba(14, 11, 9, 0.88)";
    ctx.fillRect(W - 256, H - 64, 240, 48);
    ctx.fillStyle = "#E0843F";
    ctx.fillRect(W - 256, H - 64, 3, 48);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 12px 'Source Sans 3', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PLANCK ALTI TEKİLLİK • (oh)", W - 242, H - 43);
    ctx.fillStyle = "#E8C391";
    ctx.font = "500 11px 'Source Sans 3', sans-serif";
    ctx.fillText("Ölçek: < 1,6 × 10⁻³⁵ m • Evrenin Özü", W - 242, H - 25);
    ctx.restore();

    ctx.restore();
  }

  // 13. EN SON FİNAL: (oh) ÖTESİ — MUTLAK SON KATMAN
  function drawLayer13Beyond(lvl, alpha) {
    if (alpha <= 0.005) return;
    const img = loadImg("sci:quantumBeyond", SCIENTIFIC_MEDIA.quantumBeyond);
    const localT = clamp((lvl - 130.0) / 10.0, 0, 1);
    const sc = getBeyondScale(lvl);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#060812";
    ctx.fillRect(0, 0, W, H);

    // Kozmik mavi-altın parıltı (shadowBlur olmadan 60 FPS!)
    ctx.drawImage(SPRITES.dotCyan, W / 2 - 310, H / 2 + 24 - 310, 620, 620);
    ctx.globalAlpha = alpha * 0.55;
    ctx.drawImage(SPRITES.dotGold, W / 2 - 210, H / 2 + 24 - 210, 420, 420);
    ctx.globalAlpha = alpha;

    ctx.save();
    ctx.translate(W / 2, H / 2 + 24);
    ctx.rotate(-state.time * 0.22);
    ctx.strokeStyle = "rgba(92, 198, 255, 0.34)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([12, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 252, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(state.time * 0.38);
    ctx.strokeStyle = "rgba(245, 198, 132, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, 268, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    if (isDrawableReady(img)) {
      const [nw, nh] = drawableSize(img);
      const padH = H * 0.78;
      const aspect = nw / nh;
      let drawH = padH;
      let drawW = drawH * aspect;
      if (drawW > W * 0.84) {
        drawW = W * 0.84;
        drawH = drawW / aspect;
      }

      const ox = state.panX * W * sc;
      const oy = state.panY * H * sc;

      ctx.save();
      const iris = clamp(localT * 1.5, 0.1, 1);
      if (iris < 0.99) {
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 + 24, Math.max(24, iris * Math.hypot(W, H) * 0.58), 0, Math.PI * 2);
        ctx.clip();
      }

      ctx.translate(W / 2 - ox, H / 2 + 24 - oy);
      ctx.scale(sc, sc);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.strokeStyle = "rgba(116, 214, 255, 0.78)";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else {
      ctx.fillStyle = "#AEE4FF";
      ctx.font = "700 14px 'Source Sans 3', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Nihai Boyut Yükleniyor...", W / 2, H / 2 + 24);
    }

    const flash = Math.max(0, 1 - Math.abs(lvl - 133.2) / 2.6);
    if (flash > 0.02) {
      ctx.save();
      ctx.globalAlpha = flash * 0.72;
      ctx.drawImage(SPRITES.dotCyan, W / 2 - 440, H / 2 - 320, 880, 640);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha * clamp((lvl - 133.5) / 3.0, 0, 1);
    ctx.fillStyle = "rgba(8, 12, 22, 0.9)";
    ctx.fillRect(W - 266, H - 64, 250, 48);
    ctx.fillStyle = "#5CC6FF";
    ctx.fillRect(W - 266, H - 64, 3, 48);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 12px 'Source Sans 3', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NİHAİ GERÇEKLİK • EN SON KATMAN", W - 252, H - 43);
    ctx.fillStyle = "#AEE4FF";
    ctx.font = "500 11px 'Source Sans 3', sans-serif";
    ctx.fillText("Ölçek: 0 m • Bundan Ötesi Yok", W - 252, H - 25);
    ctx.restore();

    ctx.restore();
  }

  function drawOpticsAndScaleBar(lvl) {
    ctx.save();
    ctx.strokeStyle = state.layerLocked ? "rgba(84, 181, 137, 0.5)" : "rgba(250, 247, 240, 0.24)";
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

    if (state.cursorActive && state.reticlePulse > 0.02) {
      const rx = (state.cursorNx + 0.5) * W;
      const ry = (state.cursorNy + 0.5) * H;
      const rad = 14 + (1 - state.reticlePulse) * 18;
      ctx.strokeStyle = `rgba(224, 132, 63, ${(state.reticlePulse * 0.78).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx - 6, ry);
      ctx.lineTo(rx + 6, ry);
      ctx.moveTo(rx, ry - 6);
      ctx.lineTo(rx, ry + 6);
      ctx.stroke();
    }

    const expM = -getExponent(lvl, state.freeScale);
    const decFrac = ((Math.abs(expM) % 1) + 1) % 1;
    const barPx = lvl >= 115.0 ? 96 : 68 + decFrac * 74;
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
     UI Senkronizasyonu (Throttled) ve Animasyon Döngüsü
     ======================================================================== */
  function syncZoomUI(force = false, nowMs = performance.now()) {
    const cat = getCat();
    const prof = getProfile(cat.id);
    const st = currentStage(state.level);
    const stageChanged = state.lastSyncedStage !== st.index || state.lastSyncedCat !== cat.id || state.lastSyncedLock !== state.layerLocked;

    if (!force && !stageChanged && nowMs - state.lastHudAt < 85) return;
    state.lastHudAt = nowMs;

    const magText = formatMagnification(state.level, state.freeScale);

    if (!state.isDraggingSlider && (force || magText !== state.lastSyncedMag)) {
      sliderEl.value = String(state.level.toFixed(2));
    }

    if (force || magText !== state.lastSyncedMag) {
      magReadout.textContent = state.layerLocked ? `${magText} (${state.freeScale.toFixed(1)}× kilit)` : magText;
      scaleReadout.textContent = formatPhysicalScale(state.level, state.freeScale);
      state.lastSyncedMag = magText;
    }

    if (force || stageChanged) {
      titleEl.textContent = `${cat.name} — Atoma ve Ötesine Yakınlaştırma`;
      catSelect.value = cat.id;
      stageReadout.textContent = `Seviye ${st.index + 1} • ${st.name}`;
      infoKicker.textContent = st.kicker;
      infoTitle.textContent = st.title;
      infoDesc.textContent = st.desc;
      speciesNoteEl.innerHTML =
        st.index === 12
          ? `<strong>Mutlak Final Kaydı:</strong> ${cat.name} dokusundan başlayıp atomu, kuarkları, Planck sicimlerini ve hatta <em>(oh)</em> tekilliğini bile geçerek en son gerçekliğe ulaştın.`
          : st.index === 11
            ? `<strong>Kuantum Keşif Kaydı:</strong> ${cat.name} dokusundan başlayıp kürk, kemik, hücre, 38 kromozom, DNA, Karbon-12 atomu, kuarklar ve Planck sicimlerini geçerek evrenin özüne ulaştın.`
            : `<strong>${cat.name} Anatomi &amp; Mikro-Notu:</strong> ${prof.note}`;

      if (stageTabsEl) {
        stageTabsEl.querySelectorAll(".zoom-stage-btn").forEach((btn, idx) => {
          btn.classList.toggle("active", idx === st.index);
        });
      }

      if (lockBtn) {
        lockBtn.classList.toggle("is-locked", state.layerLocked);
        lockBtn.setAttribute("aria-pressed", String(state.layerLocked));
        lockBtn.textContent = state.layerLocked ? "🔒 Katman Kilitli (Serbest)" : "🔓 Katman Kilidi";
      }

      if (hintEl) {
        if (st.is3D) {
          hintEl.textContent = state.layerLocked
            ? "Katman Kilitli: Tekerlekle 8× yaklaş • Sürükle: 360° 3D Döndür • Shift+Sürükle: Kaydır"
            : "Tekerlek / trackpad: İmlece doğru derinleş • Sürükle: 360° 3D Döndür • Shift+Sürükle: Kaydır";
        } else {
          hintEl.textContent = state.layerLocked
            ? "Katman Kilitli: İmleç noktasına 1×–8× harbi yakınlaş ve sürükleyerek her yeri gez"
            : "İmleci istediğin noktaya tut ve yakınlaştır • Sürükle: Serbest Gezin • Çift tıkla: Derinleş";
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

    ctx.fillStyle = "#060505";
    ctx.fillRect(0, 0, W, H);

    drawLayer1Macro(cat, lvl, smoothAlpha(lvl, -5, 0, 11.5, 16.5));
    drawLayer2Fur(cat, lvl, smoothAlpha(lvl, 9.5, 14, 21.5, 26.5));
    drawLayer3CuticleMelanin(cat, lvl, smoothAlpha(lvl, 20.5, 25, 32.5, 37.5));
    drawLayer4BoneBlood(lvl, smoothAlpha(lvl, 31, 35.5, 43.5, 48.5));
    drawLayer5Cell(lvl, smoothAlpha(lvl, 43, 47.5, 54.5, 59.5));
    drawLayer6Chromosomes(cat, lvl, smoothAlpha(lvl, 54, 58, 64.5, 69.5));
    drawLayer7DNA(lvl, smoothAlpha(lvl, 64, 68, 74.5, 79.5));
    drawLayer8Molecules(lvl, smoothAlpha(lvl, 74, 78, 84.5, 89.5));
    drawLayer9CarbonAtom(lvl, smoothAlpha(lvl, 84, 88, 94.5, 99.5));
    drawLayer10Quarks(lvl, smoothAlpha(lvl, 94, 98, 103.5, 108.5));
    drawLayer11PlanckStrings(lvl, smoothAlpha(lvl, 103, 107, 112.5, 116.2));
    drawLayer12Finale(lvl, smoothAlpha(lvl, 111.5, 115.2, 129.0, 134.5));
    drawLayer13Beyond(lvl, smoothAlpha(lvl, 130.0, 135.0, 150, 155));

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

    if (state.reticlePulse > 0) {
      state.reticlePulse = Math.max(0, state.reticlePulse - dt * 2.0);
    }

    if (state.autoDiving) {
      state.layerLocked = false;
      state.targetFreeScale = 1;
      const speedMult = state.level >= 114 && state.level < 133 ? 0.58 : state.level > 95 ? 0.85 : 1.0;
      state.targetLevel = clamp(state.targetLevel + dt * 3.5 * speedMult, 0, MAX_LEVEL);
      if (state.targetLevel >= MAX_LEVEL) state.autoDiving = false;
    } else if (state.holdDir !== 0) {
      if (state.layerLocked) {
        state.targetFreeScale = clamp(state.targetFreeScale * (1 + state.holdDir * dt * 1.25), 1, 8);
      } else {
        state.targetLevel = clamp(state.targetLevel + state.holdDir * dt * 16, 0, MAX_LEVEL);
      }
    }

    const diff = state.targetLevel - state.level;
    if (Math.abs(diff) > 0.01) state.level += diff * Math.min(1, dt * 9);
    else state.level = state.targetLevel;

    state.freeScale += (state.targetFreeScale - state.freeScale) * Math.min(1, dt * 11);

    const st = currentStage(state.level);
    if (st.is3D) {
      state.targetSubFocusX = clamp(state.targetSubFocusX, -0.32, 0.32);
      state.targetSubFocusY = clamp(state.targetSubFocusY, -0.32, 0.32);
      state.subFocusX += (state.targetSubFocusX - state.subFocusX) * Math.min(1, dt * 8);
      state.subFocusY += (state.targetSubFocusY - state.subFocusY) * Math.min(1, dt * 8);
    } else {
      const activeSc = getActive2DScale(state.level);
      const panLim =
        st.index === 11 || st.index === 12
          ? effectivePanLimit(Math.max(1, state.freeScale))
          : effectivePanLimit(activeSc);
      state.targetPanX = clamp(state.targetPanX, -panLim, panLim);
      state.targetPanY = clamp(state.targetPanY, -panLim, panLim);
      state.panX += (state.targetPanX - state.panX) * Math.min(1, dt * 14);
      state.panY += (state.targetPanY - state.panY) * Math.min(1, dt * 14);
      state.targetSubFocusX *= 0.92;
      state.targetSubFocusY *= 0.92;
      state.subFocusX *= 0.92;
      state.subFocusY *= 0.92;
    }

    state.orbitYaw += (state.targetOrbitYaw - state.orbitYaw) * Math.min(1, dt * 10);
    state.orbitPitch += (state.targetOrbitPitch - state.orbitPitch) * Math.min(1, dt * 10);

    syncZoomUI(false, now);
    renderFrame();

    state.rafId = requestAnimationFrame(loop);
  }

  function resetCamera() {
    state.freeScale = 1;
    state.targetFreeScale = 1;
    state.panX = 0;
    state.panY = 0;
    state.targetPanX = 0;
    state.targetPanY = 0;
    state.portalNx = 0;
    state.portalNy = 0;
    state.subFocusX = 0;
    state.subFocusY = 0;
    state.targetSubFocusX = 0;
    state.targetSubFocusY = 0;
    state.orbitYaw = 0;
    state.orbitPitch = 0.22;
    state.targetOrbitYaw = 0;
    state.targetOrbitPitch = 0.22;
  }

  function openAtomicZoom(catId = "lion", startTarget = 0, lockInitialLayer = false) {
    state.catId = catId;
    state.level = clamp(startTarget, 0, MAX_LEVEL);
    state.targetLevel = state.level;
    state.layerLocked = Boolean(lockInitialLayer);
    resetCamera();
    state.autoDiving = false;
    state.holdDir = 0;
    state.open = true;
    state.lastFrame = performance.now();
    preloadScientificLayerImages(getCat());

    const catModal = document.getElementById("cat-modal");
    if (catModal && !catModal.hidden) catModal.hidden = true;

    zoomModal.hidden = false;
    document.body.style.overflow = "hidden";
    syncZoomUI(true);
    renderFrame();
    if (!state.rafId) state.rafId = requestAnimationFrame(loop);
    if (closeBtn && typeof closeBtn.focus === "function") closeBtn.focus({ preventScroll: true });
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
        state.targetFreeScale = clamp(state.targetFreeScale * (dir > 0 ? 1.32 : 1 / 1.32), 1, 8);
      } else {
        state.targetLevel = clamp(state.targetLevel + dir * 4.5, 0, MAX_LEVEL);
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
      resetCamera();
      preloadScientificLayerImages(getCat());
      syncZoomUI(true);
    });

    if (lockBtn) {
      lockBtn.addEventListener("click", () => {
        state.autoDiving = false;
        state.layerLocked = !state.layerLocked;
        if (!state.layerLocked) state.targetFreeScale = 1;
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
      state.targetLevel = clamp(Number(e.target.value), 0, MAX_LEVEL);
      state.level = state.targetLevel;
      syncZoomUI(true);
    });

    if (stageTabsEl) {
      stageTabsEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-zoom-target]");
        if (!btn) return;
        state.autoDiving = false;
        state.targetLevel = clamp(Number(btn.dataset.zoomTarget), 0, MAX_LEVEL);
        state.targetFreeScale = 1;
        state.targetPanX = 0;
        state.targetPanY = 0;
        state.targetSubFocusX = 0;
        state.targetSubFocusY = 0;
        state.portalNx = 0;
        state.portalNy = 0;
      });
    }

    autoDiveBtn.addEventListener("click", () => {
      if (state.autoDiving) {
        state.autoDiving = false;
      } else {
        state.layerLocked = false;
        state.targetFreeScale = 1;
        if (state.level >= MAX_LEVEL - 1.5) {
          state.level = 0;
          state.targetLevel = 0;
          resetCamera();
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
      resetCamera();
      syncZoomUI(true);
    });

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      state.cursorNx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      state.cursorNy = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      state.cursorActive = true;
    });
    canvas.addEventListener("pointerleave", () => {
      state.cursorActive = false;
    });

    const wheelTarget = stageWrap || canvas;
    wheelTarget.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        state.autoDiving = false;

        let step;
        if (e.ctrlKey) {
          step = clamp(-e.deltaY * 0.18, -2.8, 2.8);
        } else {
          const raw = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
          step = clamp(-raw * 0.024, -2.2, 2.2);
        }

        const rect = canvas.getBoundingClientRect();
        const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
        const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
        state.cursorNx = nx;
        state.cursorNy = ny;
        state.cursorActive = true;
        state.reticlePulse = 1;
        state.portalNx = nx;
        state.portalNy = ny;

        if (state.layerLocked) {
          const oldSc = getActive2DScale(state.targetLevel);
          const nextFree = clamp(state.targetFreeScale * Math.pow(1.07, step), 1, 8);
          if (nextFree !== state.targetFreeScale) {
            state.targetFreeScale = nextFree;
            const newSc = getActive2DScale(state.targetLevel);
            const deltaInv = 1 / oldSc - 1 / newSc;
            state.targetPanX += nx * deltaInv;
            state.targetPanY += ny * deltaInv;
          }
          return;
        }

        const oldLevel = state.targetLevel;
        if (oldLevel >= 114 && oldLevel < 133 && step > 0) {
          step *= 0.72;
        }
        const nextLevel = clamp(oldLevel + step, 0, MAX_LEVEL);
        const oldStage = currentStage(oldLevel);
        const nextStage = currentStage(nextLevel);

        if (!oldStage.is3D && oldStage.index === nextStage.index) {
          const oldSc = Math.max(0.4, getActive2DScale(oldLevel));
          const newSc = Math.max(0.4, getActive2DScale(nextLevel));
          const deltaInv = 1 / oldSc - 1 / newSc;
          state.targetPanX += nx * deltaInv;
          state.targetPanY += ny * deltaInv;
        } else if (!nextStage.is3D) {
          if (step > 0) {
            state.targetPanX = clamp(state.targetPanX * 0.55 + nx * 0.14, -0.42, 0.42);
            state.targetPanY = clamp(state.targetPanY * 0.55 + ny * 0.14, -0.42, 0.42);
          } else if (nextLevel < 2) {
            state.targetPanX *= 0.65;
            state.targetPanY *= 0.65;
          }
        } else {
          if (step > 0) {
            state.targetSubFocusX = clamp(state.targetSubFocusX + nx * 0.08 * Math.abs(step), -0.3, 0.3);
            state.targetSubFocusY = clamp(state.targetSubFocusY + ny * 0.08 * Math.abs(step), -0.3, 0.3);
          } else {
            state.targetSubFocusX *= 0.85;
            state.targetSubFocusY *= 0.85;
          }
        }

        if (nextLevel >= MAX_LEVEL && step > 0) {
          const oldFree = state.targetFreeScale;
          const nextFree = clamp(oldFree * Math.pow(1.08, step), 1, 4.5);
          state.targetFreeScale = nextFree;
          const deltaInv = 1 / oldFree - 1 / nextFree;
          state.targetPanX += nx * deltaInv;
          state.targetPanY += ny * deltaInv;
        } else if (state.targetFreeScale > 1 && step < 0 && oldLevel >= MAX_LEVEL - 2) {
          const oldFree = state.targetFreeScale;
          const nextFree = clamp(oldFree * Math.pow(1.08, step), 1, 4.5);
          state.targetFreeScale = nextFree;
          const deltaInv = 1 / oldFree - 1 / nextFree;
          state.targetPanX += nx * deltaInv;
          state.targetPanY += ny * deltaInv;
          if (nextFree > 1.02) return;
        }

        state.targetLevel = nextLevel;
      },
      { passive: false }
    );

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      state.autoDiving = false;
      const st = currentStage(state.level);
      const wantPan = !st.is3D || e.shiftKey || e.button === 2;
      state.dragMode = wantPan ? "pan" : "orbit";
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      if (wantPan) {
        state.dragOriginX = st.is3D ? state.targetSubFocusX : state.targetPanX;
        state.dragOriginY = st.is3D ? state.targetSubFocusY : state.targetPanY;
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
      const st = currentStage(state.level);
      if (state.dragMode === "orbit") {
        const dx = (e.clientX - state.dragStartX) / rect.width;
        const dy = (e.clientY - state.dragStartY) / rect.height;
        state.targetOrbitYaw = state.dragOriginX + dx * Math.PI * 2.2;
        state.targetOrbitPitch = clamp(state.dragOriginY + dy * Math.PI * 1.4, -1.35, 1.35);
      } else if (st.is3D) {
        const dxNorm = (e.clientX - state.dragStartX) / rect.width;
        const dyNorm = (e.clientY - state.dragStartY) / rect.height;
        state.targetSubFocusX = state.dragOriginX - dxNorm * 0.7;
        state.targetSubFocusY = state.dragOriginY - dyNorm * 0.7;
      } else {
        const sc = Math.max(1, st.index === 11 || st.index === 12 ? state.freeScale : getActive2DScale(state.level));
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

    canvas.addEventListener("dblclick", (e) => {
      state.autoDiving = false;
      const rect = canvas.getBoundingClientRect();
      const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      state.cursorNx = nx;
      state.cursorNy = ny;
      state.portalNx = nx;
      state.portalNy = ny;
      state.reticlePulse = 1;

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
      } else if (state.targetLevel >= MAX_LEVEL - 1) {
        state.targetLevel = 0;
        resetCamera();
      } else {
        const oldSc = Math.max(1, getActive2DScale(state.targetLevel));
        const nextLevel = clamp(state.targetLevel + 9, 0, MAX_LEVEL);
        const newSc = Math.max(1, getActive2DScale(nextLevel));
        state.targetPanX += nx * (1 / oldSc - 1 / Math.max(oldSc * 1.4, newSc));
        state.targetPanY += ny * (1 / oldSc - 1 / Math.max(oldSc * 1.4, newSc));
        state.targetLevel = nextLevel;
      }
    });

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
            const delta = clamp((dist - state.pinchDist) * 0.1, -2.5, 2.5);
            if (state.layerLocked) {
              state.targetFreeScale = clamp(state.targetFreeScale * Math.pow(1.06, delta), 1, 8);
            } else {
              state.targetLevel = clamp(state.targetLevel + delta, 0, MAX_LEVEL);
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
          else state.targetLevel = clamp(state.targetLevel + 4.5, 0, MAX_LEVEL);
        }
        if (e.key === "-" || e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          state.autoDiving = false;
          if (state.layerLocked) state.targetFreeScale = clamp(state.targetFreeScale / 1.25, 1, 8);
          else state.targetLevel = clamp(state.targetLevel - 4.5, 0, MAX_LEVEL);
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
    // Retina ekranlarda 1.35× DPR sınırı: jilet gibi keskin + %55 daha az GPU yükü!
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.openAtomicZoom = openAtomicZoom;

  // Final görsellerini sayfa yüklenince hemen önbelleğe al (her Mac'te anında açılsın!)
  loadImg("sci:quantumCore", SCIENTIFIC_MEDIA.quantumCore);
  loadImg("sci:quantumBeyond", SCIENTIFIC_MEDIA.quantumBeyond);

  configureDpr();
  initControls();
})();
