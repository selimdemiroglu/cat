/**
 * Afrika Av Arenası — Canlı Ekosistem 2D Doğa Simülasyonu
 * • Farklı hayvanlar birbirine saldırır (Düşman ↔ Düşman çatışmaları & Düşman → Av avlanması)
 * • Her hayvanın (avcı, av, düşman) kendine özgü canı, ölme süresi ve verdiği hasar farklıdır
 * • Gerçek kaydedilmiş yaban hayatı sesleri + organik doğa Foley ses motoru
 */

(function () {
  const canvas = document.getElementById("hunt-canvas");
  if (!canvas || !window.AFRICA_CATS) return;

  const ctx = canvas.getContext("2d");
  const { CATS_DATA } = window.AFRICA_CATS;

  const W = 960;
  const H = 540;
  const ROUND_SECONDS = 75;

  // DOM Elemanları
  const hunterTabsEl = document.getElementById("game-hunter-tabs");
  const briefBarEl = document.getElementById("game-brief-bar");
  const hudHpLabel = document.getElementById("hud-hp-label");
  const hudHpText = document.getElementById("hud-hp-text");
  const hudHpFill = document.getElementById("hud-hp-fill");
  const hudScore = document.getElementById("hud-score");
  const hudCatches = document.getElementById("hud-catches");
  const hudTime = document.getElementById("hud-time");
  const hudEnergyLabel = document.getElementById("hud-energy-label");
  const hudEnergyFill = document.getElementById("hud-energy-fill");
  const muteBtn = document.getElementById("game-mute-btn");
  const fullscreenBtn = document.getElementById("game-fullscreen-btn");
  const gameShellEl = document.getElementById("game-shell");
  const restartBtn = document.getElementById("game-restart-btn");
  const clawBtn = document.getElementById("game-claw-btn");
  const roarBtn = document.getElementById("game-roar-btn");
  const overlayEl = document.getElementById("game-overlay");
  const overlayCardEl = document.getElementById("game-overlay-card");
  const highScorePillEl = document.getElementById("game-highscore-pill");
  const lbRowsEl = document.getElementById("lb-rows");
  const lbFilterBarEl = document.getElementById("lb-filter-bar");
  const lbSyncStatusEl = document.getElementById("lb-sync-status");
  const lbRefreshBtn = document.getElementById("lb-refresh-btn");
  const lbPlayerPillEl = document.getElementById("lb-player-pill");

  /* ========================================================================
     Canlı Küresel Liderlik Tablosu (Nickname + jsonstorage.com + localStorage)
     ======================================================================== */
  const LB_ENDPOINT = "https://jsonstorage.com/BygLTJv_d22QQf";
  const LB_WRITE_KEY = "5tqDknvclJnEv0t57kUP27HUfiV94wjB";
  const LB_LOCAL_KEY = "savana_felis_lb_v1";
  const NICK_STORAGE_KEY = "savana_felis_nickname";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanNickname(raw) {
    return String(raw || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 18);
  }

  function lerpAngle(current, target, factor) {
    const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    return current + diff * Math.min(1, factor);
  }

  const leaderboard = {
    scores: [],
    filter: "all",
    isOnline: false,
    loading: false,
    nickname: (function () {
      try {
        return cleanNickname(localStorage.getItem(NICK_STORAGE_KEY) || "");
      } catch (_) {
        return "";
      }
    })(),

    setNickname(name) {
      const cleaned = cleanNickname(name);
      this.nickname = cleaned;
      try {
        if (cleaned) localStorage.setItem(NICK_STORAGE_KEY, cleaned);
      } catch (_) {}
      this.updatePlayerPill();
      this.render();
      return cleaned;
    },

    updatePlayerPill() {
      if (lbPlayerPillEl) {
        lbPlayerPillEl.textContent = this.nickname ? `Avcı: ${this.nickname}` : "Avcı: Nickname Girilmedi";
      }
    },

    setSyncBadge(text, isLocal = false) {
      if (!lbSyncStatusEl) return;
      lbSyncStatusEl.textContent = text;
      lbSyncStatusEl.classList.toggle("is-local", isLocal);
    },

    loadLocal() {
      try {
        const parsed = JSON.parse(localStorage.getItem(LB_LOCAL_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    },

    saveLocal(list) {
      try {
        localStorage.setItem(LB_LOCAL_KEY, JSON.stringify(list.slice(0, 60)));
      } catch (_) {}
    },

    mergeScores(listA, listB) {
      const bestMap = new Map();
      const all = [].concat(listA || [], listB || []);
      for (const item of all) {
        if (!item || typeof item.score !== "number" || item.score <= 0) continue;
        const nick = cleanNickname(item.nickname);
        if (nick.length < 2) continue;
        const hid = String(item.hunterId || "cheetah");
        const key = `${nick.toLocaleLowerCase("tr-TR")}::${hid}`;
        const prev = bestMap.get(key);
        if (!prev || item.score > prev.score) {
          bestMap.set(key, {
            nickname: nick,
            hunterId: hid,
            hunterName: String(item.hunterName || hid),
            score: Math.round(item.score),
            catches: Math.max(0, Math.round(item.catches || 0)),
            maxCombo: Math.max(1, Math.round(item.maxCombo || 1)),
            level: Math.max(1, Math.round(item.level || 1)),
            ts: Number(item.ts || Date.now())
          });
        }
      }
      return Array.from(bestMap.values())
        .sort((a, b) => b.score - a.score || b.catches - a.catches || a.ts - b.ts)
        .slice(0, 60);
    },

    async fetchRemote() {
      this.loading = true;
      this.setSyncBadge("● Senkronize ediliyor...", false);
      const localList = this.loadLocal();
      try {
        const res = await fetch(`${LB_ENDPOINT}?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const remoteScores = Array.isArray(data && data.scores) ? data.scores : [];
        this.scores = this.mergeScores(remoteScores, localList);
        this.saveLocal(this.scores);
        this.isOnline = true;
        this.setSyncBadge("● Canlı Küresel Sıralama", false);
      } catch (_) {
        this.scores = this.mergeScores(localList, []);
        this.isOnline = false;
        this.setSyncBadge("○ Yerel Skor Tablosu", true);
      } finally {
        this.loading = false;
        this.render();
      }
    },

    async submitScore(entry) {
      if (!entry || entry.score <= 0 || cleanNickname(entry.nickname).length < 2) return;
      const localMerged = this.mergeScores(this.scores, [entry]);
      this.scores = localMerged;
      this.saveLocal(localMerged);
      this.render();

      try {
        this.setSyncBadge("● Skor kaydediliyor...", false);
        let remoteScores = [];
        try {
          const getRes = await fetch(`${LB_ENDPOINT}?t=${Date.now()}`, { cache: "no-store" });
          if (getRes.ok) {
            const d = await getRes.json();
            if (Array.isArray(d && d.scores)) remoteScores = d.scores;
          }
        } catch (_) {}

        const finalScores = this.mergeScores(remoteScores, localMerged);
        const putRes = await fetch(LB_ENDPOINT, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Bin-Key": LB_WRITE_KEY
          },
          body: JSON.stringify({ scores: finalScores })
        });
        if (!putRes.ok) throw new Error(`PUT ${putRes.status}`);
        this.scores = finalScores;
        this.saveLocal(finalScores);
        this.isOnline = true;
        this.setSyncBadge("● Canlı Küresel Sıralama", false);
      } catch (_) {
        this.isOnline = false;
        this.setSyncBadge("○ Yerel Kaydedildi", true);
      } finally {
        this.render();
      }
    },

    render() {
      if (!lbRowsEl) return;
      this.updatePlayerPill();
      const filtered = this.scores.filter(
        (s) => this.filter === "all" || s.hunterId === this.filter
      );

      if (filtered.length === 0) {
        lbRowsEl.innerHTML = `
          <tr>
            <td colspan="6" class="lb-empty">
              ${this.loading ? "Skorlar yükleniyor..." : "Henüz kayıtlı skor yok. Nickname girip ilk rekoru sen kır!"}
            </td>
          </tr>
        `;
        return;
      }

      const myNickLower = this.nickname.toLocaleLowerCase("tr-TR");
      lbRowsEl.innerHTML = filtered
        .slice(0, 15)
        .map((row, idx) => {
          const rank = idx + 1;
          const medal = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;
          const topClass = rank <= 3 ? `top-${rank}` : "";
          const isMe = myNickLower && row.nickname.toLocaleLowerCase("tr-TR") === myNickLower;
          return `
            <tr class="${isMe ? "is-me" : ""}">
              <td><span class="lb-rank-badge ${topClass}">${medal}</span></td>
              <td class="lb-nick">${escapeHtml(row.nickname)}${isMe ? " (Sen)" : ""}</td>
              <td>${escapeHtml(row.hunterName)}</td>
              <td class="lb-score-val">${row.score.toLocaleString("tr-TR")}</td>
              <td>${row.catches} av • x${row.maxCombo}</td>
              <td><span class="lb-lvl-pill">LVL ${row.level || 1}</span></td>
            </tr>
          `;
        })
        .join("");
    }
  };

  function findCatImage(id) {
    const found = CATS_DATA.find((c) => c.id === id);
    return found ? found.image : "";
  }

  function findCatTheme(id) {
    const found = CATS_DATA.find((c) => c.id === id);
    return (
      (found && found.theme) || {
        accent: "#E0843F",
        soft: "rgba(224,132,63,0.12)",
        border: "rgba(224,132,63,0.45)"
      }
    );
  }

  /* ========================================================================
     10 Çeşitli Afrika Düşmanı — Her Birinin Canı, Hasarı ve Ölme Süresi Farklı!
     ======================================================================== */
  const ENEMY_ROSTER = {
    buffalo: {
      kind: "buffalo",
      name: "Afrika Bufalosu",
      style: "stampede",
      maxHp: 260,
      damageToPlayer: 52,
      animalDps: 42,
      deathDuration: 1.9,
      speed: 78,
      attackSpeed: 315,
      radius: 26,
      detectRange: 230,
      color: "#2D2926",
      biomes: ["savanna", "wetland", "twilight"]
    },
    lion: {
      kind: "lion",
      name: "Erkek Aslan",
      style: "charger",
      maxHp: 225,
      damageToPlayer: 46,
      animalDps: 46,
      deathDuration: 1.65,
      speed: 88,
      attackSpeed: 295,
      radius: 25,
      detectRange: 215,
      color: "#C48A3B",
      biomes: ["savanna", "twilight", "karoo"]
    },
    croc: {
      kind: "croc",
      name: "Nil Timsahı",
      style: "ambusher",
      maxHp: 205,
      damageToPlayer: 44,
      animalDps: 44,
      deathDuration: 1.55,
      speed: 58,
      attackSpeed: 280,
      radius: 24,
      detectRange: 175,
      color: "#435C3E",
      biomes: ["wetland", "savanna"]
    },
    python: {
      kind: "python",
      name: "Kaya Pitonu",
      style: "constrictor",
      maxHp: 175,
      damageToPlayer: 34,
      animalDps: 30,
      deathDuration: 1.45,
      speed: 76,
      attackSpeed: 185,
      radius: 22,
      detectRange: 175,
      color: "#7B6846",
      biomes: ["wetland", "twilight", "savanna", "desert"]
    },
    hyena: {
      kind: "hyena",
      name: "Benekli Sırtlan",
      style: "stalker",
      maxHp: 155,
      damageToPlayer: 36,
      animalDps: 34,
      deathDuration: 1.25,
      speed: 112,
      attackSpeed: 215,
      radius: 21,
      detectRange: 220,
      color: "#8B6F52",
      biomes: ["savanna", "twilight", "karoo", "wetland"]
    },
    honey_badger: {
      kind: "honey_badger",
      name: "Bal Porsuğu",
      style: "brawler",
      maxHp: 140,
      damageToPlayer: 28,
      animalDps: 32,
      deathDuration: 1.15,
      speed: 118,
      attackSpeed: 200,
      radius: 18,
      detectRange: 245,
      color: "#222222",
      biomes: ["savanna", "karoo", "desert", "twilight"]
    },
    wild_dog: {
      kind: "wild_dog",
      name: "Afrika Yaban Köpeği",
      style: "pursuer",
      maxHp: 115,
      damageToPlayer: 30,
      animalDps: 31,
      deathDuration: 1.0,
      speed: 132,
      attackSpeed: 205,
      radius: 19,
      detectRange: 255,
      color: "#A47B46",
      biomes: ["savanna", "twilight", "karoo"]
    },
    eagle: {
      kind: "eagle",
      name: "Taçlı Kartal",
      style: "swooper",
      maxHp: 95,
      damageToPlayer: 32,
      animalDps: 35,
      deathDuration: 0.9,
      speed: 122,
      attackSpeed: 290,
      radius: 20,
      detectRange: 280,
      color: "#524336",
      flyingHazard: true,
      biomes: ["savanna", "wetland", "twilight", "karoo", "desert"]
    },
    jackal: {
      kind: "jackal",
      name: "Kara Sırtlı Çakal",
      style: "flanker",
      maxHp: 90,
      damageToPlayer: 22,
      animalDps: 24,
      deathDuration: 0.85,
      speed: 126,
      attackSpeed: 205,
      radius: 19,
      detectRange: 235,
      color: "#B07848",
      biomes: ["karoo", "desert", "savanna"]
    },
    mamba: {
      kind: "mamba",
      name: "Kara Mamba",
      style: "serpent",
      maxHp: 72,
      damageToPlayer: 48, // İnce ama aşırı zehirli!
      animalDps: 38,
      deathDuration: 0.75,
      speed: 138,
      attackSpeed: 255,
      radius: 16,
      detectRange: 205,
      color: "#4F564B",
      biomes: ["savanna", "twilight", "karoo", "desert", "wetland"]
    },
    vulture: {
      kind: "vulture",
      name: "Afrika Akbabası",
      style: "swooper",
      scavenger: true,
      maxHp: 84,
      damageToPlayer: 20,
      animalDps: 22,
      deathDuration: 0.85,
      speed: 136,
      attackSpeed: 270,
      radius: 19,
      detectRange: 310,
      color: "#4A3F38",
      flyingHazard: true,
      biomes: ["savanna", "karoo", "desert", "twilight", "wetland"]
    },
    rival_leopard: {
      kind: "rival_leopard",
      name: "Rakip Leopar",
      style: "charger",
      scavenger: true,
      maxHp: 170,
      damageToPlayer: 38,
      animalDps: 38,
      deathDuration: 1.3,
      speed: 118,
      attackSpeed: 275,
      radius: 21,
      detectRange: 240,
      color: "#D49B42",
      biomes: ["savanna", "twilight", "wetland", "karoo"]
    }
  };

  /* ========================================================================
     5 Türe Özgü Avcı — Her Avcının Kendi Canı, Gücü ve Farklı Canlı Avları!
     ======================================================================== */
  const HUNTERS = [
    {
      id: "cheetah",
      name: "Çita",
      shortTitle: "100 Can • Güç 40",
      image: findCatImage("cheetah"),
      biome: "savanna",
      biomeLabel: "Altın Serengeti Savanı",
      energyLabel: "SPRINT ENERJİSİ",
      skillName: "120 km/sa Süper Sprint",
      skillDesc:
        "Can: 100 • Güç: 40. Space ile süper sprinte çıkın; hayvanlar birbirleriyle de çatışır! Her düşman farklı hasar verir, büyük avları öldürmek daha uzun sürer.",
      realFact:
        "Gerçek doğada çitalar hız için hafif kemik yapısına sahiptir; büyük yırtıcılardan kaçınır ve avlarını kısa sürede etkisiz hale getirmeye çalışır.",
      maxHp: 100,
      baseSpeed: 235,
      sprintMult: 1.9,
      power: 40,
      radius: 19,
      coat: "#DFAA53",
      coatDark: "#8B591B",
      spotColor: "#1D150E",
      earStyle: "small",
      mechanic: "sprint",
      preySummary: "Ceylan, Zebra, Devekuşu, Beç Tavuğu, Savan Tavşanı, Yavru Gnu",
      preyTypes: [
        { kind: "gazelle", name: "Thomson Ceylanı", points: 120, speed: 192, radius: 15, maxHp: 65, deathDuration: 0.9, color: "#D69454", zigzag: true },
        { kind: "zebra", name: "Zebra", points: 165, speed: 164, radius: 18, maxHp: 110, deathDuration: 1.35, color: "#ECE9E2", zigzag: false },
        { kind: "ostrich", name: "Devekuşu", points: 145, speed: 198, radius: 16, maxHp: 72, deathDuration: 0.95, color: "#2D2926", zigzag: true },
        { kind: "guineafowl", name: "Beç Tavuğu", points: 105, speed: 138, radius: 11, maxHp: 36, deathDuration: 0.55, color: "#3A424E", hop: true },
        { kind: "hare", name: "Savan Tavşanı", points: 85, speed: 155, radius: 11, maxHp: 30, deathDuration: 0.5, color: "#B89B7A", zigzag: true },
        { kind: "wildebeest", name: "Yavru Gnu", points: 170, speed: 145, radius: 18, maxHp: 115, deathDuration: 1.45, color: "#6E5E52", zigzag: false }
      ]
    },
    {
      id: "serval",
      name: "Serval",
      shortTitle: "85 Can • Güç 35",
      image: findCatImage("serval"),
      biome: "wetland",
      biomeLabel: "Sulak Savan & Sazlık",
      energyLabel: "SIÇRAYIŞ GÜCÜ",
      skillName: "Radar Kulak & 3m Pounce",
      skillDesc:
        "Can: 85 • Güç: 35. Gizli kemirgenleri sonar halkasıyla bulun, Space ile 3m zıplayıp kuşları havada yakalayın ve düşman saldırılarından sıyrılın.",
      realFact:
        "Serval, vücuduna oranla en büyük kulaklara sahip kedidir ve durduğu yerden 3 metre havaya sıçrayarak uçan kuşları yakalayabilir.",
      maxHp: 85,
      baseSpeed: 208,
      sprintMult: 1.0,
      power: 35,
      radius: 18,
      coat: "#D99F4B",
      coatDark: "#8D5D1E",
      spotColor: "#231910",
      earStyle: "tall",
      mechanic: "pounce",
      preySummary: "Sazlık Kuşu, Beç Tavuğu, Kaya Porsuğu, Kemirgen, Kurbağa",
      preyTypes: [
        { kind: "bird", name: "Sazlık Kuşu", points: 155, speed: 148, radius: 14, maxHp: 40, deathDuration: 0.65, color: "#E8C563", flying: true },
        { kind: "guineafowl", name: "Beç Tavuğu", points: 115, speed: 134, radius: 11, maxHp: 36, deathDuration: 0.55, color: "#3A424E", hop: true },
        { kind: "hyrax", name: "Kaya Porsuğu", points: 95, speed: 110, radius: 12, maxHp: 34, deathDuration: 0.5, color: "#7B6855", zigzag: false },
        { kind: "rodent", name: "Otlak Kemirgeni", points: 100, speed: 92, radius: 11, maxHp: 26, deathDuration: 0.45, color: "#8C6F56", hiddenSonar: true },
        { kind: "frog", name: "Sazlık Kurbağası", points: 75, speed: 108, radius: 10, maxHp: 18, deathDuration: 0.35, color: "#67A866", hop: true }
      ]
    },
    {
      id: "leopard",
      name: "Leopar",
      shortTitle: "135 Can • Güç 54",
      image: findCatImage("leopard"),
      biome: "twilight",
      biomeLabel: "Alacakaranlık Akasya Ormanı",
      energyLabel: "PUSU ATILIMI",
      skillName: "Sessiz Pusu + Güçlü Çene",
      skillDesc:
        "Can: 135 • Güç: 54. En dayanıklı ve en güçlü avcı! Shift veya ağaç gölgesinde gizlenip Space ile ağır impala ve yaban domuzlarını yıkın; zayıf düşmanlara bile saldırabilirsiniz!",
      realFact:
        "Leoparlar güçlü boyun ve çene kaslarıyla kendi ağırlığından ağır impalaları yüksek akasya dallarına taşıyabilir.",
      maxHp: 135,
      baseSpeed: 212,
      sprintMult: 1.0,
      power: 54,
      radius: 20,
      coat: "#D9A043",
      coatDark: "#7C4D12",
      spotColor: "#1B140C",
      earStyle: "round",
      mechanic: "ambush",
      preySummary: "İmpala, Zebra, Babun, Yaban Domuzu, Kaya Porsuğu, Beç Tavuğu",
      preyTypes: [
        { kind: "impala", name: "İmpala", points: 150, speed: 178, radius: 16, maxHp: 95, deathDuration: 1.15, color: "#C67B44", skittish: true },
        { kind: "zebra", name: "Zebra", points: 170, speed: 160, radius: 18, maxHp: 112, deathDuration: 1.35, color: "#ECE9E2", skittish: true },
        { kind: "baboon", name: "Babun", points: 120, speed: 128, radius: 14, maxHp: 78, deathDuration: 1.0, color: "#8F7D63", skittish: true },
        { kind: "warthog", name: "Yaban Domuzu", points: 145, speed: 118, radius: 15, maxHp: 125, deathDuration: 1.5, color: "#6E584A", skittish: false },
        { kind: "hyrax", name: "Kaya Porsuğu", points: 95, speed: 114, radius: 12, maxHp: 35, deathDuration: 0.5, color: "#7B6855", skittish: false },
        { kind: "guineafowl", name: "Beç Tavuğu", points: 105, speed: 132, radius: 11, maxHp: 36, deathDuration: 0.55, color: "#3A424E", hop: true }
      ]
    },
    {
      id: "black-footed-cat",
      name: "Kara Ayaklı Kedi",
      shortTitle: "65 Can • Güç 28",
      image: findCatImage("black-footed-cat"),
      biome: "karoo",
      biomeLabel: "Yıldızlı Karoo Bozkırı (Gece)",
      energyLabel: "REFLEKS ATILIMI",
      skillName: "Seri Kombo Atılımı (x5)",
      skillDesc:
        "Can: 65 • Güç: 28. Minik bedeni nedeniyle büyük düşman darbelerine karşı çok hassastır ama hızlı refleksleriyle peş peşe avlanıp x5 kombo kurar!",
      realFact:
        "Yalnızca 1,6 kg ağırlığındaki kara ayaklı kedi, %60 avlanma başarısıyla tüm kedigillerin rekorunu elinde tutar.",
      maxHp: 65,
      baseSpeed: 238,
      sprintMult: 1.0,
      power: 28,
      radius: 15,
      coat: "#D8BE95",
      coatDark: "#856B45",
      spotColor: "#181410",
      earStyle: "wide",
      mechanic: "combo_dash",
      preySummary: "Mirket, Karoo Faresi, Bozkır Kuşu, Kaya Porsuğu, Kertenkele",
      preyTypes: [
        { kind: "meerkat", name: "Mirket", points: 95, speed: 126, radius: 10, maxHp: 22, deathDuration: 0.45, color: "#C9A676", zigzag: true },
        { kind: "gerbil", name: "Karoo Faresi", points: 90, speed: 118, radius: 10, maxHp: 24, deathDuration: 0.45, color: "#B99A73", zigzag: true },
        { kind: "lark", name: "Bozkır Kuşu", points: 130, speed: 132, radius: 11, maxHp: 38, deathDuration: 0.6, color: "#C9A875", hop: true },
        { kind: "hyrax", name: "Kaya Porsuğu", points: 105, speed: 108, radius: 12, maxHp: 34, deathDuration: 0.5, color: "#7B6855", zigzag: false },
        { kind: "lizard", name: "Gece Kertenkelesi", points: 75, speed: 104, radius: 9, maxHp: 18, deathDuration: 0.35, color: "#7B9E6D", zigzag: false }
      ]
    },
    {
      id: "sand-cat",
      name: "Kum Kedisi",
      shortTitle: "75 Can • Güç 30",
      image: findCatImage("sand-cat"),
      biome: "desert",
      biomeLabel: "Sahra Çölü Kumulları",
      energyLabel: "KUM ATILIMI",
      skillName: "Tüylü Pati & Yılan Yakalama",
      skillDesc:
        "Can: 75 • Güç: 30. Kumda iz bırakmadan süzülün! Boynuzlu Engerek (56 HP) atılım dışında -38 can götürür; Space ile sersemletip avlayın!",
      realFact:
        "Kum kedileri patilerindeki yoğun tüyler sayesinde kavurucu Sahra kumundan etkilenmez ve zehirli çöl engereklerini ustalıkla avlayabilir.",
      maxHp: 75,
      baseSpeed: 228,
      sprintMult: 1.0,
      power: 30,
      radius: 16,
      coat: "#E5CCA1",
      coatDark: "#AD8C5D",
      spotColor: "#634C32",
      earStyle: "desert",
      mechanic: "sand_dash",
      preySummary: "Boynuzlu Engerek, Arap Tavşanı, Mirket, Beç Tavuğu, Kertenkele",
      preyTypes: [
        { kind: "viper", name: "Boynuzlu Engerek", points: 175, speed: 94, radius: 14, maxHp: 56, deathDuration: 0.85, color: "#C9A065", venomous: true, biteDamage: 38 },
        { kind: "jerboa", name: "Arap Tavşanı", points: 110, speed: 152, radius: 11, maxHp: 30, deathDuration: 0.5, color: "#DFBF8E", hop: true },
        { kind: "meerkat", name: "Mirket", points: 100, speed: 128, radius: 10, maxHp: 24, deathDuration: 0.45, color: "#C9A676", zigzag: true },
        { kind: "guineafowl", name: "Beç Tavuğu", points: 115, speed: 134, radius: 11, maxHp: 36, deathDuration: 0.55, color: "#3A424E", hop: true },
        { kind: "gecko", name: "Sahra Kertenkelesi", points: 85, speed: 116, radius: 10, maxHp: 20, deathDuration: 0.38, color: "#D4A373", zigzag: true }
      ]
    }
  ];

  /* ========================================================================
     Gerçek Yaban Hayatı Sesleri + Organik Doğa Foley Ses Motoru
     ======================================================================== */
  const REAL_SOUNDS = {
    lionRoar: "https://archive.org/download/animals-and-birds-sound-effects/08%20Lion%20Roar%2C%20Throaty.mp3",
    leopardSnarl: "https://archive.org/download/animals-and-birds-sound-effects/10%20Leopard%20Roar%2C%20Snarl.mp3",
    cheetahCall: "https://archive.org/download/animals-and-birds-sound-effects/13%20Cheetah.mp3",
    catHiss: "https://commons.wikimedia.org/wiki/Special:FilePath/Cat_hissing_-_Zabuhailo.wav",
    catGrowl: "https://commons.wikimedia.org/wiki/Special:FilePath/Gru%C3%B1ido_gato_%28Chacha%29.ogg"
  };

  const sfx = {
    muted: false,
    preloaded: false,
    ctx: null,
    noiseBuffer: null,
    audioPool: Object.create(null),
    lastClipAt: Object.create(null),

    preload() {
      if (this.preloaded) return;
      this.preloaded = true;
      for (const [key, url] of Object.entries(REAL_SOUNDS)) {
        const a = new Audio();
        a.preload = "metadata";
        a.src = url;
        this.audioPool[key] = a;
      }
    },

    ensureCtx() {
      if (this.muted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();
      if (!this.noiseBuffer) {
        const len = Math.floor(this.ctx.sampleRate * 1.2);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.18) * 1.6;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    },

    playRealClip(key, maxDurationMs = 1500, volume = 0.42, cooldownMs = 950) {
      if (this.muted) return;
      const nowMs = performance.now();
      if (this.lastClipAt[key] && nowMs - this.lastClipAt[key] < cooldownMs) return;
      this.lastClipAt[key] = nowMs;

      const srcEl = this.audioPool[key];
      if (!srcEl) return;
      try {
        const clip = srcEl.cloneNode(true);
        clip.volume = volume;
        clip.currentTime = 0;
        const p = clip.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        setTimeout(() => {
          try {
            clip.pause();
          } catch (_) {}
        }, maxDurationMs);
      } catch (_) {}
    },

    playNoiseBurst(filterFreq, qVal, durSec, gainVal) {
      const c = this.ensureCtx();
      if (!c || !this.noiseBuffer) return;
      const now = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(qVal, now);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + Math.min(0.04, durSec * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.001, now + durSec);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(now, Math.random() * 0.4, durSec + 0.02);
    },

    // Otların arasında gerçekçi sıçrayış / koşu hışırtısı
    playDash() {
      this.playNoiseBurst(780, 1.3, 0.24, 0.24);
      this.playNoiseBurst(220, 1.8, 0.16, 0.18);
    },

    // Boğuşma / ısırık sesi (organik hışırtı + derin darbe)
    playBite() {
      this.playNoiseBurst(420, 2.2, 0.14, 0.2);
    },

    // Av öldürüldüğünde gerçekçi doğa çağrısı + toprak darbesi
    playCatch() {
      this.playNoiseBurst(300, 1.4, 0.22, 0.22);
      const hid = game.hunterId;
      if (hid === "leopard") this.playRealClip("leopardSnarl", 1100, 0.3, 1400);
      else if (hid === "cheetah") this.playRealClip("cheetahCall", 1100, 0.32, 1400);
      else this.playRealClip("catGrowl", 900, 0.28, 1400);
    },

    // Düşman bölge uyarısı / hayvanlar arası çatışma kükremesi
    playAggro(enemyKind) {
      if (enemyKind === "lion" || enemyKind === "buffalo") {
        this.playRealClip("lionRoar", 1500, 0.36, 2200);
      } else if (enemyKind === "hyena" || enemyKind === "wild_dog" || enemyKind === "honey_badger") {
        this.playRealClip("leopardSnarl", 1200, 0.34, 2000);
      } else {
        this.playRealClip("catHiss", 1100, 0.34, 1800);
      }
    },

    // Hayvanlar arası çarpışma sesi
    playClash() {
      this.playNoiseBurst(260, 1.6, 0.18, 0.16);
      this.playRealClip("catGrowl", 850, 0.22, 1800);
    },

    // Oyuncu hasar aldığında ağır darbe + gerçek yırtıcı hırıltısı
    playHit(attackerKind, fatal) {
      this.playNoiseBurst(160, 1.1, fatal ? 0.55 : 0.28, fatal ? 0.42 : 0.3);
      if (attackerKind === "lion" || attackerKind === "buffalo") {
        this.playRealClip("lionRoar", fatal ? 2400 : 1500, 0.5, 600);
      } else if (attackerKind === "mamba" || attackerKind === "viper" || attackerKind === "python") {
        this.playRealClip("catHiss", 1400, 0.48, 600);
      } else {
        this.playRealClip("leopardSnarl", fatal ? 2200 : 1400, 0.48, 600);
      }
    }
  };

  /* ========================================================================
     Oyun Durumu
     ======================================================================== */
  const terrainCanvas = document.createElement("canvas");
  terrainCanvas.width = W;
  terrainCanvas.height = H;
  const terrainCtx = terrainCanvas.getContext("2d");

  const game = {
    hunterId: "cheetah",
    phase: "ready",
    health: 100,
    maxHealth: 100,
    xp: 0,
    level: 1,
    levelFlash: 0,
    hitStop: 0,
    inWater: false,
    isCanvasVisible: true,
    damageFlash: 0,
    killerName: "",
    lastDamageTaken: 0,
    score: 0,
    catches: 0,
    ecosystemKills: 0,
    combo: 1,
    maxCombo: 1,
    comboTimer: 0,
    timeLeft: ROUND_SECONDS,
    lastFrame: 0,
    elapsed: 0,
    screenShake: 0,
    roundNumber: 0,
    lastEnemyComboKey: "",
    roundEnemyNames: [],
    midWaveSpawned: false,

    player: {
      x: W * 0.5,
      y: H * 0.54,
      vx: 0,
      vy: 0,
      angle: 0,
      energy: 100,
      overheated: false,
      overheatTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashVx: 0,
      dashVy: 0,
      jumpHeight: 0,
      jumpDuration: 0,
      stealthed: false,
      inCover: false,
      invulnTimer: 0,
      stridePhase: 0,
      clawCooldown: 0,
      clawSlashTimer: 0,
      clawSlashAngle: 0,
      roarCooldown: 0,
      roarWaveTimer: 0,
      roarWaveX: 0,
      roarWaveY: 0
    },

    keys: Object.create(null),
    pointer: { active: false, x: W * 0.5, y: H * 0.5 },

    preys: [],
    carcasses: [], // Avlanan taze avlar (düşmanlar kokusunu alıp çalıp yiyebilir!)
    hazards: [],
    dyingEntities: [], // Farklı ölme süresine sahip düşme/çökme animasyonları!
    particles: [],
    footprints: [],
    ambientMotes: [],
    popups: [],
    grassTufts: [],
    coverZones: [],
    pools: [],
    boulders: [],
    caughtBreakdown: Object.create(null)
  };

  function currentHunter() {
    return HUNTERS.find((h) => h.id === game.hunterId) || HUNTERS[0];
  }

  function getHighScore(hunterId) {
    try {
      return Number(localStorage.getItem(`afrika_hunt_hs_${hunterId}`) || 0);
    } catch (_) {
      return 0;
    }
  }

  function saveHighScore(hunterId, score) {
    try {
      const prev = getHighScore(hunterId);
      if (score > prev) {
        localStorage.setItem(`afrika_hunt_hs_${hunterId}`, String(score));
        return true;
      }
    } catch (_) {}
    return false;
  }

  /* ========================================================================
     Dinamik Düşman Seçimi & Bölge Oluşturma
     ======================================================================== */
  function draftEnemyKinds(biome, count = 4) {
    const allKeys = Object.keys(ENEMY_ROSTER);
    const nativeKeys = allKeys.filter((k) => ENEMY_ROSTER[k].biomes.includes(biome));
    const roamingKeys = allKeys.filter((k) => !ENEMY_ROSTER[k].biomes.includes(biome));

    const shuffle = (arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    let picked = [];
    for (let attempt = 0; attempt < 6; attempt++) {
      const pool = shuffle(nativeKeys).concat(shuffle(roamingKeys));
      picked = pool.slice(0, count);
      const key = picked.slice().sort().join("|");
      if (key !== game.lastEnemyComboKey) {
        game.lastEnemyComboKey = key;
        break;
      }
    }
    return picked;
  }

  function createEnemy(kind, index) {
    const spec = ENEMY_ROSTER[kind];
    // Bölgeleri yer yer komşu/sınırdaş yerleştir ki farklı düşmanlar doğal olarak karşılaşıp birbirine saldırsın!
    const zones = [
      { x: 200, y: 160 },
      { x: W - 210, y: 165 },
      { x: 240, y: H - 150 },
      { x: W - 230, y: H - 155 }
    ];
    const spot = zones[index % zones.length];
    const homeX = Math.max(125, Math.min(W - 125, spot.x + (Math.random() - 0.5) * 60));
    const homeY = Math.max(115, Math.min(H - 115, spot.y + (Math.random() - 0.5) * 45));
    const territoryRadius = Math.max(118, Math.min(155, spec.detectRange * 0.62));
    const angle = Math.random() * Math.PI * 2;

    return {
      ...spec,
      hp: spec.maxHp,
      homeX,
      homeY,
      territoryRadius,
      intruderInZone: false,
      fightingRival: false,
      eatingCarcass: false,
      stunTimer: 0,
      fleeTimer: 0,
      hitFlash: 0,
      clashTick: 0,
      x: homeX + Math.cos(angle) * 26,
      y: homeY + Math.sin(angle) * 26,
      vx: Math.cos(angle) * spec.speed * 0.55,
      vy: Math.sin(angle) * spec.speed * 0.55,
      angle,
      phase: Math.random() * Math.PI * 2,
      aiState: "patrol",
      stateTimer: 0.7 + Math.random() * 1.2,
      targetX: homeX,
      targetY: homeY,
      altitude: spec.flyingHazard ? 46 : 0
    };
  }

  function spawnDyingEntity(entity, isEnemy) {
    const dur = entity.deathDuration || 0.9;
    game.dyingEntities.push({
      x: entity.x,
      y: entity.y,
      angle: entity.angle || 0,
      radius: entity.radius || 16,
      color: entity.color || "#8C7052",
      name: entity.name,
      isEnemy,
      timeLeft: dur,
      maxDuration: dur
    });
  }

  /* ========================================================================
     Dokulu Gerçekçi Biyom Zemini
     ======================================================================== */
  function buildRealisticTerrain(biome) {
    const t = terrainCtx;
    game.grassTufts = [];
    game.coverZones = [];
    game.pools = [];
    game.boulders = [];
    game.ambientMotes = [];

    const grad = t.createLinearGradient(0, 0, W, H);
    if (biome === "savanna") {
      grad.addColorStop(0, "#4B3A21");
      grad.addColorStop(0.5, "#5C4727");
      grad.addColorStop(1, "#3E2F1B");
    } else if (biome === "wetland") {
      grad.addColorStop(0, "#1F3325");
      grad.addColorStop(0.5, "#28412E");
      grad.addColorStop(1, "#192B1E");
    } else if (biome === "twilight") {
      grad.addColorStop(0, "#191D26");
      grad.addColorStop(0.5, "#222530");
      grad.addColorStop(1, "#151820");
    } else if (biome === "karoo") {
      grad.addColorStop(0, "#19151B");
      grad.addColorStop(0.55, "#261E22");
      grad.addColorStop(1, "#171316");
    } else {
      grad.addColorStop(0, "#6E4E30");
      grad.addColorStop(0.55, "#87613B");
      grad.addColorStop(1, "#5C3F25");
    }
    t.fillStyle = grad;
    t.fillRect(0, 0, W, H);

    for (let i = 0; i < 42; i++) {
      const px = Math.random() * W;
      const py = Math.random() * H;
      const rx = 38 + Math.random() * 95;
      const ry = 24 + Math.random() * 60;
      const patchColor =
        biome === "savanna"
          ? i % 2 === 0
            ? "rgba(130, 102, 54, 0.16)"
            : "rgba(44, 33, 18, 0.16)"
          : biome === "wetland"
            ? i % 2 === 0
              ? "rgba(68, 114, 72, 0.18)"
              : "rgba(18, 32, 22, 0.2)"
            : biome === "desert"
              ? i % 2 === 0
                ? "rgba(218, 174, 118, 0.16)"
                : "rgba(66, 44, 24, 0.18)"
              : "rgba(255, 240, 210, 0.04)";
      t.fillStyle = patchColor;
      t.beginPath();
      t.ellipse(px, py, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      t.fill();
    }

    t.save();
    t.strokeStyle =
      biome === "desert"
        ? "rgba(240, 204, 152, 0.14)"
        : biome === "wetland"
          ? "rgba(86, 70, 50, 0.26)"
          : "rgba(176, 140, 88, 0.18)";
    t.lineWidth = 34;
    t.lineCap = "round";
    t.beginPath();
    t.moveTo(-20, H * 0.72);
    t.bezierCurveTo(W * 0.28, H * 0.55, W * 0.58, H * 0.8, W + 20, H * 0.34);
    t.stroke();
    t.restore();

    if (biome === "desert") {
      t.strokeStyle = "rgba(255, 226, 180, 0.15)";
      t.lineWidth = 2;
      for (let y = 38; y < H; y += 54) {
        t.beginPath();
        for (let x = 0; x <= W; x += 32) {
          const wy = y + Math.sin(x * 0.014 + y * 0.2) * 14;
          if (x === 0) t.moveTo(x, wy);
          else t.lineTo(x, wy);
        }
        t.stroke();
      }
    }

    for (let i = 0; i < 420; i++) {
      t.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.14)" : "rgba(255,240,210,0.08)";
      t.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }

    if (biome === "wetland" || biome === "savanna") {
      const pools =
        biome === "wetland"
          ? [
              { x: 190, y: 155, rx: 95, ry: 48 },
              { x: 760, y: 390, rx: 108, ry: 52 }
            ]
          : [{ x: 790, y: 135, rx: 72, ry: 38 }];
      game.pools = pools;
      for (const pl of pools) {
        t.fillStyle = "rgba(42, 33, 22, 0.45)";
        t.beginPath();
        t.ellipse(pl.x, pl.y, pl.rx + 12, pl.ry + 8, 0, 0, Math.PI * 2);
        t.fill();

        const wg = t.createRadialGradient(pl.x - 12, pl.y - 6, 8, pl.x, pl.y, pl.rx);
        wg.addColorStop(0, "rgba(72, 138, 152, 0.72)");
        wg.addColorStop(0.7, "rgba(38, 86, 98, 0.65)");
        wg.addColorStop(1, "rgba(24, 52, 58, 0.55)");
        t.fillStyle = wg;
        t.beginPath();
        t.ellipse(pl.x, pl.y, pl.rx, pl.ry, 0, 0, Math.PI * 2);
        t.fill();
      }
    }

    for (let i = 0; i < 6; i++) {
      const bx = 90 + Math.random() * (W - 180);
      const by = 85 + Math.random() * (H - 170);
      const br = 12 + Math.random() * 14;
      game.boulders.push({ x: bx, y: by, r: br });
      t.fillStyle = "rgba(0, 0, 0, 0.34)";
      t.beginPath();
      t.ellipse(bx + 7, by + 6, br * 1.15, br * 0.72, 0.2, 0, Math.PI * 2);
      t.fill();
      const rg = t.createRadialGradient(bx - br * 0.3, by - br * 0.3, 2, bx, by, br);
      rg.addColorStop(0, biome === "desert" ? "#A6845C" : "#7A7064");
      rg.addColorStop(1, "#3A342E");
      t.fillStyle = rg;
      t.beginPath();
      t.ellipse(bx, by, br, br * 0.76, (i % 3) * 0.4, 0, Math.PI * 2);
      t.fill();
    }

    for (const cs of [
      { x: 165, y: 120, r: 58 },
      { x: 795, y: 425, r: 62 },
      { x: 205, y: 410, r: 54 },
      { x: 745, y: 140, r: 56 }
    ]) {
      game.coverZones.push(cs);
      if (biome === "twilight" || biome === "savanna") {
        t.fillStyle = "rgba(8, 10, 12, 0.32)";
        t.beginPath();
        t.arc(cs.x + 8, cs.y + 8, cs.r, 0, Math.PI * 2);
        t.fill();
        t.fillStyle = biome === "twilight" ? "rgba(22, 34, 28, 0.48)" : "rgba(56, 72, 38, 0.36)";
        t.beginPath();
        t.arc(cs.x, cs.y, cs.r * 0.92, 0, Math.PI * 2);
        t.fill();
      }
    }

    const tuftCount = biome === "desert" ? 18 : 48;
    for (let i = 0; i < tuftCount; i++) {
      game.grassTufts.push({
        x: 24 + Math.random() * (W - 48),
        y: 24 + Math.random() * (H - 48),
        size: 11 + Math.random() * 19,
        blades: 3 + (i % 3),
        phase: Math.random() * Math.PI * 2
      });
    }

    for (let i = 0; i < 24; i++) {
      game.ambientMotes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: biome === "desert" ? 28 + Math.random() * 24 : 6 + Math.random() * 10,
        vy: (Math.random() - 0.5) * 8,
        size: 1.2 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnPrey(hunter) {
    const spec = hunter.preyTypes[Math.floor(Math.random() * hunter.preyTypes.length)];
    const margin = 52;
    let x = margin + Math.random() * (W - margin * 2);
    let y = margin + Math.random() * (H - margin * 2);

    if (Math.hypot(x - game.player.x, y - game.player.y) < 140) {
      x = game.player.x > W / 2 ? 90 + Math.random() * 220 : W - 90 - Math.random() * 220;
    }

    const angle = Math.random() * Math.PI * 2;
    const maxHp = spec.maxHp || 45;
    return {
      ...spec,
      maxHp,
      hp: maxHp,
      grappling: false,
      attackedByEnemy: false,
      stunTimer: 0,
      biteTick: 0,
      x,
      y,
      vx: Math.cos(angle) * spec.speed * 0.45,
      vy: Math.sin(angle) * spec.speed * 0.45,
      angle,
      aiTimer: 0.4 + Math.random() * 1.1,
      hopPhase: Math.random() * Math.PI * 2,
      sonarPhase: Math.random() * 2.2,
      alertLevel: "calm"
    };
  }

  function addParticles(x, y, color, count = 10, speed = 130) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      game.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.32 + Math.random() * 0.35,
        maxLife: 0.67,
        size: 2 + Math.random() * 3.2,
        color
      });
    }
  }

  function addPopup(x, y, text, color = "#E0843F") {
    game.popups.push({
      x,
      y,
      text,
      color,
      life: 1.2,
      maxLife: 1.2
    });
  }

  const LEVEL_XP_CAPS = [0, 90, 210, 380, 600, 99999];

  function effectivePower(hunter) {
    return Math.round(hunter.power * (1 + (game.level - 1) * 0.14));
  }

  function effectiveSpeed(hunter) {
    return hunter.baseSpeed * (1 + (game.level - 1) * 0.065);
  }

  function gainXp(amount, x, y) {
    if (game.phase !== "playing" || game.level >= 5) return;
    game.xp += amount;
    while (game.level < 5 && game.xp >= LEVEL_XP_CAPS[game.level]) {
      game.level += 1;
      game.levelFlash = 0.85;
      const lvlHeal = getScoreMultiplier() > 1 ? 25 : 14;
      game.health = Math.min(game.maxHealth, game.health + lvlHeal);
      game.screenShake = Math.max(game.screenShake, 6);
      addParticles(x, y, "#FFD45C", 22, 185);
      addPopup(x, y - 42, `★ SEVİYE ATLANDI! LVL ${game.level} (+HIZ +GÜÇ +${lvlHeal} CAN)`, "#FFD45C");
      sfx.playCatch();
    }
  }

  function getScoreMultiplier() {
    const n = cleanNickname(leaderboard.nickname).toLocaleLowerCase("tr-TR");
    return n === "versoyu sikicem" ? 2 : 1;
  }

  function completePreyKill(prey, preyIdx, hunter, fromAmbush = false) {
    const ambushBonus = fromAmbush ? 30 : 0;
    const maxComboCap = hunter.mechanic === "combo_dash" ? 5 : 3;
    const totalEarned = (prey.points + ambushBonus) * game.combo * getScoreMultiplier();
    const immediatePts = Math.round(totalEarned * 0.6);
    const carcassBonus = Math.max(40 * getScoreMultiplier(), totalEarned - immediatePts);

    game.score += immediatePts;
    game.catches += 1;
    game.hitStop = 0.032;
    game.caughtBreakdown[prey.name] = (game.caughtBreakdown[prey.name] || 0) + 1;
    game.combo = Math.min(maxComboCap, game.combo + 1);
    game.maxCombo = Math.max(game.maxCombo, game.combo);
    game.comboTimer = hunter.mechanic === "combo_dash" ? 5.4 : 4.4;

    game.carcasses.push({
      x: prey.x,
      y: prey.y,
      name: prey.name,
      color: prey.color,
      radius: Math.max(12, prey.radius),
      meat: 100,
      maxMeat: 100,
      bonusPoints: carcassBonus,
      eatenByEnemy: null,
      life: 16
    });
    if (game.carcasses.length > 5) game.carcasses.shift();

    addPopup(prey.x, prey.y - 16, ambushBonus > 0 ? `PUSU! +${immediatePts}` : `AVLANDI! +${immediatePts}`, "#E0843F");
    if (game.combo >= 3) addPopup(prey.x, prey.y - 36, `KOMBO x${game.combo}!`, "#9CE8B6");
    addParticles(prey.x, prey.y, prey.color, 18, 175);
    spawnDyingEntity(prey, false);
    sfx.playCatch();
    gainXp(38, prey.x, prey.y);

    game.preys.splice(preyIdx, 1);
    game.preys.push(spawnPrey(hunter));
  }

  /* ========================================================================
     Türe Özgü Özel Yetenek
     ======================================================================== */
  function triggerSpecialSkill() {
    if (game.phase !== "playing") return;
    const hunter = currentHunter();
    const p = game.player;

    if (hunter.mechanic === "sprint") {
      if (!p.overheated && p.energy > 12) {
        p.dashTimer = Math.max(p.dashTimer, 0.45);
        sfx.playDash();
      }
      return;
    }

    if (p.dashCooldown > 0 || p.energy < 22) return;

    const dirX = Math.cos(p.angle);
    const dirY = Math.sin(p.angle);

    if (hunter.mechanic === "pounce") {
      p.dashTimer = 0.46;
      p.jumpDuration = 0.46;
      p.dashCooldown = 0.6;
      p.energy = Math.max(0, p.energy - 28);
      p.dashVx = dirX * 425;
      p.dashVy = dirY * 425;
      addParticles(p.x, p.y, "#A9E6BF", 10, 95);
      sfx.playDash();
    } else if (hunter.mechanic === "ambush") {
      p.dashTimer = 0.34;
      p.dashCooldown = 0.56;
      p.energy = Math.max(0, p.energy - 28);
      p.dashVx = dirX * 525;
      p.dashVy = dirY * 525;
      addParticles(p.x, p.y, "#E0843F", 12, 130);
      sfx.playDash();
    } else if (hunter.mechanic === "combo_dash") {
      p.dashTimer = 0.24;
      p.dashCooldown = 0.34;
      p.energy = Math.max(0, p.energy - 20);
      p.dashVx = dirX * 515;
      p.dashVy = dirY * 515;
      addParticles(p.x, p.y, "#F5EFE6", 8, 120);
      sfx.playDash();
    } else if (hunter.mechanic === "sand_dash") {
      p.dashTimer = 0.32;
      p.dashCooldown = 0.44;
      p.energy = Math.max(0, p.energy - 24);
      p.dashVx = dirX * 495;
      p.dashVy = dirY * 495;
      addParticles(p.x, p.y, "#E5CCA1", 12, 120);
      sfx.playDash();
    }
  }

  /* ========================================================================
     Düşmanlara Kafa Tutma: Pençe Darbesi (F / Sağ Tık) & Kükreme Dalgası (E)
     ======================================================================== */
  function triggerClawStrike() {
    if (game.phase !== "playing") return;
    const hunter = currentHunter();
    const p = game.player;
    if (p.clawCooldown > 0 || p.energy < 10) return;

    p.clawCooldown = 0.52;
    p.clawSlashTimer = 0.24;
    p.clawSlashAngle = p.angle;
    p.energy = Math.max(0, p.energy - 12);

    const reach = hunter.radius + 58;
    const hitX = p.x + Math.cos(p.angle) * (hunter.radius + 26);
    const hitY = p.y + Math.sin(p.angle) * (hunter.radius + 26);
    addParticles(hitX, hitY, "#E0843F", 8, 125);
    sfx.playBite();

    let hitEnemyCount = 0;
    for (const haz of game.hazards) {
      const dx = haz.x - p.x;
      const dy = haz.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist <= reach + haz.radius) {
        const angDiff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - p.angle), Math.cos(Math.atan2(dy, dx) - p.angle)));
        if (angDiff <= 1.15 || dist < hunter.radius + haz.radius + 14) {
          const dmg = Math.round(effectivePower(hunter) * 0.95);
          haz.hp -= dmg;
          haz.hitFlash = 0.35;
          haz.stunTimer = Math.max(haz.stunTimer, 0.58);
          haz.aiState = "recover";
          haz.stateTimer = 0.55;
          haz.x = Math.max(34, Math.min(W - 34, haz.x + (dx / dist) * 52));
          haz.y = Math.max(34, Math.min(H - 34, haz.y + (dy / dist) * 52));
          haz.vx = (dx / dist) * 140;
          haz.vy = (dy / dist) * 140;
          hitEnemyCount += 1;
          game.hitStop = 0.024;
          game.screenShake = Math.max(game.screenShake, 5);
          addParticles(haz.x, haz.y, "#E0843F", 12, 155);
          addPopup(haz.x, haz.y - 26, `PENÇE! -${dmg} (${haz.name})`, "#E0843F");
        }
      }
    }

    // Yakındaki avlara da pençe darbesi işler
    for (let i = game.preys.length - 1; i >= 0; i--) {
      const prey = game.preys[i];
      if (prey.flying && p.jumpHeight < 12) continue;
      const d = Math.hypot(prey.x - p.x, prey.y - p.y);
      if (d <= reach + prey.radius) {
        prey.hp -= effectivePower(hunter) * 0.85;
        prey.stunTimer = Math.max(prey.stunTimer, 0.55);
        addParticles(prey.x, prey.y, prey.color, 6, 105);
        if (prey.hp <= 0) {
          completePreyKill(prey, i, hunter, false);
        }
      }
    }

    if (hitEnemyCount > 0) sfx.playClash();
  }

  function triggerThreatRoar() {
    if (game.phase !== "playing") return;
    const hunter = currentHunter();
    const p = game.player;
    if (p.roarCooldown > 0) return;

    p.roarCooldown = 4.5;
    p.roarWaveTimer = 0.55;
    p.roarWaveX = p.x;
    p.roarWaveY = p.y;
    game.screenShake = Math.max(game.screenShake, 7);
    sfx.playAggro(hunter.id === "leopard" ? "lion" : hunter.id === "cheetah" ? "hyena" : "lion");

    const roarR = 205;
    let scared = 0;
    for (const haz of game.hazards) {
      const dx = haz.x - p.x;
      const dy = haz.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist <= roarR) {
        const dmg = Math.round(hunter.power * 0.45);
        haz.hp -= dmg;
        haz.hitFlash = 0.3;
        // Hafif/orta düşmanlar ve leşçiller korkup kaçar; devler de geri itilir!
        haz.fleeTimer = haz.maxHp > 210 ? 1.0 : 2.5;
        haz.stunTimer = 0.35;
        haz.vx = (dx / dist) * 210;
        haz.vy = (dy / dist) * 210;
        scared += 1;
        addPopup(haz.x, haz.y - 24, `KORKTU! -${dmg}`, "#F5D08A");
      }
    }
    addPopup(p.x, p.y - 34, scared > 0 ? `KÜKREME! ${scared} DÜŞMAN PÜSKÜRTÜLDÜ` : "KÜKREME DALGASI!", "#E0843F");
  }

  /* ========================================================================
     Değişken Düşman Hasarı Sistemi (Her Hayvan Farklı Can Götürür!)
     ======================================================================== */
  function applyPlayerDamage(attackerName, attackerKind, damageAmount, attackerX, attackerY) {
    const p = game.player;
    if (p.invulnTimer > 0 || game.phase !== "playing") return;

    const isBoostNick = getScoreMultiplier() > 1;
    const dmg = isBoostNick ? Math.max(2, Math.round(damageAmount * 0.15)) : Math.round(damageAmount);
    game.health = Math.max(0, game.health - dmg);
    game.lastDamageTaken = dmg;
    game.combo = 1;
    game.comboTimer = 0;
    game.damageFlash = 0.58;
    game.screenShake = Math.min(14, 6 + dmg * 0.16);
    p.invulnTimer = isBoostNick ? 2.6 : 1.4;

    const dx = p.x - attackerX;
    const dy = p.y - attackerY;
    const dist = Math.hypot(dx, dy) || 1;
    p.x = Math.max(26, Math.min(W - 26, p.x + (dx / dist) * 36));
    p.y = Math.max(26, Math.min(H - 26, p.y + (dy / dist) * 36));

    const fatal = game.health <= 0;
    addParticles(p.x, p.y, "#D9352B", fatal ? 28 : 16, 175);
    addPopup(
      p.x,
      p.y - 26,
      fatal ? `ÖLÜMCÜL DARBE! -${dmg} CAN (${attackerName})` : `-${dmg} CAN! (${attackerName})`,
      "#FF6257"
    );
    sfx.playHit(attackerKind, fatal);
    updateHud();

    if (fatal) {
      game.killerName = `${attackerName} (-${dmg} hasar)`;
      endRound("dead");
    }
  }

  /* ========================================================================
     Tur Başlatma / Sıfırlama / Bitirme
     ======================================================================== */
  function resetArenaState() {
    const hunter = currentHunter();
    game.maxHealth = hunter.maxHp;
    game.health = hunter.maxHp;
    game.xp = 0;
    game.level = 1;
    game.levelFlash = 0;
    game.hitStop = 0;
    game.inWater = false;
    game.damageFlash = 0;
    game.killerName = "";
    game.lastDamageTaken = 0;
    game.score = 0;
    game.catches = 0;
    game.ecosystemKills = 0;
    game.combo = 1;
    game.maxCombo = 1;
    game.comboTimer = 0;
    game.timeLeft = ROUND_SECONDS;
    game.screenShake = 0;
    game.midWaveSpawned = false;
    game.caughtBreakdown = Object.create(null);

    Object.assign(game.player, {
      x: W * 0.5,
      y: H * 0.54,
      vx: 0,
      vy: 0,
      angle: 0,
      energy: 100,
      overheated: false,
      overheatTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      jumpHeight: 0,
      jumpDuration: 0,
      stealthed: false,
      inCover: false,
      invulnTimer: 0,
      stridePhase: 0,
      clawCooldown: 0,
      clawSlashTimer: 0,
      clawSlashAngle: 0,
      roarCooldown: 0,
      roarWaveTimer: 0,
      roarWaveX: 0,
      roarWaveY: 0
    });

    buildRealisticTerrain(hunter.biome);

    game.preys = [];
    for (let i = 0; i < 9; i++) game.preys.push(spawnPrey(hunter));
    game.carcasses = [];

    const draftedKinds = draftEnemyKinds(hunter.biome, 5);
    game.hazards = draftedKinds.map((kind, idx) => createEnemy(kind, idx));
    game.roundEnemyNames = game.hazards.map((h) => `${h.name} (-${h.damageToPlayer})`);

    game.dyingEntities = [];
    game.particles = [];
    game.footprints = [];
    game.popups = [];
    renderBriefBar();
    updateHud();
  }

  function validateOverlayNickname() {
    const input = document.getElementById("overlay-nick-input");
    const errEl = document.getElementById("overlay-nick-error");
    if (input) {
      const cleaned = cleanNickname(input.value);
      if (cleaned.length < 2) {
        input.classList.add("is-invalid");
        if (errEl) errEl.textContent = "Başlamak için en az 2 karakterlik bir nickname gir!";
        input.focus();
        return false;
      }
      input.classList.remove("is-invalid");
      if (errEl) errEl.textContent = "";
      leaderboard.setNickname(cleaned);
      return true;
    }
    if (leaderboard.nickname.length >= 2) return true;
    showReadyOverlay("Başlamak için önce bir nickname gir!");
    return false;
  }

  function startRound(skipNickCheck = false) {
    if (!skipNickCheck && !validateOverlayNickname()) return;
    sfx.preload();
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    game.roundNumber += 1;
    resetArenaState();
    game.phase = "playing";
    overlayEl.hidden = true;
    game.lastFrame = performance.now();
    addPopup(
      W * 0.5,
      78,
      `${leaderboard.nickname} • TUR #${game.roundNumber}: ${game.hazards.map((h) => h.name).join(" • ")}`,
      "#E0843F"
    );
  }

  function buildNicknameBoxHtml(errorMsg = "") {
    const val = escapeHtml(leaderboard.nickname);
    return `
      <div class="overlay-nick-box">
        <label for="overlay-nick-input">Avcı Nickname (Liderlik Tablosu İçin)</label>
        <div class="overlay-nick-row">
          <input
            type="text"
            id="overlay-nick-input"
            class="overlay-nick-input ${errorMsg ? "is-invalid" : ""}"
            maxlength="18"
            autocomplete="nickname"
            placeholder="Örn: selim, kaan, demiroğlu"
            value="${val}"
          />
        </div>
        <p class="overlay-nick-error" id="overlay-nick-error">${escapeHtml(errorMsg)}</p>
      </div>
    `;
  }

  function bindOverlayNicknameEvents(playBtn) {
    const nickInput = document.getElementById("overlay-nick-input");
    const errEl = document.getElementById("overlay-nick-error");
    if (nickInput) {
      nickInput.addEventListener("input", () => {
        nickInput.classList.remove("is-invalid");
        if (errEl) errEl.textContent = "";
      });
      nickInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          startRound(false);
        }
      });
    }
    if (playBtn) {
      playBtn.addEventListener("click", () => startRound(false));
    }
  }

  function endRound(reason = "timeout") {
    game.phase = "ended";
    const hunter = currentHunter();
    const isDead = reason === "dead";
    const isNewRecord = saveHighScore(hunter.id, game.score);
    const best = getHighScore(hunter.id);
    const survivedSec = Math.round(ROUND_SECONDS - game.timeLeft);
    highScorePillEl.textContent = `${hunter.name} Rekoru: ${best}`;

    if (game.score > 0 && leaderboard.nickname.length >= 2) {
      leaderboard.submitScore({
        nickname: leaderboard.nickname,
        hunterId: hunter.id,
        hunterName: hunter.name,
        score: game.score,
        catches: game.catches,
        maxCombo: game.maxCombo,
        level: game.level,
        ts: Date.now()
      });
    }

    const breakdownEntries = Object.entries(game.caughtBreakdown)
      .map(([name, count]) => `${count}× ${name}`)
      .join(" • ");

    overlayCardEl.innerHTML = `
      <p class="overlay-kicker" style="color:${isDead ? "#FF6257" : "#E0843F"}">
        ${isDead ? "✖ AVCI HAYATTA KALAMADI" : isNewRecord ? "★ YENİ REKOR!" : "AV TURU TAMAMLANDI"} • ${escapeHtml(leaderboard.nickname)} (${hunter.name.toUpperCase()})
      </p>
      <h3>${isDead ? `${game.killerName}` : `${game.score} Puan • LVL ${game.level}`}</h3>
      <p>
        ${
          isDead
            ? `Hayatta kalma: <strong>${survivedSec} sn</strong> • Skor: <strong>${game.score}</strong> • Seviye: <strong>LVL ${game.level}</strong>. ${breakdownEntries || ""}`
            : `${breakdownEntries || "Bu turda av yakalanmadı."} • Ekosistem içi çatışmalar: <strong>${game.ecosystemKills}</strong>`
        }
      </p>

      <div class="overlay-summary-grid">
        <div class="overlay-metric">
          <span>Kalan Can</span>
          <strong style="color:${isDead ? "#FF6257" : "#E0843F"}">${Math.ceil(game.health)} / ${game.maxHealth}</strong>
        </div>
        <div class="overlay-metric">
          <span>Yakalanan Av</span>
          <strong>${game.catches} (x${game.maxCombo})</strong>
        </div>
        <div class="overlay-metric">
          <span>Tür Rekoru</span>
          <strong>${best}</strong>
        </div>
      </div>

      ${buildNicknameBoxHtml("")}

      <div class="overlay-fact">
        <strong>Skor Tablosu:</strong> ${game.score > 0 ? `${escapeHtml(leaderboard.nickname)} — ${game.score} puan küresel sıralamaya kaydedildi!` : "Skor kazanmak için av yakala!"}<br />
        <strong>Doğa Notu:</strong> ${hunter.realFact}
      </div>

      <div class="overlay-actions">
        <button class="btn btn-primary" id="overlay-play-btn">Yeni Düşmanlarla Avlan</button>
        <button class="btn btn-ghost" id="overlay-next-hunter-btn">Sonraki Türü Dene →</button>
      </div>
    `;

    overlayEl.hidden = false;
    bindOverlayNicknameEvents(document.getElementById("overlay-play-btn"));
    document.getElementById("overlay-next-hunter-btn").addEventListener("click", () => {
      const idx = HUNTERS.findIndex((h) => h.id === game.hunterId);
      selectHunter(HUNTERS[(idx + 1) % HUNTERS.length].id);
    });
  }

  function showReadyOverlay(nickError = "") {
    const hunter = currentHunter();
    const best = getHighScore(hunter.id);
    highScorePillEl.textContent = `${hunter.name} Rekoru: ${best}`;

    overlayCardEl.innerHTML = `
      <p class="overlay-kicker">${hunter.biomeLabel.toUpperCase()} • ${hunter.maxHp} CAN / GÜÇ ${hunter.power}</p>
      <h3>${hunter.name} — Canlı Ekosistem Avı</h3>
      <p>${hunter.skillDesc}</p>

      ${buildNicknameBoxHtml(nickError)}

      <div class="overlay-fact">
        <strong>Webplay Özellikleri:</strong> Yeşil halkalı avları yakala, su birikintisinde enerjini 2× hızlı doldur, çalı gölgesinde gizlen ve XP toplayıp <strong>LVL 5</strong>'e kadar güçlen!<br />
        <strong>Bu Turun Düşmanları:</strong> ${game.roundEnemyNames.join(" • ")}
      </div>

      <div class="overlay-actions">
        <button class="btn btn-primary" id="overlay-play-btn">Avı Başlat (${hunter.maxHp} Can • ${ROUND_SECONDS} sn)</button>
      </div>
    `;

    overlayEl.hidden = false;
    bindOverlayNicknameEvents(document.getElementById("overlay-play-btn"));
    if (nickError) {
      const ni = document.getElementById("overlay-nick-input");
      if (ni) ni.focus();
    }
  }

  function selectHunter(hunterId) {
    game.hunterId = hunterId;
    game.phase = "ready";
    renderHunterTabs();
    resetArenaState();
    showReadyOverlay();
  }

  /* ========================================================================
     UI Render Yardımcıları
     ======================================================================== */
  function renderHunterTabs() {
    hunterTabsEl.innerHTML = HUNTERS.map((h) => {
      const t = findCatTheme(h.id);
      return `
      <button
        class="hunter-tab ${h.id === game.hunterId ? "active" : ""}"
        data-hunter-id="${h.id}"
        style="--hunter-accent:${t.accent};--hunter-soft:${t.soft};--hunter-border:${t.border}"
        role="tab"
        aria-selected="${h.id === game.hunterId}"
      >
        <img src="${h.image}" alt="${h.name}" referrerpolicy="no-referrer" />
        <span>
          <strong>${h.name}</strong>
          <small>${h.shortTitle}</small>
        </span>
      </button>
    `;
    }).join("");
  }

  function renderBriefBar() {
    const h = currentHunter();
    hudEnergyLabel.textContent = h.energyLabel;
    if (hudHpLabel) hudHpLabel.textContent = `CAN (${h.name.toUpperCase()})`;
    briefBarEl.innerHTML = `
      <div class="brief-group">
        <span class="brief-label">Avcı:</span>
        <span class="brief-pill skill">${h.skillName} • ${h.maxHp} Can / Güç ${h.power}</span>
      </div>
      <div class="brief-group">
        <span class="brief-label">Avlar:</span>
        <span class="brief-pill prey">${h.preySummary}</span>
      </div>
      <div class="brief-group">
        <span class="brief-label">Düşmanlar &amp; Hasar:</span>
        <span class="brief-pill hazard">${game.roundEnemyNames.join(" • ")}</span>
      </div>
    `;
  }

  function updateHud() {
    const hpShown = Math.ceil(game.health);
    const pct = game.maxHealth > 0 ? Math.round((hpShown / game.maxHealth) * 100) : 0;
    hudHpText.textContent = `${hpShown} / ${game.maxHealth}`;
    hudHpText.classList.toggle("critical", pct <= 35);
    hudHpFill.style.width = `${pct}%`;
    hudHpFill.classList.remove("warn", "critical");
    if (pct <= 35) hudHpFill.classList.add("critical");
    else if (pct <= 65) hudHpFill.classList.add("warn");

    hudScore.textContent = String(game.score);
    hudCatches.textContent = `${game.catches} • x${game.combo}`;
    hudTime.textContent = `${Math.ceil(game.timeLeft)}s`;
    hudEnergyFill.style.width = `${Math.round(game.player.energy)}%`;
    hudEnergyFill.classList.toggle("overheated", game.player.overheated);

    if (clawBtn) {
      const cd = game.player.clawCooldown;
      clawBtn.disabled = game.phase !== "playing" || cd > 0;
      clawBtn.textContent = cd > 0 ? `Pençe (${cd.toFixed(1)}s)` : "Pençe Darbesi (J)";
    }
    if (roarBtn) {
      const rcd = game.player.roarCooldown;
      roarBtn.disabled = game.phase !== "playing" || rcd > 0;
      roarBtn.textContent = rcd > 0 ? `Kükreme (${rcd.toFixed(1)}s)` : "Kükreme (K)";
    }
  }

  /* ========================================================================
     Canlı Ekosistem Fizik & Hayvanlar Arası Saldırı Motoru (60 FPS)
     ======================================================================== */
  function isModalOpen() {
    const catM = document.getElementById("cat-modal");
    const zoomM = document.getElementById("zoom-modal");
    return Boolean((catM && !catM.hidden) || (zoomM && !zoomM.hidden));
  }

  function update(dt) {
    game.elapsed += dt;

    for (const m of game.ambientMotes) {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(game.elapsed * 1.5 + m.phase) * 5) * dt;
      if (m.x > W + 8) m.x = -8;
      if (m.y < -8) m.y = H + 8;
      if (m.y > H + 8) m.y = -8;
    }

    if (game.phase !== "playing" || isModalOpen()) return;

    if (game.hitStop > 0) {
      game.hitStop = Math.max(0, game.hitStop - dt);
      return;
    }

    const hunter = currentHunter();
    const p = game.player;

    game.timeLeft = Math.max(0, game.timeLeft - dt);
    if (game.timeLeft <= 0) {
      updateHud();
      endRound("timeout");
      return;
    }

    if (game.comboTimer > 0) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) game.combo = 1;
    }
    if (game.damageFlash > 0) game.damageFlash = Math.max(0, game.damageFlash - dt * 1.6);
    if (game.levelFlash > 0) game.levelFlash = Math.max(0, game.levelFlash - dt * 1.4);
    if (game.screenShake > 0) game.screenShake = Math.max(0, game.screenShake - dt * 24);
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    if (p.clawCooldown > 0) p.clawCooldown = Math.max(0, p.clawCooldown - dt);
    if (p.clawSlashTimer > 0) p.clawSlashTimer = Math.max(0, p.clawSlashTimer - dt);
    if (p.roarCooldown > 0) p.roarCooldown = Math.max(0, p.roarCooldown - dt);
    if (p.roarWaveTimer > 0) p.roarWaveTimer = Math.max(0, p.roarWaveTimer - dt);

    // Özel nick için yavaş can yenilenmesi (normal oyuncular için orijinal kural korunur)
    if (getScoreMultiplier() > 1 && game.health > 0 && game.health < game.maxHealth && p.invulnTimer <= 0) {
      game.health = Math.min(game.maxHealth, game.health + 6.0 * dt);
    }

    p.inCover = game.coverZones.some((cz) => Math.hypot(p.x - cz.x, p.y - cz.y) < cz.r * 0.9);
    game.inWater = game.pools.some((pl) => {
      const dx = (p.x - pl.x) / (pl.rx + 12);
      const dy = (p.y - pl.y) / (pl.ry + 12);
      return dx * dx + dy * dy <= 1;
    });
    const waterRegenMult = game.inWater ? 2.1 : 1.0;

    let moveX = 0;
    let moveY = 0;
    if (game.keys.KeyW || game.keys.ArrowUp) moveY -= 1;
    if (game.keys.KeyS || game.keys.ArrowDown) moveY += 1;
    if (game.keys.KeyA || game.keys.ArrowLeft) moveX -= 1;
    if (game.keys.KeyD || game.keys.ArrowRight) moveX += 1;

    if (moveX === 0 && moveY === 0 && game.pointer.active) {
      const dx = game.pointer.x - p.x;
      const dy = game.pointer.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        moveX = dx / dist;
        moveY = dy / dist;
      }
    } else if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;
    }

    let speed = effectiveSpeed(hunter);
    p.stealthed = false;

    if (hunter.mechanic === "sprint") {
      const wantsSprint = (game.keys.Space || game.keys.KeyL || p.dashTimer > 0) && !p.overheated;
      if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);

      if (p.overheated) {
        p.overheatTimer -= dt;
        p.energy = Math.min(100, p.energy + dt * 32 * waterRegenMult);
        speed *= 0.74;
        if (p.overheatTimer <= 0) p.overheated = false;
      } else if (wantsSprint && (moveX !== 0 || moveY !== 0)) {
        speed *= hunter.sprintMult;
        p.energy = Math.max(0, p.energy - dt * 35);
        if (Math.random() < 0.45) addParticles(p.x, p.y, "#E6C17A", 1, 55);
        if (p.energy <= 1) {
          p.overheated = true;
          p.overheatTimer = 2.0;
          addPopup(p.x, p.y - 24, "Aşırı Isındı! Soğuyor...", "#FF8B73");
        }
      } else {
        p.energy = Math.min(100, p.energy + dt * 25 * waterRegenMult);
      }
    } else {
      p.energy = Math.min(100, p.energy + dt * (hunter.mechanic === "combo_dash" ? 32 : 24) * waterRegenMult);
      if (hunter.mechanic === "ambush" && p.dashTimer <= 0) {
        const holdingSlow = game.keys.ShiftLeft || game.keys.ShiftRight;
        if (holdingSlow || p.inCover || (moveX === 0 && moveY === 0)) {
          p.stealthed = true;
          if (holdingSlow) speed *= 0.58;
        }
      }
    }

    if (game.inWater && Math.random() < 0.22) {
      addParticles(p.x, p.y, "#7CE0F4", 1, 36);
    }

    if (p.dashTimer > 0 && hunter.mechanic !== "sprint") {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      p.vx = p.dashVx;
      p.vy = p.dashVy;
      if (hunter.mechanic === "pounce" && p.jumpDuration > 0) {
        const progress = 1 - p.dashTimer / p.jumpDuration;
        p.jumpHeight = Math.sin(progress * Math.PI) * 58;
        if (p.dashTimer === 0) {
          p.jumpHeight = 0;
          addParticles(p.x, p.y, "#8CD49F", 10, 95);
        }
      }
    } else {
      p.jumpHeight = 0;
      p.vx = moveX * speed;
      p.vy = moveY * speed;
      if (moveX !== 0 || moveY !== 0) {
        p.angle = lerpAngle(p.angle, Math.atan2(moveY, moveX), dt * 16);
      }
    }

    p.x = Math.max(24, Math.min(W - 24, p.x + p.vx * dt));
    p.y = Math.max(24, Math.min(H - 24, p.y + p.vy * dt));

    const actualSpeed = Math.hypot(p.vx, p.vy);
    if (actualSpeed > 15) {
      const prevStride = p.stridePhase;
      p.stridePhase += dt * (actualSpeed * 0.06);
      if (
        hunter.id !== "sand-cat" &&
        p.jumpHeight < 4 &&
        Math.floor(prevStride / 2.2) !== Math.floor(p.stridePhase / 2.2)
      ) {
        const side = Math.floor(p.stridePhase / 2.2) % 2 === 0 ? 1 : -1;
        const perp = p.angle + Math.PI / 2;
        game.footprints.push({
          x: p.x + Math.cos(perp) * 6 * side,
          y: p.y + Math.sin(perp) * 6 * side,
          angle: p.angle,
          life: 2.3,
          maxLife: 2.3
        });
        if (game.footprints.length > 28) game.footprints.shift();
      }
    }

    // 1. AV HAYVANLARI (Farklı Can, Farklı Ölme Süresi + Düşmanlardan Kaçış)
    for (let i = game.preys.length - 1; i >= 0; i--) {
      const prey = game.preys[i];
      prey.aiTimer -= dt;
      prey.hopPhase += dt * 7;
      prey.sonarPhase += dt * 2.1;
      prey.grappling = false;
      prey.attackedByEnemy = false;
      if (prey.stunTimer > 0) prey.stunTimer = Math.max(0, prey.stunTimer - dt);

      // En yakın tehdidi bul (oyuncu veya saldırgan bir düşman!)
      let nearestThreat = p;
      let threatDist = Math.hypot(prey.x - p.x, prey.y - p.y);
      const stealthFactor = p.stealthed ? 0.36 : p.inCover ? 0.62 : 1.0;
      let fleeThreshold = (prey.skittish ? 200 : 148) * stealthFactor;

      for (const h of game.hazards) {
        const hd = Math.hypot(prey.x - h.x, prey.y - h.y);
        if (hd < threatDist && hd < 140) {
          threatDist = hd;
          nearestThreat = h;
          fleeThreshold = 135;
        }
      }

      if (threatDist < fleeThreshold && threatDist > 1) {
        prey.alertLevel = "fleeing";
        const fleeAngle =
          Math.atan2(prey.y - nearestThreat.y, prey.x - nearestThreat.x) +
          (prey.zigzag ? Math.sin(game.elapsed * 9 + i) * 0.55 : 0);
        prey.vx = Math.cos(fleeAngle) * prey.speed * (prey.flying ? 1.08 : 1.15);
        prey.vy = Math.sin(fleeAngle) * prey.speed * (prey.flying ? 1.08 : 1.15);
      } else if (threatDist < fleeThreshold * 1.45) {
        prey.alertLevel = "alert";
        prey.vx *= 0.92;
        prey.vy *= 0.92;
      } else {
        prey.alertLevel = "calm";
        if (prey.aiTimer <= 0) {
          prey.aiTimer = 0.8 + Math.random() * 1.5;
          const wanderAngle = Math.random() * Math.PI * 2;
          prey.vx = Math.cos(wanderAngle) * prey.speed * 0.45;
          prey.vy = Math.sin(wanderAngle) * prey.speed * 0.45;
        }
      }

      const hopMult = prey.hop ? (Math.sin(prey.hopPhase) > 0.25 ? 1.35 : 0.35) : 1;
      prey.x += prey.vx * dt * hopMult;
      prey.y += prey.vy * dt * hopMult;

      if (prey.x < 26 || prey.x > W - 26) {
        prey.vx *= -1;
        prey.x = Math.max(26, Math.min(W - 26, prey.x));
      }
      if (prey.y < 26 || prey.y > H - 26) {
        prey.vy *= -1;
        prey.y = Math.max(26, Math.min(H - 26, prey.y));
      }
      if (Math.hypot(prey.vx, prey.vy) > 6) prey.angle = Math.atan2(prey.vy, prey.vx);

      // Oyuncunun avla boğuşması
      const distPlayer = Math.hypot(prey.x - p.x, prey.y - p.y);
      const catchRadius = hunter.radius + prey.radius + (p.dashTimer > 0 ? 14 : 7);

      if (distPlayer < catchRadius) {
        if (prey.flying && p.jumpHeight < 12) continue;

        if (prey.venomous && p.dashTimer <= 0 && prey.stunTimer <= 0) {
          applyPlayerDamage("Boynuzlu Engerek", "viper", prey.biteDamage || 38, prey.x, prey.y);
          if (game.phase !== "playing") return;
          continue;
        }

        if (p.dashTimer > 0 && prey.stunTimer <= 0) {
          prey.stunTimer = 0.75;
          prey.hp -= effectivePower(hunter) * (hunter.mechanic === "ambush" ? 0.85 : 0.55);
          addParticles(prey.x, prey.y, "#E0843F", 7, 110);
          sfx.playBite();
        }

        prey.grappling = true;
        prey.vx *= 0.34;
        prey.vy *= 0.34;
        prey.hp -= effectivePower(hunter) * (p.dashTimer > 0 ? 1.5 : 1.0) * dt;

        prey.biteTick -= dt;
        if (prey.biteTick <= 0) {
          prey.biteTick = 0.28;
          addParticles(prey.x, prey.y, prey.color, 4, 85);
          sfx.playBite();
        }

        if (prey.hp <= 0) {
          completePreyKill(prey, i, hunter, hunter.mechanic === "ambush" && p.dashTimer > 0);
        }
      } else if (prey.hp < prey.maxHp) {
        prey.hp = Math.min(prey.maxHp, prey.hp + dt * 2.5);
      }
    }

    // 1.5 TAZE AV / LEŞ KORUMA VE BESLENME (Oyuncu avını yiyip can yeniler; düşmanlar gelip çalıp yiyebilir!)
    for (let ci = game.carcasses.length - 1; ci >= 0; ci--) {
      const c = game.carcasses[ci];
      c.life -= dt;
      c.eatenByEnemy = null;

      // Oyuncu avının yanındaysa hızla beslenir ve can kazanır
      const pDist = Math.hypot(p.x - c.x, p.y - c.y);
      if (pDist < hunter.radius + c.radius + 14) {
        c.meat -= dt * 48;
        if (Math.random() < 0.16) addParticles(c.x, c.y, "#E0843F", 1, 55);
        if (c.meat <= 0) {
          const healAmt = getScoreMultiplier() > 1 ? 25 : 14;
          const heal = Math.round(Math.min(game.maxHealth - game.health, healAmt));
          game.health = Math.min(game.maxHealth, game.health + healAmt);
          game.score += c.bonusPoints;
          addPopup(c.x, c.y - 18, heal > 0 ? `BESLENDİN! +${c.bonusPoints} • +${heal} CAN` : `AV KORUNDU! +${c.bonusPoints}`, "#9CE8B6");
          sfx.playCatch();
          gainXp(26, c.x, c.y);
          game.carcasses.splice(ci, 1);
          continue;
        }
      }

      if (c.life <= 0) {
        game.carcasses.splice(ci, 1);
      }
    }

    // 2. DÜŞMANLAR: AV ÇALMA + BÖLGE KORUMASI + DÜŞMAN↔DÜŞMAN ÇATIŞMASI + SERSEMLEME/KAÇIŞ
    for (let idx = game.hazards.length - 1; idx >= 0; idx--) {
      const haz = game.hazards[idx];
      haz.phase += dt * 4.2;
      haz.stateTimer -= dt;
      haz.fightingRival = false;
      haz.eatingCarcass = false;
      if (haz.hitFlash > 0) haz.hitFlash = Math.max(0, haz.hitFlash - dt * 3);
      if (haz.clashTick > 0) haz.clashTick = Math.max(0, haz.clashTick - dt);
      if (haz.stunTimer > 0) haz.stunTimer = Math.max(0, haz.stunTimer - dt);
      if (haz.fleeTimer > 0) haz.fleeTimer = Math.max(0, haz.fleeTimer - dt);

      // Pençe darbesiyle sersemlediyse kısa süre duraklar
      if (haz.stunTimer > 0) {
        haz.vx *= 0.88;
        haz.vy *= 0.88;
        haz.x = Math.max(34, Math.min(W - 34, haz.x + haz.vx * dt));
        haz.y = Math.max(34, Math.min(H - 34, haz.y + haz.vy * dt));
        continue;
      }

      // Kükremeyle korktuysa oyuncudan uzaklaşır!
      if (haz.fleeTimer > 0) {
        const away = Math.atan2(haz.y - p.y, haz.x - p.x);
        haz.vx = Math.cos(away) * haz.speed * 1.45;
        haz.vy = Math.sin(away) * haz.speed * 1.45;
        haz.angle = away;
        haz.x = Math.max(34, Math.min(W - 34, haz.x + haz.vx * dt));
        haz.y = Math.max(34, Math.min(H - 34, haz.y + haz.vy * dt));
        continue;
      }

      const playerDistFromHome = Math.hypot(p.x - haz.homeX, p.y - haz.homeY);
      const effectiveZoneR = haz.territoryRadius * (p.stealthed ? 0.62 : p.inCover ? 0.8 : 1.0);
      const leashR = haz.territoryRadius * 1.48;

      // Öncelikli hedef seçimi: 1) Taze av kokusu (bizim avımızı çalmaya koşar!)  2) Bölgeye giren oyuncu  3) Rakip düşman  4) Canlı av
      let target = null;
      let targetKind = "none"; // "carcass" | "player" | "enemy" | "prey"

      // Leşçil ve etçil düşmanlar (buffalo hariç!) bizim taze avımızın kokusunu alıp yemeğe koşar!
      if (haz.kind !== "buffalo" && game.carcasses.length > 0) {
        let bestCarc = null;
        let bestCarcDist = haz.scavenger || haz.kind === "hyena" || haz.kind === "jackal" || haz.kind === "wild_dog" ? 420 : 280;
        for (const c of game.carcasses) {
          const cd = Math.hypot(c.x - haz.x, c.y - haz.y);
          if (cd < bestCarcDist) {
            bestCarcDist = cd;
            bestCarc = c;
          }
        }
        if (bestCarc) {
          target = bestCarc;
          targetKind = "carcass";
        }
      }

      if (!target && (playerDistFromHome <= effectiveZoneR || (haz.intruderInZone && playerDistFromHome <= leashR))) {
        target = p;
        targetKind = "player";
      } else if (!target) {
        let closestRival = null;
        let closestRivalDist = 185;
        for (const other of game.hazards) {
          if (other === haz) continue;
          const rd = Math.hypot(other.x - haz.x, other.y - haz.y);
          if (rd < closestRivalDist) {
            closestRivalDist = rd;
            closestRival = other;
          }
        }
        if (closestRival) {
          target = closestRival;
          targetKind = "enemy";
          haz.fightingRival = true;
        } else {
          for (const pr of game.preys) {
            if (!pr.flying && Math.hypot(pr.x - haz.homeX, pr.y - haz.homeY) < haz.territoryRadius * 1.1) {
              target = pr;
              targetKind = "prey";
              break;
            }
          }
        }
      }

      const wasIntruder = haz.intruderInZone;
      haz.intruderInZone = targetKind === "player";
      if (targetKind === "player" && !wasIntruder) {
        addPopup(haz.homeX, haz.homeY - haz.territoryRadius + 18, `⚠ ${haz.name.toUpperCase()} BÖLGESİNE GİRDİN!`, "#FF6257");
        sfx.playAggro(haz.kind);
      }

      const tx = target ? target.x : haz.homeX;
      const ty = target ? target.y : haz.homeY;
      const dx = tx - haz.x;
      const dy = ty - haz.y;
      const distToTarget = Math.hypot(dx, dy) || 1;
      const distFromHome = Math.hypot(haz.x - haz.homeX, haz.y - haz.homeY);

      if (!target) {
        haz.aiState = "patrol";
        if (haz.style === "swooper") haz.altitude = Math.min(46, haz.altitude + dt * 50);

        if (distFromHome > haz.territoryRadius * 0.78) {
          const backAng = Math.atan2(haz.homeY - haz.y, haz.homeX - haz.x);
          haz.vx += (Math.cos(backAng) * haz.speed * 0.85 - haz.vx) * dt * 2.4;
          haz.vy += (Math.sin(backAng) * haz.speed * 0.85 - haz.vy) * dt * 2.4;
        } else if (haz.stateTimer <= 0) {
          haz.stateTimer = 1.1 + Math.random() * 1.4;
          const wander = Math.random() * Math.PI * 2;
          haz.vx = Math.cos(wander) * haz.speed * 0.62;
          haz.vy = Math.sin(wander) * haz.speed * 0.62;
        }
      } else if (
        haz.style === "charger" ||
        haz.style === "stampede" ||
        haz.style === "ambusher" ||
        haz.style === "swooper"
      ) {
        if (haz.aiState === "patrol") {
          haz.aiState = "telegraph";
          haz.stateTimer = haz.style === "swooper" ? 0.6 : 0.48;
          haz.targetX = tx;
          haz.targetY = ty;
          haz.angle = Math.atan2(dy, dx);
          haz.vx *= 0.2;
          haz.vy *= 0.2;
        } else if (haz.aiState === "telegraph") {
          haz.vx *= 0.85;
          haz.vy *= 0.85;
          haz.angle = Math.atan2(dy, dx);
          haz.targetX = tx;
          haz.targetY = ty;
          if (haz.stateTimer <= 0) {
            haz.aiState = "attack";
            haz.stateTimer = haz.style === "stampede" ? 0.72 : 0.56;
            const a = Math.atan2(haz.targetY - haz.y, haz.targetX - haz.x);
            haz.vx = Math.cos(a) * haz.attackSpeed;
            haz.vy = Math.sin(a) * haz.attackSpeed;
          }
        } else if (haz.aiState === "attack") {
          if (haz.style === "swooper") haz.altitude = Math.max(0, haz.stateTimer * 85);
          if (haz.stateTimer <= 0) {
            haz.aiState = "recover";
            haz.stateTimer = 0.7;
            haz.vx *= 0.35;
            haz.vy *= 0.35;
          }
        } else {
          if (haz.style === "swooper") haz.altitude = Math.min(46, haz.altitude + dt * 65);
          haz.vx *= 0.92;
          haz.vy *= 0.92;
          if (haz.stateTimer <= 0) {
            haz.aiState = "patrol";
            haz.stateTimer = 0.45;
          }
        }
      } else {
        haz.aiState = "attack";
        let aimAngle = Math.atan2(dy, dx);
        if (haz.style === "flanker") aimAngle += Math.sin(game.elapsed * 2.5 + haz.phase) * 0.4;
        if (haz.style === "serpent") aimAngle += Math.sin(game.elapsed * 7 + haz.phase) * 0.3;
        const chaseSpd = distToTarget < 105 ? haz.attackSpeed * 0.78 : haz.speed * 1.1;
        haz.vx += (Math.cos(aimAngle) * chaseSpd - haz.vx) * dt * 2.8;
        haz.vy += (Math.sin(aimAngle) * chaseSpd - haz.vy) * dt * 2.8;
      }

      haz.x += haz.vx * dt;
      haz.y += haz.vy * dt;

      if (haz.x < 34 || haz.x > W - 34) {
        haz.vx *= -1;
        haz.x = Math.max(34, Math.min(W - 34, haz.x));
      }
      if (haz.y < 34 || haz.y > H - 34) {
        haz.vy *= -1;
        haz.y = Math.max(34, Math.min(H - 34, haz.y));
      }
      if (Math.hypot(haz.vx, haz.vy) > 10 && haz.aiState !== "telegraph") {
        haz.angle = Math.atan2(haz.vy, haz.vx);
      }

      // 0) DÜŞMAN BİZİM AVIMIZI ÇALIP YİYOR!
      if (targetKind === "carcass" && target && distToTarget < haz.radius + target.radius + 14) {
        if (haz.flyingHazard) haz.altitude = Math.max(0, haz.altitude - dt * 120);
        haz.vx *= 0.35;
        haz.vy *= 0.35;
        haz.eatingCarcass = true;
        target.eatenByEnemy = haz.name;
        target.meat -= dt * 32;
        if (haz.clashTick <= 0) {
          haz.clashTick = 0.55;
          addParticles(target.x, target.y, "#D96236", 4, 80);
          addPopup(target.x, target.y - 24, `⚠ ${haz.name.toUpperCase()} AVINI YİYOR! (J / K ile kov!)`, "#FF8B73");
          sfx.playBite();
        }
        if (target.meat <= 0) {
          const cIdx = game.carcasses.indexOf(target);
          if (cIdx !== -1) {
            haz.hp = Math.min(haz.maxHp, haz.hp + 30);
            addPopup(target.x, target.y - 20, `✖ ${haz.name} AVINI ÇALIP YEDİ!`, "#FF6257");
            game.carcasses.splice(cIdx, 1);
          }
        }
      }

      // A) DÜŞMAN → AV HAYVANI SALDIRISI (Farklı cana göre öldürme süresi değişir!)
      if (targetKind === "prey" && target && distToTarget < haz.radius + target.radius + 8) {
        target.attackedByEnemy = true;
        target.vx *= 0.4;
        target.vy *= 0.4;
        target.hp -= haz.animalDps * dt;
        if (haz.clashTick <= 0) {
          haz.clashTick = 0.4;
          addParticles(target.x, target.y, target.color, 5, 90);
          sfx.playClash();
        }
        if (target.hp <= 0) {
          const pIdx = game.preys.indexOf(target);
          if (pIdx !== -1) {
            game.ecosystemKills += 1;
            addPopup(target.x, target.y - 16, `⚔ ${haz.name}, ${target.name} avladı!`, "#FFA97A");
            spawnDyingEntity(target, false);
            game.preys.splice(pIdx, 1);
            game.preys.push(spawnPrey(hunter));
          }
        }
      }

      // B) DÜŞMAN ↔ DÜŞMAN ÇATIŞMASI (Farklı yırtıcılar birbirine saldırıp öldürebilir!)
      if (targetKind === "enemy" && target && distToTarget < haz.radius + target.radius + 6) {
        target.hp -= haz.animalDps * dt;
        target.hitFlash = 0.25;
        if (haz.clashTick <= 0) {
          haz.clashTick = 0.48;
          addParticles((haz.x + target.x) / 2, (haz.y + target.y) / 2, "#E0843F", 6, 115);
          addPopup((haz.x + target.x) / 2, Math.min(haz.y, target.y) - 24, `⚔ ${haz.name} ↔ ${target.name}`, "#E0843F");
          sfx.playClash();
        }
      }

      // C) OYUNCU ↔ DÜŞMAN ETKİLEŞİMİ (Oyuncu atılımla zayıf düşmana vurabilir; aksi halde düşman kendi hasarını vurur!)
      const distPlayer = Math.hypot(p.x - haz.x, p.y - haz.y);
      const eagleStrikes = !haz.flyingHazard || haz.altitude < 16;
      const jumpedOverGround = !haz.flyingHazard && p.jumpHeight > 22;

      if (eagleStrikes && !jumpedOverGround && distPlayer < hunter.radius + haz.radius - 3) {
        // Oyuncu atılım (Space) halindeyse düşmana güçlü darbe vurur ve geri iter!
        if (p.dashTimer > 0 && haz.hitFlash <= 0) {
          const counterDmg = Math.round(effectivePower(hunter) * 1.15);
          haz.hp -= counterDmg;
          haz.hitFlash = 0.38;
          haz.stunTimer = 0.45;
          game.hitStop = 0.025;
          const kAng = Math.atan2(haz.y - p.y, haz.x - p.x);
          haz.x = Math.max(34, Math.min(W - 34, haz.x + Math.cos(kAng) * 42));
          haz.y = Math.max(34, Math.min(H - 34, haz.y + Math.sin(kAng) * 42));
          addParticles(haz.x, haz.y, "#E0843F", 10, 140);
          addPopup(haz.x, haz.y - 24, `ATILIM DARBESİ! -${counterDmg}`, "#E0843F");
          sfx.playBite();
        } else if (haz.fleeTimer <= 0 && haz.stunTimer <= 0) {
          applyPlayerDamage(haz.name, haz.kind, haz.damageToPlayer, haz.x, haz.y);
          if (game.phase !== "playing") return;
        }
      }
    }

    // Ölen düşmanları temizle (kendi deathDuration süresiyle düşer + yerine yeni rastgele Afrika düşmanı gelir!)
    for (let idx = game.hazards.length - 1; idx >= 0; idx--) {
      const h = game.hazards[idx];
      if (h.hp <= 0) {
        game.ecosystemKills += 1;
        const rivalPts = 220 * getScoreMultiplier();
        const rivalHeal = getScoreMultiplier() > 1 ? 25 : 15;
        game.score += rivalPts;
        game.health = Math.min(game.maxHealth, game.health + rivalHeal);
        addPopup(h.x, h.y - 20, `★ ${h.name} ALT EDİLDİ! +${rivalPts} • +${rivalHeal} CAN`, "#9CE8B6");
        addParticles(h.x, h.y, "#FF6257", 18, 160);
        spawnDyingEntity(h, true);
        sfx.playAggro(h.kind);
        gainXp(70, h.x, h.y);
        game.hazards.splice(idx, 1);

        // Yerine taze bir farklı düşman spawn et
        const existing = new Set(game.hazards.map((x) => x.kind));
        const pool = Object.keys(ENEMY_ROSTER).filter((k) => !existing.has(k));
        const nextKind = pool[Math.floor(Math.random() * pool.length)] || "hyena";
        const replacement = createEnemy(nextKind, idx);
        game.hazards.push(replacement);
        game.roundEnemyNames = game.hazards.map((x) => `${x.name} (-${x.damageToPlayer})`);
        renderBriefBar();
      }
    }

    // Farklı ölme süresine sahip çökme animasyonları, pati izleri, parçacıklar
    for (let i = game.dyingEntities.length - 1; i >= 0; i--) {
      game.dyingEntities[i].timeLeft -= dt;
      if (game.dyingEntities[i].timeLeft <= 0) game.dyingEntities.splice(i, 1);
    }
    for (let i = game.footprints.length - 1; i >= 0; i--) {
      game.footprints[i].life -= dt;
      if (game.footprints[i].life <= 0) game.footprints.splice(i, 1);
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) game.particles.splice(i, 1);
    }
    for (let i = game.popups.length - 1; i >= 0; i--) {
      const pop = game.popups[i];
      pop.y -= 34 * dt;
      pop.life -= dt;
      if (pop.life <= 0) game.popups.splice(i, 1);
    }

    updateHud();
  }

  /* ========================================================================
     2D Gerçekçi Çizim Motoru
     ======================================================================== */
  function drawEntityTag(x, y, text, color = "#F5EFE6", isWarning = false) {
    ctx.save();
    ctx.font = isWarning
      ? "700 10px 'Source Sans 3', sans-serif"
      : "600 10px 'Source Sans 3', sans-serif";
    const w = ctx.measureText(text).width + 12;
    const h = 16;
    ctx.fillStyle = isWarning ? "rgba(78, 16, 12, 0.84)" : "rgba(10, 10, 10, 0.72)";
    ctx.fillRect(x - w / 2, y - h + 3, w, h);
    if (isWarning) {
      ctx.fillStyle = "#D9352B";
      ctx.fillRect(x - w / 2, y - h + 3, 2.5, h);
    }
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.fillText(text, x, y - 1);
    ctx.restore();
  }

  function drawBiomeDynamic(hunter) {
    ctx.drawImage(terrainCanvas, 0, 0);

    for (const pl of game.pools) {
      const ripple = 0.65 + Math.sin(game.elapsed * 2 + pl.x) * 0.2;
      ctx.strokeStyle = `rgba(180, 225, 235, ${0.14 * ripple})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(pl.x, pl.y, pl.rx * 0.72, pl.ry * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const b = hunter.biome;
    const grassColor =
      b === "wetland"
        ? "rgba(102, 168, 108, 0.34)"
        : b === "desert"
          ? "rgba(218, 184, 122, 0.25)"
          : b === "savanna"
            ? "rgba(218, 178, 96, 0.3)"
            : "rgba(145, 148, 130, 0.2)";
    ctx.strokeStyle = grassColor;
    ctx.lineWidth = 1.8;
    for (const g of game.grassTufts) {
      const sway = Math.sin(game.elapsed * 2.2 + g.phase) * 3.2;
      ctx.beginPath();
      for (let k = 0; k < g.blades; k++) {
        const ox = (k - 1) * 4;
        ctx.moveTo(g.x + ox, g.y);
        ctx.quadraticCurveTo(
          g.x + ox + sway * 0.7,
          g.y - g.size * 0.55,
          g.x + ox + sway * 1.3 + (k - 1) * 2,
          g.y - g.size * (0.85 + (k % 2) * 0.2)
        );
      }
      ctx.stroke();
    }
  }

  function drawEnemyTerritories() {
    for (const haz of game.hazards) {
      ctx.save();
      const alert = haz.intruderInZone || haz.fightingRival;
      const pulse = alert ? 0.14 + Math.sin(game.elapsed * 8) * 0.06 : 0.045;

      ctx.fillStyle = alert ? `rgba(217, 53, 43, ${pulse})` : "rgba(217, 53, 43, 0.045)";
      ctx.beginPath();
      ctx.arc(haz.homeX, haz.homeY, haz.territoryRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = alert ? "rgba(255, 98, 87, 0.85)" : "rgba(255, 197, 183, 0.26)";
      ctx.lineWidth = alert ? 2.2 : 1.3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(haz.homeX, haz.homeY, haz.territoryRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = alert ? "#FF8B73" : "rgba(255, 220, 210, 0.45)";
      ctx.font = "700 9px 'Source Sans 3', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        haz.intruderInZone
          ? `⚠ ${haz.name.toUpperCase()} BÖLGESİ — SALDIRI!`
          : haz.fightingRival
            ? `⚔ ${haz.name.toUpperCase()} — ÇATIŞMA!`
            : `${haz.name.toUpperCase()} BÖLGESİ (-${haz.damageToPlayer} CAN)`,
        haz.homeX,
        haz.homeY + haz.territoryRadius - 8
      );
      ctx.restore();
    }
  }

  function drawDyingEntities() {
    for (const d of game.dyingEntities) {
      const ratio = Math.max(0, d.timeLeft / d.maxDuration);
      ctx.save();
      ctx.globalAlpha = ratio * 0.78;
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle + (1 - ratio) * 0.6);
      ctx.scale(1, 0.6 + ratio * 0.4);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, d.radius * 1.1, d.radius * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFootprints() {
    for (const fp of game.footprints) {
      const alpha = Math.max(0, (fp.life / fp.maxLife) * 0.3);
      ctx.save();
      ctx.translate(fp.x, fp.y);
      ctx.rotate(fp.angle);
      ctx.fillStyle = `rgba(10, 8, 5, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(-1.5, 0, 2.6, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(2.2, -2, 1.1, 0, Math.PI * 2);
      ctx.arc(2.8, 0, 1.1, 0, Math.PI * 2);
      ctx.arc(2.2, 2, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPrey(prey) {
    ctx.save();
    ctx.translate(prey.x, prey.y);

    // Webplay Av Halkası (Mope.io tarzı: Yakın/vurulabilir avlar parlak zümrüt yeşil parlar!)
    const distToP = Math.hypot(prey.x - game.player.x, prey.y - game.player.y);
    const inStrikeZone = distToP < currentHunter().radius + prey.radius + 64;
    if (!prey.venomous) {
      ctx.strokeStyle = prey.grappling
        ? "rgba(255, 198, 92, 0.9)"
        : inStrikeZone
          ? "rgba(92, 245, 155, 0.72)"
          : "rgba(92, 245, 155, 0.28)";
      ctx.lineWidth = inStrikeZone || prey.grappling ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, prey.radius + 6 + (inStrikeZone ? Math.sin(game.elapsed * 8) * 1.5 : 0), 0, Math.PI * 2);
      ctx.stroke();
    }

    if (prey.hiddenSonar) {
      const r = 14 + ((prey.sonarPhase * 22) % 34);
      const alpha = Math.max(0, 0.65 - ((prey.sonarPhase * 22) % 34) / 52);
      ctx.strokeStyle = `rgba(224, 132, 63, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (prey.venomous) {
      ctx.strokeStyle = "rgba(217, 53, 43, 0.55)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, prey.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    ctx.beginPath();
    ctx.ellipse(0, prey.flying ? 20 : 7, prey.radius * 1.05, prey.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(prey.angle);
    const gait = Math.sin(game.elapsed * (prey.alertLevel === "fleeing" ? 18 : 9) + prey.hopPhase);

    if (prey.flying) {
      const wing = Math.sin(game.elapsed * 18 + prey.hopPhase) * 14;
      ctx.fillStyle = "#8C6D32";
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(-18, -5);
      ctx.lineTo(-16, 0);
      ctx.lineTo(-18, 5);
      ctx.closePath();
      ctx.fill();
      for (const sign of [-1, 1]) {
        ctx.fillStyle = "#D4AE54";
        ctx.beginPath();
        ctx.moveTo(4, sign * 3);
        ctx.quadraticCurveTo(0, sign * (17 - wing * 0.45), -11, sign * (15 - wing * 0.35));
        ctx.quadraticCurveTo(-8, sign * 6, -4, sign * 3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#E8C563";
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(10, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E07A2E";
      ctx.beginPath();
      ctx.moveTo(13.5, -1.6);
      ctx.lineTo(19, 0);
      ctx.lineTo(13.5, 1.6);
      ctx.closePath();
      ctx.fill();
    } else if (prey.venomous) {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        pts.push({ x: -20 + i * 3.5, y: Math.sin(i * 0.65 - game.elapsed * 11) * (5.5 - i * 0.25) });
      }
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.strokeStyle = i % 2 === 0 ? "#CFA86E" : "#9E7743";
        ctx.lineWidth = 2.2 + Math.sin((i / (pts.length - 1)) * Math.PI) * 5.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      const head = pts[pts.length - 1];
      ctx.fillStyle = "#B68C52";
      ctx.beginPath();
      ctx.moveTo(head.x + 9, head.y);
      ctx.lineTo(head.x - 1, head.y - 5.5);
      ctx.lineTo(head.x - 3, head.y);
      ctx.lineTo(head.x - 1, head.y + 5.5);
      ctx.closePath();
      ctx.fill();
    } else if (prey.kind === "zebra") {
      const r = prey.radius;
      ctx.fillStyle = "#F0EDE6";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.08, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1B1917";
      ctx.lineWidth = 2.4;
      for (const sx of [-r * 0.65, -r * 0.28, r * 0.08, r * 0.44]) {
        ctx.beginPath();
        ctx.moveTo(sx, -r * 0.52);
        ctx.lineTo(sx - 2, r * 0.52);
        ctx.stroke();
      }
      ctx.fillStyle = "#F0EDE6";
      ctx.beginPath();
      ctx.ellipse(r * 0.95, 0, r * 0.48, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1B1917";
      ctx.beginPath();
      ctx.ellipse(r * 1.28, 0, r * 0.18, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (prey.kind === "ostrich") {
      const r = prey.radius;
      ctx.fillStyle = "#24211F";
      ctx.beginPath();
      ctx.ellipse(-2, 0, r * 0.9, r * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F5F1E8";
      ctx.beginPath();
      ctx.ellipse(-r * 0.85, 0, r * 0.38, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#D8B39C";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.4, 0);
      ctx.lineTo(r * 1.25, gait * 2);
      ctx.stroke();
      ctx.fillStyle = "#D8B39C";
      ctx.beginPath();
      ctx.arc(r * 1.32, gait * 2, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (prey.kind === "guineafowl") {
      const r = prey.radius;
      ctx.fillStyle = "#313842";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E8EEF2";
      for (const [dx, dy] of [[-4, -3], [1, 3], [4, -2], [-2, 4], [0, 0]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#C94E3A";
      ctx.beginPath();
      ctx.arc(r * 0.9, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (prey.kind === "meerkat" || prey.kind === "hyrax") {
      const r = prey.radius;
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.02, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.78, 0, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      if (prey.kind === "meerkat") {
        ctx.fillStyle = "#2E241C";
        ctx.beginPath();
        ctx.arc(r * 0.92, -2.6, 1.8, 0, Math.PI * 2);
        ctx.arc(r * 0.92, 2.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (prey.kind === "gazelle" || prey.kind === "impala" || prey.kind === "wildebeest") {
      const isGnu = prey.kind === "wildebeest";
      const r = prey.radius;
      const legStride = gait * 6;
      ctx.strokeStyle = isGnu ? "#3A312A" : "#8F5A2B";
      ctx.lineWidth = isGnu ? 3.2 : 2.3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -r * 0.35);
      ctx.lineTo(r * 0.45 + legStride, -r * 0.85);
      ctx.moveTo(r * 0.45, r * 0.35);
      ctx.lineTo(r * 0.45 - legStride, r * 0.85);
      ctx.moveTo(-r * 0.55, -r * 0.35);
      ctx.lineTo(-r * 0.55 - legStride, -r * 0.85);
      ctx.moveTo(-r * 0.55, r * 0.35);
      ctx.lineTo(-r * 0.55 + legStride, r * 0.85);
      ctx.stroke();

      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!isGnu) {
        ctx.fillStyle = "#F5EDE0";
        ctx.beginPath();
        ctx.ellipse(-r * 0.82, 0, r * 0.28, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (prey.kind === "gazelle") {
        ctx.strokeStyle = "#1C1611";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, -r * 0.44);
        ctx.lineTo(r * 0.45, -r * 0.42);
        ctx.moveTo(-r * 0.5, r * 0.44);
        ctx.lineTo(r * 0.45, r * 0.42);
        ctx.stroke();
      }
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(r, 0, r * 0.46, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#261E18";
      ctx.lineWidth = isGnu ? 2.4 : 1.9;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, -2.5);
      ctx.quadraticCurveTo(r * 0.35, -12, isGnu ? r * 0.65 : -r * 0.1, -9.5);
      ctx.moveTo(r * 0.85, 2.5);
      ctx.quadraticCurveTo(r * 0.35, 12, isGnu ? r * 0.65 : -r * 0.1, 9.5);
      ctx.stroke();
    } else if (prey.kind === "warthog" || prey.kind === "baboon") {
      const isHog = prey.kind === "warthog";
      const r = prey.radius;
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.92, 0, r * 0.52, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      if (isHog) {
        ctx.strokeStyle = "#FAF3E6";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(r * 1.15, -4);
        ctx.quadraticCurveTo(r * 1.45, -10, r * 1.15, -11);
        ctx.moveTo(r * 1.15, 4);
        ctx.quadraticCurveTo(r * 1.45, 10, r * 1.15, 11);
        ctx.stroke();
      }
    } else if (prey.kind === "hare" || prey.kind === "jerboa") {
      const r = prey.radius;
      if (prey.kind === "jerboa") {
        ctx.strokeStyle = "#C7A26F";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.85, 0);
        ctx.quadraticCurveTo(-r * 1.8, gait * 5, -r * 2.5, gait * 3);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#FAF4E8";
        ctx.beginPath();
        ctx.arc(-r, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.96, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.78, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.42, -r * 0.52, 8, 2.5, -0.45, 0, Math.PI * 2);
      ctx.ellipse(r * 0.42, r * 0.52, 8, 2.5, 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (prey.kind === "lizard" || prey.kind === "gecko") {
      const r = prey.radius;
      const wriggle = Math.sin(game.elapsed * 14 + prey.hopPhase) * 3.5;
      ctx.strokeStyle = prey.color;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.8, 0);
      ctx.quadraticCurveTo(-r * 1.7, wriggle, -r * 2.5, -wriggle * 0.7);
      ctx.stroke();
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r, 0, r * 0.45, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (prey.kind === "frog") {
      const r = prey.radius;
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F2D26B";
      ctx.beginPath();
      ctx.arc(r * 0.65, -4, 2.3, 0, Math.PI * 2);
      ctx.arc(r * 0.65, 4, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const r = prey.radius;
      ctx.strokeStyle = "#B58D78";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, 0);
      ctx.quadraticCurveTo(-r * 1.6, gait * 4, -r * 2.1, -gait * 2);
      ctx.stroke();
      ctx.fillStyle = prey.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.78, 0, r * 0.5, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Av can/boğuşma barı (farklı avların farklı canı ve ölme süresi görünür!)
    if (prey.hp < prey.maxHp || prey.grappling || prey.attackedByEnemy) {
      const pct = Math.max(0, prey.hp / prey.maxHp);
      const bw = 48;
      const bx = prey.x - bw / 2;
      const by = prey.y - prey.radius - (prey.flying ? 26 : 21);
      ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
      ctx.fillStyle = pct < 0.35 ? "#D9352B" : "#E0843F";
      ctx.fillRect(bx, by, bw * pct, 5);
    }

    const mark = prey.grappling || prey.attackedByEnemy ? "⚔ " : prey.alertLevel === "fleeing" ? "! " : prey.alertLevel === "alert" ? "? " : "";
    drawEntityTag(
      prey.x,
      prey.y - prey.radius - (prey.flying ? 14 : 9),
      `${mark}${prey.name} (${Math.ceil(prey.hp)} HP)`,
      prey.grappling ? "#E0843F" : prey.attackedByEnemy ? "#FFA97A" : "#F5EFE6"
    );
  }

  function drawEnemy(haz) {
    ctx.save();
    ctx.translate(haz.x, haz.y);

    if (haz.aiState === "telegraph") {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 76, 64, 0.85)";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(haz.angle) * 115, Math.sin(haz.angle) * 115);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(0, 0, haz.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle =
        haz.aiState === "attack" ? "rgba(255, 92, 80, 0.62)" : "rgba(217, 53, 43, 0.28)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, haz.radius + 6 + Math.sin(haz.phase) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    const r = haz.radius;
    const stride = Math.sin(game.elapsed * (haz.aiState === "attack" ? 15 : 8) + haz.phase) * 5.5;
    const shadowScale = haz.flyingHazard ? Math.max(0.55, 1.15 - haz.altitude / 75) : 1;
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.beginPath();
    ctx.ellipse(0, haz.flyingHazard ? 14 : 6, r * 1.15 * shadowScale, r * 0.6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (haz.flyingHazard) ctx.translate(0, -haz.altitude);
    if (haz.hitFlash > 0) ctx.globalAlpha = 0.72;
    ctx.rotate(haz.angle);

    if (haz.kind === "eagle" || haz.kind === "vulture") {
      const flap = Math.sin(game.elapsed * 11 + haz.phase) * 10;
      for (const s of [-1, 1]) {
        ctx.fillStyle = "#46382C";
        ctx.beginPath();
        ctx.moveTo(6, s * 4);
        ctx.quadraticCurveTo(2, s * (32 - flap * 0.5), -14, s * (28 - flap * 0.4));
        ctx.quadraticCurveTo(-12, s * 10, -8, s * 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#5E4C3C";
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E6D5B8";
      ctx.beginPath();
      ctx.arc(13, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E0843F";
      ctx.beginPath();
      ctx.moveTo(17, -2.5);
      ctx.lineTo(24, 0);
      ctx.lineTo(17, 2.5);
      ctx.closePath();
      ctx.fill();
    } else if (haz.kind === "mamba" || haz.kind === "python") {
      const isPython = haz.kind === "python";
      const segs = isPython ? 13 : 12;
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        pts.push({
          x: -26 + i * (isPython ? 3.8 : 4.2),
          y: Math.sin(i * 0.6 - game.elapsed * (isPython ? 6 : 13)) * (isPython ? 7.5 : 5.5)
        });
      }
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.strokeStyle = isPython ? (i % 2 === 0 ? "#85714E" : "#3E3220") : i % 2 === 0 ? "#4B5248" : "#343A32";
        ctx.lineWidth = (isPython ? 5 : 2.6) + Math.sin((i / segs) * Math.PI) * (isPython ? 6.5 : 3.4);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      const hd = pts[pts.length - 1];
      ctx.fillStyle = isPython ? "#6B583A" : "#2D322B";
      ctx.beginPath();
      ctx.ellipse(hd.x + 4, hd.y, isPython ? 7 : 6.5, isPython ? 5.2 : 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (haz.kind === "buffalo") {
      ctx.fillStyle = "#2E2925";
      ctx.beginPath();
      ctx.ellipse(-2, 0, r * 1.05, r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#24201D";
      ctx.beginPath();
      ctx.ellipse(r * 0.85, 0, r * 0.46, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#D4C6B0";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -4);
      ctx.quadraticCurveTo(r * 0.45, -20, r * 1.25, -16);
      ctx.moveTo(r * 0.72, 4);
      ctx.quadraticCurveTo(r * 0.45, 20, r * 1.25, 16);
      ctx.stroke();
    } else if (haz.kind === "honey_badger") {
      ctx.fillStyle = "#1A1A1A";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E6E2D8";
      ctx.beginPath();
      ctx.ellipse(2, 0, r * 0.92, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#181818";
      ctx.beginPath();
      ctx.ellipse(r * 0.92, 0, r * 0.36, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (haz.kind === "wild_dog") {
      ctx.strokeStyle = "#3A3128";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, 0);
      ctx.lineTo(-r * 1.65, stride * 0.8);
      ctx.stroke();
      ctx.fillStyle = "#FAF5EB";
      ctx.beginPath();
      ctx.arc(-r * 1.65, stride * 0.8, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#B58546";
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#221D18";
      ctx.beginPath();
      ctx.ellipse(-6, -3, 6, 3.5, 0.3, 0, Math.PI * 2);
      ctx.ellipse(5, 4, 5, 3, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.88, 0, r * 0.46, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(r * 0.62, -r * 0.48, 5.2, 0, Math.PI * 2);
      ctx.arc(r * 0.62, r * 0.48, 5.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (haz.kind === "croc") {
      const tailWag = Math.sin(game.elapsed * 6 + haz.phase) * 7;
      ctx.strokeStyle = "#3B5237";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, 0);
      ctx.quadraticCurveTo(-r * 1.5, tailWag, -r * 2.15, tailWag * 1.2);
      ctx.stroke();
      ctx.fillStyle = "#486344";
      ctx.beginPath();
      ctx.ellipse(-2, 0, r * 0.95, r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(r * 0.92, 0, r * 0.68, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (haz.kind === "lion") {
      ctx.strokeStyle = "#9C692B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, 0);
      ctx.quadraticCurveTo(-r * 1.4, stride * 0.8, -r * 1.75, stride);
      ctx.stroke();
      ctx.fillStyle = "#C98D3E";
      ctx.beginPath();
      ctx.ellipse(-3, 0, r * 0.92, r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5C3414";
      ctx.beginPath();
      ctx.arc(r * 0.48, 0, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#D49B4B";
      ctx.beginPath();
      ctx.ellipse(r * 0.78, 0, r * 0.36, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (haz.kind === "rival_leopard") {
      ctx.strokeStyle = "#8C5B18";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, 0);
      ctx.quadraticCurveTo(-r * 1.4, stride * 0.9, -r * 1.85, stride);
      ctx.stroke();
      ctx.fillStyle = "#D49B42";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.96, r * 0.54, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#22170D";
      for (const [bx, by] of [[-7, -4], [-1, 5], [4, -4], [-10, 3], [1, -1]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#D49B42";
      ctx.beginPath();
      ctx.ellipse(r * 0.86, 0, r * 0.42, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (haz.kind === "hyena") {
      ctx.fillStyle = "#8C7052";
      ctx.beginPath();
      ctx.moveTo(r * 0.6, -r * 0.62);
      ctx.quadraticCurveTo(-r * 0.4, -r * 0.52, -r * 0.95, -r * 0.34);
      ctx.quadraticCurveTo(-r * 1.05, 0, -r * 0.95, r * 0.34);
      ctx.quadraticCurveTo(-r * 0.4, r * 0.52, r * 0.6, r * 0.62);
      ctx.quadraticCurveTo(r * 0.95, 0, r * 0.6, -r * 0.62);
      ctx.fill();
      ctx.fillStyle = "#3A2B1D";
      for (const [bx, by] of [[-8, -4], [-2, 5], [3, -6], [-12, 3], [0, -1]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#7D6247";
      ctx.beginPath();
      ctx.ellipse(r * 0.82, 0, r * 0.44, r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#3C3530";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, 0);
      ctx.lineTo(-r * 1.65, stride * 0.7);
      ctx.stroke();
      ctx.fillStyle = "#B37A4B";
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.96, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2E2B2A";
      ctx.beginPath();
      ctx.ellipse(-2, 0, r * 0.72, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#B37A4B";
      ctx.beginPath();
      ctx.ellipse(r * 0.92, 0, r * 0.48, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Her düşmanın kendi HP barı (hayvanlar birbirine saldırdıkça düşer!)
    const barY = haz.y - haz.radius - (haz.flyingHazard ? haz.altitude + 26 : 23);
    const bw = 54;
    ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
    ctx.fillRect(haz.x - bw / 2 - 1, barY - 1, bw + 2, 7);
    ctx.fillStyle = haz.hp / haz.maxHp < 0.35 ? "#E0843F" : "#D9352B";
    ctx.fillRect(haz.x - bw / 2, barY, (bw * Math.max(0, haz.hp)) / haz.maxHp, 5);

    drawEntityTag(
      haz.x,
      haz.y - haz.radius - (haz.flyingHazard ? haz.altitude + 12 : 9),
      `⚠ ${haz.name} (${Math.ceil(haz.hp)} HP • -${haz.damageToPlayer})`,
      haz.aiState === "telegraph" || haz.fightingRival ? "#E0843F" : "#FFC5B7",
      true
    );
  }

  function drawPlayerCat(hunter) {
    const p = game.player;
    const r = hunter.radius;
    ctx.save();
    ctx.translate(p.x, p.y);

    const shadowScale = Math.max(0.5, 1 - p.jumpHeight / 105);
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    ctx.beginPath();
    ctx.ellipse(0, 10, r * 1.25 * shadowScale, r * 0.62 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -p.jumpHeight);
    const movingSpd = Math.hypot(p.vx, p.vy);
    const stretch = p.dashTimer > 0 ? 1.14 : 1 + Math.min(0.06, movingSpd / 4500) * Math.sin(p.stridePhase * 2);
    const squash = 1 / Math.sqrt(stretch);
    const scale = 1 + p.jumpHeight * 0.0065 + (game.level - 1) * 0.035;
    ctx.scale(scale * stretch, scale * squash);

    if (p.invulnTimer > 0 && Math.floor(game.elapsed * 16) % 2 === 0) ctx.globalAlpha = 0.42;
    else if (p.stealthed || p.inCover) ctx.globalAlpha = 0.76;

    // Su birikintisi hızlı enerji halkası
    if (game.inWater) {
      ctx.strokeStyle = "rgba(116, 224, 248, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 9 + Math.sin(game.elapsed * 9) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Seviye atlama altın enerji dalgası
    if (game.levelFlash > 0.02) {
      ctx.strokeStyle = `rgba(255, 212, 92, ${game.levelFlash.toFixed(2)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 10 + (1 - game.levelFlash) * 58, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (p.stealthed) {
      ctx.strokeStyle = "rgba(224, 132, 63, 0.6)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.rotate(p.angle);

    const tailWag = Math.sin(p.stridePhase * 1.15 + game.elapsed * 4) * 7;
    const tailLen = hunter.id === "cheetah" ? 2.35 : hunter.id === "leopard" ? 2.2 : 1.95;
    ctx.strokeStyle = hunter.coatDark;
    ctx.lineWidth = hunter.id === "leopard" ? 6 : 4.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, 0);
    ctx.bezierCurveTo(-r * 1.45, tailWag * 0.7, -r * 1.85, -tailWag * 0.5, -r * tailLen, tailWag);
    ctx.stroke();
    ctx.fillStyle = hunter.id === "cheetah" ? "#FAF3E4" : "#1C150F";
    ctx.beginPath();
    ctx.arc(-r * tailLen, tailWag, 3.2, 0, Math.PI * 2);
    ctx.fill();

    const stride = Math.sin(p.stridePhase) * (p.dashTimer > 0 ? 11 : 7);
    const legReach = hunter.id === "serval" || hunter.id === "cheetah" ? 1.15 : 0.95;
    const drawLeg = (bx, by, tx, ty) => {
      ctx.strokeStyle = hunter.coatDark;
      ctx.lineWidth = hunter.id === "leopard" ? 5 : 3.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = hunter.id === "black-footed-cat" ? "#14110E" : hunter.coat;
      ctx.beginPath();
      ctx.arc(tx, ty, 3.4, 0, Math.PI * 2);
      ctx.fill();
    };
    drawLeg(r * 0.42, -r * 0.36, r * 0.62 + stride, -r * 0.76 * legReach);
    drawLeg(r * 0.42, r * 0.36, r * 0.62 - stride, r * 0.76 * legReach);
    drawLeg(-r * 0.5, -r * 0.34, -r * 0.68 - stride, -r * 0.72 * legReach);
    drawLeg(-r * 0.5, r * 0.34, -r * 0.68 + stride, r * 0.72 * legReach);

    const waist = hunter.id === "cheetah" || hunter.id === "serval" ? 0.46 : 0.56;
    const coatGrad = ctx.createLinearGradient(-r, -r * 0.6, r, r * 0.6);
    coatGrad.addColorStop(0, hunter.coatDark);
    coatGrad.addColorStop(0.45, hunter.coat);
    coatGrad.addColorStop(1, hunter.coat);
    ctx.fillStyle = coatGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.85, 0);
    ctx.bezierCurveTo(r * 0.72, -r * 0.68, r * 0.15, -r * waist, -r * 0.35, -r * 0.62);
    ctx.bezierCurveTo(-r * 0.95, -r * 0.58, -r * 1.08, -r * 0.25, -r * 1.05, 0);
    ctx.bezierCurveTo(-r * 1.08, r * 0.25, -r * 0.95, r * 0.58, -r * 0.35, r * 0.62);
    ctx.bezierCurveTo(r * 0.15, r * waist, r * 0.72, r * 0.68, r * 0.85, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(14, 10, 6, 0.72)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    if (hunter.id === "leopard") {
      for (const [rx, ry] of [[-8, -5], [-1, 5], [4, -5], [-11, 3], [7, 4], [-3, -2]]) {
        ctx.strokeStyle = "#1E150C";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(rx, ry, 2.8, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (hunter.id !== "sand-cat") {
      ctx.fillStyle = hunter.spotColor;
      for (const [sx, sy] of [[-9, -4.5], [-3, 4.5], [2, -4], [-12, 2.5], [6, 3.5], [-5, -1], [1, 1.5], [8, -3]]) {
        ctx.beginPath();
        if (hunter.id === "serval") ctx.ellipse(sx, sy, 2.6, 1.5, 0, 0, Math.PI * 2);
        else ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = hunter.coat;
    ctx.beginPath();
    ctx.ellipse(r * 0.96, 0, r * 0.56, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F5E7CE";
    ctx.beginPath();
    ctx.ellipse(r * 1.32, 0, r * 0.22, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    if (hunter.id === "cheetah") {
      ctx.strokeStyle = "#16110C";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.12, -3.5);
      ctx.lineTo(r * 1.42, -2);
      ctx.moveTo(r * 1.12, 3.5);
      ctx.lineTo(r * 1.42, 2);
      ctx.stroke();
    }

    const earW = hunter.earStyle === "tall" ? 9 : hunter.earStyle === "desert" ? 8.5 : 5.5;
    const earH = hunter.earStyle === "tall" ? 5.2 : hunter.earStyle === "desert" ? 4.8 : 3.5;
    ctx.fillStyle = hunter.id === "serval" ? "#1E1610" : hunter.coatDark;
    ctx.beginPath();
    ctx.ellipse(r * 0.72, -r * 0.44, earW, earH, -0.55, 0, Math.PI * 2);
    ctx.ellipse(r * 0.72, r * 0.44, earW, earH, 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#E0843F";
    ctx.beginPath();
    ctx.arc(r * 1.16, -3.6, 2.4, 0, Math.PI * 2);
    ctx.arc(r * 1.16, 3.6, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#100C08";
    ctx.beginPath();
    ctx.arc(r * 1.2, -3.6, 1.15, 0, Math.PI * 2);
    ctx.arc(r * 1.2, 3.6, 1.15, 0, Math.PI * 2);
    ctx.arc(r * 1.48, 0, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Oyuncu üstü mini can barı + Webplay Nickname & LVL etiketi
    if (game.health < game.maxHealth && game.phase === "playing") {
      const bw = 46;
      const bx = p.x - bw / 2;
      const by = p.y - r - 18;
      ctx.fillStyle = "rgba(0,0,0,0.78)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
      ctx.fillStyle = game.health / game.maxHealth <= 0.35 ? "#D9352B" : "#5BF59B";
      ctx.fillRect(bx, by, (bw * game.health) / game.maxHealth, 4);
    }

    if (game.phase === "playing") {
      const statusLabel = p.stealthed
        ? "GİZLENDİN"
        : game.inWater
          ? "SU ENERJİSİ ×2"
          : `${leaderboard.nickname || hunter.name} • LVL ${game.level}`;
      drawEntityTag(
        p.x,
        p.y - r - (game.health < game.maxHealth ? 24 : 15),
        statusLabel,
        p.stealthed ? "#FFD45C" : game.inWater ? "#8CE8FF" : "#FAF7F0"
      );
    }
  }

  // Webplay Yarı-Şeffaf Saklanma Çalıları / Akasya Gölgelikleri (Mope.io tarzı!)
  function drawCoverCanopies(hunter) {
    const b = hunter.biome;
    const baseFill =
      b === "wetland"
        ? [34, 88, 56]
        : b === "desert"
          ? [132, 102, 58]
          : b === "karoo"
            ? [44, 52, 46]
            : [48, 86, 44];
    for (const cz of game.coverZones) {
      const playerInside = Math.hypot(game.player.x - cz.x, game.player.y - cz.y) < cz.r * 0.95;
      ctx.save();
      ctx.globalAlpha = playerInside ? 0.34 : 0.66;
      ctx.fillStyle = `rgb(${baseFill[0]}, ${baseFill[1]}, ${baseFill[2]})`;
      ctx.strokeStyle = "rgba(12, 18, 10, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cz.x, cz.y, cz.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Yaprak kümeleri
      ctx.fillStyle = `rgb(${baseFill[0] + 18}, ${baseFill[1] + 24}, ${baseFill[2] + 10})`;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        const lx = cz.x + Math.cos(a) * cz.r * 0.4;
        const ly = cz.y + Math.sin(a) * cz.r * 0.4;
        ctx.beginPath();
        ctx.arc(lx, ly, cz.r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Webplay Üst XP/Seviye Çubuğu + Sağ Alt Taktik Mini-Harita!
  function drawWebplayHudAndMinimap() {
    if (game.phase !== "playing") return;

    // 1. Üst Orta XP & Seviye Çubuğu
    const barW = 240;
    const barH = 14;
    const bx = W / 2 - barW / 2;
    const by = 12;
    const prevCap = LEVEL_XP_CAPS[game.level - 1] || 0;
    const nextCap = LEVEL_XP_CAPS[game.level] || prevCap + 100;
    const xpPct = game.level >= 5 ? 1 : Math.max(0, Math.min(1, (game.xp - prevCap) / Math.max(1, nextCap - prevCap)));

    ctx.save();
    ctx.fillStyle = "rgba(12, 10, 8, 0.78)";
    ctx.fillRect(bx - 4, by - 3, barW + 8, barH + 6);
    ctx.strokeStyle = "rgba(224, 132, 63, 0.5)";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 4, by - 3, barW + 8, barH + 6);

    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(bx, by, barW, barH);
    ctx.fillStyle = game.level >= 5 ? "#FFD45C" : "#5BF59B";
    ctx.fillRect(bx, by, barW * xpPct, barH);

    ctx.fillStyle = "#FAF7F0";
    ctx.font = "800 10px 'Source Sans 3', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      game.level >= 5 ? `★ ALFA YIRTICI • LVL 5 (MAX)` : `AVCI LVL ${game.level} • XP ${Math.round(xpPct * 100)}%`,
      W / 2,
      by + barH / 2 + 0.5
    );

    // 2. Sağ Alt Webplay Taktik Mini-Harita (136 × 76)
    const mw = 136;
    const mh = 76;
    const mx = W - mw - 14;
    const my = H - mh - 14;
    ctx.fillStyle = "rgba(10, 9, 8, 0.76)";
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = "rgba(250, 247, 240, 0.28)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(mx, my, mw, mh);

    // Su birikintileri (mavi)
    ctx.fillStyle = "rgba(86, 198, 224, 0.45)";
    for (const pl of game.pools) {
      ctx.beginPath();
      ctx.ellipse(mx + (pl.x / W) * mw, my + (pl.y / H) * mh, (pl.rx / W) * mw, (pl.ry / H) * mh, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Avlar (yeşil noktalar)
    ctx.fillStyle = "#5BF59B";
    for (const pr of game.preys) {
      ctx.fillRect(mx + (pr.x / W) * mw - 1.5, my + (pr.y / H) * mh - 1.5, 3, 3);
    }
    // Taze avlar (altın)
    ctx.fillStyle = "#FFD45C";
    for (const c of game.carcasses) {
      ctx.beginPath();
      ctx.arc(mx + (c.x / W) * mw, my + (c.y / H) * mh, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Düşmanlar (kırmızı noktalar)
    ctx.fillStyle = "#FF584D";
    for (const haz of game.hazards) {
      ctx.beginPath();
      ctx.arc(mx + (haz.x / W) * mw, my + (haz.y / H) * mh, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Oyuncu (parlak beyaz-turuncu)
    const px = mx + (game.player.x / W) * mw;
    const py = my + (game.player.y / H) * mh;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#E0843F";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }

  function drawCarcasses() {
    for (const c of game.carcasses) {
      ctx.save();
      ctx.translate(c.x, c.y);

      // Taze av parlak savunma halkası (düşman yiyorsa kırmızı yanıp söner!)
      const danger = Boolean(c.eatenByEnemy);
      ctx.strokeStyle = danger ? "rgba(255, 92, 80, 0.9)" : "rgba(156, 232, 182, 0.65)";
      ctx.lineWidth = danger ? 2.4 : 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, c.radius + 9 + Math.sin(game.elapsed * 6) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(120, 34, 26, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 2, c.radius * 1.1, c.radius * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.radius * 0.85, c.radius * 0.5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Et / beslenme ilerleme barı
      const bw = 44;
      ctx.fillStyle = "rgba(0,0,0,0.82)";
      ctx.fillRect(-bw / 2 - 1, -c.radius - 16, bw + 2, 6);
      ctx.fillStyle = danger ? "#FF6257" : "#9CE8B6";
      ctx.fillRect(-bw / 2, -c.radius - 15, (bw * Math.max(0, c.meat)) / c.maxMeat, 4);

      ctx.restore();
      drawEntityTag(
        c.x,
        c.y - c.radius - 22,
        danger ? `⚠ ${c.eatenByEnemy} YİYOR!` : `AVIN: ${c.name} (Beslen +Can)`,
        danger ? "#FF8B73" : "#9CE8B6",
        danger
      );
    }
  }

  function drawCombatEffects() {
    const p = game.player;
    // Pençe darbesi yay efekti (F / Sağ Tık)
    if (p.clawSlashTimer > 0) {
      const t = p.clawSlashTimer / 0.24;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.clawSlashAngle);
      ctx.strokeStyle = `rgba(224, 132, 63, ${t})`;
      ctx.lineWidth = 4;
      for (const off of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.arc(14, off, 42, -0.78, 0.78);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Kükreme şok dalgası (E tuşu)
    if (p.roarWaveTimer > 0) {
      const prog = 1 - p.roarWaveTimer / 0.55;
      const rr = 30 + prog * 185;
      ctx.save();
      ctx.strokeStyle = `rgba(224, 132, 63, ${(1 - prog) * 0.85})`;
      ctx.lineWidth = 4 * (1 - prog) + 1.2;
      ctx.beginPath();
      ctx.arc(p.roarWaveX, p.roarWaveY, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function render() {
    const hunter = currentHunter();
    ctx.save();

    if (game.screenShake > 0) {
      ctx.translate(
        (Math.random() - 0.5) * game.screenShake,
        (Math.random() - 0.5) * game.screenShake
      );
    }

    drawBiomeDynamic(hunter);
    drawEnemyTerritories();
    drawDyingEntities();
    drawCarcasses();
    drawFootprints();

    for (const prey of game.preys) drawPrey(prey);
    for (const haz of game.hazards) if (!haz.flyingHazard) drawEnemy(haz);
    drawPlayerCat(hunter);
    drawCombatEffects();
    drawCoverCanopies(hunter);
    for (const haz of game.hazards) if (haz.flyingHazard) drawEnemy(haz);

    for (const m of game.ambientMotes) {
      ctx.fillStyle =
        hunter.biome === "karoo"
          ? `rgba(255, 224, 120, ${0.35 + Math.sin(game.elapsed * 4 + m.phase) * 0.25})`
          : "rgba(255, 232, 190, 0.22)";
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }

    if (hunter.biome === "karoo") {
      const vg = ctx.createRadialGradient(game.player.x, game.player.y, 95, game.player.x, game.player.y, 460);
      vg.addColorStop(0, "rgba(255, 232, 165, 0.04)");
      vg.addColorStop(0.55, "rgba(10, 8, 14, 0.18)");
      vg.addColorStop(1, "rgba(0, 0, 0, 0.65)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    const criticalPulse =
      game.health / game.maxHealth <= 0.35 && game.phase === "playing"
        ? 0.18 + Math.sin(game.elapsed * 6) * 0.09
        : 0;
    const redOverlay = Math.max(game.damageFlash * 0.45, criticalPulse);
    if (redOverlay > 0.01) {
      const rg = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, W * 0.62);
      rg.addColorStop(0, "rgba(217, 53, 43, 0)");
      rg.addColorStop(1, `rgba(217, 53, 43, ${redOverlay})`);
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }

    for (const pt of game.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = "center";
    for (const pop of game.popups) {
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.fillStyle = pop.color;
      ctx.font = "800 14px 'Source Sans 3', sans-serif";
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
    drawWebplayHudAndMinimap();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - (game.lastFrame || now)) / 1000);
    game.lastFrame = now;
    // Modal açıkken veya oyun ekran dışındayken GPU'yu yorma (Atomik Zoom 60 FPS aksın!)
    if (!isModalOpen() && (game.isCanvasVisible || game.phase === "playing")) {
      update(dt);
      render();
    }
    requestAnimationFrame(loop);
  }

  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  function initInputs() {
    hunterTabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hunter-id]");
      if (!btn) return;
      selectHunter(btn.dataset.hunterId);
    });

    restartBtn.addEventListener("click", () => startRound(false));

    if (lbFilterBarEl) {
      lbFilterBarEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-lb-filter]");
        if (!btn) return;
        leaderboard.filter = btn.dataset.lbFilter;
        lbFilterBarEl.querySelectorAll("[data-lb-filter]").forEach((b) => {
          b.classList.toggle("active", b.dataset.lbFilter === leaderboard.filter);
        });
        leaderboard.render();
      });
    }

    if (lbRefreshBtn) {
      lbRefreshBtn.addEventListener("click", () => leaderboard.fetchRemote());
    }

    if (clawBtn) clawBtn.addEventListener("click", () => triggerClawStrike());
    if (roarBtn) roarBtn.addEventListener("click", () => triggerThreatRoar());

    let fsFallbackTimer = null;

    function isNativeFullscreen() {
      return Boolean(document.fullscreenElement === gameShellEl || document.webkitFullscreenElement === gameShellEl);
    }

    function syncFullscreenBtn() {
      if (!fullscreenBtn || !gameShellEl) return;
      if (isNativeFullscreen() && fsFallbackTimer) {
        clearTimeout(fsFallbackTimer);
        fsFallbackTimer = null;
      }
      const active = isNativeFullscreen() || gameShellEl.classList.contains("is-pseudo-fullscreen");
      fullscreenBtn.textContent = active ? "✕ Tam Ekrandan Çık" : "⛶ Tam Ekran";
      fullscreenBtn.setAttribute("aria-pressed", String(active));
    }

    function enterPseudoFullscreen() {
      if (!gameShellEl || isNativeFullscreen()) return;
      gameShellEl.classList.add("is-pseudo-fullscreen");
      document.body.style.overflow = "hidden";
      syncFullscreenBtn();
    }

    function exitPseudoFullscreen() {
      if (!gameShellEl) return;
      if (fsFallbackTimer) {
        clearTimeout(fsFallbackTimer);
        fsFallbackTimer = null;
      }
      gameShellEl.classList.remove("is-pseudo-fullscreen");
      document.body.style.overflow = "";
      syncFullscreenBtn();
    }

    function toggleGameFullscreen() {
      if (!gameShellEl) return;
      if (isNativeFullscreen()) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFn) exitFn.call(document);
        return;
      }
      if (gameShellEl.classList.contains("is-pseudo-fullscreen")) {
        exitPseudoFullscreen();
        return;
      }
      const reqFn = gameShellEl.requestFullscreen || gameShellEl.webkitRequestFullscreen;
      if (reqFn) {
        if (fsFallbackTimer) clearTimeout(fsFallbackTimer);
        fsFallbackTimer = setTimeout(() => {
          fsFallbackTimer = null;
          if (!isNativeFullscreen()) enterPseudoFullscreen();
        }, 180);
        try {
          const maybePromise = reqFn.call(gameShellEl);
          if (maybePromise && typeof maybePromise.catch === "function") {
            maybePromise.catch(enterPseudoFullscreen);
          }
        } catch (_) {
          enterPseudoFullscreen();
        }
      } else {
        enterPseudoFullscreen();
      }
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener("click", toggleGameFullscreen);
    }
    document.addEventListener("fullscreenchange", syncFullscreenBtn);
    document.addEventListener("webkitfullscreenchange", syncFullscreenBtn);

    muteBtn.addEventListener("click", () => {
      sfx.muted = !sfx.muted;
      muteBtn.textContent = sfx.muted ? "🔇 Sessiz" : "🔊 SFX";
    });

    const MOVE_KEY_CODES = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && gameShellEl && gameShellEl.classList.contains("is-pseudo-fullscreen")) {
          e.preventDefault();
          exitPseudoFullscreen();
          return;
        }
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || isModalOpen()) return;
        if (game.phase === "playing") {
          if (MOVE_KEY_CODES.has(e.code)) {
            game.pointer.active = false;
          }
          const isGameKey =
            e.code === "Space" ||
            e.key === " " ||
            ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code);
          if (isGameKey) e.preventDefault();

          // İki elle ergonomik kontroller: Sol el WASD + Space, Sağ el J (Pençe) / K (Kükreme) / L (Yetenek)
          if ((e.code === "Space" || e.key === " " || e.code === "KeyL") && !game.keys[e.code]) {
            triggerSpecialSkill();
          }
          if ((e.code === "KeyJ" || e.code === "KeyF") && !game.keys[e.code]) {
            triggerClawStrike();
          }
          if ((e.code === "KeyK" || e.code === "KeyE" || e.code === "Enter") && !game.keys[e.code]) {
            triggerThreatRoar();
          }
        }
        game.keys[e.code] = true;
      },
      { passive: false }
    );

    window.addEventListener("keyup", (e) => {
      game.keys[e.code] = false;
    });

    window.addEventListener("blur", () => {
      for (const k of Object.keys(game.keys)) game.keys[k] = false;
    });

    canvas.addEventListener("contextmenu", (e) => {
      if (game.phase === "playing") {
        e.preventDefault();
        triggerClawStrike();
      }
    });

    let lastMouseX = -999;
    let lastMouseY = -999;
    canvas.addEventListener("pointermove", (e) => {
      const pos = canvasCoords(e);
      if (Math.hypot(pos.x - lastMouseX, pos.y - lastMouseY) > 3) {
        game.pointer.active = true;
        game.pointer.x = pos.x;
        game.pointer.y = pos.y;
        lastMouseX = pos.x;
        lastMouseY = pos.y;
      }
    });

    canvas.addEventListener("pointerleave", () => {
      game.pointer.active = false;
    });

    canvas.addEventListener("pointerdown", (e) => {
      const pos = canvasCoords(e);
      game.pointer.active = true;
      game.pointer.x = pos.x;
      game.pointer.y = pos.y;
      if (game.phase === "playing" && e.button === 0) triggerSpecialSkill();
    });
  }

  function configureCanvasDpr() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if ("IntersectionObserver" in window) {
    const visObs = new IntersectionObserver(
      (entries) => {
        game.isCanvasVisible = Boolean(entries[0] && entries[0].isIntersecting);
      },
      { threshold: 0.02 }
    );
    visObs.observe(canvas);
  }

  configureCanvasDpr();
  initInputs();
  selectHunter("cheetah");
  leaderboard.render();
  leaderboard.fetchRemote();
  requestAnimationFrame(loop);
})();
