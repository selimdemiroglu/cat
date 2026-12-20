/**
 * Afrika'nın 10 Yerli Yaban Kedisi — Kapsamlı Biyoloji, Yaşam Döngüsü, Beslenme ve Tür Renk Paletleri
 * Kaynak: IUCN Kedi Uzmanları Grubu (Cat Specialist Group), IUCN Kırmızı Liste & Wikimedia Commons
 */

const CATS_DATA = [
  {
    id: "lion",
    name: "Afrika Aslanı",
    scientificName: "Panthera leo",
    englishName: "African Lion",
    group: "buyuk",
    groupLabel: "Büyük Kedi",
    iucn: "VU",
    iucnLabel: "Koruma Altında • Hassas (VU)",
    isProtected: true,
    conservationNote:
      "IUCN Kırmızı Liste'de Hassas (VU) statüsünde ve CITES Ek II kapsamında uluslararası koruma altındadır; Batı Afrika alt popülasyonu Kritik Tehlikede (CR) kabul edilir.",
    populationTrend: "Azalıyor",
    socialType: "Sürü (Pride — 10–30 birey)",
    habitats: ["savan"],
    regions: ["dogu", "guney", "bati"],
    habitatText: "Savanlar, açık otlaklar, çalılıklar ve seyrek akasya ormanları",
    region: "Tanzanya, Kenya, Güney Afrika, Botsvana, Namibya, Zambiya ve sınırlı Batı Afrika koruma alanları",
    image: "assets/images/lion.jpg",
    theme: {
      paletteName: "Altın Savan Yelesi",
      accent: "#C68618",
      soft: "rgba(198, 134, 24, 0.1)",
      border: "rgba(198, 134, 24, 0.42)",
      bgTint: "rgba(198, 134, 24, 0.04)"
    },
    tagline: "Sürü halinde yaşayan tek kedi türü; savanların sosyal süper yırtıcısı.",
    description:
      "Afrika aslanı, karmaşık sosyal yapısıyla diğer tüm kedigillerden ayrılır. Dişiler sürünün ana avcıları olarak eşgüdümlü pusular kurarken, yeleli erkekler bölge sınırlarını korur. Güçlü kükremeleri açık savanda 8 kilometre öteden duyulabilir.",
    favoritePrey: "Mavi Gnu & Zebra",
    preyIds: ["wildebeest", "zebra", "buffalo", "warthog", "impala"],
    preyList: ["Mavi Gnu", "Zebra", "Afrika Bufalosu", "Yaban Domuzu", "İmpala", "Genç Zürafa"],
    huntingStyle:
      "Genellikle gece ve alacakaranlıkta dişilerin koordineli ekip çalışmasıyla büyük otçulları pusu kurarak avlar.",
    funFact:
      "Aslanlar günde 16 ila 20 saat dinlenerek enerji tasarrufu yapar; koyu renkli ve gür yele, erkek aslanın sağlığını ve testosteron düzeyini gösterir.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 12 Ay (Yavruluk)",
        livesWith: "Anne ve sürüdeki diğer dişi aslanlarla (ortak yavru bakımı / kreş)",
        feeding:
          "İlk 6–8 hafta tamamen anne sütüyle beslenir; 3. aydan itibaren sürü avlarından yumuşak et yemeye başlar ve 6–7 aylıkken sütten kesilir.",
        summary:
          "Sürüdeki tüm emziren dişiler birbirlerinin yavrularını emzirebilir. Erkek aslanlar yavrularla doğrudan ilgilenmez ama sürüyü yabancı erkeklerden korur."
      },
      youth: {
        ageRange: "1 – 3,5 Yaş (Gençlik & Sürüden Kovulma)",
        separation: "Genç erkekler 2–3 yaşında baskın erkekler tarafından sürüden kovulur; dişiler ise genelde ömür boyu doğduğu sürüde kalır.",
        feeding:
          "1 yaşından itibaren küçük avlarda (yavru ceylan, yaban domuzu) pratik yapar; sürüden kovulan göçebe erkekler küçük avlar ve leşlerle beslenir.",
        summary:
          "Kovulan genç erkek kardeşler 2–4 kişilik 'koalisyon' kurarak 1–2 yıl göçebe yaşar, güçlenince başka bir sürünün lider erkeklerine meydan okur."
      },
      elder: {
        ageRange: "10 – 14 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlanan lider erkekler genelde 8–10 yaş civarında daha genç koalisyonlar tarafından sürüden kovulup yalnız göçebe hayata döner; yaşlı dişiler ise sürü içinde kalarak yavru bakımına destek olur.",
        feeding:
          "Sürüden kovulan yaşlı erkeklerin hızı düştüğü ve dişleri aşındığı için yavaş avlara, leşlere ve başka yırtıcıların avlarına yönelirler.",
        summary:
          "Doğada erkek aslanlar çatışmalar yüzünden ortalama 10–12 yıl, sürü koruması altındaki dişiler ise 14–16 yıl yaşayabilir."
      }
    },
    threats: [
      "Habitat daralması ve parçalanması",
      "İnsan-yaban hayatı çatışması (sürü kayıplarına misilleme)",
      "Doğal av popülasyonlarının azalması",
      "Yasa dışı yaban hayatı ticareti"
    ],
    vocalization: {
      canRoar: true,
      primaryCall: "Derin Bölge Kükremesi (Roar)",
      rangeText: "8 km'ye kadar",
      freqRange: "40 – 300 Hz (Derin Bas)",
      description:
        "Esnek hyoid bağı ve geniş ses telleri sayesinde 114 desibele ulaşan derin kükremeler çıkarır; sürü üyelerini toplamak ve rakip erkeklere sınır bildirmek için gece boyunca yankılanır.",
      audioUrl: "https://archive.org/download/animals-and-birds-sound-effects/08%20Lion%20Roar%2C%20Throaty.mp3",
      audioFallbackUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Lion_raring-sound1TamilNadu178.ogg",
      isExactSpecies: true,
      audioSource: "Internet Archive / Wikimedia — Gerçek Aslan Kükremesi (MP3)",
      synthProfile: "lion"
    },
    metrics: {
      weightKg: 190,
      weightDisplay: "120 – 250 kg",
      speedKmh: 80,
      speedDisplay: "80 km/sa",
      lengthCm: 210,
      lengthDisplay: "170 – 250 cm",
      huntSuccessPct: 25,
      huntSuccessDisplay: "%25 – %30",
      lifespan: "10 – 14 yıl (doğada)"
    }
  },
  {
    id: "leopard",
    name: "Leopar",
    scientificName: "Panthera pardus",
    englishName: "African Leopard",
    group: "buyuk",
    groupLabel: "Büyük Kedi",
    iucn: "VU",
    iucnLabel: "Koruma Altında • Hassas (VU)",
    isProtected: true,
    conservationNote:
      "IUCN Kırmızı Liste'de Hassas (VU) ve CITES Ek I kapsamında en sıkı uluslararası ticaret yasaklarıyla koruma altındadır.",
    populationTrend: "Azalıyor",
    socialType: "Yalnız (Soliter & Bölgeci)",
    habitats: ["savan", "orman"],
    regions: ["dogu", "guney", "orta", "bati"],
    habitatText: "Savanlar, yoğun ormanlar, kayalık dağlık alanlar ve nehir kıyıları",
    region: "Sahra Altı Afrika'nın büyük bölümü (Güney Afrika, Botsvana, Tanzanya, Kenya, Kongo Havzası)",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/56/Leopard_%28Panthera_pardus_pardus%29_Kruger.jpg",
    theme: {
      paletteName: "Kehribar Rozet & Bronz",
      accent: "#B46418",
      soft: "rgba(180, 100, 24, 0.1)",
      border: "rgba(180, 100, 24, 0.42)",
      bgTint: "rgba(180, 100, 24, 0.04)"
    },
    tagline: "Ağaçların hayalet avcısı; kendi ağırlığından ağır avları dallara taşır.",
    description:
      "Afrika'nın en uyumlu büyük kedisi olan leopar, rozet desenli kürküyle hem gölgeli ormanlarda hem de savan ağaçlarında kusursuz kamuflaj sağlar. Yalnız yaşayan ve son derece sessiz hareket eden bu yırtıcı, olağanüstü kas gücüne sahiptir.",
    favoritePrey: "İmpala & Babun",
    preyIds: ["impala", "baboon", "warthog", "hyrax", "duiker"],
    preyList: ["İmpala", "Babun", "Yaban Domuzu", "Küçük Antiloplar", "Kaya Porsuğu", "Tavşan & Kuşlar"],
    huntingStyle:
      "Gizlice avına çok kısa mesafeye kadar yaklaşır, ani bir sıçramayla yakalar ve sırtlan ile aslanlardan korumak için avını yüksek ağaç dallarına çıkarır.",
    funFact:
      "Bir leopar, kendi ağırlığından daha ağır olan bir impalayı yalnızca çene ve omuz gücüyle dikey bir ağaç gövdesinden metrelerce yukarı taşıyabilir.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 12 Ay (Yavruluk)",
        livesWith: "Yalnızca annesiyle (kayalık inlerde veya sık çalılıklarda gizlenir; baba yavru bakımına katılmaz)",
        feeding:
          "İlk 6–8 hafta sadece anne sütü içer; 2–3 aylıkken annenin ağaçlara çıkardığı av etlerini yemeye başlar, 3–4 aylıkken sütten kesilir.",
        summary:
          "Anne leopar, yavrularını aslan ve sırtlanlardan korumak için her birkaç günde bir yeni bir gizli ine taşır."
      },
      youth: {
        ageRange: "1 – 2,5 Yaş (Gençlik & Bağımsızlık)",
        separation: "18–24 aylıkken anne yeni doğum dönemine girince gençleri bölgesinden kovar; erkekler çok uzağa göç ederken dişi yavrular bazen annesinin komşu bölgesine yerleşir.",
        feeding:
          "Gençlikte önce kemirgen, tavşan ve yavru antiloplarla başlar; 2 yaşından sonra tam boy impala ve babun avlayacak güce ulaşır.",
        summary:
          "Sürü kurmazlar; genç erkeklerin boş ve güvenli bir bölge bulması en riskli dönemdir çünkü yetişkin erkekler bölge ihlaline izin vermez."
      },
      elder: {
        ageRange: "11 – 15 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlandıkça geniş bölgelerini genç ve güçlü leoparlara kaptırabilirler; daha kenar, kayalık veya yoğun ağaçlı sakin alanlara çekilirler.",
        feeding:
          "Hızlı impalaları kovalamak zorlaştığı için küçük antiloplar, kirpi, kaya porsuğu, kemirgenler ve ağaçta buldukları kolay avlarla beslenirler.",
        summary:
          "Ağaçlara tırmanma ve gizlenme yetenekleri sayesinde yalnız yaşamlarına rağmen doğada 12–15 yıla kadar hayatta kalabilirler."
      }
    },
    threats: [
      "Tarım ve kentleşme kaynaklı yaşam alanı kaybı",
      "Av hayvanlarının azalması",
      "Kürkü ve vücut parçaları için kaçak avcılık",
      "Çiftlik hayvanlarıyla yaşanan çatışmalar"
    ],
    vocalization: {
      canRoar: true,
      primaryCall: "Testere Hırıltısı (Sawing Call)",
      rangeText: "3 km'ye kadar",
      freqRange: "90 – 650 Hz (Ritimli Pürüzlü)",
      description:
        "Odun kesen bir testerenin ileri-geri ritmini andıran boğuk, ritmik öksürük benzeri kükremelerle gece saatlerinde diğer leoparlara bölge sınırlarını ilan eder.",
      audioUrl: "https://archive.org/download/animals-and-birds-sound-effects/10%20Leopard%20Roar%2C%20Snarl.mp3",
      isExactSpecies: true,
      audioSource: "Internet Archive — Gerçek Leopar Kükremesi & Hırıltısı (MP3)",
      synthProfile: "leopard"
    },
    metrics: {
      weightKg: 65,
      weightDisplay: "30 – 90 kg",
      speedKmh: 58,
      speedDisplay: "58 km/sa",
      lengthCm: 145,
      lengthDisplay: "100 – 190 cm",
      huntSuccessPct: 38,
      huntSuccessDisplay: "%35 – %38",
      lifespan: "12 – 15 yıl (doğada)"
    }
  },
  {
    id: "cheetah",
    name: "Çita",
    scientificName: "Acinonyx jubatus",
    englishName: "Cheetah",
    group: "buyuk",
    groupLabel: "Büyük Kedi",
    iucn: "VU",
    iucnLabel: "Koruma Altında • Hassas (VU)",
    isProtected: true,
    conservationNote:
      "IUCN Kırmızı Liste'de Hassas (VU) ve CITES Ek I kapsamında sıkı koruma altındadır; Kuzeybatı Afrika (Sahra) çitası Kritik Tehlikede (CR) olup 250'den az birey kalmıştır.",
    populationTrend: "Azalıyor",
    socialType: "Dişiler Yalnız • Erkekler Kardeş Koalisyonu",
    habitats: ["savan", "col"],
    regions: ["dogu", "guney", "kuzey"],
    habitatText: "Açık savanlar, kuru otlaklar ve yarı kurak ovalar",
    region: "Namibya, Botsvana, Güney Afrika, Tanzanya, Kenya ve Cezayir/Nijer (çok nadir Sahra alt türü)",
    image: "https://upload.wikimedia.org/wikipedia/commons/b/bd/Acinonyx_jubatus_-_female_cheetah.jpg",
    theme: {
      paletteName: "Güneşli Savan Altını",
      accent: "#D49B00",
      soft: "rgba(212, 155, 0, 0.12)",
      border: "rgba(212, 155, 0, 0.48)",
      bgTint: "rgba(212, 155, 0, 0.04)"
    },
    tagline: "Karadaki en hızlı memeli; 3 saniyede saatte 100 kilometreye ulaşır.",
    description:
      "Hız için evrimleşmiş kusursuz bir aerodinamik yapıya sahip olan çita; esnek omurgası, geniş burun delikleri, büyük kalbi ve yarı geri çekilebilir pençeleriyle açık ovaların rakipsiz koşucusudur. Göz altındaki siyah çizgiler güneş parlamasını azaltır.",
    favoritePrey: "Thomson Ceylanı & İmpala",
    preyIds: ["gazelle", "impala", "hare", "wildebeest", "guineafowl"],
    preyList: ["Thomson Ceylanı", "İmpala", "Savan Tavşanı", "Yavru Gnu", "Beç Tavuğu", "Springbok"],
    huntingStyle:
      "Aslan ve sırtlanlarla karşılaşmamak için gündüz avlanır; ceylan gibi hızlı avlarını yüksek hızlı açık alan takibiyle yakalar ve uzun kuyruğunu dümen gibi kullanır.",
    funFact:
      "Çita koşarken her adımda yaklaşık 7 metre yol alır ve adım süresinin yarısından fazlasında dört patisi birden yerden kesilmiş haldedir. Kükreyemez, ancak mırıldar ve kuş gibi cıvıldar.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 12 Ay (Yavruluk)",
        livesWith: "Yalnızca annesi ve 2–5 kardeşiyle (sırtlarındaki gümüşi 'manto' tüyü onları bal porsuğuna benzetip korur)",
        feeding:
          "İlk 6 hafta anne sütü içer; 2. aydan itibaren anne et getirmeye başlar, 3–4 aylıkken tamamen sütten kesilir ve canlı yakalanan küçük avlarla eğitilir.",
        summary:
          "Aslan ve sırtlan tehlikesi nedeniyle yavru ölümleri yüksektir; anne sık sık yer değiştirerek yavrularını saklar."
      },
      youth: {
        ageRange: "1 – 2,5 Yaş (Gençlik & Kardeş Koalisyonu)",
        separation: "16–18 aylıkken anne onları bırakır. Kardeşler 6 ay daha birlikte avlanır; sonra dişiler yalnız yaşama geçerken erkek kardeşler genelde ömür boyu 2–3 kişilik koalisyon kurar.",
        feeding:
          "Gençlikte önce savan tavşanı ve yavru ceylan avlar; koalisyon kuran erkekler birlikte yetişkin gnu ve devekuşu bile avlayabilir.",
        summary:
          "Büyük sürü kurmazlar ama erkek kardeş koalisyonları hem bölge savunmasında hem avı sırtlanlardan korumada büyük avantaj sağlar."
      },
      elder: {
        ageRange: "8 – 12 Yaş (Yaşlılık)",
        lifestyle:
          "Yüksek hızlı sprint yeteneği azaldıkça yaşlı çitalar büyük yırtıcıların az olduğu daha sakin savan kenarlarına yönelir; koalisyondaki eşini kaybeden erkekler savunmasız kalır.",
        feeding:
          "Çok uzun sprint gerektirmeyen tavşan, küçük antiloplar ve yer kuşları ileri yaş diyetinin temelini oluşturur.",
        summary:
          "Yüksek enerji tüketimi ve rakiplerle yaşanan çatışmalar yüzünden doğadaki ortalama ömürleri diğer büyük kedilerden daha kısadır (8–12 yıl)."
      }
    },
    threats: [
      "Açık savan koridorlarının daralması",
      "Yasa dışı egzotik evcil hayvan ticareti",
      "Düşük genetik çeşitlilik",
      "Büyük yırtıcılarla (aslan, sırtlan) rekabet"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Kuş Benzeri Cıvıltı & Mırıltı (Chirp)",
      rangeText: "2 km'ye kadar",
      freqRange: "2.000 – 4.800 Hz (Tiz Cıvıltı)",
      description:
        "Kükreyemeyen çitalar, uzun otların arasında yavrularını bulmak için şaşırtıcı derecede tiz, kuş sesini andıran keskin cıvıltılar çıkarır ve sakinleştiklerinde kesintisiz mırıldarlar.",
      audioUrl: "https://archive.org/download/animals-and-birds-sound-effects/13%20Cheetah.mp3",
      audioFallbackUrl:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Acoustic-Structure-and-Contextual-Use-of-Calls-by-Captive-Male-and-Female-Cheetahs-(Acinonyx-pone.0158546.s001.oga",
      isExactSpecies: true,
      audioSource: "Internet Archive / PLOS ONE — Gerçek Çita Kaydı (MP3)",
      synthProfile: "cheetah"
    },
    metrics: {
      weightKg: 50,
      weightDisplay: "35 – 65 kg",
      speedKmh: 112,
      speedDisplay: "100 – 120 km/sa",
      lengthCm: 130,
      lengthDisplay: "110 – 150 cm",
      huntSuccessPct: 45,
      huntSuccessDisplay: "%40 – %50",
      lifespan: "8 – 12 yıl (doğada)"
    }
  },
  {
    id: "serval",
    name: "Serval",
    scientificName: "Leptailurus serval",
    englishName: "Serval",
    group: "orta",
    groupLabel: "Orta Boy Kedi",
    iucn: "LC",
    iucnLabel: "Asgari Endişe (LC)",
    isProtected: false,
    conservationNote:
      "Küresel olarak Asgari Endişe (LC) statüsündedir; ancak CITES Ek II kapsamında ticareti denetlenir ve birçok Afrika ülkesinde (ör. Güney Afrika, Cezayir) yerel yasalarla korunur.",
    populationTrend: "Stabil",
    socialType: "Yalnız (Soliter)",
    habitats: ["savan", "sulak"],
    regions: ["dogu", "guney", "orta", "bati"],
    habitatText: "Sulak savanlar, uzun otlaklar, sazlıklar ve su kaynaklarına yakın alanlar",
    region: "Sahra Altı Afrika'nın sulak ve otluk bölgeleri (Kenya, Tanzanya, Güney Afrika, Botsvana, Zimbabve)",
    image: "https://upload.wikimedia.org/wikipedia/commons/7/7d/Leptailurus_serval_61666728%2C_crop.jpg",
    theme: {
      paletteName: "Sazlık Zümrüdü & Altın",
      accent: "#3A7A49",
      soft: "rgba(58, 122, 73, 0.1)",
      border: "rgba(58, 122, 73, 0.42)",
      bgTint: "rgba(58, 122, 73, 0.04)"
    },
    tagline: "Vücuduna oranla en uzun bacaklı kedi; 3 metre dikey sıçrayış ustası.",
    description:
      "Zarafeti, radar gibi çalışan dev yuvarlak kulakları ve uzun bacaklarıyla serval, uzun savan otlarının arasını adeta bir periskop gibi tarar. Zarif benekli ve çizgili kürkü sazlıkların gölgeleriyle bütünleşir.",
    favoritePrey: "Otlak Kemirgenleri (%90) & Sazlık Kuşları",
    preyIds: ["grass_rat", "guineafowl", "hare", "agama"],
    preyList: ["Otlak Sıçanları (Vlei Rat)", "Tarla Fareleri", "Sazlık Kuşları", "Kurbağalar", "Büyük Böcekler", "Küçük Yılanlar"],
    huntingStyle:
      "Yüksek otların altında kıpırdayan kemirgenleri yalnızca işitme duyusuyla tespit eder, ardından dikey olarak havaya sıçrayıp ön patileriyle avın üzerine iner.",
    funFact:
      "Serval, durduğu yerden 3 metre yukarı zıplayarak alçaktan uçan kuşları havada yakalayabilir; av girişimlerinin yaklaşık yarısı başarıyla sonuçlanır.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 6 Ay (Yavruluk)",
        livesWith: "Yalnızca annesiyle (eski oklu kirpi yuvaları veya sık sazlık çukurlarında büyütülür)",
        feeding:
          "İlk 1 ay tamamen anne sütü emer; 4–5 haftalıkken anne küçük kemirgen getirmeye başlar ve 5–6 aylıkken sütten kesilir.",
        summary:
          "Anne serval yavrularını beslemek için gündüzleri de normalden iki kat fazla avlanmak zorunda kalır."
      },
      youth: {
        ageRange: "6 – 18 Ay (Gençlik & Ayrılma)",
        separation: "Yaklaşık 12 aylıkken (bazen 15–18 aya kadar) bağımsızlaşırlar. Dişiler annelerinin bölgesine yakın kalabilirken genç erkekler anneleri tarafından uzaklaştırılır.",
        feeding:
          "Genç servaller önce çekirge, kurbağa ve yavaş farelerle dikey sıçrayış pratiği yapar; 1 yaşında uçan kuşları havada yakalamayı öğrenir.",
        summary:
          "Sürü kurmazlar; her genç serval bol kemirgenli ve suya yakın kendi sazlık alanını sahiplenir."
      },
      elder: {
        ageRange: "9 – 12 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlanan servaller daha dar ve tanıdık sulak alanlarda sabit yaşar, büyük yırtıcılarla (leopar, sırtlan) karşılaşmaktan kaçınır.",
        feeding:
          "Büyük sıçrayışlar yerine kurbağa, yumuşak kemirgenler ve sazlık kenarındaki böcek/küçük omurgalılarla beslenmeye ağırlık verir.",
        summary:
          "Doğada ortalama 10–12 yıl yaşarlar; işitme duyularının keskinliği ileri yaşta bile avlanmalarını kolaylaştırır."
      }
    },
    threats: [
      "Sulak alanların kurutulması ve tarıma açılması",
      "Otlak yangınları",
      "Kürk ticareti için yerel avcılık"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Yüksek Perdeli İletişim Çağrısı & Tıslama",
      rangeText: "800 m'ye kadar",
      freqRange: "1.200 – 3.500 Hz (Keskin Tiz)",
      description:
        "Sazlıklar arasında görsel temas kesildiğinde yüksek perdeli, keskin ve tekrarlı çağrılarla iletişim kurar; tehdit anında hızlı tıslama ve tükürme sesleri çıkarır.",
      audioUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Artis,_serval_kat_-_SoundCloud_-_Beeld_en_Geluid.ogg",
      isExactSpecies: true,
      audioSource: "Wikimedia Commons / Beeld en Geluid — Gerçek Serval Kaydı",
      synthProfile: "serval"
    },
    metrics: {
      weightKg: 13,
      weightDisplay: "9 – 18 kg",
      speedKmh: 64,
      speedDisplay: "64 km/sa",
      lengthCm: 85,
      lengthDisplay: "67 – 100 cm",
      huntSuccessPct: 50,
      huntSuccessDisplay: "%48 – %50",
      lifespan: "10 – 12 yıl (doğada)"
    }
  },
  {
    id: "caracal",
    name: "Karakulak",
    scientificName: "Caracal caracal",
    englishName: "Caracal",
    group: "orta",
    groupLabel: "Orta Boy Kedi",
    iucn: "LC",
    iucnLabel: "Asgari Endişe (LC)",
    isProtected: false,
    conservationNote:
      "Küresel ölçekte Asgari Endişe (LC) statüsündedir; ancak CITES Ek II (Asya popülasyonları Ek I) altındadır ve Kuzey Afrika'da nadirleştiği için yerel koruma önlemleri uygulanır.",
    populationTrend: "Stabil",
    socialType: "Yalnız (Soliter & Bölgeci)",
    habitats: ["savan", "col"],
    regions: ["kuzey", "dogu", "guney", "bati"],
    habitatText: "Yarı çöller, kurak savanlar, kayalık tepeler ve sık çalılıklar",
    region: "Güney Afrika, Namibya, Botsvana, Kenya, Tanzanya, Fas, Cezayir ve Batı Afrika kurak kuşağı",
    image: "https://upload.wikimedia.org/wikipedia/commons/b/b5/Caracal_in_South_Africa_-_by_Shaun_MItchem.jpg",
    theme: {
      paletteName: "Kızıl-Bakır Çöl & Püskül",
      accent: "#B84724",
      soft: "rgba(184, 71, 36, 0.1)",
      border: "rgba(184, 71, 36, 0.42)",
      bgTint: "rgba(184, 71, 36, 0.04)"
    },
    tagline: "Siyah püsküllü kulaklarıyla ünlü, havadaki kuşları yakalayan akrobat.",
    description:
      "Türkçe adını kulaklarının arkasındaki yoğun siyah renkten ve uzun tüy püsküllerinden alan karakulak, güçlü arka bacaklarıyla kurak arazilerin en çevik orta boy yırtıcısıdır. Uzun süre su içmeden yalnızca avlarından aldığı nemle yaşayabilir.",
    favoritePrey: "Kaya Porsuğu, Tavşan & Uçan Kuşlar",
    preyIds: ["hyrax", "hare", "guineafowl", "impala", "grass_rat"],
    preyList: ["Kaya Porsuğu (Hyrax)", "Savan Tavşanı", "Uçan Kuşlar (Beç Tavuğu)", "Kemirgenler", "Küçük Antiloplar", "Genç Ceylan"],
    huntingStyle:
      "Genellikle gece avlanır; kemirgenler, tavşanlar, küçük antiloplar ve sürpriz sıçrayışlarla uçan kuşlar ana besin kaynaklarıdır.",
    funFact:
      "Karakulağın kulaklarını bağımsız olarak hareket ettiren 20'den fazla kas bulunur; bu sayede 3 metre yükseğe sıçrayıp tek harekette birden fazla kuşu havada yakalayabilir.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 4 Ay (Yavruluk)",
        livesWith: "Yalnızca annesiyle (terk edilmiş yerdomuzu yuvaları veya kayalık oyuklarda saklanır)",
        feeding:
          "İlk 6 hafta sadece anne sütüyle beslenir; 6. haftadan itibaren katı ete geçer ve 3–4 aylıkken tamamen sütten kesilir.",
        summary:
          "Gözleri 10 günde açılır; 1 aylıkken annenin peşinden yuvadan çıkıp çevreyi keşfetmeye başlarlar."
      },
      youth: {
        ageRange: "4 – 12 Ay (Gençlik & Ayrılma)",
        separation: "9–10 aylıkken anne onları bağımsızlığa zorlar ve gençler kendi kurak bölgelerini aramak için dağılır; erkekler 50–100 km uzağa kadar göç edebilir.",
        feeding:
          "Gençlikte fare, kertenkele ve küçük kuşlarla başlar; 1 yaşından sonra kendi ağırlığının 2–3 katı küçük antilopları bile devirebilir.",
        summary:
          "Tamamen yalnız ve bölgeci yetişirler; üreme dönemi dışında diğer karakulaklarla karşılaşmaktan kaçınırlar."
      },
      elder: {
        ageRange: "9 – 12 Yaş (Yaşlılık)",
        lifestyle:
          "İleri yaşta arka bacak sıçrama gücü hafifçe azaldığından daha korunaklı kayalık çalılıklarda yerleşik yaşarlar.",
        feeding:
          "Büyük antilopları kovalamak yerine kaya porsuğu, yer kuşları ve kemirgenler gibi enerji açısından verimli avları tercih ederler.",
        summary:
          "Su ihtiyacını avlarından karşılayabildikleri için kurak mevsimlerde bile yaşlı bireyler dirençli kalabilir."
      }
    },
    threats: [
      "Küçükbaş hayvancılıkla yaşanan çatışmalar",
      "Yaşam alanlarının tarım arazisine dönüşmesi",
      "Trafik kazaları"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Keskin Havlama & Boğuk Hırıltı (Bark)",
      rangeText: "1 km'ye kadar",
      freqRange: "400 – 1.800 Hz (Kısa Uyarı)",
      description:
        "Diğer birçok kediden farklı olarak özellikle üreme döneminde ve uyarı anında öksürüğü andıran kısa, sert bir havlama (bark) sesi çıkarır; ayrıca mırıldar ve tıslar.",
      audioUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Cat_hissing_-_Zabuhailo.wav",
      isExactSpecies: false,
      audioSource: "Wikimedia Commons — Gerçek Kedigil Tıslama & Uyarı Kaydı (WAV)",
      synthProfile: "caracal"
    },
    metrics: {
      weightKg: 14,
      weightDisplay: "8 – 20 kg",
      speedKmh: 80,
      speedDisplay: "80 km/sa",
      lengthCm: 80,
      lengthDisplay: "65 – 95 cm",
      huntSuccessPct: 40,
      huntSuccessDisplay: "%38 – %42",
      lifespan: "10 – 12 yıl (doğada)"
    }
  },
  {
    id: "african-golden-cat",
    name: "Afrika Altın Kedisi",
    scientificName: "Caracal aurata",
    englishName: "African Golden Cat",
    group: "orta",
    groupLabel: "Orta Boy Kedi",
    iucn: "VU",
    iucnLabel: "Koruma Altında • Hassas (VU)",
    isProtected: true,
    conservationNote:
      "IUCN Kırmızı Liste'de Hassas (VU) ve CITES Ek II altındadır; Afrika'ya tamamen endemik olduğu için Kongo Havzası milli parklarında kritik koruma önceliğine sahiptir.",
    populationTrend: "Azalıyor",
    socialType: "Yalnız & Gizemli (Soliter)",
    habitats: ["orman"],
    regions: ["orta", "bati", "dogu"],
    habitatText: "Orta ve Batı Afrika'nın yoğun tropikal yağmur ormanları ve bambu ormanları",
    region: "Kongo DC, Gabon, Kamerun, Fildişi Sahili, Gana, Liberya ve Uganda yağmur ormanları",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4f/Caracal_aurata_Tanzania.png",
    theme: {
      paletteName: "Kongo Kestanesi & Orman",
      accent: "#9C4126",
      soft: "rgba(156, 65, 38, 0.1)",
      border: "rgba(156, 65, 38, 0.42)",
      bgTint: "rgba(46, 94, 62, 0.04)"
    },
    tagline: "Afrika'nın en gizemli, yalnızca yağmur ormanlarına özgü endemik kedisi.",
    description:
      "Afrika kıtasına tamamen endemik olan ve bilimsel olarak en az gözlemlenebilmiş yaban kedisidir. Kürk rengi kızıl-altın tonlarından duman grisine kadar değişiklik gösterebilir; oldukça utangaç ve yalnız bir yaşam sürer.",
    favoritePrey: "Orman Kemirgenleri & Mavi Duiker",
    preyIds: ["duiker", "grass_rat", "hyrax", "guineafowl", "agama"],
    preyList: ["Orman Kemirgenleri", "Mavi Duiker (Orman Antilobu)", "Ağaç Porsuğu", "Orman Kuşları", "Küçük Maymunlar", "Sürüngenler"],
    huntingStyle:
      "Hem orman zemininde hem de ağaçlarda çevikçe hareket eder; ağaç sıçanları, küçük maymunlar, duiker antilopları ve orman kuşlarıyla beslenir.",
    funFact:
      "Yaban hayatında ilk kez 2002 yılında fotokapanla net olarak görüntülendiği için biyologlar tarafından 'Afrika'nın en gizli kedisi' olarak anılır.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 4 Ay (Yavruluk)",
        livesWith: "Yalnızca annesiyle (içi oyuk dev yağmur ormanı ağaç gövdelerinde veya kök kovuklarında)",
        feeding:
          "Hızlı gelişirler; ilk 6 hafta anne sütü emer, 6. haftadan itibaren katı orman avlarına geçiş yapar ve yaklaşık 3–4 ayda sütten kesilir.",
        summary:
          "Doğada genelde 1–2 yavru doğar; yavrular sık kanopi altında leopar ve taçlı kartallardan büyük gizlilikle saklanır."
      },
      youth: {
        ageRange: "4 – 14 Ay (Gençlik & Bağımsızlık)",
        separation: "Yaklaşık 10–12 aylıkken anneden ayrılıp sık orman içinde kendi av bölgesini kurar; dişiler 11, erkekler ~18 ayda erişkinliğe ulaşır.",
        feeding:
          "Genç bireyler orman zeminindeki dev sıçan ve farelerle avcılığa başlar; olgunlaşınca duiker antilopları ve ağaçtaki maymunları hedefleyebilir.",
        summary:
          "Sürü oluşturmazlar; leopar yoğunluğunun yüksek olduğu ormanlarda gündüzleri de aktif olarak rakiplerinden kaçınırlar."
      },
      elder: {
        ageRange: "9 – 12 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlandıkça tel tuzaklardan ve ormansızlaşmış sınırlardan uzak, derin ve el değmemiş çekirdek yağmur ormanı alanlarına çekilirler.",
        feeding:
          "Ağaç kovuklarındaki kemirgenler, yavaş yer kuşları ve zaman zaman taçlı kartalların bıraktığı av artıklarıyla beslenirler.",
        summary:
          "Biyolojisi hâlâ tam çözülmemiş olsa da doğada 10–12 yıl, koruma alanlarında 15 yıla kadar yaşayabildikleri bilinir."
      }
    },
    threats: [
      "Yağmur ormanlarının hızla tahrip edilmesi (ormansızlaşma)",
      "Diğer hayvanlar için kurulan tel tuzaklar (bushmeat tuzakları)",
      "Madencilik ve yol yapımıyla orman parçalanması"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Sessiz Orman Mırıltısı & Alçak Guruldama",
      rangeText: "Kısa mesafe (<300 m)",
      freqRange: "250 – 1.400 Hz (Yumuşak & Gizli)",
      description:
        "Yoğun yağmur ormanında büyük yırtıcıların dikkatini çekmemek için son derece sessizdir; doğada kayıt altına alınması çok nadir olup alçak mırıltı, guruldama ve tıslama ile iletişim kurar.",
      audioUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Felis_silvestris_catus_purrs.ogg",
      isExactSpecies: false,
      audioSource: "Wikimedia Commons — Gerçek Kedigil Alçak Mırıltı Kaydı (OGG)",
      synthProfile: "golden"
    },
    metrics: {
      weightKg: 11,
      weightDisplay: "5,5 – 16 kg",
      speedKmh: 50,
      speedDisplay: "~50 km/sa",
      lengthCm: 80,
      lengthDisplay: "61 – 101 cm",
      huntSuccessPct: 35,
      huntSuccessDisplay: "~%35 (tahmini)",
      lifespan: "10 – 12 yıl (doğada)"
    }
  },
  {
    id: "african-wildcat",
    name: "Afrika Yaban Kedisi",
    scientificName: "Felis lybica",
    englishName: "African Wildcat",
    group: "kucuk",
    groupLabel: "Küçük Kedi",
    iucn: "LC",
    iucnLabel: "Asgari Endişe (LC)",
    isProtected: false,
    conservationNote:
      "Asgari Endişe (LC) ve CITES Ek II statüsündedir; ancak evcil kedilerle melezleşme yüzünden genetik olarak saf yaban popülasyonları milli parklarda özel olarak izlenmektedir.",
    populationTrend: "Stabil",
    socialType: "Yalnız (Soliter)",
    habitats: ["savan", "col"],
    regions: ["kuzey", "nil", "bati", "dogu", "guney"],
    habitatText: "Çok kurak kum çölleri ve yoğun yağmur ormanları hariç tüm Afrika habitatları",
    region: "Afrika kıtasının neredeyse tamamı (Fas'tan Güney Afrika'ya, Mısır'dan Kenya'ya kadar)",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/19/Felis_silvestris_cafra.jpg",
    theme: {
      paletteName: "Kum-Gri & Sıcak Taş",
      accent: "#73634F",
      soft: "rgba(115, 99, 79, 0.1)",
      border: "rgba(115, 99, 79, 0.42)",
      bgTint: "rgba(115, 99, 79, 0.04)"
    },
    tagline: "Modern evcil kedilerin yaklaşık 10.000 yıl önceki doğrudan atası.",
    description:
      "İlk bakışta iri bir tekir ev kedisini andıran Afrika yaban kedisi, daha uzun bacakları, kum-gri kürkü ve kulak arkalarındaki kızılımsı tonuyla ayırt edilir. Kıtanın en geniş dağılıma sahip yaban kedisi türüdür.",
    favoritePrey: "Fareler & Gerbiller (%80)",
    preyIds: ["grass_rat", "hare", "guineafowl", "agama"],
    preyList: ["Fareler & Tarla Sıçanları", "Gerbiller", "Yer Kuşları", "Kertenkeleler", "Büyük Böcekler", "Yavru Tavşanlar"],
    huntingStyle:
      "Alacakaranlık ve gece saatlerinde sabırla bekleyerek fareler, gerbiller, kertenkeleler, böcekler ve yer kuşlarını avlar.",
    funFact:
      "Genetik araştırmalar, bugün evlerimizde yaşayan tüm evcil kedilerin (Felis catus) doğrudan Afrika yaban kedisinden (Felis lybica) evcilleştirildiğini ortaya koymuştur.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 2 Ay (Yavruluk)",
        livesWith: "Yalnızca annesi ve 2–4 kardeşiyle (kaya yarıkları, sık çalı altları veya terk edilmiş inlerde)",
        feeding:
          "5 haftalık olana kadar anne sütüyle beslenir; 5. haftada anne yavrulara canlı küçük kemirgenler getirerek avcılığı öğretir ve 2. ayda sütten kesilir.",
        summary:
          "Diğer tüm evcil kedilerin atası gibi yavrular oyun güreşleriyle pusu ve sıçrama reflekslerini çok erken kazanır."
      },
      youth: {
        ageRange: "2 – 8 Ay (Gençlik & Dağılma)",
        separation: "2–3 aylıkken anneyle gece avlarına katılır, 5–6 aylıkken tamamen bağımsızlaşıp annenin bölgesinden ayrılırlar.",
        feeding:
          "Gençlikte böcek, kertenkele ve küçük farelerle beslenir; 6. aydan itibaren diyetinin %80'ini kemirgenler oluşturur.",
        summary:
          "Sürü kurmazlar; her birey özellikle gece devriye gezdiği birkaç kilometrekarelik yalnız bir av alanı edinir."
      },
      elder: {
        ageRange: "10 – 15 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlanan bireyler yerleşik bölgelerinde gizli kalarak çakal ve büyük baykuşlardan korunur; insan yerleşimlerine yaklaşırlarsa melezleşme ve hastalık riski artar.",
        feeding:
          "Hızlı kuşlar yerine yuvalarının başında bekleyerek kolayca yakalanan fareler, çekirgeler ve sürüngenlerle beslenirler.",
        summary:
          "Yüksek uyum becerisi sayesinde küçük kediler arasında doğada en uzun yaşayabilen türlerden biridir (12–15 yıl)."
      }
    },
    threats: [
      "Serbest dolaşan evcil kedilerle melezleşme (genetik saflık kaybı)",
      "Evcil kedilerden bulaşan hastalıklar",
      "Tarım ilaçları ve trafik"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Gür Miyavlama & Sürekli Mırıltı",
      rangeText: "400 m'ye kadar",
      freqRange: "500 – 2.200 Hz (Tanıdık Kedi Tonu)",
      description:
        "Evcil kedilerin atası olarak çok benzer bir ses repertuvarına sahiptir; ancak yetişkin bireyler insanlar yerine çoğunlukla bölge savunmasında derin uluma ve çiftleşme çağrısı çıkarır.",
      audioUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Felis_silvestris_catus_meows.ogg",
      isExactSpecies: false,
      audioSource: "Wikimedia Commons — Gerçek Felis Cinsi Çağrı Kaydı (OGG)",
      synthProfile: "wildcat"
    },
    metrics: {
      weightKg: 5,
      weightDisplay: "3 – 6,5 kg",
      speedKmh: 48,
      speedDisplay: "48 km/sa",
      lengthCm: 58,
      lengthDisplay: "45 – 75 cm",
      huntSuccessPct: 42,
      huntSuccessDisplay: "~%42",
      lifespan: "12 – 15 yıl (doğada)"
    }
  },
  {
    id: "black-footed-cat",
    name: "Kara Ayaklı Kedi",
    scientificName: "Felis nigripes",
    englishName: "Black-footed Cat",
    group: "kucuk",
    groupLabel: "Küçük Kedi",
    iucn: "VU",
    iucnLabel: "Koruma Altında • Hassas (VU)",
    isProtected: true,
    conservationNote:
      "IUCN Kırmızı Liste'de Hassas (VU) ve CITES Ek I kapsamında en yüksek düzeyde uluslararası koruma altındadır; dünyada yalnızca Güney Afrika bölgesinde yaşar.",
    populationTrend: "Azalıyor",
    socialType: "Yalnız & Gececi (Soliter)",
    habitats: ["col", "savan"],
    regions: ["guney"],
    habitatText: "Güney Afrika'nın yarı kurak bozkırları, Karoo ovaları ve kuru savanları",
    region: "Yalnızca Güney Afrika, Namibya ve Botsvana'nın kurak bozkırlarına endemik",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/52/Black_Footed_Cat.jpg",
    theme: {
      paletteName: "Karoo Gece Kehribarı",
      accent: "#8E5E3B",
      soft: "rgba(142, 94, 59, 0.1)",
      border: "rgba(142, 94, 59, 0.42)",
      bgTint: "rgba(142, 94, 59, 0.04)"
    },
    tagline: "Afrika'nın en küçük kedisi ama %60 başarıyla dünyanın en ölümcül avcısı.",
    description:
      "Yalnızca 1 ila 2 kilogram ağırlığındaki bu minik kedi, sevimli görünümünün ardında inanılmaz bir metabolizma ve kararlılık gizler. Adını, sıcak zeminden koruyan koyu siyah pati tabanlarından alır.",
    favoritePrey: "Karoo Faresi, Gerbil & Yer Kuşları",
    preyIds: ["grass_rat", "guineafowl", "agama", "hare"],
    preyList: ["Karoo Faresi & Gerbil", "Bozkır Yer Kuşları", "Sivri Fareler", "Gece Kertenkeleleri", "Çekirge & Örümcekler", "Kap Tavşanı (nadir)"],
    huntingStyle:
      "Tamamen gececidir; bir gecede 16 kilometre yürüyebilir, kemirgen yuvalarının başında saatlerce hareketsiz bekler ve tek gecede 10–14 küçük av yakalayabilir.",
    funFact:
      "Yaklaşık %60'lık avlanma başarı oranıyla tüm kedigiller içinde en yüksek başarı yüzdesine sahiptir — bu oran Afrika aslanının iki katından fazladır.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 2 Ay (Yavruluk)",
        livesWith: "Yalnızca annesiyle (eski termit tepecikleri ve bahar tavşanı çukurlarında gizlenir)",
        feeding:
          "Çok hızlı büyürler; 4–5 haftalıkken katı ete başlar ve yalnızca 6–8 haftalıkken (2 ayda) tamamen sütten kesilirler.",
        summary:
          "Tehlike anında anne tek bir uyarı sesi çıkardığında minik yavrular saniyeler içinde donup yere yapışarak çakallardan gizlenir."
      },
      youth: {
        ageRange: "2 – 6 Ay (Gençlik & Erken Bağımsızlık)",
        separation: "3–4 aylık gibi çok erken bir yaşta bağımsız avlanmaya başlarlar; 5–6 ayda anneden tamamen ayrılırlar. Erkekler uzağa giderken dişiler bazen annesinin komşu bozkırında kalır.",
        feeding:
          "Hızlı metabolizmaları nedeniyle her gece vücut ağırlıklarının yaklaşık %20'si kadar (10–14 küçük kemirgen, kuş ve böcek) avlanmak zorundadırlar.",
        summary:
          "Sürü kurmazlar; ufacık boyutlarına rağmen son derece cesur ve yalnız gece avcılarıdır."
      },
      elder: {
        ageRange: "8 – 12 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlandıkça gecelik 16 km'lik uzun yürüyüşleri kısaltıp termit yuvalarının çevresinde 'otur-ve-bekle' pususuyla enerji tasarrufu yaparlar.",
        feeding:
          "Su içmeden yaşayabildikleri için ileri yaşta da nemce zengin fare, kertenkele ve gece böcekleriyle hem besin hem su ihtiyacını karşılarlar.",
        summary:
          "Doğada çakal ve baykuşlara yakalanmazlarsa 10 yıla kadar yaşayabilirler; koruma altındaki en nadir küçük kedilerdendir."
      }
    },
    threats: [
      "Aşırı otlatma nedeniyle bozkır habitatının bozulması",
      "Çiftliklerde çakal ve karakulak için kullanılan zehirli yemler",
      "Parçalanmış küçük popülasyon yapısı"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Güçlü Gece Bozkır Çağrısı",
      rangeText: "1 km'ye kadar (boyutuna göre rekor!)",
      freqRange: "350 – 1.200 Hz (Derin Yankılı)",
      description:
        "Yalnızca 1,6 kg ağırlığında olmasına rağmen açık Karoo bozkırlarında 1 kilometre öteden duyulabilen şaşırtıcı derecede güçlü, derin çağrılar çıkarır.",
      audioUrl: "https://archive.org/download/animals-and-birds-sound-effects/01%20Cat%2C%20Meowing%2C%20Excited%20Tom%20Cat%2C%20Animal.mp3",
      isExactSpecies: false,
      audioSource: "Internet Archive — Gerçek Gür Felis Gece Çağrısı (MP3)",
      synthProfile: "blackfooted"
    },
    metrics: {
      weightKg: 1.6,
      weightDisplay: "1 – 2,4 kg",
      speedKmh: 35,
      speedDisplay: "~35 km/sa",
      lengthCm: 43,
      lengthDisplay: "35 – 52 cm",
      huntSuccessPct: 60,
      huntSuccessDisplay: "%60 (En Yüksek!)",
      lifespan: "10 – 12 yıl (doğada)"
    }
  },
  {
    id: "sand-cat",
    name: "Kum Kedisi",
    scientificName: "Felis margarita",
    englishName: "Sand Cat",
    group: "kucuk",
    groupLabel: "Küçük Kedi",
    iucn: "LC",
    iucnLabel: "Asgari Endişe (LC)",
    isProtected: false,
    conservationNote:
      "Küresel olarak Asgari Endişe (LC) ve CITES Ek II altındadır; ancak yasa dışı evcil hayvan ticareti nedeniyle Fas, Cezayir ve Nijer başta olmak üzere birçok ülkede avlanması yasaktır.",
    populationTrend: "Bilinmiyor",
    socialType: "Yalnız & Göçebe Çöl Sakini (Soliter)",
    habitats: ["col"],
    regions: ["kuzey", "nil"],
    habitatText: "Sahra Çölü'nün kumulları, taşlık çöl düzlükleri ve kurak vadiler",
    region: "Fas, Cezayir, Tunus, Nijer, Mali, Moritanya ve Mısır'ın Sahra çölleri",
    image: "assets/images/sand-cat.jpg",
    theme: {
      paletteName: "Sahra Kumulu Beji",
      accent: "#AF863F",
      soft: "rgba(175, 134, 63, 0.11)",
      border: "rgba(175, 134, 63, 0.45)",
      bgTint: "rgba(175, 134, 63, 0.04)"
    },
    tagline: "Sahra'nın iz bırakmayan çöl uzmanı; kızgın kumlarda yalıtımlı patilerle yürür.",
    description:
      "Gerçek çöl koşullarına kusursuz adapte olmuş tek kedi türü olan kum kedisi, geniş üçgen kulakları sayesinde yer altındaki kemirgenlerin sesini bile duyar. Pati altlarındaki yoğun tüyler hem kavurucu kumdan korur hem de arkasında neredeyse hiç ayak izi bırakmaz.",
    favoritePrey: "Arap Tavşanı (Jerboa) & Boynuzlu Engerek",
    preyIds: ["jerboa", "viper", "agama", "grass_rat"],
    preyList: ["Çöl Arap Tavşanı (Jerboa)", "Kum Gerbilleri", "Boynuzlu Engerek Yılanı", "Çöl Kertenkeleleri", "Çöl Kuşları", "Akrep & Böcekler"],
    huntingStyle:
      "Gündüzleri serin yuvalarda saklanır, geceleri kum tepelerinde dolaşarak çöl fareleri, kertenkeleler ve hatta zehirli boynuzlu engerek yılanlarını avlar.",
    funFact:
      "Kum kedileri tüm yaşamlarını hiç su içmeden geçirebilir; ihtiyaç duydukları sıvının tamamını avladıkları çöl canlılarından karşılarlar.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 2 Ay (Yavruluk)",
        livesWith: "Yalnızca annesiyle (gündüz 50°C sıcaktan koruyan derin yeraltı kum oyuklarında)",
        feeding:
          "İlk 5 hafta anne sütüyle beslenir; 5. haftada kum dışına çıkıp katı çöl avlarıyla tanışır ve 2 aylıkken tamamen sütten kesilir.",
        summary:
          "Çölün zorlu koşulları nedeniyle yavrular son derece hızlı büyür; patilerindeki ısı yalıtımlı tüyler erken haftalarda kalınlaşır."
      },
      youth: {
        ageRange: "3 – 8 Ay (Gençlik & Çöle Açılma)",
        separation: "3–4 aylıkken bağımsız avlanmaya başlar, 6–8 aylıkken anneden tamamen ayrılıp Sahra'nın geniş kumullarında kendi rotasını çizerler.",
        feeding:
          "Gençlikte kertenkele, böcek ve gerbil avlar; ustalaştıkça zehirli boynuzlu engerek yılanlarını başından vurarak etkisiz hale getirmeyi öğrenir.",
        summary:
          "Sabit küçük bir bölge yerine avın bol olduğu kumullar arasında dolaşan yalnız, yarı-göçebe bir yaşam sürerler."
      },
      elder: {
        ageRange: "7 – 10 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlandıkça eski tilki veya kemirgen yuvalarını sık sık dönüşümlü kullanarak aşırı sıcak ve soğuktan korunmaya daha çok özen gösterirler.",
        feeding:
          "Hızlı zıplayan jerboaları kovalamak yerine yer altındaki kemirgenleri dinleyip kazarak çıkarmaya ve kertenkele avlamaya odaklanırlar.",
        summary:
          "Büyük avlarını kumun altına gömüp ertesi gece yemek üzere saklama alışkanlığı yaşlı kum kedilerinin hayatta kalmasını sağlar."
      }
    },
    threats: [
      "Çöl ekosistemlerinin insan faaliyetleriyle tahribi",
      "Yasa dışı egzotik evcil hayvan ticareti",
      "İklim değişikliği kaynaklı av azalması"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Kısa Çöl Havlaması (Chihuahua Bark)",
      rangeText: "500 m'ye kadar",
      freqRange: "700 – 2.400 Hz (Hızlı Ritimli)",
      description:
        "Üreme mevsiminde Sahra gecelerinde küçük bir köpeğin havlamasını andıran kısa, keskin ve yüksek tempolu sesler çıkararak uzak mesafedeki eşlerini bulur.",
      audioUrl: "https://archive.org/download/animals-and-birds-sound-effects/06%20Tom%20Cat%2C%20Meowing.mp3",
      isExactSpecies: false,
      audioSource: "Internet Archive — Gerçek Küçük Kedi Çağrısı (MP3)",
      synthProfile: "sandcat"
    },
    metrics: {
      weightKg: 2.5,
      weightDisplay: "1,5 – 3,5 kg",
      speedKmh: 40,
      speedDisplay: "40 km/sa",
      lengthCm: 48,
      lengthDisplay: "39 – 57 cm",
      huntSuccessPct: 45,
      huntSuccessDisplay: "~%45",
      lifespan: "8 – 10 yıl (doğada)"
    }
  },
  {
    id: "jungle-cat",
    name: "Bataklık Kedisi",
    scientificName: "Felis chaus",
    englishName: "Jungle Cat",
    group: "kucuk",
    groupLabel: "Küçük Kedi",
    iucn: "LC",
    iucnLabel: "Asgari Endişe (LC)",
    isProtected: false,
    conservationNote:
      "Küresel ölçekte Asgari Endişe (LC) ve CITES Ek II statüsündedir; ancak Afrika kıtasında yalnızca Mısır'ın Nil havzasında yaşadığı için yerel popülasyonu sulak alan kaybına karşı hassastır.",
    populationTrend: "Azalıyor",
    socialType: "Yalnız (Aile Yavru Döneminde Birlikte)",
    habitats: ["sulak"],
    regions: ["nil"],
    habitatText: "Nil Nehri Vadisi, sazlıklar, bataklıklar ve Mısır vahaları",
    region: "Afrika kıtasında yalnızca Mısır (Nil Deltası, Nil Vadisi ve Feyyum/Dakhla vahaları)",
    image: "https://upload.wikimedia.org/wikipedia/commons/b/b6/Felis_chaus.jpg",
    theme: {
      paletteName: "Nil Sazlığı & Turkuaz",
      accent: "#217A8C",
      soft: "rgba(33, 122, 140, 0.1)",
      border: "rgba(33, 122, 140, 0.42)",
      bgTint: "rgba(33, 122, 140, 0.04)"
    },
    tagline: "Nil kıyılarının usta yüzücüsü; suyu seven nadir yaban kedilerinden biri.",
    description:
      "İngilizce adının aksine yoğun ormanlardan ziyade sazlık ve sulak alanları tercih eden bataklık kedisi, Afrika kıtasında yalnızca Mısır'ın Nil havzasında yaşar. Uzun bacakları, tek renkli kum-kahve kürkü ve kulak uçlarındaki küçük püskülleriyle tanınır.",
    favoritePrey: "Su Kuşları, Kemirgenler & Balık",
    preyIds: ["grass_rat", "guineafowl", "hare", "agama"],
    preyList: ["Bataklık Kemirgenleri", "Su Kuşları & Ördekler", "Nil Balıkları", "Kurbağalar", "Su Yılanları", "Büyük Böcekler"],
    huntingStyle:
      "Sazlık kenarlarında gündüz ve gece aktiftir; kemirgenler, su kuşları, kurbağalar ve suya dalarak yakaladığı balıklarla beslenir.",
    funFact:
      "Antik Mısır mezar duvar resimlerinde sıkça tasvir edilen bataklık kedisi, Nil kıyısında su kuşu avlayan firavunlara eşlik eden evcilleştirilmiş kediler arasında yer almıştır.",
    lifeCycle: {
      cub: {
        ageRange: "0 – 2 Ay (Yavruluk)",
        livesWith: "Anne (ve ilginç biçimde erkek bataklık kedisi de zaman zaman yavruyu koruyarak aileye yakın kalır!)",
        feeding:
          "Yaklaşık 6–7 hafta anne sütü emer; 7. haftadan itibaren katı et ve su kıyısı avlarını yemeye başlar, 2. ayda sütten kesilir.",
        summary:
          "Yavrular yoğun papirüs ve kamış sazlıklarının içine örülen korunaklı yuvalarda büyür."
      },
      youth: {
        ageRange: "3 – 8 Ay (Gençlik & Ayrılma)",
        separation: "4–5 aylıkken bağımsızlaşıp sazlık boyunca kendi sulak alan bölgesini aramaya çıkarlar; 11–18 ayda erişkin olurlar.",
        feeding:
          "Gençlikte kurbağa, böcek ve küçük farelerle başlar; yüzme becerisi geliştikçe suya dalarak balık ve su kuşu avlar.",
        summary:
          "Sürü kurmazlar; erişkin olduklarında nehir ve kanal kıyılarında yalnız, bölgeci bir yaşam sürerler."
      },
      elder: {
        ageRange: "9 – 12 Yaş (Yaşlılık)",
        lifestyle:
          "Yaşlanan bireyler Nil kıyısındaki insan baskısından uzak, sık sazlık ve tarım kanalı kenarlarında sakin bir düzen kurar.",
        feeding:
          "Su kenarında pusu kurarak kolayca ulaşabildikleri kurbağa, sığ su balıkları ve kemirgenlerle beslenirler.",
        summary:
          "İyi yüzücü olmaları yaşlılıkta bile hem tehlikelerden kaçmalarını hem de besin çeşitliliğini korumalarını sağlar."
      }
    },
    threats: [
      "Nil Deltası'ndaki sulak alanların kurutulması",
      "Yoğun tarım ve kentleşme baskısı",
      "Yerel tuzaklama ve zehirlenme"
    ],
    vocalization: {
      canRoar: false,
      primaryCall: "Derin Sazlık Çağrısı & Alçak Öksürük",
      rangeText: "450 m'ye kadar",
      freqRange: "300 – 1.500 Hz (Derin Tınılı)",
      description:
        "Diğer küçük kedilere kıyasla daha kalın ve derinden gelen bir miyavlama ile öksürük benzeri bir çağrı çıkarır; Nil sazlıkları boyunca özellikle gece iletişim kurar.",
      audioUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Gru%C3%B1ido_gato_%28Chacha%29.ogg",
      isExactSpecies: false,
      audioSource: "Wikimedia Commons — Gerçek Derin Kedigil Hırıltısı (OGG)",
      synthProfile: "jungle"
    },
    metrics: {
      weightKg: 7.5,
      weightDisplay: "4 – 12 kg",
      speedKmh: 48,
      speedDisplay: "~48 km/sa",
      lengthCm: 72,
      lengthDisplay: "60 – 94 cm",
      huntSuccessPct: 40,
      huntSuccessDisplay: "~%40",
      lifespan: "10 – 12 yıl (doğada)"
    }
  }
];

const HABITATS_DATA = [
  {
    id: "savan",
    title: "Savan & Açık Otlaklar",
    subtitle: "Serengeti'den Kalahari sınırlarına uzanan altın düzlükler",
    description:
      "Afrika yaban kedilerinin en zengin buluşma alanı. Uzun otlar pusuya yatan serval ve leoparlara saklanma imkânı sunarken, geniş açık ovalar çitanın saatte 110 km'yi aşan takip koşularına ve aslan sürülerinin bölge hakimiyetine sahne olur.",
    icon: "☀️",
    accent: "#E4A13B"
  },
  {
    id: "col",
    title: "Sahra & Kurak Bozkırlar",
    subtitle: "Kavurucu gündüzler ve dondurucu gecelerin uzman avcıları",
    description:
      "Su kaynaklarının kıt olduğu Sahra kumullarında ve Güney Afrika'nın Karoo bozkırlarında yaşam, üstün adaptasyon ister. Kum kedisinin tüylü patileri, kara ayaklı kedinin gece enerjisi ve karakulağın susuzluğa dayanıklılığı bu ekosistemin mucizeleridir.",
    icon: "🏜️",
    accent: "#E06D44"
  },
  {
    id: "orman",
    title: "Ekvatoral Yağmur Ormanları",
    subtitle: "Orta ve Batı Afrika'nın zümrüt gölgelikleri",
    description:
      "Kongo Havzası'nın yoğun kanopisi altında ışık nadiren zemine ulaşır. Endemik Afrika altın kedisi burada neredeyse hiç görülmeden yaşarken, orman leoparları yüksek ağaç dallarını hem gözlem kulesi hem de kiler olarak kullanır.",
    icon: "🌿",
    accent: "#72BE6A"
  },
  {
    id: "sulak",
    title: "Nil Vadisi & Sulak Sazlıklar",
    subtitle: "Su kıyılarında sessiz adımlar ve çevik sıçrayışlar",
    description:
      "Nehir deltaları, bataklıklar ve nemli sazlıklar kuşlar, kurbağalar ve kemirgenler açısından bereketlidir. Mısır'ın Nil Vadisi'ndeki bataklık kedisi yüzme becerisiyle, Sahra Altı sazlıklarındaki serval ise dev kulaklarıyla bu habitatın efendisidir.",
    icon: "💧",
    accent: "#54B5C4"
  }
];

const REGIONS_DATA = [
  {
    id: "kuzey",
    name: "Kuzey Afrika & Sahra",
    climate: "Hiper-kurak Çöl & Atlas Dağları",
    hotspot: "Sahra Kumulları & Ahaggar",
    description:
      "Dünyanın en büyük sıcak çölü olan Sahra, su içmeden yaşayabilen kum kedisine ve son derece nadir Kuzeybatı Afrika çitasına ev sahipliği yapar.",
    highlight: "Kum kedisinin ana yaşam alanı"
  },
  {
    id: "nil",
    name: "Nil Vadisi & Mısır",
    climate: "Nehir Deltası, Sazlık & Çöl Vahaları",
    hotspot: "Nil Deltası & Feyyum Vahası",
    description:
      "Afrika kıtasında bataklık kedisinin yaşadığı tek coğrafya olan Nil havzası, kurak çölün ortasında bereketli bir sulak koridor oluşturur.",
    highlight: "Afrika'da Bataklık Kedisi'nin tek yuvası"
  },
  {
    id: "bati",
    name: "Batı Afrika",
    climate: "Kıyı Yağmur Ormanları & Sahel Savanları",
    hotspot: "Taï Ormanı & W-Arly-Pendjari",
    description:
      "Sahel'in kurak sınırından Gine Körfezi'nin sık ormanlarına uzanan bu kuşak, endemik Afrika altın kedisi ile kritik tehlikedeki Batı Afrika aslanlarını barındırır.",
    highlight: "Batı orman koridoru & Sahel geçişi"
  },
  {
    id: "orta",
    name: "Orta Afrika & Kongo Havzası",
    climate: "Ekvatoral Tropikal Yağmur Ormanı",
    hotspot: "Kongo Havzası & Gabon Ormanları",
    description:
      "Afrika'nın yeşil kalbi olan Kongo Havzası, kıtanın en gizemli ve yalnızca bu ormanlara özgü yırtıcısı Afrika altın kedisinin merkezidir.",
    highlight: "Afrika Altın Kedisi'nin endemik kalbi"
  },
  {
    id: "dogu",
    name: "Doğu Afrika Savanları",
    climate: "Açık Savan, Büyük Yarık Vadisi & Dağ Ormanları",
    hotspot: "Serengeti, Masai Mara & Ngorongoro",
    description:
      "Büyük göçlerin yaşandığı Serengeti ve Masai Mara; aslan sürüleri, ağaçlardaki leoparlar, koşan çitalar ve sazlık servallarıyla en yoğun yaban kedisi çeşitliliğine sahiptir.",
    highlight: "En yüksek büyük kedi yoğunluğu"
  },
  {
    id: "guney",
    name: "Güney Afrika & Karoo",
    climate: "Yarı Kurak Bozkır, Kalahari & Savan",
    hotspot: "Karoo, Kalahari & Kruger",
    description:
      "Kruger'in büyük kedilerinden Kalahari çitalarına ve yalnızca bu bölgeye endemik %60 av başarı oranlı minik kara ayaklı kediye kadar eşsiz bir biyolojik çeşitlilik sunar.",
    highlight: "Kara Ayaklı Kedi'nin endemik vatanı"
  }
];

const COMPARE_PRESETS = [
  {
    label: "Hız vs. Güç",
    catA: "cheetah",
    catB: "lion",
    note: "Açık ovanın en hızlı koşucusu ile savanın en ağır süper yırtıcısı."
  },
  {
    label: "Dev vs. En Ölümcül",
    catA: "lion",
    catB: "black-footed-cat",
    note: "190 kg'lık aslan ile 1,6 kg'lık ama %60 av başarı oranlı minik dev."
  },
  {
    label: "Sıçrama Ustaları",
    catA: "serval",
    catB: "caracal",
    note: "3 metre dikey sıçrayabilen iki efsanevi orta boy Afrika kedisi."
  },
  {
    label: "Çöl vs. Orman",
    catA: "sand-cat",
    catB: "african-golden-cat",
    note: "Sahra kumullarının iz bırakmayan sakini ile Kongo ormanlarının hayaleti."
  }
];

const PREY_DATA = [
  {
    id: "wildebeest",
    name: "Mavi Gnu",
    scientificName: "Connochaetes taurinus",
    category: "otcul",
    categoryLabel: "Büyük Otçul",
    image: "https://upload.wikimedia.org/wikipedia/commons/0/0b/Connochaetes_taurinus.jpg",
    weight: "150 – 250 kg",
    defense: "Dev sürü göçü • 80 km/sa",
    info: "Serengeti'de 1,5 milyondan fazla bireyle büyük göçe çıkan temel savan otçulu. Aslan sürülerinin ana besin kaynağıdır; yavruları çitaların da hedefindedir.",
    huntedBy: ["lion", "cheetah"]
  },
  {
    id: "zebra",
    name: "Savan Zebrası",
    scientificName: "Equus quagga",
    category: "otcul",
    categoryLabel: "Büyük Otçul",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Plains_Zebra_Equus_quagga.jpg",
    weight: "220 – 320 kg",
    defense: "Çizgili sürü yanılsaması & güçlü tekme",
    info: "Siyah-beyaz çizgileri sürü halinde koşarken yırtıcıların tek bir hedefe odaklanmasını zorlaştırır. Güçlü arka tekmeleri bir aslanın çenesini kırabilir.",
    huntedBy: ["lion"]
  },
  {
    id: "buffalo",
    name: "Afrika Bufalosu",
    scientificName: "Syncerus caffer",
    category: "otcul",
    categoryLabel: "Büyük Otçul",
    image: "https://upload.wikimedia.org/wikipedia/commons/c/cb/African_Buffalo.JPG",
    weight: "500 – 900 kg",
    defense: "Kalın boynuz tacı & sürü karşı saldırısı",
    info: "Savanın en tehlikeli avıdır. Yalnızca koordineli büyük aslan sürüleri yetişkin bir bufaloyu devirebilir; bufalo sürüleri yaralı arkadaşlarını kurtarmak için aslanlara karşı saldırıya geçer.",
    huntedBy: ["lion"]
  },
  {
    id: "impala",
    name: "İmpala",
    scientificName: "Aepyceros melampus",
    category: "otcul",
    categoryLabel: "Büyük Otçul",
    image: "https://upload.wikimedia.org/wikipedia/commons/5/5b/Aepyceros_melampus.jpg",
    weight: "40 – 75 kg",
    defense: "3 metre yükseğe & 10 metre uzağa sıçrama",
    info: "Akasya orman kenarlarının çevik antilobu. Leoparların ağaç dallarına çıkardığı bir numaralı avdır; çitalar, aslanlar ve büyük karakulaklar tarafından da avlanır.",
    huntedBy: ["leopard", "cheetah", "lion", "caracal"]
  },
  {
    id: "gazelle",
    name: "Thomson Ceylanı",
    scientificName: "Eudorcas thomsonii",
    category: "otcul",
    categoryLabel: "Büyük Otçul",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/19/Eudorcas_thomsonii_2.jpg",
    weight: "15 – 30 kg",
    defense: "80 km/sa hız & ani zikzak manevralar",
    info: "Açık Doğu Afrika ovalarının hızlı koşucusu. Çitaların en sevdiği avdır; çitadan yavaş olsa da daha uzun süre dayanıklı koşabilir ve keskin dönüşlerle kurtulmaya çalışır.",
    huntedBy: ["cheetah", "lion"]
  },
  {
    id: "baboon",
    name: "Zeytin Babunu",
    scientificName: "Papio anubis",
    category: "memeli",
    categoryLabel: "Orta Boy Memeli",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/35/Olive_baboon_Ngorongoro.jpg",
    weight: "15 – 35 kg",
    defense: "Keskin köpek dişleri & kalabalık grup savunması",
    info: "Gündüzleri büyük gruplar halinde tehlikeli bir rakiptir; ancak leoparlar gece karanlığında uyuyan babunları ağaç tepelerinde sessizce avlamakta ustalaşmıştır.",
    huntedBy: ["leopard"]
  },
  {
    id: "warthog",
    name: "Yaban Domuzu",
    scientificName: "Phacochoerus africanus",
    category: "memeli",
    categoryLabel: "Orta Boy Memeli",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Day_23_Common_Warthog_%28Phacochoerus_africanus%29_male_..._%2853255525998%29_%28cropped%29.jpg",
    weight: "50 – 110 kg",
    defense: "Kıvrık savunma dişleri & yeraltı inine geri geri giriş",
    info: "Tehlike anında yerdomuzu çukurlarına geri geri girerek keskin dişlerini girişe yöneltir. Aslanlar ve leoparlar özellikle sabah yuvadan çıkış anında pusuya düşürür.",
    huntedBy: ["lion", "leopard"]
  },
  {
    id: "hyrax",
    name: "Kaya Porsuğu (Hyrax)",
    scientificName: "Procavia capensis",
    category: "memeli",
    categoryLabel: "Orta Boy Memeli",
    image: "https://upload.wikimedia.org/wikipedia/commons/7/7c/Procavia_capensis.jpg",
    weight: "2,5 – 4,5 kg",
    defense: "Kayalık yarıklar & nöbetçi uyarı çığlığı",
    info: "Görünüşte iri bir kemirgeni andırsa da genetik olarak filin yakın akrabasıdır. Kayalık tepelerde yaşayan karakulak ve leoparların en önemli enerji kaynaklarındandır.",
    huntedBy: ["caracal", "leopard", "african-golden-cat"]
  },
  {
    id: "duiker",
    name: "Mavi Duiker",
    scientificName: "Philantomba monticola",
    category: "memeli",
    categoryLabel: "Orta Boy Memeli",
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f2/Philantomba_monticola_1.jpg",
    weight: "3,5 – 6 kg",
    defense: "Sık orman çalılığına dalış (dalgıç antilop)",
    info: "Orta ve Batı Afrika yağmur ormanlarında yaşayan minik orman antilobu. Gizemli Afrika altın kedisinin ve orman leoparlarının temel büyük avıdır.",
    huntedBy: ["african-golden-cat", "leopard"]
  },
  {
    id: "hare",
    name: "Kap / Savan Tavşanı",
    scientificName: "Lepus capensis",
    category: "kemirgen",
    categoryLabel: "Kemirgen & Tavşan",
    image: "https://upload.wikimedia.org/wikipedia/commons/9/9e/Lepus_capensis_114837537.jpg",
    weight: "1,5 – 3 kg",
    defense: "60 km/sa patlama hızı & ani yön değiştirme",
    info: "Gece aktif, son derece çevik bir bozkır ve savan tavşanıdır. Çita, karakulak, serval, Afrika yaban kedisi ve hatta minik kara ayaklı kedi için değerli bir avdır.",
    huntedBy: ["cheetah", "caracal", "serval", "african-wildcat", "black-footed-cat", "jungle-cat"]
  },
  {
    id: "jerboa",
    name: "Çöl Arap Tavşanı (Jerboa)",
    scientificName: "Jaculus jaculus",
    category: "kemirgen",
    categoryLabel: "Kemirgen & Tavşan",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Jaculus_orientalis_Plzen_zoo_02.2011.jpg",
    weight: "45 – 75 g",
    defense: "Kanguru gibi 2–3 metre sıçrayış & gece gizliliği",
    info: "Sahra Çölü'nün uzun arka bacaklı gece kemirgeni. Kum kedisi dev üçgen kulaklarıyla yer altındaki tünellerde kıpırdayan jerboaları duyup kumu kazarak yakalar.",
    huntedBy: ["sand-cat"]
  },
  {
    id: "grass_rat",
    name: "Afrika Otlak Sıçanı",
    scientificName: "Arvicanthis niloticus",
    category: "kemirgen",
    categoryLabel: "Kemirgen & Tavşan",
    image: "https://upload.wikimedia.org/wikipedia/commons/e/ee/Arvicanthis_niloticus.jpg",
    weight: "80 – 200 g",
    defense: "Sık ot tünelleri & yüksek üreme hızı",
    info: "Servalin diyetinin %90'ını, Afrika yaban kedisinin ise %80'ini oluşturan kemirgen ailesinin en yaygın temsilcisi; küçük ve orta boy tüm Afrika kedilerinin temel besinidir.",
    huntedBy: ["serval", "african-wildcat", "black-footed-cat", "jungle-cat", "african-golden-cat", "caracal", "sand-cat"]
  },
  {
    id: "viper",
    name: "Boynuzlu Çöl Engereği",
    scientificName: "Cerastes cerastes",
    category: "kus_surungen",
    categoryLabel: "Kuş & Sürüngen",
    image: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Hornviper_Cerastes_cerastes.jpg",
    weight: "150 – 300 g",
    defense: "Kum altı kamuflajı & güçlü zehir",
    info: "Gözlerinin üzerindeki iki boynuz benzeri pulla tanınan zehirli Sahra yılanı. Kum kedileri inanılmaz hızlı pati darbeleriyle başını etkisiz hale getirip bu tehlikeli avı yakalayabilir.",
    huntedBy: ["sand-cat"]
  },
  {
    id: "guineafowl",
    name: "Beç Tavuğu & Yer Kuşları",
    scientificName: "Numida meleagris",
    category: "kus_surungen",
    categoryLabel: "Kuş & Sürüngen",
    image: "https://upload.wikimedia.org/wikipedia/commons/1/19/Numida_meleagris.jpg",
    weight: "1 – 1,6 kg",
    defense: "Gürültülü sürü alarmı & ani dikey havalanma",
    info: "Afrika savan ve çalılıklarında büyük sürüler halinde gezer. Karakulak ve serval, havalanan kuşları 3 metre dikey sıçrayışlarla havada yakalamalarıyla ünlüdür.",
    huntedBy: ["caracal", "serval", "cheetah", "african-wildcat", "black-footed-cat", "jungle-cat", "african-golden-cat"]
  },
  {
    id: "agama",
    name: "Afrika Kaya Kertenkelesi",
    scientificName: "Agama agama",
    category: "kus_surungen",
    categoryLabel: "Kuş & Sürüngen",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Red-headed_rock_agama_1.jpg",
    weight: "60 – 140 g",
    defense: "Hızlı kaya çatlağı kaçışı & kopabilen kuyruk",
    info: "Sıcak kayalarda ve kurak arazilerde güneşlenen çevik sürüngen. Özellikle küçük Afrika kedileri (kum kedisi, kara ayaklı kedi, yaban kedisi) için protein ve nem kaynağıdır.",
    huntedBy: ["sand-cat", "black-footed-cat", "african-wildcat", "serval", "jungle-cat", "african-golden-cat"]
  }
];

const HUNT_SCENES_DATA = [
  {
    id: "scene-lion-buffalo",
    catId: "lion",
    title: "Aslan Sürüsü Afrika Bufalosu Avında",
    location: "Sahra Altı Savan",
    preyTag: "Av: Afrika Bufalosu",
    image: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Lions_hunting_a_buffalo.jpg",
    caption:
      "Yetişkin bir Afrika bufalosu 800 kg'ı aşabilir; aslanlar bu zorlu avı ancak koordineli sürü baskısı ve arkadan kuşatmayla devirebilir."
  },
  {
    id: "scene-cheetah-gazelle",
    catId: "cheetah",
    title: "Çita Thomson Ceylanı Kovalamacasında",
    location: "Doğu Afrika Açık Ovası",
    preyTag: "Av: Thomson Ceylanı",
    image: "https://upload.wikimedia.org/wikipedia/commons/8/85/Cheetah_chasing_Thompsons_gazelle.jpg",
    caption:
      "Gündüz avlanan çita, saatte 100 km'yi aşan patlama hızıyla ceylanın keskin zikzak manevralarına kuyruğunu dümen gibi kullanarak karşılık verir."
  },
  {
    id: "scene-leopard-impala",
    catId: "leopard",
    title: "Leopar İmpala Avıyla Ağaç Dalında",
    location: "Kruger Ulusal Parkı, Güney Afrika",
    preyTag: "Av: İmpala",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/4/49/Day_11_Leopard_%28Panthera_pardus%29_with_impala_prey_in_a_tree_..._%2853226393048%29.jpg",
    caption:
      "Kendi ağırlığından ağır impalayı yüksek akasya dallarına taşıyan leopar, avını yerde bekleyen sırtlan ve aslanlardan bu yöntemle korur."
  },
  {
    id: "scene-serval-stalk",
    catId: "serval",
    title: "Serval Uzun Otlarda Radar Pususu",
    location: "Serengeti Ulusal Parkı, Tanzanya",
    preyTag: "Av: Otlak Kemirgeni",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/7/70/Leptailurus_serval_-Serengeti_National_Park%2C_Tanzania-8.jpg",
    caption:
      "Dev yuvarlak kulaklarıyla otların altındaki en küçük kıpırtıyı dinleyen serval, saniyeler içinde 3 metre dikey sıçrayışla avın üzerine iner."
  },
  {
    id: "scene-caracal-hunt",
    catId: "caracal",
    title: "Karakulak Serengeti'de Av Takibinde",
    location: "Serengeti, Tanzanya",
    preyTag: "Av: Tavşan & Yer Kuşları",
    image: "https://upload.wikimedia.org/wikipedia/commons/4/43/Caracal_hunting_in_the_serengeti.jpg",
    caption:
      "Siyah püsküllü kulakları ve güçlü arka bacaklarıyla çalılık kenarında sessizce yaklaşan karakulak, ani sprint ve yüksek sıçrayışla avını yakalar."
  },
  {
    id: "scene-lion-hyena",
    catId: "lion",
    title: "Aslan ve Benekli Sırtlan Av Rekabeti",
    location: "Masai Mara, Kenya",
    preyTag: "Rekabet: Av Savunması",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Panthera_leo_%26_Crocuta_crocuta.jpg",
    caption:
      "Afrika savanlarında avı yakalamak kadar korumak da hayati önem taşır; benekli sırtlanlar fırsat buldukça aslan ve çitaların avlarını çalmaya çalışır."
  }
];

window.AFRICA_CATS = {
  CATS_DATA,
  HABITATS_DATA,
  REGIONS_DATA,
  COMPARE_PRESETS,
  PREY_DATA,
  HUNT_SCENES_DATA
};
