/**
 * Afrika'nın Vahşi Kedileri — İnteraktif Uygulama Mantığı
 * Tür Rehberi • Etkileşimli Afrika Haritası • Biyoakustik Ses Stüdyosu • Karşılaştırma • Habitatlar • IUCN
 */

(function () {
  const { CATS_DATA, HABITATS_DATA, REGIONS_DATA, COMPARE_PRESETS, PREY_DATA, HUNT_SCENES_DATA } = window.AFRICA_CATS;

  const state = {
    search: "",
    group: "all",
    habitat: "all",
    iucn: "all",
    preyFilter: "all",
    compareA: "cheetah",
    compareB: "lion",
    activeModalCatId: null,
    selectedRegionId: "dogu",
    selectedMapCatId: null,
    soundFilter: "all",
    playingCatId: null,
    playingMode: null, // "archive" | "demo"
    playingNote: ""
  };

  // DOM Referansları
  const header = document.getElementById("site-header");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mainNav = document.getElementById("main-nav");
  const searchInput = document.getElementById("search-input");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");
  const resultCount = document.getElementById("result-count");
  const catsGrid = document.getElementById("cats-grid");
  const preyFilterBar = document.getElementById("prey-filter-bar");
  const preyGalleryGrid = document.getElementById("prey-gallery-grid");
  const huntScenesGrid = document.getElementById("hunt-scenes-grid");

  // Harita DOM
  const mapSpeciesBar = document.getElementById("map-species-bar");
  const africaSvg = document.getElementById("africa-svg");
  const mapDetailPanel = document.getElementById("map-detail-panel");
  const mapCorridors = document.getElementById("map-corridors");
  const mapCatOverlay = document.getElementById("map-cat-overlay");
  const mapFloatingTooltip = document.getElementById("map-floating-tooltip");
  const mapBiomeStrip = document.getElementById("map-biome-strip");
  const mapSvgStage = document.querySelector(".map-svg-stage");

  // Ses Stüdyosu DOM
  const soundFilterBar = document.getElementById("sound-filter-bar");
  const soundsGrid = document.getElementById("sounds-grid");

  // Karşılaştırma DOM
  const comparePresetsEl = document.getElementById("compare-presets");
  const selectCatA = document.getElementById("select-cat-a");
  const selectCatB = document.getElementById("select-cat-b");
  const previewA = document.getElementById("preview-a");
  const previewB = document.getElementById("preview-b");
  const swapCatsBtn = document.getElementById("swap-cats-btn");
  const compareMetricsEl = document.getElementById("compare-metrics");
  const compareQualitativeEl = document.getElementById("compare-qualitative");

  // Habitat & IUCN DOM
  const habitatsGrid = document.getElementById("habitats-grid");
  const conservationLists = document.getElementById("conservation-lists");

  // Modal DOM
  const modalBackdrop = document.getElementById("cat-modal");
  const modalContent = document.getElementById("modal-content");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalPrevBtn = document.getElementById("modal-prev");
  const modalNextBtn = document.getElementById("modal-next");
  const modalCompareBtn = document.getElementById("modal-compare-btn");

  const HABITAT_LABELS = {
    savan: "Savan",
    col: "Çöl & Bozkır",
    orman: "Yağmur Ormanı",
    sulak: "Sulak Alan"
  };

  function getCatById(id) {
    return CATS_DATA.find((c) => c.id === id) || CATS_DATA[0];
  }

  function getPreyById(id) {
    return (PREY_DATA || []).find((p) => p.id === id);
  }

  function getRegionById(id) {
    return REGIONS_DATA.find((r) => r.id === id) || REGIONS_DATA[0];
  }

  function badgeClass(iucn) {
    return iucn === "VU" ? "badge-vu" : "badge-lc";
  }

  function catStyleVars(cat) {
    const t = cat.theme || {
      accent: "#D8943A",
      soft: "rgba(216,148,58,0.16)",
      border: "rgba(216,148,58,0.45)",
      bgTint: "rgba(216,148,58,0.08)"
    };
    return `--cat-accent:${t.accent};--cat-soft:${t.soft};--cat-border:${t.border};--cat-bg:${t.bgTint};`;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  /* ========================================================================
     1. Biyoakustik Ses Motoru (Gerçek Arşiv + Web Audio Akustik Ritim Demosu)
     ======================================================================== */
  const audioEngine = {
    htmlAudio: null,
    audioCtx: null,
    demoTimer: null,
    activeNodes: [],

    stop() {
      if (this.htmlAudio) {
        this.htmlAudio.pause();
        this.htmlAudio.onended = null;
        this.htmlAudio.onerror = null;
        this.htmlAudio.ontimeupdate = null;
        this.htmlAudio.removeAttribute("src");
        this.htmlAudio.load();
        this.htmlAudio = null;
      }

      if (this.demoTimer) {
        clearTimeout(this.demoTimer);
        this.demoTimer = null;
      }

      this.activeNodes.forEach((node) => {
        try {
          if (typeof node.stop === "function") node.stop();
          node.disconnect();
        } catch (_) {
          // Zaten durdurulmuş düğüm
        }
      });
      this.activeNodes = [];

      state.playingCatId = null;
      state.playingMode = null;
      state.playingNote = "";
      syncAllAudioUI();
    },

    toggle(catId) {
      if (state.playingCatId === catId) {
        this.stop();
        return;
      }
      this.play(catId);
    },

    play(catId) {
      this.stop();
      const cat = getCatById(catId);
      const voc = cat.vocalization;

      state.playingCatId = cat.id;

      const tryPlayUrl = (url, fallbackUrl) => {
        state.playingMode = "archive";
        state.playingNote = "Gerçek ses kaydı yükleniyor...";
        syncAllAudioUI();

        const audio = new Audio();
        audio.preload = "auto";
        audio.src = url;
        this.htmlAudio = audio;

        audio.ontimeupdate = () => {
          if (state.playingCatId !== cat.id) return;
          const dur = Number.isFinite(audio.duration) ? ` / ${formatTime(audio.duration)}` : "";
          state.playingNote = `Gerçek ses çalınıyor • ${formatTime(audio.currentTime)}${dur}`;
          updatePlayingStatusLabels(cat.id, state.playingNote);
        };

        audio.onended = () => {
          if (state.playingCatId === cat.id) this.stop();
        };

        let handledFail = false;
        const onFail = () => {
          if (handledFail || state.playingCatId !== cat.id) return;
          handledFail = true;
          if (fallbackUrl) {
            tryPlayUrl(fallbackUrl, null);
          } else {
            this.playAcousticDemo(cat, "Akustik sentez çalınıyor (yedek ses motoru)");
          }
        };

        audio.onerror = onFail;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(onFail);
        }
      };

      if (voc.audioUrl) {
        tryPlayUrl(voc.audioUrl, voc.audioFallbackUrl || null);
      } else {
        this.playAcousticDemo(cat, "Akustik sentez çalınıyor");
      }
    },

    playAcousticDemo(cat, label) {
      if (this.htmlAudio) {
        this.htmlAudio.pause();
        this.htmlAudio = null;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        state.playingMode = "demo";
        state.playingNote = "Bu tarayıcı Web Audio desteklemiyor";
        syncAllAudioUI();
        return;
      }

      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }

      const ctx = this.audioCtx;
      const now = ctx.currentTime + 0.03;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.32, now);
      master.connect(ctx.destination);
      this.activeNodes.push(master);

      const profile = cat.vocalization.synthProfile;
      let durationSec = 2.8;

      const makeNoiseBuffer = (sec) => {
        const len = Math.floor(ctx.sampleRate * sec);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.04 * white) / 1.04;
          data[i] = lastOut * 3.2;
        }
        return buf;
      };

      const addPulse = (start, dur, freqStart, freqEnd, filterFreq, qVal, type = "sawtooth", noiseAmt = 0.45) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), start + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(filterFreq, start);
        filter.Q.setValueAtTime(qVal, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.65, start + Math.min(0.08, dur * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);

        osc.start(start);
        osc.stop(start + dur + 0.02);
        this.activeNodes.push(osc, filter, gain);

        if (noiseAmt > 0) {
          const noise = ctx.createBufferSource();
          noise.buffer = makeNoiseBuffer(dur + 0.05);
          const nf = ctx.createBiquadFilter();
          nf.type = "bandpass";
          nf.frequency.setValueAtTime(filterFreq * 1.15, start);
          nf.Q.setValueAtTime(Math.max(1.2, qVal * 0.7), start);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.001, start);
          ng.gain.linearRampToValueAtTime(noiseAmt, start + dur * 0.3);
          ng.gain.exponentialRampToValueAtTime(0.001, start + dur);

          noise.connect(nf);
          nf.connect(ng);
          ng.connect(master);
          noise.start(start);
          noise.stop(start + dur + 0.02);
          this.activeNodes.push(noise, nf, ng);
        }
      };

      if (profile === "lion") {
        durationSec = 3.2;
        addPulse(now, 1.35, 130, 62, 180, 2.2, "sawtooth", 0.75);
        addPulse(now + 1.45, 0.9, 115, 55, 160, 2.5, "sawtooth", 0.65);
        addPulse(now + 2.45, 0.55, 95, 48, 130, 2.0, "sawtooth", 0.5);
      } else if (profile === "leopard") {
        // Ritimli testere hırıltısı (in-out sawing strokes)
        durationSec = 3.0;
        for (let i = 0; i < 6; i++) {
          const t = now + i * 0.46;
          const up = i % 2 === 0;
          addPulse(t, 0.34, up ? 160 : 120, up ? 110 : 88, up ? 320 : 220, 2.6, "sawtooth", 0.8);
        }
      } else if (profile === "cheetah") {
        // Kuş benzeri tiz cıvıltı
        durationSec = 2.4;
        addPulse(now, 0.18, 2400, 3400, 3000, 5.5, "sine", 0.05);
        addPulse(now + 0.55, 0.2, 2600, 3600, 3200, 5.5, "sine", 0.05);
        addPulse(now + 1.15, 0.22, 2350, 3300, 2900, 5.0, "sine", 0.05);
      } else if (profile === "serval") {
        durationSec = 2.5;
        addPulse(now, 0.28, 1850, 2450, 2100, 4.2, "triangle", 0.15);
        addPulse(now + 0.55, 0.26, 1950, 2500, 2200, 4.2, "triangle", 0.15);
        addPulse(now + 1.2, 0.42, 1650, 1250, 1500, 3.0, "sawtooth", 0.35);
      } else if (profile === "caracal") {
        // Keskin uyarı havlaması (bark)
        durationSec = 2.4;
        addPulse(now, 0.26, 780, 420, 900, 3.2, "sawtooth", 0.6);
        addPulse(now + 0.62, 0.28, 820, 390, 940, 3.2, "sawtooth", 0.6);
        addPulse(now + 1.3, 0.32, 740, 350, 860, 2.8, "sawtooth", 0.55);
      } else if (profile === "sandcat") {
        // Hızlı kısa çöl havlamaları
        durationSec = 2.5;
        for (let i = 0; i < 5; i++) {
          addPulse(now + i * 0.42, 0.16, 1320, 840, 1450, 3.8, "triangle", 0.35);
        }
      } else if (profile === "blackfooted") {
        // Boyutuna göre şaşırtıcı derin gece çağrısı
        durationSec = 2.7;
        addPulse(now, 0.72, 680, 460, 740, 4.0, "triangle", 0.25);
        addPulse(now + 1.05, 0.85, 720, 430, 760, 4.0, "triangle", 0.25);
      } else if (profile === "golden") {
        // Alçak orman mırıltısı (26 Hz modülasyon)
        durationSec = 2.8;
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(52, now);
        lfo.frequency.setValueAtTime(24, now);
        lfoGain.gain.setValueAtTime(0.28, now);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(280, now);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.45, now + 0.35);
        gain.gain.setValueAtTime(0.42, now + 2.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.7);

        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);

        osc.start(now);
        lfo.start(now);
        osc.stop(now + 2.75);
        lfo.stop(now + 2.75);
        this.activeNodes.push(osc, lfo, lfoGain, filter, gain);
      } else if (profile === "wildcat") {
        durationSec = 2.6;
        addPulse(now, 0.62, 620, 920, 1050, 4.2, "triangle", 0.14);
        addPulse(now + 0.85, 0.78, 860, 520, 920, 4.0, "triangle", 0.14);
      } else {
        // Jungle cat (derin sazlık çağrısı)
        durationSec = 2.6;
        addPulse(now, 0.55, 520, 340, 620, 3.5, "sawtooth", 0.42);
        addPulse(now + 0.85, 0.62, 490, 310, 580, 3.5, "sawtooth", 0.42);
      }

      state.playingMode = "demo";
      state.playingNote = label;
      syncAllAudioUI();

      this.demoTimer = setTimeout(() => {
        if (state.playingCatId === cat.id) this.stop();
      }, durationSec * 1000);
    }
  };

  function updatePlayingStatusLabels(catId, text) {
    document.querySelectorAll(`[data-audio-status="${catId}"]`).forEach((el) => {
      el.textContent = text;
    });
  }

  function syncAllAudioUI() {
    document.querySelectorAll("[data-sound-card]").forEach((card) => {
      const id = card.dataset.soundCard;
      const isPlaying = state.playingCatId === id;
      card.classList.toggle("is-playing", isPlaying);

      const btn = card.querySelector("[data-play-cat]");
      if (btn) {
        btn.textContent = isPlaying ? "■" : "▶";
        btn.setAttribute("aria-label", isPlaying ? "Sesi durdur" : "Sesi oynat");
      }

      const statusEl = card.querySelector(`[data-audio-status="${id}"]`);
      if (statusEl) {
        const cat = getCatById(id);
        statusEl.textContent = isPlaying ? state.playingNote : cat.vocalization.audioSource;
      }
    });

    document.querySelectorAll("[data-map-play]").forEach((btn) => {
      const isPlaying = state.playingCatId === btn.dataset.mapPlay;
      btn.classList.toggle("playing", isPlaying);
      btn.textContent = isPlaying ? "■ Durdur" : "🔊 Dinle";
    });
  }

  function buildWaveformHtml(seed) {
    const heights = [34, 62, 48, 86, 56, 94, 72, 42, 88, 64, 96, 54, 76, 46, 82, 58, 68, 38];
    return heights
      .map((base, idx) => {
        const h = Math.max(22, Math.min(98, ((base + seed * 13 + idx * 7) % 74) + 24));
        const dur = (0.48 + ((idx + seed) % 5) * 0.11).toFixed(2);
        const delay = ((idx % 6) * 0.08).toFixed(2);
        return `<span class="wave-bar" style="--bar-h:${h}%;--bar-dur:${dur}s;--bar-delay:${delay}s"></span>`;
      })
      .join("");
  }

  /* ========================================================================
     2. Navigasyon & Scroll Efektleri
     ======================================================================== */
  function initHeader() {
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    mobileMenuBtn.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });

    mainNav.querySelectorAll("a, button").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initRevealObserver() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     3. Tür Rehberi & Filtreleme
     ======================================================================== */
  function getFilteredCats() {
    const q = state.search.trim().toLocaleLowerCase("tr-TR");
    return CATS_DATA.filter((cat) => {
      if (state.group !== "all" && cat.group !== state.group) return false;
      if (state.habitat !== "all" && !cat.habitats.includes(state.habitat)) return false;
      if (state.iucn !== "all" && cat.iucn !== state.iucn) return false;

      if (q) {
        const haystack = [
          cat.name,
          cat.scientificName,
          cat.englishName,
          cat.tagline,
          cat.habitatText,
          cat.region,
          cat.socialType,
          cat.favoritePrey,
          (cat.preyList || []).join(" "),
          cat.funFact,
          cat.vocalization.primaryCall
        ]
          .join(" ")
          .toLocaleLowerCase("tr-TR");
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }

  function syncFilterChips() {
    document.querySelectorAll(".chip-row").forEach((row) => {
      const type = row.dataset.filterType;
      const currentVal = state[type];
      row.querySelectorAll(".filter-chip").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.value === currentVal);
      });
    });

    const isFiltered =
      state.search.trim() !== "" ||
      state.group !== "all" ||
      state.habitat !== "all" ||
      state.iucn !== "all";
    resetFiltersBtn.hidden = !isFiltered;
  }

  function renderCatsGrid() {
    const list = getFilteredCats();
    resultCount.innerHTML = `<strong>${list.length}</strong> / ${CATS_DATA.length} tür gösteriliyor`;
    syncFilterChips();

    if (list.length === 0) {
      catsGrid.innerHTML = `
        <div class="empty-state">
          <h3>Eşleşen tür bulunamadı</h3>
          <p>Seçtiğiniz arama veya filtre kombinasyonuna uyan bir Afrika yaban kedisi yok.</p>
          <button class="btn btn-primary btn-sm" id="empty-reset-btn">Tüm Türleri Göster</button>
        </div>
      `;
      document.getElementById("empty-reset-btn").addEventListener("click", resetFilters);
      return;
    }

    catsGrid.innerHTML = list
      .map(
        (cat) => `
      <article class="cat-card" data-cat-id="${cat.id}" style="${catStyleVars(cat)}" tabindex="0" role="button" aria-label="${cat.name} detaylarını aç">
        <div class="cat-card-media">
          <img src="${cat.image}" alt="${cat.name} (${cat.scientificName})" loading="lazy" referrerpolicy="no-referrer" />
          <div class="card-badges">
            <span class="badge badge-group">${cat.groupLabel}</span>
            <span class="badge ${badgeClass(cat.iucn)}">${cat.iucnLabel}</span>
          </div>
        </div>

        <div class="cat-card-body">
          <h3 class="cat-card-title">${cat.name}</h3>
          <p class="cat-card-sci">${cat.scientificName}</p>

          <div class="cat-card-social-row">
            <span class="cat-meta-chip">${cat.socialType}</span>
          </div>

          <p class="cat-card-tagline">${cat.tagline}</p>

          <p class="cat-card-prey-strip">
            <strong>En çok avladığı:</strong> ${cat.favoritePrey}<br />
            <strong>Yaşam yeri:</strong> ${cat.region.split("(")[0].trim()}
          </p>

          <div class="card-prey-thumbs" aria-label="${cat.name} avladığı hayvan fotoğrafları">
            ${(cat.preyIds || [])
              .slice(0, 4)
              .map((pid) => getPreyById(pid))
              .filter(Boolean)
              .map(
                (p) =>
                  `<img class="card-prey-thumb" src="${p.image}" alt="${p.name}" title="Av: ${p.name}" loading="lazy" referrerpolicy="no-referrer" />`
              )
              .join("")}
            <span class="card-prey-thumbs-label">Avları</span>
          </div>

          <div class="cat-card-metrics">
            <div class="mini-metric">
              <span>Ağırlık</span>
              <strong>${cat.metrics.weightDisplay}</strong>
            </div>
            <div class="mini-metric">
              <span>Maks. Hız</span>
              <strong>${cat.metrics.speedDisplay}</strong>
            </div>
            <div class="mini-metric">
              <span>Av Başarısı</span>
              <strong>${cat.metrics.huntSuccessDisplay.replace(" (En Yüksek!)", "")}</strong>
            </div>
          </div>

          <div class="cat-card-cta">
            <span>Yaşam Döngüsü &amp; Profil →</span>
            <button class="card-zoom-btn" type="button" data-atomic-cat="${cat.id}" title="${cat.name} — Atoma kadar yakınlaştır">
              Atomik İnceleme
            </button>
          </div>
        </div>
      </article>
    `
      )
      .join("");

    catsGrid.querySelectorAll(".cat-card").forEach((card) => {
      const open = () => openCatModal(card.dataset.catId);
      card.addEventListener("click", (e) => {
        const zoomBtn = e.target.closest("[data-atomic-cat]");
        if (zoomBtn) {
          e.stopPropagation();
          if (typeof window.openAtomicZoom === "function") {
            window.openAtomicZoom(zoomBtn.dataset.atomicCat, 0);
          }
          return;
        }
        open();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function resetFilters() {
    state.search = "";
    state.group = "all";
    state.habitat = "all";
    state.iucn = "all";
    searchInput.value = "";
    renderCatsGrid();
  }

  function initFilters() {
    searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderCatsGrid();
    });

    document.querySelectorAll(".chip-row").forEach((row) => {
      const type = row.dataset.filterType;
      row.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-chip");
        if (!btn) return;
        state[type] = btn.dataset.value;
        renderCatsGrid();
      });
    });

    resetFiltersBtn.addEventListener("click", resetFilters);
  }

  /* ========================================================================
     4. Etkileşimli Afrika Haritası (Canlı Biyom Atlası + Kedi Avatarları + Koridorlar)
     ======================================================================== */
  const REGION_CENTERS = {
    kuzey: [232, 118],
    nil: [432, 132],
    bati: [166, 236],
    orta: [334, 304],
    dogu: [468, 310],
    guney: [362, 514]
  };

  const REGION_TELEMETRY = {
    kuzey: {
      temp: "5°C – 47°C • Hiper-Kurak",
      ecosystem: "Sahra Kumulları & Kayalık Plato",
      accent: "#c79a52"
    },
    nil: {
      temp: "14°C – 36°C • Akarsu Deltası",
      ecosystem: "Nil Sazlıkları & Vaha Kuşağı",
      accent: "#47c6e0"
    },
    bati: {
      temp: "21°C – 35°C • Tropikal Savan",
      ecosystem: "Sahel & Gine Orman Kuşağı",
      accent: "#76a34e"
    },
    orta: {
      temp: "22°C – 30°C • Ekvatoral Nemli",
      ecosystem: "Kongo Kapalı Yağmur Ormanı",
      accent: "#2ea664"
    },
    dogu: {
      temp: "16°C – 31°C • Altın Savan",
      ecosystem: "Serengeti & Rift Vadisi Otlakları",
      accent: "#e0843f"
    },
    guney: {
      temp: "4°C – 34°C • Yarı Kurak Step",
      ecosystem: "Kalahari, Karoo & Namib Kıyısı",
      accent: "#d4794a"
    }
  };

  const CAT_MAP_POSITIONS = {
    "sand-cat": { x: 158, y: 90 },
    "african-wildcat": { x: 324, y: 94 },
    "jungle-cat": { x: 432, y: 92 },
    "serval": { x: 118, y: 214 },
    "caracal": { x: 232, y: 236 },
    "african-golden-cat": { x: 334, y: 248 },
    "leopard": { x: 314, y: 378 },
    "cheetah": { x: 508, y: 256 },
    "lion": { x: 452, y: 384 },
    "black-footed-cat": { x: 358, y: 578 }
  };

  function showMapTooltip(xPct, yPct, title, subtitle, hint, accentColor) {
    if (!mapFloatingTooltip) return;
    const clampedX = Math.max(18, Math.min(82, xPct));
    const clampedY = Math.max(16, Math.min(92, yPct));
    mapFloatingTooltip.style.left = `${clampedX}%`;
    mapFloatingTooltip.style.top = `${clampedY}%`;
    mapFloatingTooltip.style.borderLeftColor = accentColor || "#e0843f";
    mapFloatingTooltip.innerHTML = `
      <strong>${title}</strong>
      <span>${subtitle}</span>
      ${hint ? `<small>${hint}</small>` : ""}
    `;
    mapFloatingTooltip.hidden = false;
  }

  function hideMapTooltip() {
    if (mapFloatingTooltip) mapFloatingTooltip.hidden = true;
  }

  function buildMapCatMarkers() {
    if (!mapCatOverlay) return;
    mapCatOverlay.innerHTML = CATS_DATA.map((cat) => {
      const pos = CAT_MAP_POSITIONS[cat.id];
      if (!pos) return "";
      const xPct = ((pos.x / 600) * 100).toFixed(2);
      const yPct = ((pos.y / 660) * 100).toFixed(2);
      return `
        <button
          type="button"
          class="map-cat-pin"
          data-map-pin-cat="${cat.id}"
          style="--pin-x:${xPct}%;--pin-y:${yPct}%;--cat-accent:${cat.theme.accent}"
          aria-label="${cat.name} — haritada yayılımını gör"
        >
          <img src="${cat.image}" alt="${cat.name}" loading="lazy" referrerpolicy="no-referrer" />
        </button>
      `;
    }).join("");

    mapCatOverlay.addEventListener("click", (e) => {
      const pinBtn = e.target.closest("[data-map-pin-cat]");
      if (!pinBtn) return;
      const catId = pinBtn.dataset.mapPinCat;
      if (state.selectedMapCatId === catId) {
        openCatModal(catId);
      } else {
        state.selectedMapCatId = catId;
        renderAfricaMap();
      }
    });

    mapCatOverlay.addEventListener("mouseover", (e) => {
      const pinBtn = e.target.closest("[data-map-pin-cat]");
      if (!pinBtn) return;
      const cat = getCatById(pinBtn.dataset.mapPinCat);
      const pos = CAT_MAP_POSITIONS[cat.id];
      if (!pos) return;
      const xPct = (pos.x / 600) * 100;
      const yPct = (pos.y / 660) * 100;
      const actionHint =
        state.selectedMapCatId === cat.id
          ? "Tekrar tıkla → Tam profili aç"
          : `Tıkla → ${cat.regions.length} bölgedeki yayılımını gör`;
      showMapTooltip(xPct, yPct, cat.name, `Av: ${cat.favoritePrey}`, actionHint, cat.theme.accent);
    });

    mapCatOverlay.addEventListener("mouseout", (e) => {
      if (e.target.closest("[data-map-pin-cat]")) hideMapTooltip();
    });
  }

  function renderMapCorridors(points, color) {
    if (!mapCorridors) return;
    if (!points || points.length < 2) {
      mapCorridors.innerHTML = "";
      return;
    }

    const parts = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const bend = Math.min(34, len * 0.18);
      const cx = mx - (dy / len) * bend;
      const cy = my + (dx / len) * bend;
      const d = `M ${x1},${y1} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`;
      parts.push(`<path d="${d}" class="corridor-arc-glow" style="--corridor-color:${color}" />`);
      parts.push(`<path d="${d}" class="corridor-arc" style="--corridor-color:${color}" />`);
    }

    points.forEach(([px, py]) => {
      parts.push(`<circle cx="${px}" cy="${py}" r="3.6" class="corridor-node" style="--corridor-color:${color}" />`);
    });

    mapCorridors.innerHTML = parts.join("");
  }

  function renderMapBiomeStrip(mode, payload) {
    if (!mapBiomeStrip) return;
    if (mode === "species") {
      const cat = payload;
      mapBiomeStrip.innerHTML = `
        <div class="biome-stat-box" style="--stat-accent:${cat.theme.accent}">
          <span>Yayılım Genişliği</span>
          <strong>${cat.regions.length} / 6 Afrika Bölgesi</strong>
        </div>
        <div class="biome-stat-box" style="--stat-accent:${cat.theme.accent}">
          <span>Koruma Statüsü</span>
          <strong>${cat.iucn === "VU" ? "Hassas (VU) • Koruma Altında" : "Asgari Endişe (LC)"}</strong>
        </div>
        <div class="biome-stat-box" style="--stat-accent:${cat.theme.accent}">
          <span>Birincil Avı</span>
          <strong>${cat.favoritePrey}</strong>
        </div>
      `;
    } else {
      const { region, count } = payload;
      const tel = REGION_TELEMETRY[region.id] || REGION_TELEMETRY.dogu;
      mapBiomeStrip.innerHTML = `
        <div class="biome-stat-box" style="--stat-accent:${tel.accent}">
          <span>Bölge İklimi</span>
          <strong>${tel.temp}</strong>
        </div>
        <div class="biome-stat-box" style="--stat-accent:${tel.accent}">
          <span>Ana Ekosistem</span>
          <strong>${tel.ecosystem}</strong>
        </div>
        <div class="biome-stat-box" style="--stat-accent:${tel.accent}">
          <span>Yaban Kedisi Yoğunluğu</span>
          <strong>${count} / ${CATS_DATA.length} Yerli Tür</strong>
        </div>
      `;
    }
  }

  function initAfricaMap() {
    mapSpeciesBar.innerHTML = `
      <span class="map-species-label">Haritada Göster:</span>
      <button class="map-species-chip active" data-map-cat="region-mode">Bölgeye Göre Keşfet</button>
      ${CATS_DATA.map(
        (cat) =>
          `<button class="map-species-chip" data-map-cat="${cat.id}" style="--chip-accent:${cat.theme.accent}">${cat.name}</button>`
      ).join("")}
    `;

    buildMapCatMarkers();

    mapSpeciesBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-map-cat]");
      if (!btn) return;
      const val = btn.dataset.mapCat;
      if (val === "region-mode") {
        state.selectedMapCatId = null;
      } else {
        state.selectedMapCatId = val;
      }
      renderAfricaMap();
    });

    africaSvg.querySelectorAll(".map-region").forEach((regionEl) => {
      const selectRegion = () => {
        state.selectedMapCatId = null;
        state.selectedRegionId = regionEl.dataset.region;
        renderAfricaMap();
      };

      regionEl.addEventListener("click", selectRegion);
      regionEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRegion();
        }
      });

      regionEl.addEventListener("mousemove", (e) => {
        if (!mapSvgStage) return;
        const rect = mapSvgStage.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        const rid = regionEl.dataset.region;
        const region = getRegionById(rid);
        const tel = REGION_TELEMETRY[rid] || REGION_TELEMETRY.dogu;
        const count = CATS_DATA.filter((c) => c.regions.includes(rid)).length;
        showMapTooltip(xPct, yPct, region.name, `${count} Yerli Yaban Kedisi`, tel.ecosystem, tel.accent);
      });

      regionEl.addEventListener("mouseleave", hideMapTooltip);
    });

    mapDetailPanel.addEventListener("click", (e) => {
      const playBtn = e.target.closest("[data-map-play]");
      if (playBtn) {
        audioEngine.toggle(playBtn.dataset.mapPlay);
        return;
      }

      const openBtn = e.target.closest("[data-map-open]");
      if (openBtn) {
        openCatModal(openBtn.dataset.mapOpen);
        return;
      }

      const regBtn = e.target.closest("[data-jump-region]");
      if (regBtn) {
        state.selectedMapCatId = null;
        state.selectedRegionId = regBtn.dataset.jumpRegion;
        renderAfricaMap();
      }
    });

    renderAfricaMap();
  }

  function renderAfricaMap() {
    // Üst tür çiplerini senkronize et
    mapSpeciesBar.querySelectorAll("[data-map-cat]").forEach((btn) => {
      const val = btn.dataset.mapCat;
      const isActive =
        (state.selectedMapCatId === null && val === "region-mode") ||
        state.selectedMapCatId === val;
      btn.classList.toggle("active", isActive);
    });

    const regionsEls = africaSvg.querySelectorAll(".map-region");
    const pinsEls = africaSvg.querySelectorAll(".map-pin");
    const catPinEls = mapCatOverlay ? mapCatOverlay.querySelectorAll(".map-cat-pin") : [];

    if (state.selectedMapCatId) {
      // Mod B: Seçilen türün yayılım haritası (türe özel renk + animasyonlu koridorlar!)
      const cat = getCatById(state.selectedMapCatId);
      africaSvg.style.setProperty("--map-cat-accent", cat.theme.accent);
      africaSvg.style.setProperty("--map-cat-soft", cat.theme.soft);
      mapDetailPanel.style.borderColor = cat.theme.border;
      mapDetailPanel.style.borderTop = `3px solid ${cat.theme.accent}`;

      regionsEls.forEach((el) => {
        const inRange = cat.regions.includes(el.dataset.region);
        el.classList.toggle("active", false);
        el.classList.toggle("in-range", inRange);
        el.classList.toggle("dimmed", !inRange);
      });

      pinsEls.forEach((pin) => {
        pin.classList.toggle("active", cat.regions.includes(pin.dataset.pin));
      });

      catPinEls.forEach((el) => {
        const isMe = el.dataset.mapPinCat === cat.id;
        el.classList.toggle("is-selected", isMe);
        el.classList.toggle("is-in-region", false);
        el.classList.toggle("is-dimmed", !isMe);
      });

      const corridorPts = cat.regions.map((rid) => REGION_CENTERS[rid]).filter(Boolean);
      renderMapCorridors(corridorPts, cat.theme.accent);
      renderMapBiomeStrip("species", cat);

      const regionObjects = cat.regions.map((rid) => getRegionById(rid));
      const isPlaying = state.playingCatId === cat.id;

      mapDetailPanel.innerHTML = `
        <div>
          <p class="map-panel-kicker" style="color:${cat.theme.accent}">TÜR YAYILIM HARİTASI • ${regionObjects.length} BÖLGE</p>
          <h3 class="map-panel-title">${cat.name}</h3>
        </div>

        <div class="map-panel-meta">
          <span class="badge ${badgeClass(cat.iucn)}">${cat.iucnLabel}</span>
          <span class="map-meta-pill">${cat.socialType}</span>
          <span class="map-meta-pill">En çok avladığı: ${cat.favoritePrey}</span>
        </div>

        <p class="map-panel-desc">${cat.habitatText}. <strong>Yaşadığı yerler:</strong> ${cat.region}.</p>

        <div class="map-highlight-note" style="background:${cat.theme.soft};border-left-color:${cat.theme.accent}">
          <strong>Gençlik &amp; Ayrılma:</strong> ${cat.lifeCycle.youth.separation}
        </div>

        <div>
          <p class="map-panel-kicker" style="margin-bottom:0.65rem;color:${cat.theme.accent}">YAŞADIĞI AFRİKA BÖLGELERİ</p>
          <div class="map-panel-meta">
            ${regionObjects
              .map(
                (r) =>
                  `<button class="icon-mini-btn" data-jump-region="${r.id}">${r.name} →</button>`
              )
              .join("")}
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:auto;padding-top:0.5rem">
          <button class="btn btn-primary btn-sm" style="background:${cat.theme.accent}" data-map-open="${cat.id}">Yaşam Döngüsü &amp; Profil</button>
          <button class="icon-mini-btn ${isPlaying ? "playing" : ""}" data-map-play="${cat.id}">
            ${isPlaying ? "■ Durdur" : "🔊 Sesi Dinle"}
          </button>
        </div>
      `;
    } else {
      // Mod A: Seçilen bölgenin yaban kedileri
      const region = getRegionById(state.selectedRegionId);
      const catsInRegion = CATS_DATA.filter((c) => c.regions.includes(region.id));
      const inRegionIds = new Set(catsInRegion.map((c) => c.id));
      mapDetailPanel.style.borderColor = "";
      mapDetailPanel.style.borderTop = "";

      regionsEls.forEach((el) => {
        const isCurrent = el.dataset.region === region.id;
        el.classList.toggle("active", isCurrent);
        el.classList.toggle("in-range", false);
        el.classList.toggle("dimmed", false);
      });

      pinsEls.forEach((pin) => {
        pin.classList.toggle("active", pin.dataset.pin === region.id);
      });

      catPinEls.forEach((el) => {
        const present = inRegionIds.has(el.dataset.mapPinCat);
        el.classList.toggle("is-selected", false);
        el.classList.toggle("is-in-region", present);
        el.classList.toggle("is-dimmed", !present);
      });

      // Bölge merkezinden o bölgedeki kedilerin avatarlarına canlı bağlantılar çiz
      const center = REGION_CENTERS[region.id];
      if (mapCorridors && center) {
        const tel = REGION_TELEMETRY[region.id] || REGION_TELEMETRY.dogu;
        const beams = catsInRegion
          .map((cat) => {
            const p = CAT_MAP_POSITIONS[cat.id];
            if (!p) return "";
            const d = `M ${center[0]},${center[1]} Q ${((center[0] + p.x) / 2).toFixed(1)},${(
              (center[1] + p.y) / 2 -
              14
            ).toFixed(1)} ${p.x},${p.y}`;
            return `<path d="${d}" class="corridor-arc" style="--corridor-color:${tel.accent};opacity:0.45" />`;
          })
          .join("");
        mapCorridors.innerHTML = beams;
      }

      renderMapBiomeStrip("region", { region, count: catsInRegion.length });

      mapDetailPanel.innerHTML = `
        <div>
          <p class="map-panel-kicker">BÖLGE PROFİLİ • ${catsInRegion.length} YABAN KEDİSİ</p>
          <h3 class="map-panel-title">${region.name}</h3>
        </div>

        <div class="map-panel-meta">
          <span class="map-meta-pill">İklim: ${region.climate}</span>
          <span class="map-meta-pill">Odak: ${region.hotspot}</span>
        </div>

        <p class="map-panel-desc">${region.description}</p>

        <div class="map-highlight-note">
          <strong>Bölge Özelliği:</strong> ${region.highlight}
        </div>

        <div class="map-cats-list">
          ${catsInRegion
            .map((cat) => {
              const isPlaying = state.playingCatId === cat.id;
              return `
            <div class="map-cat-row" style="${catStyleVars(cat)}">
              <img src="${cat.image}" alt="${cat.name}" loading="lazy" referrerpolicy="no-referrer" />
              <div class="map-cat-row-info">
                <strong>${cat.name}</strong>
                <span>${cat.favoritePrey} • ${cat.iucn === "VU" ? "Koruma Altında (VU)" : "LC"}</span>
              </div>
              <div class="map-cat-row-actions">
                <button class="icon-mini-btn ${isPlaying ? "playing" : ""}" data-map-play="${cat.id}" title="${cat.name} sesini dinle">
                  ${isPlaying ? "■ Durdur" : "🔊 Dinle"}
                </button>
                <button class="icon-mini-btn" data-map-open="${cat.id}">İncele</button>
              </div>
            </div>
          `;
            })
            .join("")}
        </div>
      `;
    }
  }

  /* ========================================================================
     5. Biyoakustik Ses ve Kükreme Stüdyosu
     ======================================================================== */
  function initSoundStudio() {
    soundFilterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sound-filter]");
      if (!btn) return;
      state.soundFilter = btn.dataset.soundFilter;
      soundFilterBar.querySelectorAll("[data-sound-filter]").forEach((b) => {
        b.classList.toggle("active", b.dataset.soundFilter === state.soundFilter);
      });
      renderSoundsGrid();
    });

    soundsGrid.addEventListener("click", (e) => {
      const playBtn = e.target.closest("[data-play-cat]");
      if (playBtn) {
        audioEngine.toggle(playBtn.dataset.playCat);
        return;
      }

      const openBtn = e.target.closest("[data-open-from-sound]");
      if (openBtn) {
        openCatModal(openBtn.dataset.openFromSound);
      }
    });

    renderSoundsGrid();
  }

  function renderSoundsGrid() {
    const list = CATS_DATA.filter((cat) => {
      if (state.soundFilter === "archive") return Boolean(cat.vocalization.isExactSpecies);
      if (state.soundFilter === "roar") return cat.vocalization.canRoar;
      if (state.soundFilter === "purr") return !cat.vocalization.canRoar;
      return true;
    });

    soundsGrid.innerHTML = list
      .map((cat, idx) => {
        const voc = cat.vocalization;
        const isExact = Boolean(voc.isExactSpecies);
        const isPlaying = state.playingCatId === cat.id;

        return `
        <article class="sound-card ${isPlaying ? "is-playing" : ""}" data-sound-card="${cat.id}" style="${catStyleVars(cat)}">
          <div class="sound-card-top">
            <img class="sound-thumb" src="${cat.image}" alt="${cat.name}" loading="lazy" referrerpolicy="no-referrer" />
            <div class="sound-head-info">
              <div class="sound-head-row">
                <h3>${cat.name}</h3>
                <span class="sound-type-pill ${isExact ? "pill-archive" : "pill-demo"}">
                  ${isExact ? "● Doğrudan Tür Kaydı" : "● Gerçek Kedigil Kaydı"}
                </span>
              </div>
              <p class="sound-call-name">${voc.primaryCall}</p>
            </div>
          </div>

          <p class="sound-desc">${voc.description}</p>

          <div class="sound-specs">
            <span class="sound-spec-tag ${voc.canRoar ? "can-roar" : ""}">
              ${voc.canRoar ? "Kükreyebilir (Panthera)" : "Kükreyemez • Mırıldar (Felinae)"}
            </span>
            <span class="sound-spec-tag">Menzil: ${voc.rangeText}</span>
            <span class="sound-spec-tag">${voc.freqRange}</span>
          </div>

          <div class="audio-player-bar">
            <button
              class="play-toggle-btn"
              data-play-cat="${cat.id}"
              aria-label="${isPlaying ? "Sesi durdur" : `${cat.name} sesini oynat`}"
            >
              ${isPlaying ? "■" : "▶"}
            </button>
            <div class="waveform-wrap">
              <div class="waveform-bars" aria-hidden="true">
                ${buildWaveformHtml(idx + 1)}
              </div>
              <div class="audio-meta-line">
                <span class="audio-status-text" data-audio-status="${cat.id}">
                  ${isPlaying ? state.playingNote : voc.audioSource}
                </span>
                <button class="icon-mini-btn" data-open-from-sound="${cat.id}">Profil →</button>
              </div>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  /* ========================================================================
     6. Tür Detay Modalı
     ======================================================================== */
  function openCatModal(catId) {
    const cat = getCatById(catId);
    const voc = cat.vocalization;
    const lc = cat.lifeCycle;
    const isArchive = Boolean(voc.audioUrl);
    const isPlaying = state.playingCatId === cat.id;
    state.activeModalCatId = cat.id;

    // Modal'ın tamamına açılan hayvanın kendi doğal renk paletini uygula!
    const dialogEl = modalBackdrop.querySelector(".modal-dialog");
    dialogEl.style.setProperty("--cat-accent", cat.theme.accent);
    dialogEl.style.setProperty("--cat-soft", cat.theme.soft);
    dialogEl.style.setProperty("--cat-border", cat.theme.border);
    dialogEl.style.setProperty("--cat-bg", cat.theme.bgTint);

    const habitatTags = cat.habitats
      .map((h) => `<span class="badge badge-group">${HABITAT_LABELS[h] || h}</span>`)
      .join("");

    modalContent.innerHTML = `
      <div class="modal-hero" id="modal-hero-zoom" title="Fotoğrafa tıklayıp serbest yakınlaştırmayı aç" style="cursor:zoom-in">
        <img src="${cat.image}" alt="${cat.name} (${cat.scientificName})" referrerpolicy="no-referrer" />
        <div class="modal-hero-meta">
          <div class="modal-badges">
            <span class="badge ${badgeClass(cat.iucn)}">${cat.iucnLabel} • Nüfus: ${cat.populationTrend}</span>
            <span class="badge badge-group">${cat.groupLabel}</span>
            <span class="modal-palette-tag"><i class="palette-swatch"></i>${cat.theme.paletteName}</span>
            ${habitatTags}
          </div>
          <h2 class="modal-title" id="modal-title">${cat.name}</h2>
          <p class="modal-sci">${cat.scientificName} — ${cat.englishName}</p>
        </div>
      </div>

      <div class="modal-inner">
        <div class="modal-telemetry">
          <div class="tele-box">
            <span>Ağırlık</span>
            <strong>${cat.metrics.weightDisplay}</strong>
          </div>
          <div class="tele-box">
            <span>Maksimum Hız</span>
            <strong>${cat.metrics.speedDisplay}</strong>
          </div>
          <div class="tele-box">
            <span>Vücut Uzunluğu</span>
            <strong>${cat.metrics.lengthDisplay}</strong>
          </div>
          <div class="tele-box">
            <span>Av Başarısı</span>
            <strong>${cat.metrics.huntSuccessDisplay}</strong>
          </div>
          <div class="tele-box">
            <span>Doğal Ömür</span>
            <strong>${cat.metrics.lifespan}</strong>
          </div>
        </div>

        <p class="modal-overview">${cat.description}</p>

        <!-- Yaşam Döngüsü: Bebeklik → Gençlik & Sürüden Ayrılma → Yaşlılık -->
        <section class="lifecycle-section" aria-label="${cat.name} yaşam döngüsü">
          <div class="modal-section-heading">
            <h3>Yaşam Döngüsü &amp; Yaşa Göre Beslenme</h3>
            <span class="social-pill">${cat.socialType}</span>
          </div>

          <div class="lifecycle-grid">
            <article class="lifecycle-card">
              <div class="lifecycle-stage-head">
                <span class="lifecycle-stage-icon" aria-hidden="true">🐾</span>
                <div>
                  <strong>Bebeklik (Yavruluk)</strong>
                  <small>${lc.cub.ageRange}</small>
                </div>
              </div>
              <p class="lifecycle-item"><strong>Kimle yaşar:</strong> ${lc.cub.livesWith}</p>
              <p class="lifecycle-item"><strong>Beslenme:</strong> ${lc.cub.feeding}</p>
              <p class="lifecycle-item">${lc.cub.summary}</p>
            </article>

            <article class="lifecycle-card">
              <div class="lifecycle-stage-head">
                <span class="lifecycle-stage-icon" aria-hidden="true">⚡</span>
                <div>
                  <strong>Gençlik &amp; Ayrılma</strong>
                  <small>${lc.youth.ageRange}</small>
                </div>
              </div>
              <p class="lifecycle-item"><strong>Ne zaman ayrılır / kovulur:</strong> ${lc.youth.separation}</p>
              <p class="lifecycle-item"><strong>Gençlik beslenmesi:</strong> ${lc.youth.feeding}</p>
              <p class="lifecycle-item">${lc.youth.summary}</p>
            </article>

            <article class="lifecycle-card">
              <div class="lifecycle-stage-head">
                <span class="lifecycle-stage-icon" aria-hidden="true">🌙</span>
                <div>
                  <strong>Yaşlılık Dönemi</strong>
                  <small>${lc.elder.ageRange}</small>
                </div>
              </div>
              <p class="lifecycle-item"><strong>Yaşlanınca yaşamı:</strong> ${lc.elder.lifestyle}</p>
              <p class="lifecycle-item"><strong>İleri yaş beslenmesi:</strong> ${lc.elder.feeding}</p>
              <p class="lifecycle-item">${lc.elder.summary}</p>
            </article>
          </div>
        </section>

        <!-- En Çok Avladığı Hayvanlar (Fotoğraflı ve Kısa Bilgili) -->
        ${(() => {
          const scene = (HUNT_SCENES_DATA || []).find((s) => s.catId === cat.id);
          if (!scene) return "";
          return `
          <figure class="modal-hunt-photo">
            <img src="${scene.image}" alt="${scene.title}" loading="lazy" referrerpolicy="no-referrer" />
            <figcaption>
              <small>GERÇEK AV ANI FOTOĞRAFI • ${scene.location}</small>
              <strong>${scene.title}</strong>
              <p>${scene.caption}</p>
            </figcaption>
          </figure>
        `;
        })()}
        <div class="prey-section">
          <div class="prey-section-head">
            <h4>Başlıca Avları &amp; Beslenme Menüsü</h4>
            <span class="prey-fav">★ En çok avladığı: ${cat.favoritePrey}</span>
          </div>
          <div class="prey-chips">
            ${cat.preyList.map((p) => `<span class="prey-chip">${p}</span>`).join("")}
          </div>
          <div class="modal-prey-grid">
            ${(cat.preyIds || [])
              .map((pid) => getPreyById(pid))
              .filter(Boolean)
              .map(
                (prey) => `
              <article class="modal-prey-card">
                <img src="${prey.image}" alt="${prey.name} (${prey.scientificName})" loading="lazy" referrerpolicy="no-referrer" />
                <div class="modal-prey-info">
                  <strong>${prey.name}</strong>
                  <small>${prey.weight} • ${prey.defense}</small>
                  <p>${prey.info}</p>
                </div>
              </article>
            `
              )
              .join("")}
          </div>
        </div>

        <!-- Koruma Statüsü -->
        <div class="protection-banner ${cat.isProtected ? "is-vu" : ""}">
          <strong>${cat.isProtected ? "⚠ Koruma Altındaki Tür (IUCN Hassas — VU):" : "✓ Koruma & İzleme Durumu:"}</strong>
          ${cat.conservationNote}
        </div>

        <!-- Modal İçi Ses & Biyoakustik Oynatıcı -->
        <div class="modal-sound-box ${isPlaying ? "is-playing" : ""}" data-sound-card="${cat.id}">
          <div class="modal-sound-head">
            <h4>Ses &amp; Çağrı Profili • ${voc.primaryCall}</h4>
            <span class="sound-type-pill ${voc.isExactSpecies ? "pill-archive" : "pill-demo"}">
              ${voc.isExactSpecies ? "● Doğrudan Tür Kaydı" : "● Gerçek Kedigil Kaydı"}
            </span>
          </div>
          <div class="audio-player-bar">
            <button class="play-toggle-btn" data-play-cat="${cat.id}" aria-label="${cat.name} sesini oynat">
              ${isPlaying ? "■" : "▶"}
            </button>
            <div class="waveform-wrap">
              <div class="waveform-bars" aria-hidden="true">
                ${buildWaveformHtml(5)}
              </div>
              <div class="audio-meta-line">
                <span class="audio-status-text" data-audio-status="${cat.id}">
                  ${isPlaying ? state.playingNote : `${voc.audioSource} • Menzil: ${voc.rangeText}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-two-col">
          <div class="info-block">
            <h4>Nerelerde Yaşar?</h4>
            <p><strong>Habitat:</strong> ${cat.habitatText}</p>
            <p style="margin-top:0.5rem"><strong>Ülkeler &amp; Bölgeler:</strong> ${cat.region}</p>
          </div>

          <div class="info-block">
            <h4>Avlanma Stratejisi</h4>
            <p>${cat.huntingStyle}</p>
          </div>
        </div>

        <div class="funfact-box">
          <strong>Biliyor muydunuz?</strong>
          <p>${cat.funFact}</p>
        </div>

        <div class="threats-list-wrap">
          <h4>Başlıca Tehditler</h4>
          <div class="threat-pills">
            ${cat.threats.map((t) => `<span class="threat-pill">${t}</span>`).join("")}
          </div>
        </div>
      </div>
    `;

    const modalPlayBtn = modalContent.querySelector("[data-play-cat]");
    if (modalPlayBtn) {
      modalPlayBtn.addEventListener("click", () => audioEngine.toggle(cat.id));
    }

    const modalHeroZoom = modalContent.querySelector("#modal-hero-zoom");
    if (modalHeroZoom) {
      modalHeroZoom.addEventListener("click", () => {
        closeCatModal();
        if (typeof window.openAtomicZoom === "function") {
          window.openAtomicZoom(cat.id, 0, true);
        }
      });
    }

    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    dialogEl.scrollTop = 0;
  }

  function closeCatModal() {
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    state.activeModalCatId = null;
  }

  function stepModal(delta) {
    if (!state.activeModalCatId) return;
    const idx = CATS_DATA.findIndex((c) => c.id === state.activeModalCatId);
    const nextIdx = (idx + delta + CATS_DATA.length) % CATS_DATA.length;
    openCatModal(CATS_DATA[nextIdx].id);
  }

  function initModal() {
    modalCloseBtn.addEventListener("click", closeCatModal);
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeCatModal();
    });

    modalPrevBtn.addEventListener("click", () => stepModal(-1));
    modalNextBtn.addEventListener("click", () => stepModal(1));

    const modalAtomicBtn = document.getElementById("modal-atomic-btn");
    if (modalAtomicBtn) {
      modalAtomicBtn.addEventListener("click", () => {
        const chosen = state.activeModalCatId || "lion";
        closeCatModal();
        if (typeof window.openAtomicZoom === "function") {
          window.openAtomicZoom(chosen, 0);
        }
      });
    }

    modalCompareBtn.addEventListener("click", () => {
      const chosen = state.activeModalCatId;
      if (chosen) {
        state.compareA = chosen;
        if (state.compareB === chosen) {
          state.compareB = CATS_DATA.find((c) => c.id !== chosen).id;
        }
        renderComparison();
      }
      closeCatModal();
      document.getElementById("karsilastir").scrollIntoView({ behavior: "smooth" });
    });

    document.addEventListener("keydown", (e) => {
      if (modalBackdrop.hidden) return;
      if (e.key === "Escape") closeCatModal();
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
    });
  }

  /* ========================================================================
     7. Tür Karşılaştırma Stüdyosu
     ======================================================================== */
  function initComparisonControls() {
    const optionsHtml = CATS_DATA.map(
      (cat) => `<option value="${cat.id}">${cat.name} (${cat.groupLabel})</option>`
    ).join("");
    selectCatA.innerHTML = optionsHtml;
    selectCatB.innerHTML = optionsHtml;

    comparePresetsEl.innerHTML = COMPARE_PRESETS.map(
      (preset, index) => `
      <button class="preset-btn" data-preset-index="${index}" title="${preset.note}">
        ${preset.label}
      </button>
    `
    ).join("");

    comparePresetsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-btn");
      if (!btn) return;
      const preset = COMPARE_PRESETS[Number(btn.dataset.presetIndex)];
      state.compareA = preset.catA;
      state.compareB = preset.catB;
      renderComparison();
    });

    selectCatA.addEventListener("change", (e) => {
      state.compareA = e.target.value;
      renderComparison();
    });

    selectCatB.addEventListener("change", (e) => {
      state.compareB = e.target.value;
      renderComparison();
    });

    swapCatsBtn.addEventListener("click", () => {
      [state.compareA, state.compareB] = [state.compareB, state.compareA];
      renderComparison();
    });
  }

  function renderPickerPreview(container, cat) {
    container.innerHTML = `
      <img class="picker-thumb" src="${cat.image}" alt="${cat.name}" referrerpolicy="no-referrer" />
      <div class="picker-info">
        <h3>${cat.name}</h3>
        <p>${cat.scientificName}</p>
        <span class="badge ${badgeClass(cat.iucn)}">${cat.iucnLabel}</span>
      </div>
    `;
  }

  function renderComparison() {
    const catA = getCatById(state.compareA);
    const catB = getCatById(state.compareB);

    // Karşılaştırma stüdyosuna seçilen iki hayvanın kendi renk paletlerini uygula!
    const shell = document.querySelector(".compare-shell");
    if (shell) {
      shell.style.setProperty("--slot-a-accent", catA.theme.accent);
      shell.style.setProperty("--slot-a-soft", catA.theme.soft);
      shell.style.setProperty("--slot-a-border", catA.theme.border);
      shell.style.setProperty("--slot-b-accent", catB.theme.accent);
      shell.style.setProperty("--slot-b-soft", catB.theme.soft);
      shell.style.setProperty("--slot-b-border", catB.theme.border);
    }

    const pickerAEl = document.getElementById("picker-a");
    const pickerBEl = document.getElementById("picker-b");
    if (pickerAEl) {
      pickerAEl.style.setProperty("--slot-accent", catA.theme.accent);
      pickerAEl.style.setProperty("--slot-soft", catA.theme.soft);
      pickerAEl.style.setProperty("--slot-border", catA.theme.border);
    }
    if (pickerBEl) {
      pickerBEl.style.setProperty("--slot-accent", catB.theme.accent);
      pickerBEl.style.setProperty("--slot-soft", catB.theme.soft);
      pickerBEl.style.setProperty("--slot-border", catB.theme.border);
    }

    selectCatA.value = catA.id;
    selectCatB.value = catB.id;

    comparePresetsEl.querySelectorAll(".preset-btn").forEach((btn) => {
      const p = COMPARE_PRESETS[Number(btn.dataset.presetIndex)];
      const match =
        (p.catA === catA.id && p.catB === catB.id) ||
        (p.catA === catB.id && p.catB === catA.id);
      btn.classList.toggle("active", match);
    });

    renderPickerPreview(previewA, catA);
    renderPickerPreview(previewB, catB);

    const rows = [
      {
        title: "Maksimum Hız",
        valA: catA.metrics.speedKmh,
        valB: catB.metrics.speedKmh,
        displayA: catA.metrics.speedDisplay,
        displayB: catB.metrics.speedDisplay,
        max: 120
      },
      {
        title: "Ortalama Ağırlık",
        valA: catA.metrics.weightKg,
        valB: catB.metrics.weightKg,
        displayA: catA.metrics.weightDisplay,
        displayB: catB.metrics.weightDisplay,
        max: Math.max(catA.metrics.weightKg, catB.metrics.weightKg, 20)
      },
      {
        title: "Avlanma Başarı Oranı",
        valA: catA.metrics.huntSuccessPct,
        valB: catB.metrics.huntSuccessPct,
        displayA: catA.metrics.huntSuccessDisplay,
        displayB: catB.metrics.huntSuccessDisplay,
        max: 65
      },
      {
        title: "Vücut Uzunluğu (Baş + Gövde)",
        valA: catA.metrics.lengthCm,
        valB: catB.metrics.lengthCm,
        displayA: catA.metrics.lengthDisplay,
        displayB: catB.metrics.lengthDisplay,
        max: 220
      }
    ];

    compareMetricsEl.innerHTML = rows
      .map((r) => {
        const pctA = Math.max(6, Math.round((r.valA / r.max) * 100));
        const pctB = Math.max(6, Math.round((r.valB / r.max) * 100));
        const winA = r.valA > r.valB ? "winner" : "";
        const winB = r.valB > r.valA ? "winner" : "";

        return `
        <div class="metric-row">
          <div class="metric-row-head">
            <span class="metric-val ${winA}">${r.displayA}</span>
            <span class="metric-row-title">${r.title}</span>
            <span class="metric-val ${winB}">${r.displayB}</span>
          </div>
          <div class="metric-bars">
            <div class="bar-track bar-track-a">
              <div class="bar-fill bar-fill-a" style="width:${pctA}%"></div>
            </div>
            <div class="bar-track">
              <div class="bar-fill bar-fill-b" style="width:${pctB}%"></div>
            </div>
          </div>
        </div>
      `;
      })
      .join("");

    compareQualitativeEl.innerHTML = [catA, catB]
      .map(
        (cat) => `
      <div class="qual-card" style="--slot-accent:${cat.theme.accent};--slot-soft:${cat.theme.soft};--slot-border:${cat.theme.border}">
        <h4>${cat.name} — Sosyal Yapı &amp; Ayrılma</h4>
        <p><strong>${cat.socialType}.</strong> ${cat.lifeCycle.youth.separation}</p>
        <h4>En Çok Avladıkları</h4>
        <p>${cat.preyList.join(", ")}</p>
        <h4>Yaşadığı Yerler</h4>
        <p>${cat.region}</p>
        <h4>Ses Profili</h4>
        <p>${cat.vocalization.primaryCall} (${cat.vocalization.rangeText})</p>
      </div>
    `
      )
      .join("");
  }

  /* ========================================================================
     8. Av Hayvanları Galerisi (#avlar), Habitat Rehberi & IUCN
     ======================================================================== */
  function initHuntScenes() {
    if (!huntScenesGrid || !HUNT_SCENES_DATA) return;
    huntScenesGrid.innerHTML = HUNT_SCENES_DATA.map(
      (scene) => `
      <article class="hunt-scene-card" data-scene-cat="${scene.catId}" tabindex="0" role="button" aria-label="${scene.title} — avcı profilini aç">
        <div class="hunt-scene-media">
          <img src="${scene.image}" alt="${scene.title}" loading="lazy" referrerpolicy="no-referrer" />
          <span class="hunt-scene-badge">${scene.preyTag}</span>
        </div>
        <div class="hunt-scene-body">
          <span class="hunt-scene-loc">${scene.location}</span>
          <h4>${scene.title}</h4>
          <p>${scene.caption}</p>
        </div>
      </article>
    `
    ).join("");

    huntScenesGrid.addEventListener("click", (e) => {
      const card = e.target.closest("[data-scene-cat]");
      if (card) openCatModal(card.dataset.sceneCat);
    });

    huntScenesGrid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-scene-cat]");
      if (!card) return;
      e.preventDefault();
      openCatModal(card.dataset.sceneCat);
    });
  }

  function initPreyGallery() {
    if (!preyFilterBar || !preyGalleryGrid || !PREY_DATA) return;

    preyFilterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-prey-filter]");
      if (!btn) return;
      state.preyFilter = btn.dataset.preyFilter;
      preyFilterBar.querySelectorAll("[data-prey-filter]").forEach((b) => {
        b.classList.toggle("active", b.dataset.preyFilter === state.preyFilter);
      });
      renderPreyGallery();
    });

    preyGalleryGrid.addEventListener("click", (e) => {
      const hunterBtn = e.target.closest("[data-open-hunter]");
      if (hunterBtn) {
        openCatModal(hunterBtn.dataset.openHunter);
      }
    });

    renderPreyGallery();
  }

  function renderPreyGallery() {
    const list = PREY_DATA.filter(
      (p) => state.preyFilter === "all" || p.category === state.preyFilter
    );

    preyGalleryGrid.innerHTML = list
      .map(
        (prey) => `
      <article class="prey-gallery-card">
        <div class="prey-gallery-media">
          <img src="${prey.image}" alt="${prey.name} (${prey.scientificName})" loading="lazy" referrerpolicy="no-referrer" />
          <span class="prey-cat-tag">${prey.categoryLabel}</span>
        </div>

        <div class="prey-gallery-body">
          <h3>${prey.name}</h3>
          <p class="prey-gallery-sci">${prey.scientificName}</p>

          <div class="prey-gallery-specs">
            <span class="prey-spec-pill">Ağırlık: ${prey.weight}</span>
            <span class="prey-spec-pill">${prey.defense}</span>
          </div>

          <p class="prey-gallery-info">${prey.info}</p>

          <div class="prey-hunters-wrap">
            <span class="prey-hunters-label">Avlayan Afrika Kedileri:</span>
            <div class="prey-hunters-row">
              ${prey.huntedBy
                .map((cid) => {
                  const cat = getCatById(cid);
                  return `<button class="prey-hunter-btn" type="button" data-open-hunter="${cat.id}" style="--cat-accent:${cat.theme.accent}">${cat.name}</button>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  function renderHabitats() {
    habitatsGrid.innerHTML = HABITATS_DATA.map((hab) => {
      const residents = CATS_DATA.filter((c) => c.habitats.includes(hab.id));
      return `
        <article class="habitat-card reveal" style="--hab-accent:${hab.accent}">
          <div class="habitat-top">
            <div class="habitat-icon" aria-hidden="true">${hab.icon}</div>
            <div>
              <h3>${hab.title}</h3>
              <small>${hab.subtitle}</small>
            </div>
          </div>

          <p class="habitat-desc">${hab.description}</p>

          <div class="habitat-residents">
            ${residents
              .map(
                (cat) => `
              <button class="resident-chip" data-open-cat="${cat.id}" style="border-color:${cat.theme.border}" title="${cat.name} detayını aç">
                <img src="${cat.image}" alt="${cat.name}" loading="lazy" referrerpolicy="no-referrer" />
                <span>${cat.name}</span>
              </button>
            `
              )
              .join("")}
          </div>

          <button class="habitat-filter-btn" data-filter-habitat="${hab.id}">
            Bu habitattaki ${residents.length} türü rehberde filtrele →
          </button>
        </article>
      `;
    }).join("");

    habitatsGrid.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-open-cat]");
      if (catBtn) {
        openCatModal(catBtn.dataset.openCat);
        return;
      }

      const filterBtn = e.target.closest("[data-filter-habitat]");
      if (filterBtn) {
        state.search = "";
        state.group = "all";
        state.iucn = "all";
        state.habitat = filterBtn.dataset.filterHabitat;
        searchInput.value = "";
        renderCatsGrid();
        document.getElementById("turler").scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  function renderConservationLists() {
    const vuCats = CATS_DATA.filter((c) => c.iucn === "VU");
    const lcCats = CATS_DATA.filter((c) => c.iucn === "LC");

    conservationLists.innerHTML = `
      <div class="iucn-group-box">
        <div class="iucn-group-head">
          <span class="dot-vu">● Hassas — Vulnerable (VU)</span>
          <span>${vuCats.length} Tür</span>
        </div>
        <div class="iucn-tags">
          ${vuCats
            .map((c) => `<button class="iucn-cat-btn" style="border-color:${c.theme.border};color:${c.theme.accent}" data-open-cat="${c.id}">${c.name}</button>`)
            .join("")}
        </div>
      </div>

      <div class="iucn-group-box">
        <div class="iucn-group-head">
          <span class="dot-lc">● Asgari Endişe — Least Concern (LC)</span>
          <span>${lcCats.length} Tür</span>
        </div>
        <div class="iucn-tags">
          ${lcCats
            .map((c) => `<button class="iucn-cat-btn" style="border-color:${c.theme.border};color:${c.theme.accent}" data-open-cat="${c.id}">${c.name}</button>`)
            .join("")}
        </div>
      </div>
    `;

    conservationLists.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-cat]");
      if (btn) openCatModal(btn.dataset.openCat);
    });
  }

  /* ========================================================================
     Başlatma
     ======================================================================== */
  initHeader();
  initFilters();
  initHuntScenes();
  initPreyGallery();
  initAfricaMap();
  initSoundStudio();
  initModal();
  initComparisonControls();
  renderCatsGrid();
  renderComparison();
  renderHabitats();
  renderConservationLists();
  initRevealObserver();
})();
