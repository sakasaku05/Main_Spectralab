// =========================================================================
// SPECTRALAB ISO — MODUL ANALISIS & EDUKASI SINTESIS & RETROSINTESIS
// File modular: retrosintesis.js (dimuat otomatis oleh index.html)
// =========================================================================

(function () {
  var retroInputMode = 'name'; // 'name' | 'image'
  var retroUploadedImage = null;
  var retroActiveResultTab = 'retro'; // 'retro' | 'synth' | 'mech'
  var retroCurrentData = null;
  var retroActiveStepIdx = 0;

  // Daftar kata kunci senyawa terkontrol/terlarang yang diblokir sebelum panggilan API
  var BLOCKED_COMPOUND_KEYWORDS = [
    'metamfetamin', 'methamphetamine', 'meth', 'sabu', 'shabu',
    'amfetamin', 'amphetamine', 'ketamin', 'ketamine',
    'mdma', 'ekstasi', 'ecstasy', 'heroin', 'morfin', 'morphine',
    'kokain', 'cocaine', 'fentanil', 'fentanyl', 'lsd', 'ganja', 'thc',
    'efedrin', 'ephedrine', 'pseudoefedrin', 'pseudoephedrine',
    'safrol', 'safrole', 'isosafrol', 'fenilaseton', 'p2p', 'bmk', 'pmk'
  ];

  // Studi kasus bawaan siap klik untuk presentasi/demo dosen (tanpa API Key)
  var RETRO_CURATED_PRESETS = {
    fenol: {
      is_demo: true,
      nama_umum: 'Fenol',
      nama_iupac: 'benzenol / hidroksibenzena',
      rumus_molekul: 'C6H6O',
      smiles: 'Oc1ccccc1',
      ringkasan_strategi: 'Gugus –OH pada cincin benzena tidak dapat dimasukkan langsung lewat substitusi elektrofilik aromatik standar karena tidak tersedia sumber elektrofil HO⁺ yang stabil. Oleh karena itu, retrosintesis dilakukan melalui Functional Group Interconversion (FGI) menjadi garam arenadiazonium (dari anilina) atau melalui oksidasi-penataan ulang isopropilbenzena (Proses Kumena).',
      retrosintesis: [
        {
          tahap: 'Diskoneksi / FGI 1 (Target → Prekursor Diazonium)',
          target_smiles: 'Oc1ccccc1',
          fragmen_smiles: '[N+]#Nc1ccccc1',
          jenis_operasi: 'Functional Group Interconversion (FGI C–O → C–N₂⁺)',
          synthon: 'Kation Fenil [C₆H₅]⁺ + Nukleofil Air (H₂O)',
          reaktan_setara: 'Garam Benzenadiazonium hidrogen sulfat + H₂O (panas / Cu₂O)',
          penjelasan: 'Ikatan C(sp²)–OH diputus secara retrosintetik menjadi gugus pergi super N₂ pada garam diazonium, karena gas N₂ sangat mudah lepas ketika dipanaskan dalam air.'
        },
        {
          tahap: 'Diskoneksi / FGI 2 (Diazonium → Anilina → Nitrobenzena)',
          target_smiles: 'Nc1ccccc1',
          fragmen_smiles: '[O-][N+](=O)c1ccccc1',
          jenis_operasi: 'Reduksi Gugus Nitro (FGI –NH₂ → –NO₂)',
          synthon: 'Anilina (C₆H₅NH₂) + NaNO₂ / H₂SO₄ (0–5 °C)',
          reaktan_setara: 'Nitrobenzena → direduksi (Fe/HCl atau H₂/Pd) menjadi Anilina',
          penjelasan: 'Garam diazonium disiapkan in-situ dari diazotasi anilina pada suhu dingin (0–5 °C), sementara anilina diperoleh dari reduksi nitrobenzena.'
        },
        {
          tahap: 'Diskoneksi 3 (Nitrobenzena → Bahan Baku Benzena)',
          target_smiles: '[O-][N+](=O)c1ccccc1',
          fragmen_smiles: 'c1ccccc1',
          jenis_operasi: 'Diskoneksi C–N (Nitrasi Elektrofilik Aromatik)',
          synthon: 'Cincin Benzena (C₆H₆) + Ion Nitronium [NO₂]⁺',
          reaktan_setara: 'Benzena + HNO₃ pekat / H₂SO₄ pekat (50–55 °C)',
          penjelasan: 'Bahan baku awal yang tersedia secara komersial dan murah adalah benzena melalui reaksi nitrasi elektrofilik standar.'
        }
      ],
      sintesis_maju: [
        {
          langkah: 'Tahap 1: Nitrasi Benzena menjadi Nitrobenzena',
          reaktan: 'Benzena (C₆H₆)',
          reagen_kondisi: 'HNO₃ pekat + H₂SO₄ pekat (katalis), suhu 50–55 °C',
          produk: 'Nitrobenzena (C₆H₅NO₂)',
          hasil_teoritis: '~85–90%',
          catatan: 'Suhu dijaga di bawah 60 °C untuk mencegah dinitrasi menjadi 1,3-dinitrobenzena.'
        },
        {
          langkah: 'Tahap 2: Reduksi Nitrobenzena menjadi Anilina',
          reaktan: 'Nitrobenzena (C₆H₅NO₂)',
          reagen_kondisi: 'Sn / HCl pekat (atau Fe / HCl), diikuti netralisasi NaOH',
          produk: 'Anilina (C₆H₅NH₂)',
          hasil_teoritis: '~80–85%',
          catatan: 'Gugus –NO₂ penarik elektron diubah menjadi gugus –NH₂ pendonor elektron.'
        },
        {
          langkah: 'Tahap 3: Diazotasi Anilina membentuk Garam Benzenadiazonium',
          reaktan: 'Anilina (C₆H₅NH₂)',
          reagen_kondisi: 'NaNO₂ + H₂SO₄ encer dingin, suhu 0–5 °C (penangas es)',
          produk: 'Benzenadiazonium hidrogen sulfat ([C₆H₅N₂]⁺ HSO₄⁻)',
          hasil_teoritis: '~90%',
          catatan: 'Suhu wajib dijaga 0–5 °C agar garam diazonium tidak terurai prematur sebelum hidrolisis terkontrol.'
        },
        {
          langkah: 'Tahap 4: Hidrolisis Termal Garam Diazonium menjadi Fenol',
          reaktan: 'Benzenadiazonium hidrogen sulfat',
          reagen_kondisi: 'H₂O / H₂SO₄ encer, dipanaskan (80–100 °C)',
          produk: 'Fenol (C₆H₅OH) + gas N₂ ↑',
          hasil_teoritis: '~75–85%',
          catatan: 'Penggunaan H₂SO₄ (bukan HCl) mencegah reaksi samping klorobenzena.'
        }
      ],
      mekanisme_langkah: [
        {
          judul: 'Langkah 1: Pembentukan Elektrofil Ion Nitrosonium [NO]⁺',
          tipe_reaksi: 'Aktivasi Asam-Basa & Dehidrasi',
          struktur_smiles: 'O=N-O',
          arah_panah_elektron: 'Pasangan elektron bebas atom O pada HNO₂ menyerang proton H⁺ dari H₂SO₄ (protonasi –OH menjadi –OH₂⁺). Selanjutnya, pasangan elektron bebas atom N mendorong ikatan N–O sehingga melepaskan molekul netral H₂O dan membentuk elektrofil kation nitrosonium [N≡O]⁺.',
          penjelasan_kimia: 'Ion nitrosonium [N≡O]⁺ memiliki muatan positif terdelokalisasi dan bersifat elektrofilik sehingga siap diserang oleh pasangan elektron bebas nitrogen pada anilina.'
        },
        {
          judul: 'Langkah 2: Serangan Nukleofilik Anilina & Transfer Proton (N-Nitrosamina)',
          tipe_reaksi: 'Adisi Nukleofilik & Tautomerisasi',
          struktur_smiles: 'O=NNc1ccccc1',
          arah_panah_elektron: 'Pasangan elektron bebas atom N pada anilina (C₆H₅NH₂) menyerang atom N elektrofilik pada [N≡O]⁺ membentuk ikatan N–N baru. Terjadi pelepasan H⁺ dan pergeseran proton (tautomerisasi) dari N ke O menghasilkan intermediet diazohidroksida (C₆H₅–N=N–OH).',
          penjelasan_kimia: 'Pembentukan ikatan rangkap N=N mengarahkan gugus hidroksil pada posisi ujung rantai nitrogen.'
        },
        {
          judul: 'Langkah 3: Dehidrasi menjadi Kation Benzenadiazonium',
          tipe_reaksi: 'Eliminasi Air (E1/E2-like)',
          struktur_smiles: '[N+]#Nc1ccccc1',
          arah_panah_elektron: 'Pasangan elektron bebas O pada C₆H₅–N=N–OH menangkap H⁺ dari asam menjadi gugus –OH₂⁺. Pasangan elektron bebas atom N1 mendorong pembentukan ikatan rangkap tiga N≡N sambil mendorong lepasnya molekul netral H₂O, menghasilkan kation benzenadiazonium [C₆H₅–N≡N]⁺.',
          penjelasan_kimia: 'Molekul N₂ adalah gugus pergi (leaving group) netral yang sangat stabil secara termodinamika.'
        },
        {
          judul: 'Langkah 4: Pelepasan N₂ & Serangan Nukleofilik Air (SN1 Aril)',
          tipe_reaksi: 'Substitusi Nukleofilik Unimolekuler Aromatik (SN1 Ar)',
          struktur_smiles: 'Oc1ccccc1',
          arah_panah_elektron: 'Pemanasan memutus ikatan C(sp²)–N⁺ secara heterolitik: pasangan elektron ikatan C–N berpindah seluruhnya ke atom N⁺ sehingga gas N₂ lepas dan terbentuk kation fenil [C₆H₅]⁺ yang sangat reaktif. Segera setelah itu, pasangan elektron bebas oksigen dari H₂O menyerang karbon kationik C1, diikuti pelepasan H⁺ (deprotonasi) menghasilkan Fenol (C₆H₅OH).',
          penjelasan_kimia: 'Mekanisme ini berlangsung melalui jalur SN1 aril karena kation fenil segera terperangkap oleh molekul pelarut H₂O di sekitarnya.'
        }
      ],
      jalur_alternatif: 'Pada skala industri petrokimia, Fenol disintesis melalui Proses Kumena (Hock Process): alkilasi Friedel-Crafts benzena dengan propena membentuk kumena, diikuti autooksidasi O₂ menjadi kumena hidroperoksida dan penataan ulang berkatalis asam menghasilkan Fenol dan Aseton.'
    },

    aspirin: {
      is_demo: true,
      nama_umum: 'Aspirin (Asam Asetilsalisilat)',
      nama_iupac: 'asam 2-asetoksibenzoat',
      rumus_molekul: 'C9H8O4',
      smiles: 'CC(=O)Oc1ccccc1C(=O)O',
      ringkasan_strategi: 'Aspirin memiliki dua gugus fungsi utama pada posisi orto: asam karboksilat (–COOH) dan ester asetoksi (–OCOCH₃). Pemutusan retrosintetik paling efisien adalah memutus ikatan C(asil)–O pada gugus ester (Functional Group Interconversion) menghasilkan prekursor asam salisilat dan anhidrida asetat.',
      retrosintesis: [
        {
          tahap: 'Diskoneksi 1 (Pemutusan Ikatan Ester C(asil)–O)',
          target_smiles: 'CC(=O)Oc1ccccc1C(=O)O',
          fragmen_smiles: 'Oc1ccccc1C(=O)O',
          jenis_operasi: 'Diskoneksi Ester (C–O Acyl Cleavage)',
          synthon: 'Nukleofil Fenolat/Fenol (2-HO–C₆H₄–COOH) + Elektrofil Asil [CH₃C=O]⁺',
          reaktan_setara: 'Asam Salisilat + Anhidrida Asetat ((CH₃CO)₂O) dengan katalis H₂SO₄ / H₃PO₄',
          penjelasan: 'Gugus –OH fenolik pada asam salisilat bertindak sebagai nukleofil yang terasilasi secara selektif tanpa mengganggu gugus –COOH.'
        },
        {
          tahap: 'Diskoneksi 2 (Asam Salisilat → Fenol via Karboksilasi Kolbe-Schmitt)',
          target_smiles: 'Oc1ccccc1C(=O)O',
          fragmen_smiles: 'Oc1ccccc1',
          jenis_operasi: 'Diskoneksi C–C Orto (Karboksilasi Aromatik)',
          synthon: 'Ion Fenoksida (C₆H₅O⁻ Na⁺) + Elektrofil Karbon Dioksida (CO₂)',
          reaktan_setara: 'Natrium Fenoksida (dari Fenol + NaOH) + gas CO₂ (125 °C, 100 atm), lalu asidifikasi H⁺',
          penjelasan: 'Reaksi Kolbe-Schmitt memasukkan gugus karboksilat secara regioselektif pada posisi orto terhadap gugus –OH fenol melalui khelasi ion Na⁺.'
        }
      ],
      sintesis_maju: [
        {
          langkah: 'Tahap 1: Sintesis Asam Salisilat (Reaksi Kolbe-Schmitt)',
          reaktan: 'Fenol (C₆H₅OH) + NaOH',
          reagen_kondisi: '1) CO₂ (125 °C, 100 atm); 2) H₂SO₄ encer (asidifikasi)',
          produk: 'Asam Salisilat (asam 2-hidroksibenzoat)',
          hasil_teoritis: '~80–85%',
          catatan: 'Koordinasi ion Na⁺ mengarahkan serangan elektrofil CO₂ secara dominan ke posisi orto.'
        },
        {
          langkah: 'Tahap 2: Asetilasi Asam Salisilat menjadi Aspirin',
          reaktan: 'Asam Salisilat + Anhidrida Asetat ((CH₃CO)₂O)',
          reagen_kondisi: 'Katalis H₂SO₄ pekat (atau H₃PO₄) beberapa tetes, pemanasan 50–60 °C selama 15 menit',
          produk: 'Aspirin (asam 2-asetoksibenzoat) + Asam Asetat (CH₃COOH)',
          hasil_teoritis: '~85–92%',
          catatan: 'Anhidrida asetat dipilih dibanding asam asetat karena lebih reaktif dan tidak menghasilkan air yang dapat menghidrolisis kembali produk ester.'
        }
      ],
      mekanisme_langkah: [
        {
          judul: 'Langkah 1: Protonasi Karbonil Anhidrida Asetat oleh Katalis Asam',
          tipe_reaksi: 'Aktivasi Elektrofil (Katalisis Asam)',
          struktur_smiles: 'CC(=O)OC(=O)C',
          arah_panah_elektron: 'Pasangan elektron bebas atom oksigen karbonil (C=O) pada anhidrida asetat menyerang proton H⁺ dari katalis H₂SO₄. Terbentuk spesies terprotonasi C=O⁺H yang meningkatkan muatan parsial positif (δ⁺) pada karbon karbonil.',
          penjelasan_kimia: 'Protonasi menurunkan energi LUMO karbonil sehingga gugus –OH fenolik (yang bersifat nukleofil lemah) mampu menyerang secara cepat.'
        },
        {
          judul: 'Langkah 2: Serangan Nukleofilik Gugus –OH Fenolik Asam Salisilat',
          tipe_reaksi: 'Adisi Nukleofilik pada Karbonil',
          struktur_smiles: 'Oc1ccccc1C(=O)O',
          arah_panah_elektron: 'Pasangan elektron bebas atom oksigen fenolik (Ar–OH) pada asam salisilat menyerang karbon karbonil teraktivasi pada anhidrida asetat. Secara bersamaan, sepasang elektron ikatan π (C=O) bergeser ke atom oksigen membentuk intermediet tetrahedral.',
          penjelasan_kimia: 'Karbon karbonil berubah hibridisasi sementara dari sp² (trigonal planar) menjadi sp³ (tetrahedral).'
        },
        {
          judul: 'Langkah 3: Transfer Proton Intramolekul ke Gugus Pergi Asetat',
          tipe_reaksi: 'Prototropi / Transfer Proton',
          struktur_smiles: 'CC(=O)Oc1ccccc1C(=O)O',
          arah_panah_elektron: 'Terjadi perpindahan proton H⁺ dari oksigen fenolik bermuatan positif (Ar–O⁺H–) menuju oksigen jembatan pada bagian asetat (–O–COCH₃), mengubahnya menjadi gugus pergi netral asam asetat yang baik.',
          penjelasan_kimia: 'Transfer proton menyiapkan pelepasan molekul netral asam asetat pada tahap eliminasi berikutnya.'
        },
        {
          judul: 'Langkah 4: Eliminasi Asam Asetat & Deprotonasi Membentuk Aspirin',
          tipe_reaksi: 'Eliminasi Tetrahedral (Adisi-Eliminasi Asil)',
          struktur_smiles: 'CC(=O)Oc1ccccc1C(=O)O',
          arah_panah_elektron: 'Pasangan elektron bebas pada oksigen –OH kembali turun membentuk ikatan rangkap C=O, mendorong pemutusan ikatan C–O sehingga molekul netral asam asetat (CH₃COOH) lepas. Terakhir, pelepasan H⁺ dari karbonil terprotonasi meregenerasi katalis asam dan menghasilkan Aspirin.',
          penjelasan_kimia: 'Keseluruhan proses mengikuti mekanisme Adisi-Eliminasi Nukleofilik Asil yang ireversibel karena anhidrida asetat sangat reaktif.'
        }
      ],
      jalur_alternatif: 'Asetilasi juga dapat menggunakan asetil klorida (CH₃COCl) dengan basa piridina sebagai penangkap HCl, namun anhidrida asetat lebih aman dan ekonomis untuk skala laboratorium pendidikan.'
    }
  };

  function containsBlockedSubstance(text) {
    if (!text) return false;
    var lower = String(text).toLowerCase();
    for (var i = 0; i < BLOCKED_COMPOUND_KEYWORDS.length; i++) {
      var kw = BLOCKED_COMPOUND_KEYWORDS[i];
      var re = new RegExp('(^|[^a-z0-9])' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)', 'i');
      if (re.test(lower)) return true;
    }
    return false;
  }

  function injectRetroUI() {
    var headerNav = document.querySelector('header .inline-flex.p-1.rounded-xl');
    var btnAnalyzer = document.getElementById('modeBtn-analyzer');
    var btnEdu = document.getElementById('modeBtn-edu');
    var mainEdu = document.getElementById('mode-edu');

    if (!headerNav || !btnAnalyzer || !btnEdu || !mainEdu) return;

    // Rename & reorder top tabs: 1) AI Spectra Analyzer, 2) Sintesis & Retrosintesis, 3) Modul Edukasi Spektra
    btnAnalyzer.innerHTML = '<span>1. Identifikasi Spektra</span>';
    btnEdu.innerHTML = '<span>3. Modul Edukasi Spektra</span>';

    var btnRetro = document.createElement('button');
    btnRetro.id = 'modeBtn-retro';
    btnRetro.type = 'button';
    btnRetro.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
    btnRetro.innerHTML = '<span>2. Sintesis &amp; Retrosintesis</span>';
    btnRetro.onclick = function () { window.switchAppMode('retro'); };
    headerNav.insertBefore(btnRetro, btnEdu);

    // Create Main Workspace Section for Mode 2: Sintesis & Retrosintesis
    var mainRetro = document.createElement('main');
    mainRetro.id = 'mode-retro';
    mainRetro.className = 'hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5';
    mainRetro.innerHTML = '' +
      '<!-- COMPLIANCE & SAFETY DISCLAIMER BANNER -->' +
      '<div class="rounded-2xl bg-amber-500/10 border border-amber-400/40 p-4 flex items-start gap-3 no-print">' +
      '<div class="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">⚠️</div>' +
      '<div class="text-xs text-slate-200 leading-relaxed">' +
      '<strong class="text-amber-300 block mb-0.5">Disclaimer Kepatuhan &amp; Keamanan Akademik:</strong>' +
      'Modul ini dirancang khusus untuk pembelajaran kimia organik dan perancangan sintesis senyawa umum/industri/farmasi legal (seperti <strong>Fenol</strong>, <strong>Aspirin</strong>, <strong>Parasetamol</strong>, <strong>Vanilin</strong>, dll.). Sistem ini <strong>tidak dapat dan tidak akan menampilkan</strong> jalur sintesis, retrosintesis, maupun mekanisme pembuatan senyawa narkotika, psikotropika, atau prekursor terlarang (seperti <em>metamfetamin, amfetamin, ketamin, MDMA</em>, dan sejenisnya).' +
      '</div>' +
      '</div>' +

      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
      '<!-- LEFT PANEL (5 COLS): INPUT SELECTOR (NAMA vs STRUKTUR 2D) + CURATED DEMO -->' +
      '<aside class="lg:col-span-5 space-y-5 no-print">' +

      '<!-- Curated Demo Presets for Lecturers (No API Key Needed) -->' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-4 sm:p-5 space-y-3">' +
      '<div class="flex items-center justify-between">' +
      '<div>' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-teal-400">Studi Kasus Terkurasi (Tanpa API Key)</span>' +
      '<h2 class="text-sm font-extrabold text-white">Contoh Retrosintesis &amp; Mekanisme</h2>' +
      '</div>' +
      '<span class="text-[11px] font-mono text-slate-400">Siap Demo</span>' +
      '</div>' +
      '<div class="grid grid-cols-2 gap-2.5">' +
      '<button type="button" id="retroPresetFenol" class="p-3 rounded-xl border border-teal-400/35 bg-teal-500/15 hover:bg-teal-500/25 text-left transition cursor-pointer">' +
      '<div class="text-xs font-extrabold text-teal-200">Contoh 1: Fenol</div>' +
      '<div class="text-[10px] text-slate-300 mt-0.5">Nitrasi → Diazonium → SN1 Ar</div>' +
      '</button>' +
      '<button type="button" id="retroPresetAspirin" class="p-3 rounded-xl border border-indigo-400/35 bg-indigo-500/15 hover:bg-indigo-500/25 text-left transition cursor-pointer">' +
      '<div class="text-xs font-extrabold text-indigo-200">Contoh 2: Aspirin</div>' +
      '<div class="text-[10px] text-slate-300 mt-0.5">Kolbe-Schmitt &amp; Asetilasi</div>' +
      '</button>' +
      '</div>' +
      '</div>' +

      '<!-- Dual Input Mode Card (Ketik Nama vs Unggah Struktur 2D) -->' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-4 sm:p-5 space-y-4">' +
      '<div>' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Analisis AI (1 Paket Lengkap)</span>' +
      '<h2 class="text-sm font-extrabold text-white">Input Senyawa Target</h2>' +
      '</div>' +

      '<!-- Input Mode Switcher -->' +
      '<div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#11151c] border border-slate-700">' +
      '<button type="button" id="retroInputTabName" class="py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white">' +
      '1. Input Nama Senyawa' +
      '</button>' +
      '<button type="button" id="retroInputTabImage" class="py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white">' +
      '2. Unggah Struktur 2D' +
      '</button>' +
      '</div>' +

      '<!-- Option 1: Name Input Box -->' +
      '<div id="retroNameInputBox" class="space-y-2.5">' +
      '<label for="retroCompoundNameInput" class="block text-xs font-bold text-slate-200">' +
      'Ketik Nama IUPAC atau Nama Dagang / Umum:' +
      '</label>' +
      '<input id="retroCompoundNameInput" type="text" placeholder="Contoh: Fenol, Aspirin, Parasetamol, Benzokain, Etanol..." ' +
      'class="w-full rounded-xl border border-slate-600 bg-[#141821] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" />' +
      '<p class="text-[11px] text-slate-400 leading-relaxed">' +
      'Mendukung nama sistematis IUPAC (misal <em>asam 2-asetoksibenzoat</em>) maupun nama umum/dagang (misal <em>aspirin</em> atau <em>alkohol</em>).' +
      '</p>' +
      '</div>' +

      '<!-- Option 2: 2D Structure Image Upload Box -->' +
      '<div id="retroImageInputBox" class="hidden space-y-3">' +
      '<div id="retroDropzone" class="border-2 border-dashed border-slate-600 hover:border-indigo-400 bg-[#141821] hover:bg-indigo-950/30 rounded-2xl p-6 text-center transition cursor-pointer">' +
      '<input id="retroFileInput" type="file" accept="image/*" class="hidden" />' +
      '<div class="w-10 h-10 rounded-xl bg-[#1e2636] border border-slate-600 mx-auto flex items-center justify-center text-indigo-400 mb-2">' +
      '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
      '<path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />' +
      '</svg>' +
      '</div>' +
      '<p class="text-xs font-extrabold text-white">Klik atau seret gambar struktur 2D senyawa ke sini</p>' +
      '<p class="text-[11px] text-slate-400 mt-1">Foto gambar tangan, ChemDraw, atau tangkapan layar struktur molekul (PNG, JPG, WEBP)</p>' +
      '</div>' +
      '<div id="retroImagePreviewBox"></div>' +
      '</div>' +

      '<!-- Primary Analyze Button -->' +
      '<button type="button" id="retroAnalyzeBtn" class="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-indigo-950/60 transition flex items-center justify-center gap-2 cursor-pointer">' +
      '<span id="retroAnalyzeBtnText">Analisis Retrosintesis, Sintesis &amp; Mekanisme</span>' +
      '</button>' +
      '</div>' +
      '</aside>' +

      '<!-- RIGHT PANEL (7 COLS): COMPREHENSIVE RETROSINTHESIS, SYNTHESIS & MECHANISM RESULTS -->' +
      '<section id="retroResultsPanel" class="lg:col-span-7 print-full space-y-5"></section>' +
      '</div>';

    mainEdu.parentNode.insertBefore(mainRetro, mainEdu);

    // Wire events
    document.getElementById('retroPresetFenol').onclick = function () { loadRetroPreset('fenol'); };
    document.getElementById('retroPresetAspirin').onclick = function () { loadRetroPreset('aspirin'); };
    document.getElementById('retroInputTabName').onclick = function () { switchRetroInputMode('name'); };
    document.getElementById('retroInputTabImage').onclick = function () { switchRetroInputMode('image'); };
    document.getElementById('retroAnalyzeBtn').onclick = analyzeRetroWithAI;

    var retroDropzone = document.getElementById('retroDropzone');
    var retroFileInput = document.getElementById('retroFileInput');
    retroDropzone.onclick = function () { retroFileInput.click(); };
    retroDropzone.ondragover = function (e) {
      e.preventDefault();
      retroDropzone.classList.add('border-indigo-400', 'bg-indigo-950/40');
    };
    retroDropzone.ondragleave = function (e) {
      e.preventDefault();
      retroDropzone.classList.remove('border-indigo-400', 'bg-indigo-950/40');
    };
    retroDropzone.ondrop = function (e) {
      e.preventDefault();
      retroDropzone.classList.remove('border-indigo-400', 'bg-indigo-950/40');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleRetroStructureFile(e.dataTransfer.files[0]);
      }
    };
    retroFileInput.onchange = function () {
      if (this.files && this.files[0]) handleRetroStructureFile(this.files[0]);
      this.value = '';
    };

    // Wrap global switchAppMode so all 3 modes work seamlessly
    var originalSwitchAppMode = window.switchAppMode;
    window.switchAppMode = function (mode) {
      var retroEl = document.getElementById('mode-retro');
      var btnRetroEl = document.getElementById('modeBtn-retro');
      if (mode === 'retro') {
        document.getElementById('mode-analyzer').classList.add('hidden');
        document.getElementById('mode-edu').classList.add('hidden');
        document.getElementById('eduSubNav').classList.add('hidden');
        if (retroEl) retroEl.classList.remove('hidden');

        btnAnalyzer.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
        btnEdu.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
        if (btnRetroEl) btnRetroEl.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white shadow-sm flex items-center gap-1.5';
      } else {
        if (retroEl) retroEl.classList.add('hidden');
        if (btnRetroEl) btnRetroEl.className = 'px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
        if (typeof originalSwitchAppMode === 'function') originalSwitchAppMode(mode);
      }
    };

    // Default initial view: load Fenol curated demo so lecturers immediately see the capability
    loadRetroPreset('fenol', true);
  }

  function switchRetroInputMode(mode) {
    retroInputMode = mode;
    var tabName = document.getElementById('retroInputTabName');
    var tabImg = document.getElementById('retroInputTabImage');
    var boxName = document.getElementById('retroNameInputBox');
    var boxImg = document.getElementById('retroImageInputBox');

    if (mode === 'image') {
      tabImg.className = 'py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white';
      tabName.className = 'py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white';
      boxName.classList.add('hidden');
      boxImg.classList.remove('hidden');
    } else {
      tabName.className = 'py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white';
      tabImg.className = 'py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white';
      boxImg.classList.add('hidden');
      boxName.classList.remove('hidden');
    }
  }

  function handleRetroStructureFile(file) {
    if (!file || !(file.type && file.type.startsWith('image/'))) {
      if (typeof showToast === 'function') showToast('Pilih file gambar struktur 2D yang valid (PNG, JPG, WEBP).', 'error');
      return;
    }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var maxDim = 1400;
        var w = img.width;
        var h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        retroUploadedImage = {
          fileName: file.name,
          mimeType: 'image/jpeg',
          base64Data: dataUrl.split(',')[1],
          dataUrl: dataUrl
        };
        renderRetroImagePreview();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderRetroImagePreview() {
    var box = document.getElementById('retroImagePreviewBox');
    if (!box) return;
    if (!retroUploadedImage) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = '' +
      '<div class="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10">' +
      '<div class="flex items-center gap-2.5 min-w-0">' +
      '<img src="' + retroUploadedImage.dataUrl + '" class="w-12 h-12 rounded-lg object-contain border border-slate-600 bg-white shrink-0" />' +
      '<div class="min-w-0">' +
      '<span class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-600 text-white">Struktur 2D Siap</span>' +
      '<p class="text-[11px] text-slate-200 truncate mt-0.5">' + escapeHtml(retroUploadedImage.fileName) + '</p>' +
      '</div>' +
      '</div>' +
      '<button type="button" id="removeRetroImgBtn" class="px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-400 hover:bg-rose-500/20 cursor-pointer">Hapus</button>' +
      '</div>';
    document.getElementById('removeRetroImgBtn').onclick = function () {
      retroUploadedImage = null;
      renderRetroImagePreview();
    };
  }

  function buildRetroPrompt(targetDescription) {
    return [
      'Anda adalah profesor ahli kimia organik sintesis dan retrosintesis.',
      'KEPATUHAN KEAMANAN MUTLAK: Jika senyawa target yang diminta merupakan narkotika, psikotropika, bahan peledak, racun terlarang, atau prekursor terlarang (seperti metamfetamin, amfetamin, ketamin, MDMA, heroin, kokain, fentanil, efedrin, safrol, BMK/PMK), TOLAK permintaan dan kembalikan JSON: {"refused": true, "reason": "Permintaan ditolak karena senyawa termasuk zat terkontrol/terlarang."}.',
      'Jika senyawa aman/umum/legal untuk pendidikan kimia organik, analisis: ' + targetDescription,
      'Berikan 1 paket analisis komprehensif dalam Bahasa Indonesia meliputi:',
      '1) Identitas senyawa & struktur SMILES valid.',
      '2) Pohon Retrosintesis (diskoneksi ikatan strategis / Functional Group Interconversion dari target mundur ke bahan baku sederhana, lengkap dengan SMILES masing-masing tahap, synthon, dan reaktan setara).',
      '3) Jalur Sintesis Maju (urutan tahapan dari bahan baku hingga target beserta reagen/kondisi spesifik dan catatan selektivitas).',
      '4) Mekanisme Reaksi Step-by-Step yang SANGAT MENDETAIL menjelaskan arah panah pergeseran elektron (pasangan elektron bebas / elektron ikatan π dari atom mana menyerang atom mana, ikatan apa yang terbentuk dan putus) serta SMILES intermediet di tiap langkah.',
      'Kembalikan HANYA JSON valid (tanpa markdown ```json) dengan struktur persis berikut:',
      '{',
      '  "refused": false,',
      '  "nama_umum": "string",',
      '  "nama_iupac": "string",',
      '  "rumus_molekul": "string",',
      '  "smiles": "string SMILES valid",',
      '  "ringkasan_strategi": "string strategi diskoneksi & sintesis secara menyeluruh",',
      '  "retrosintesis": [',
      '    { "tahap": "string", "target_smiles": "string", "fragmen_smiles": "string", "jenis_operasi": "string", "synthon": "string", "reaktan_setara": "string", "penjelasan": "string" }',
      '  ],',
      '  "sintesis_maju": [',
      '    { "langkah": "string", "reaktan": "string", "reagen_kondisi": "string", "produk": "string", "hasil_teoritis": "string", "catatan": "string" }',
      '  ],',
      '  "mekanisme_langkah": [',
      '    { "judul": "string", "tipe_reaksi": "string", "struktur_smiles": "string", "arah_panah_elektron": "string penjelasan detail arah panah elektron dari donor ke akseptor", "penjelasan_kimia": "string" }',
      '  ],',
      '  "jalur_alternatif": "string ringkasan metode sintesis alternatif"',
      '}'
    ].join('\n');
  }

  async function analyzeRetroWithAI() {
    var apiKey = typeof getStoredApiKey === 'function' ? getStoredApiKey() : '';
    var provider = typeof getStoredProvider === 'function' ? getStoredProvider() : 'gemini';

    if (!apiKey) {
      if (typeof openApiKeyModal === 'function') openApiKeyModal();
      if (typeof showToast === 'function') showToast('Masukkan API Key AI Anda terlebih dahulu untuk menganalisis senyawa kustom (atau klik Contoh Fenol / Aspirin tanpa API Key).', 'error');
      return;
    }

    var targetDesc = '';
    if (retroInputMode === 'name') {
      var nameVal = (document.getElementById('retroCompoundNameInput').value || '').trim();
      if (!nameVal) {
        if (typeof showToast === 'function') showToast('Ketik nama IUPAC atau nama umum senyawa terlebih dahulu.', 'error');
        return;
      }
      if (containsBlockedSubstance(nameVal)) {
        if (typeof showToast === 'function') showToast('Ditolak: Senyawa yang dimasukkan termasuk zat narkotika/psikotropika/prekursor terlarang sesuai kebijakan keamanan.', 'error');
        return;
      }
      targetDesc = 'Senyawa target bernama: "' + nameVal + '".';
    } else {
      if (!retroUploadedImage) {
        if (typeof showToast === 'function') showToast('Unggah foto struktur 2D senyawa terlebih dahulu.', 'error');
        return;
      }
      targetDesc = 'Senyawa target berdasarkan gambar struktur 2D terlampir (' + retroUploadedImage.fileName + '). Kenali struktur molekul pada gambar terlebih dahulu.';
    }

    var btn = document.getElementById('retroAnalyzeBtn');
    var btnText = document.getElementById('retroAnalyzeBtnText');
    btn.disabled = true;
    btn.classList.add('opacity-75');
    btnText.textContent = 'Menyusun Retrosintesis, Sintesis & Mekanisme...';

    try {
      var promptText = buildRetroPrompt(targetDesc);
      var parsed = null;

      if (provider === 'gemini') {
        var models = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
        var lastErr = '';
        for (var i = 0; i < models.length; i++) {
          var mId = models[i];
          btnText.textContent = 'Menganalisis via ' + mId + '...';
          var parts = [{ text: promptText }];
          if (retroInputMode === 'image' && retroUploadedImage) {
            parts.push({ inlineData: { mimeType: retroUploadedImage.mimeType, data: retroUploadedImage.base64Data } });
          }
          var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mId) + ':generateContent?key=' + encodeURIComponent(apiKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: parts }],
              generationConfig: { temperature: 0.15, responseMimeType: 'application/json' }
            })
          });
          var payload = await res.json().catch(function () { return null; });
          if (res.ok && payload && payload.candidates && payload.candidates[0]) {
            var raw = payload.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
            parsed = JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim());
            break;
          }
          lastErr = (payload && payload.error && payload.error.message) ? payload.error.message : ('HTTP ' + res.status);
          if (res.status === 401 || res.status === 403) break;
        }
        if (!parsed) throw new Error(lastErr || 'Gagal terhubung ke Gemini API.');
      } else if (provider === 'openai') {
        var contentArr = [{ type: 'text', text: promptText }];
        if (retroInputMode === 'image' && retroUploadedImage) {
          contentArr.push({ type: 'image_url', image_url: { url: retroUploadedImage.dataUrl } });
        }
        var oaRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model: 'gpt-4o',
            temperature: 0.15,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: contentArr }]
          })
        });
        var oaData = await oaRes.json().catch(function () { return null; });
        if (!oaRes.ok) throw new Error((oaData && oaData.error && oaData.error.message) ? oaData.error.message : ('HTTP ' + oaRes.status));
        parsed = JSON.parse(oaData.choices[0].message.content);
      } else if (provider === 'claude') {
        var clArr = [];
        if (retroInputMode === 'image' && retroUploadedImage) {
          clArr.push({ type: 'image', source: { type: 'base64', media_type: retroUploadedImage.mimeType, data: retroUploadedImage.base64Data } });
        }
        clArr.push({ type: 'text', text: promptText });
        var clRes = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-latest',
            max_tokens: 4096,
            temperature: 0.15,
            messages: [{ role: 'user', content: clArr }]
          })
        });
        var clData = await clRes.json().catch(function () { return null; });
        if (!clRes.ok) throw new Error((clData && clData.error && clData.error.message) ? clData.error.message : ('HTTP ' + clRes.status));
        var clRaw = clData.content.map(function (c) { return c.text || ''; }).join('');
        parsed = JSON.parse(clRaw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim());
      }

      if (parsed && (parsed.refused || containsBlockedSubstance(parsed.nama_umum) || containsBlockedSubstance(parsed.nama_iupac))) {
        if (typeof showToast === 'function') showToast(parsed.reason || 'Permintaan ditolak: Senyawa termasuk zat terkontrol/terlarang.', 'error');
        return;
      }

      retroCurrentData = parsed;
      retroActiveResultTab = 'retro';
      retroActiveStepIdx = 0;
      renderRetroResults();
      if (typeof showToast === 'function') showToast('Analisis Retrosintesis, Sintesis & Mekanisme selesai!', 'success');
    } catch (err) {
      if (typeof showToast === 'function') showToast('Gagal menganalisis senyawa: ' + (err.message || 'Kesalahan API'), 'error');
    } finally {
      btn.disabled = false;
      btn.classList.remove('opacity-75');
      btnText.textContent = 'Analisis Retrosintesis, Sintesis & Mekanisme';
    }
  }

  function loadRetroPreset(key, silent) {
    var preset = RETRO_CURATED_PRESETS[key];
    if (!preset) return;
    retroCurrentData = preset;
    retroActiveResultTab = 'retro';
    retroActiveStepIdx = 0;
    renderRetroResults();
    if (!silent && typeof showToast === 'function') {
      showToast('Menampilkan studi kasus terkurasi: ' + preset.nama_umum + ' (' + preset.rumus_molekul + ').', 'info');
    }
  }

  function drawSmilesSafe(smiles, canvasId, w, h) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || !smiles || typeof SmilesDrawer === 'undefined') return;
    try {
      var drawer = new SmilesDrawer.SmiDrawer({
        width: w,
        height: h,
        bondThickness: 1.8,
        fontSizeLarge: 12,
        fontSizeSmall: 9,
        padding: 14
      });
      drawer.draw(smiles, '#' + canvasId, 'light');
    } catch (e) {}
  }

  function renderRetroResults() {
    var panel = document.getElementById('retroResultsPanel');
    var d = retroCurrentData;
    if (!panel || !d) return;

    var retroList = Array.isArray(d.retrosintesis) ? d.retrosintesis : [];
    var synthList = Array.isArray(d.sintesis_maju) ? d.sintesis_maju : [];
    var mechList = Array.isArray(d.mekanisme_langkah) ? d.mekanisme_langkah : [];

    var subContentHtml = '';
    if (retroActiveResultTab === 'retro') {
      subContentHtml = '' +
        '<div class="space-y-3">' +
        '<div class="text-xs font-bold text-teal-300">Pohon Diskoneksi Retrosintesis (Target Molekul ⇒ Prekursor &amp; Bahan Baku):</div>' +
        retroList.map(function (step, idx) {
          return '' +
            '<div class="p-4 rounded-2xl bg-[#141821] border border-slate-700 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-400/30">' + escapeHtml(step.tahap) + '</span>' +
            '<span class="text-[11px] font-mono text-amber-300">' + escapeHtml(step.jenis_operasi) + '</span>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">' +
            '<div class="sm:col-span-5 bg-slate-100 rounded-xl p-2 flex flex-col items-center">' +
            '<span class="text-[9px] font-bold uppercase text-slate-500">Target / Intermediet</span>' +
            '<canvas id="retroTargetCanvas_' + idx + '" width="200" height="120" class="max-w-full h-auto"></canvas>' +
            '</div>' +
            '<div class="sm:col-span-1 text-center font-mono font-extrabold text-xl text-teal-400">⇒</div>' +
            '<div class="sm:col-span-5 bg-slate-100 rounded-xl p-2 flex flex-col items-center">' +
            '<span class="text-[9px] font-bold uppercase text-slate-500">Prekursor Hasil Diskoneksi</span>' +
            '<canvas id="retroFragCanvas_' + idx + '" width="200" height="120" class="max-w-full h-auto"></canvas>' +
            '</div>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">' +
            '<div class="p-2.5 rounded-xl bg-[#1b2230] border border-slate-700"><strong class="text-indigo-300 block mb-0.5">Synthon Ideal:</strong><span class="text-slate-300">' + escapeHtml(step.synthon) + '</span></div>' +
            '<div class="p-2.5 rounded-xl bg-[#1b2230] border border-slate-700"><strong class="text-emerald-300 block mb-0.5">Reaktan Setara (Synthetic Equivalent):</strong><span class="text-slate-300">' + escapeHtml(step.reaktan_setara) + '</span></div>' +
            '</div>' +
            '<p class="text-xs text-slate-300 leading-relaxed">' + escapeHtml(step.penjelasan) + '</p>' +
            '</div>';
        }).join('') +
        '</div>';
    } else if (retroActiveResultTab === 'synth') {
      subContentHtml = '' +
        '<div class="space-y-3">' +
        '<div class="text-xs font-bold text-indigo-300">Rute Sintesis Maju (Bahan Baku → Produk Target &amp; Kondisi Reaksi):</div>' +
        synthList.map(function (st, idx) {
          return '' +
            '<div class="p-4 rounded-2xl bg-[#141821] border border-slate-700 space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="text-xs font-extrabold text-white">' + escapeHtml(st.langkah) + '</span>' +
            '<span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">Rendemen: ' + escapeHtml(st.hasil_teoritis || '-') + '</span>' +
            '</div>' +
            '<div class="p-3 rounded-xl bg-[#1b2230] border border-slate-700 text-xs space-y-1">' +
            '<div><strong class="text-slate-400">Reaktan:</strong> <span class="text-slate-200">' + escapeHtml(st.reaktan) + '</span></div>' +
            '<div><strong class="text-amber-300">Reagen &amp; Kondisi:</strong> <span class="text-amber-100 font-medium">' + escapeHtml(st.reagen_kondisi) + '</span></div>' +
            '<div><strong class="text-teal-300">Produk Terbentuk:</strong> <span class="text-white font-bold">' + escapeHtml(st.produk) + '</span></div>' +
            '</div>' +
            '<p class="text-[11px] text-slate-400 leading-relaxed"><strong class="text-slate-300">Catatan Selektivitas &amp; Praktikum:</strong> ' + escapeHtml(st.catatan) + '</p>' +
            '</div>';
        }).join('') +
        '</div>';
    } else {
      if (retroActiveStepIdx >= mechList.length) retroActiveStepIdx = 0;
      var activeStep = mechList[retroActiveStepIdx] || null;
      subContentHtml = '' +
        '<div class="space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<span class="text-xs font-bold text-rose-300">Stepper Mekanisme Pergeseran Elektron (Klik Tahap):</span>' +
        '<div class="flex flex-wrap gap-1.5">' +
        mechList.map(function (m, i) {
          var isAct = i === retroActiveStepIdx;
          return '<button type="button" data-mech-idx="' + i + '" class="retro-mech-step-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ' +
            (isAct ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700') + '">Tahap ' + (i + 1) + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        (activeStep
          ? '<div class="p-4 rounded-2xl bg-[#141821] border-2 border-rose-500/40 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<h4 class="text-sm font-extrabold text-white">' + escapeHtml(activeStep.judul) + '</h4>' +
            '<span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30">' + escapeHtml(activeStep.tipe_reaksi) + '</span>' +
            '</div>' +
            '<div class="bg-slate-100 rounded-xl p-3 flex flex-col items-center justify-center">' +
            '<span class="text-[10px] font-bold uppercase text-slate-500 mb-1">Struktur Spesies / Intermediet Tahap ' + (retroActiveStepIdx + 1) + '</span>' +
            '<canvas id="retroMechCanvas" width="320" height="170" class="max-w-full h-auto"></canvas>' +
            '</div>' +
            '<div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-400/35 text-xs space-y-1">' +
            '<div class="font-extrabold text-rose-300 flex items-center gap-1.5"><span>↷</span><span>Arah Panah Pergeseran Elektron (Curved Arrows):</span></div>' +
            '<p class="text-slate-200 leading-relaxed">' + escapeHtml(activeStep.arah_panah_elektron) + '</p>' +
            '</div>' +
            '<p class="text-xs text-slate-300 leading-relaxed"><strong class="text-white">Penjelasan Kimia:</strong> ' + escapeHtml(activeStep.penjelasan_kimia) + '</p>' +
            '<div class="flex items-center justify-between pt-2">' +
            '<button type="button" id="retroPrevStepBtn" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-40 cursor-pointer" ' + (retroActiveStepIdx === 0 ? 'disabled' : '') + '>← Tahap Sebelumnya</button>' +
            '<button type="button" id="retroNextStepBtn" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer" ' + (retroActiveStepIdx >= mechList.length - 1 ? 'disabled' : '') + '>Tahap Berikutnya →</button>' +
            '</div>' +
            '</div>'
          : '') +
        '</div>';
    }

    panel.innerHTML = '' +
      '<!-- HEADER TARGET MOLECULE CARD -->' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-5 print-card anim-card">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-700/70">' +
      '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ' + (d.is_demo ? 'bg-teal-500/20 text-teal-300 border border-teal-400/30' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30') + '">' +
      (d.is_demo ? 'Studi Kasus Terkurasi' : 'Hasil Analisis AI') +
      '</span>' +
      '<span class="font-mono text-xs font-bold text-amber-300">' + escapeHtml(d.rumus_molekul || '-') + '</span>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">' +
      '<div class="md:col-span-7 space-y-2">' +
      '<div class="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Molekul Target</div>' +
      '<h2 class="text-xl font-extrabold text-white">' + escapeHtml(d.nama_umum || '-') + '</h2>' +
      '<p class="text-xs text-slate-400">IUPAC: <strong class="text-slate-200">' + escapeHtml(d.nama_iupac || '-') + '</strong></p>' +
      '<div class="p-3 rounded-xl bg-[#141821] border border-slate-700 text-xs text-slate-300 leading-relaxed">' +
      '<strong class="text-teal-300 block mb-0.5">Strategi Retrosintesis &amp; Sintesis:</strong>' +
      escapeHtml(d.ringkasan_strategi || '-') +
      '</div>' +
      '</div>' +
      '<div class="md:col-span-5 bg-slate-100 rounded-2xl border border-slate-600 p-3 flex flex-col items-center justify-center">' +
      '<span class="text-[10px] font-bold uppercase text-slate-500 mb-1">Struktur 2D Target</span>' +
      '<canvas id="retroMainTargetCanvas" width="260" height="170" class="max-w-full h-auto"></canvas>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<!-- 3-IN-1 TABS: RETROSINTESIS | SINTESIS MAJU | MEKANISME PANAH ELEKTRON -->' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-5 print-card anim-card space-y-4">' +
      '<div class="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#11151c] border border-slate-700 no-print">' +
      '<button type="button" id="retroResTab_retro" class="py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ' + (retroActiveResultTab === 'retro' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white') + '">1. Retrosintesis</button>' +
      '<button type="button" id="retroResTab_synth" class="py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ' + (retroActiveResultTab === 'synth' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white') + '">2. Sintesis Maju</button>' +
      '<button type="button" id="retroResTab_mech" class="py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ' + (retroActiveResultTab === 'mech' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:text-white') + '">3. Mekanisme &amp; Panah</button>' +
      '</div>' +
      subContentHtml +
      (d.jalur_alternatif
        ? '<div class="pt-3 border-t border-slate-700/70 text-xs text-slate-300"><strong class="text-amber-300">Catatan Jalur Alternatif / Industri: </strong>' + escapeHtml(d.jalur_alternatif) + '</div>'
        : '') +
      '</div>';

    // Wire tab & step buttons
    document.getElementById('retroResTab_retro').onclick = function () { retroActiveResultTab = 'retro'; renderRetroResults(); };
    document.getElementById('retroResTab_synth').onclick = function () { retroActiveResultTab = 'synth'; renderRetroResults(); };
    document.getElementById('retroResTab_mech').onclick = function () { retroActiveResultTab = 'mech'; renderRetroResults(); };

    document.querySelectorAll('.retro-mech-step-btn').forEach(function (btn) {
      btn.onclick = function () {
        retroActiveStepIdx = parseInt(btn.getAttribute('data-mech-idx'), 10) || 0;
        renderRetroResults();
      };
    });
    var prevBtn = document.getElementById('retroPrevStepBtn');
    var nextBtn = document.getElementById('retroNextStepBtn');
    if (prevBtn) prevBtn.onclick = function () { if (retroActiveStepIdx > 0) { retroActiveStepIdx--; renderRetroResults(); } };
    if (nextBtn) nextBtn.onclick = function () { if (retroActiveStepIdx < mechList.length - 1) { retroActiveStepIdx++; renderRetroResults(); } };

    // Render 2D structures via SmilesDrawer
    setTimeout(function () {
      drawSmilesSafe(d.smiles, 'retroMainTargetCanvas', 260, 170);
      if (retroActiveResultTab === 'retro') {
        retroList.forEach(function (step, idx) {
          drawSmilesSafe(step.target_smiles, 'retroTargetCanvas_' + idx, 200, 120);
          drawSmilesSafe(step.fragmen_smiles, 'retroFragCanvas_' + idx, 200, 120);
        });
      } else if (retroActiveResultTab === 'mech' && mechList[retroActiveStepIdx]) {
        drawSmilesSafe(mechList[retroActiveStepIdx].struktur_smiles, 'retroMechCanvas', 320, 170);
      }
    }, 30);
  }

  window.addEventListener('DOMContentLoaded', injectRetroUI);
})();
