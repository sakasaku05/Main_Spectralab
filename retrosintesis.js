// =========================================================================
// SPECTRALAB ISO — FILE: retrosintesis.js
// Mengatur Tab 2 (Analisis Sintesis & Retrosintesis AI) dan
// Tab 4 (Modul Edukasi Retrosintesis, Sintesis Maju & Panah Elektron)
// =========================================================================

(function () {
  var retroInputMode = 'name'; // 'name' | 'image'
  var retroUploadedImage = null;
  var aiCurrentData = null;
  var aiResultTab = 'retro'; // 'retro' | 'synth' | 'mech'
  var aiMechStepIdx = 0;

  // State khusus Tab 4 (Modul Edukasi Retrosintesis & Mekanisme Terkurasi)
  var eduRetroKey = 'fenol';
  var eduRetroSubTab = 'retro'; // 'retro' | 'synth' | 'mech'
  var eduRetroStepIdx = 0;

  var BLOCKED_COMPOUND_KEYWORDS = [
    'metamfetamin', 'methamphetamine', 'meth', 'sabu', 'shabu',
    'amfetamin', 'amphetamine', 'ketamin', 'ketamine',
    'mdma', 'ekstasi', 'ecstasy', 'heroin', 'morfin', 'morphine',
    'kokain', 'cocaine', 'fentanil', 'fentanyl', 'lsd', 'ganja', 'thc',
    'efedrin', 'ephedrine', 'pseudoefedrin', 'pseudoephedrine',
    'safrol', 'safrole', 'isosafrol', 'fenilaseton', 'p2p', 'bmk', 'pmk'
  ];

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

  // =========================================================================
  // SVG VISUAL BUILDERS UNTUK SKEMA DISKONEKSI, SINTESIS & PANAH ELEKTRON
  // =========================================================================
  function buildDisconnectionSVG(cfg) {
    return '' +
      '<svg viewBox="0 0 720 205" class="w-full h-auto select-none bg-white rounded-xl border border-slate-300" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<marker id="retroDblArrow" viewBox="0 0 12 12" refX="8" refY="6" markerWidth="8" markerHeight="8" orient="auto">' +
      '<path d="M 1 1 L 11 6 L 1 11" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</marker>' +
      '</defs>' +
      '<rect x="0" y="0" width="720" height="30" fill="#f1f5f9"/>' +
      '<text x="16" y="20" font-family="Inter, sans-serif" font-weight="800" font-size="11" fill="#0f172a">SKEMA DISKONEKSI RETROSINTESIS — ' + escapeHtml(cfg.bondLabel) + '</text>' +

      '<rect x="18" y="46" width="248" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/>' +
      '<text x="142" y="66" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="10.5" fill="#475569">' + escapeHtml(cfg.leftTitle) + '</text>' +

      '<rect x="34" y="88" width="90" height="44" rx="10" fill="#eef2ff" stroke="#4f46e5" stroke-width="1.8"/>' +
      '<text x="79" y="115" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="13" fill="#312e81">' + escapeHtml(cfg.bondLeft) + '</text>' +

      '<line x1="124" y1="110" x2="168" y2="110" stroke="#0f172a" stroke-width="3"/>' +

      '<path d="M 146 76 Q 152 84 146 92 Q 140 100 146 108 Q 152 116 146 124 Q 140 132 146 140" fill="none" stroke="#e11d48" stroke-width="2.8" stroke-dasharray="5 3"/>' +
      '<rect x="111" y="144" width="72" height="20" rx="6" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.2"/>' +
      '<text x="147" y="158" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="9.5" fill="#be123c">Putus Ikatan</text>' +

      '<rect x="168" y="88" width="84" height="44" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.8"/>' +
      '<text x="210" y="115" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="13" fill="#92400e">' + escapeHtml(cfg.bondRight) + '</text>' +

      '<line x1="282" y1="105" x2="352" y2="105" stroke="#0f766e" stroke-width="2.4"/>' +
      '<line x1="282" y1="115" x2="352" y2="115" stroke="#0f766e" stroke-width="2.4"/>' +
      '<path d="M 344 97 L 364 110 L 344 123" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="322" y="90" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="10" fill="#0f766e">' + escapeHtml(cfg.arrowTag || 'Diskoneksi') + '</text>' +

      '<rect x="378" y="46" width="324" height="140" rx="12" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>' +
      '<text x="540" y="66" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="10.5" fill="#0f766e">SYNTHON &amp; PREKURSOR HASIL DISKONEKSI</text>' +

      '<rect x="394" y="82" width="134" height="48" rx="10" fill="#ffffff" stroke="#4f46e5" stroke-width="1.6"/>' +
      '<text x="461" y="103" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12" fill="#312e81">' + escapeHtml(cfg.rightFrag1) + '</text>' +
      '<text x="461" y="120" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" fill="#475569">' + escapeHtml(cfg.synthon1) + '</text>' +

      '<text x="540" y="112" text-anchor="middle" font-family="Inter, sans-serif" font-weight="900" font-size="16" fill="#0f766e">+</text>' +

      '<rect x="554" y="82" width="134" height="48" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>' +
      '<text x="621" y="103" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12" fill="#92400e">' + escapeHtml(cfg.rightFrag2) + '</text>' +
      '<text x="621" y="120" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" fill="#475569">' + escapeHtml(cfg.synthon2) + '</text>' +

      '<text x="540" y="168" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="10" fill="#0f766e">Reaktan Setara: ' + escapeHtml(cfg.reaktanSetara || '-') + '</text>' +
      '</svg>';
  }

  function buildCurvedArrowMechanismSVG(cfg) {
    return '' +
      '<svg viewBox="0 0 720 225" class="w-full h-auto select-none bg-white rounded-xl border border-slate-300" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<marker id="curvedRedArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">' +
      '<path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48"/>' +
      '</marker>' +
      '<marker id="reactArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">' +
      '<path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/>' +
      '</marker>' +
      '</defs>' +

      '<rect x="0" y="0" width="720" height="30" fill="#fff1f2"/>' +
      '<text x="16" y="20" font-family="Inter, sans-serif" font-weight="800" font-size="11" fill="#9f1239">DIAGRAM PANAH LENGKUNG PERGESERAN ELEKTRON (CURVED ARROWS)</text>' +

      '<rect x="24" y="96" width="168" height="68" rx="12" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>' +
      '<text x="108" y="114" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="9.5" fill="#4338ca">' + escapeHtml(cfg.donorRole) + '</text>' +
      '<text x="108" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="14" fill="#1e1b4b">' + escapeHtml(cfg.donorFormula) + '</text>' +
      '<text x="108" y="155" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="10" fill="#e11d48">' + escapeHtml(cfg.donorCharge || '•• (Pasangan Elektron)') + '</text>' +

      '<circle cx="152" cy="90" r="3" fill="#e11d48"/>' +
      '<circle cx="161" cy="90" r="3" fill="#e11d48"/>' +

      '<path d="M 158 84 C 190 42, 265 42, 294 90" fill="none" stroke="#e11d48" stroke-width="2.8" marker-end="url(#curvedRedArrow)"/>' +
      '<rect x="172" y="38" width="144" height="22" rx="6" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.2"/>' +
      '<text x="244" y="53" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="9.5" fill="#be123c">' + escapeHtml(cfg.arrowCaption) + '</text>' +

      '<rect x="234" y="96" width="180" height="68" rx="12" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>' +
      '<text x="324" y="114" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="9.5" fill="#b45309">' + escapeHtml(cfg.acceptorRole) + '</text>' +
      '<text x="324" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="14" fill="#78350f">' + escapeHtml(cfg.acceptorFormula) + '</text>' +
      '<text x="324" y="155" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="10" fill="#b45309">' + escapeHtml(cfg.acceptorCharge || 'Pusat Elektrofilik (δ+)') + '</text>' +

      (cfg.leavingFormula
        ? '<path d="M 358 94 C 378 60, 412 60, 422 88" fill="none" stroke="#e11d48" stroke-width="2.4" stroke-dasharray="4 2" marker-end="url(#curvedRedArrow)"/>' +
          '<text x="394" y="56" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="9" fill="#be123c">' + escapeHtml(cfg.leavingFormula) + '</text>'
        : '') +

      '<line x1="428" y1="130" x2="482" y2="130" stroke="#0f172a" stroke-width="2.6" marker-end="url(#reactArrow)"/>' +

      '<rect x="496" y="88" width="204" height="84" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>' +
      '<text x="598" y="108" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="10" fill="#047857">INTERMEDIET / PRODUK TAHAP INI</text>' +
      '<text x="598" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="13" fill="#064e3b">' + escapeHtml(cfg.productFormula) + '</text>' +
      '<text x="598" y="158" text-anchor="middle" font-family="Inter, sans-serif" font-size="9.5" fill="#065f46">' + escapeHtml(cfg.bondAction) + '</text>' +

      '<text x="24" y="206" font-family="Inter, sans-serif" font-size="10" fill="#475569">Keterangan: <tspan fill="#e11d48" font-weight="700">Panah lengkung merah penuh</tspan> = pergerakan sepasang elektron (2e⁻) membentuk ikatan baru / memutus ikatan.</text>' +
      '</svg>';
  }

  // =========================================================================
  // STUDI KASUS TERKURASI UNTUK TAB 4 (MODUL EDUKASI RETROSINTESIS & MEKANISME)
  // =========================================================================
  var CURATED_RETRO_LIBRARY = {
    fenol: {
      key: 'fenol',
      nama_umum: 'Fenol',
      nama_iupac: 'benzenol / hidroksibenzena',
      rumus_molekul: 'C₆H₆O',
      smiles: 'Oc1ccccc1',
      ringkasan_strategi: 'Gugus –OH pada cincin benzena tidak dapat dimasukkan langsung lewat substitusi elektrofilik aromatik standar. Strategi retrosintesis baku dilakukan melalui FGI gugus –OH menjadi garam benzenadiazonium (dari anilina ← nitrobenzena ← benzena).',
      retrosintesis: [
        {
          tahap: 'Diskoneksi / FGI 1: Pemutusan Ikatan C(aril)–OH',
          jenis_operasi: 'FGI (C–OH ⇒ C–N₂⁺)',
          target_smiles: 'Oc1ccccc1',
          fragmen_smiles: '[N+]#Nc1ccccc1',
          svgCfg: {
            leftTitle: 'Target: Fenol (C₆H₅–OH)',
            bondLeft: 'C₆H₅',
            bondRight: 'OH',
            bondLabel: 'Pemutusan Ikatan C(sp²)–O (FGI Diazonium)',
            arrowTag: 'FGI C–O',
            rightFrag1: '[C₆H₅]⁺',
            synthon1: 'Kation Fenil (Synthon)',
            rightFrag2: 'H₂O',
            synthon2: 'Nukleofil Air',
            reaktanSetara: 'Garam [C₆H₅N₂]⁺ HSO₄⁻ + H₂O (80–100 °C)'
          },
          penjelasan: 'Ikatan C–O diputus secara retrosintetik menjadi gugus pergi N₂⁺ pada garam diazonium, karena gas N₂ sangat mudah lepas saat dipanaskan dalam air.'
        },
        {
          tahap: 'Diskoneksi / FGI 2: Garam Diazonium ⇒ Anilina ⇒ Nitrobenzena',
          jenis_operasi: 'Diazotasi & Reduksi Nitro',
          target_smiles: 'Nc1ccccc1',
          fragmen_smiles: '[O-][N+](=O)c1ccccc1',
          svgCfg: {
            leftTitle: 'Intermediet: Anilina (C₆H₅–NH₂)',
            bondLeft: 'C₆H₅',
            bondRight: 'NH₂',
            bondLabel: 'FGI Gugus Amina ⇒ Gugus Nitro (–NO₂)',
            arrowTag: 'FGI Reduksi',
            rightFrag1: 'C₆H₅–NO₂',
            synthon1: 'Prekursor Nitrobenzena',
            rightFrag2: 'Fe / HCl',
            synthon2: 'Reduktor Logam-Asam',
            reaktanSetara: 'Nitrobenzena direduksi dengan Sn/HCl atau Fe/HCl'
          },
          penjelasan: 'Anilina disintesis dari reduksi gugus nitro pada nitrobenzena, lalu didiazotasi dengan NaNO₂/H₂SO₄ pada 0–5 °C.'
        },
        {
          tahap: 'Diskoneksi 3: Pemutusan C–N pada Nitrobenzena ⇒ Benzena',
          jenis_operasi: 'Diskoneksi C–N (Nitrasi SEA)',
          target_smiles: '[O-][N+](=O)c1ccccc1',
          fragmen_smiles: 'c1ccccc1',
          svgCfg: {
            leftTitle: 'Prekursor: Nitrobenzena (C₆H₅–NO₂)',
            bondLeft: 'C₆H₅',
            bondRight: 'NO₂',
            bondLabel: 'Pemutusan Ikatan C–N (Nitrasi Aromatik)',
            arrowTag: 'C–N SEA',
            rightFrag1: 'C₆H₆',
            synthon1: 'Bahan Baku Benzena',
            rightFrag2: '[NO₂]⁺',
            synthon2: 'Ion Nitronium',
            reaktanSetara: 'Benzena + HNO₃ pekat / H₂SO₄ pekat (50 °C)'
          },
          penjelasan: 'Benzena komersial dinitrasi dengan campuran asam nitrat pekat dan asam sulfat pekat.'
        }
      ],
      sintesis_maju: [
        {
          langkah: 'Tahap 1: Nitrasi Benzena',
          reaktan_smiles: 'c1ccccc1',
          reaktan_nama: 'Benzena (C₆H₆)',
          reagen_kondisi: 'HNO₃ pekat + H₂SO₄ pekat, 50–55 °C',
          produk_smiles: '[O-][N+](=O)c1ccccc1',
          produk_nama: 'Nitrobenzena (85–90%)',
          catatan: 'Suhu dijaga <60 °C agar tidak terjadi dinitrasi.'
        },
        {
          langkah: 'Tahap 2: Reduksi Nitrobenzena → Anilina',
          reaktan_smiles: '[O-][N+](=O)c1ccccc1',
          reaktan_nama: 'Nitrobenzena',
          reagen_kondisi: '1) Fe / HCl pekat; 2) NaOH (netralisasi)',
          produk_smiles: 'Nc1ccccc1',
          produk_nama: 'Anilina (80–85%)',
          catatan: 'Mengubah gugus penarik elektron –NO₂ menjadi –NH₂.'
        },
        {
          langkah: 'Tahap 3: Diazotasi Anilina',
          reaktan_smiles: 'Nc1ccccc1',
          reaktan_nama: 'Anilina',
          reagen_kondisi: 'NaNO₂ + H₂SO₄ encer, 0–5 °C (es)',
          produk_smiles: '[N+]#Nc1ccccc1',
          produk_nama: 'Benzenadiazonium HSO₄⁻ (~90%)',
          catatan: 'Pendinginan 0–5 °C mencegah dekomposisi dini.'
        },
        {
          langkah: 'Tahap 4: Hidrolisis Termal → Fenol',
          reaktan_smiles: '[N+]#Nc1ccccc1',
          reaktan_nama: 'Benzenadiazonium HSO₄⁻',
          reagen_kondisi: 'H₂O / H₂SO₄ encer, panaskan 80–100 °C',
          produk_smiles: 'Oc1ccccc1',
          produk_nama: 'Fenol + Gas N₂ ↑ (75–85%)',
          catatan: 'Pelepasan gas N₂ menjadi pendorong termodinamika reaksi.'
        }
      ],
      mekanisme_langkah: [
        {
          judul: 'Langkah 1: Pembentukan Elektrofil Ion Nitrosonium [N≡O]⁺',
          tipe_reaksi: 'Protonasi & Dehidrasi Asam Nitrit',
          struktur_smiles: 'O=N-O',
          svgCfg: {
            donorRole: 'DONOR ELEKTRON (BASA)',
            donorFormula: 'HO–N=O',
            donorCharge: '•• pada atom O (–OH)',
            acceptorRole: 'AKSEPTOR PROTON',
            acceptorFormula: 'H⁺ (H₂SO₄)',
            acceptorCharge: 'Proton Asam Kuat',
            arrowCaption: 'Serang H⁺ → Lepas H₂O',
            leavingFormula: '− H₂O (Lepas)',
            productFormula: '[N≡O]⁺ + H₂O',
            bondAction: 'Terbentuk elektrofil kuat [N≡O]⁺'
          },
          arah_panah_elektron: 'Pasangan elektron bebas atom O pada HNO₂ menyerang H⁺ membentuk –OH₂⁺, lalu pasangan elektron bebas N mendorong lepasnya molekul netral H₂O menghasilkan kation nitrosonium [N≡O]⁺.',
          penjelasan_kimia: 'Ion nitrosonium [N≡O]⁺ adalah elektrofil aktif yang diserang oleh nitrogen anilina.'
        },
        {
          judul: 'Langkah 2: Serangan Nukleofilik Anilina ke [N≡O]⁺',
          tipe_reaksi: 'Adisi Nukleofilik & Tautomerisasi',
          struktur_smiles: 'O=NNc1ccccc1',
          svgCfg: {
            donorRole: 'NUKLEOFIL (ANILINA)',
            donorFormula: 'C₆H₅–NH₂',
            donorCharge: '•• bebas pada atom N',
            acceptorRole: 'ELEKTROFIL NITROSONIUM',
            acceptorFormula: '[N≡O]⁺',
            acceptorCharge: 'Atom N bermuatan δ+',
            arrowCaption: 'Bentuk ikatan N–N baru',
            leavingFormula: 'π N≡O → O',
            productFormula: 'C₆H₅–N=N–OH',
            bondAction: 'Via N-nitrosamina → diazohidroksida'
          },
          arah_panah_elektron: 'Pasangan elektron bebas atom N anilina menyerang atom N pada [N≡O]⁺ membentuk ikatan N–N, diikuti pergeseran proton (tautomerisasi) menuju atom oksigen membentuk C₆H₅–N=N–OH.',
          penjelasan_kimia: 'Intermediet diazohidroksida siap mengalami eliminasi air pada tahap berikutnya.'
        },
        {
          judul: 'Langkah 3: Dehidrasi Menjadi Kation Benzenadiazonium',
          tipe_reaksi: 'Eliminasi Air Berkatalis Asam',
          struktur_smiles: '[N+]#Nc1ccccc1',
          svgCfg: {
            donorRole: 'PASANGAN BEBAS N1',
            donorFormula: 'C₆H₅–N=N–OH₂⁺',
            donorCharge: '•• N1 mendorong N≡N',
            acceptorRole: 'IKATAN N–O TERPROTONASI',
            acceptorFormula: '–N–OH₂⁺',
            acceptorCharge: 'Gugus pergi baik (H₂O)',
            arrowCaption: 'Bentuk N≡N, dorong H₂O',
            leavingFormula: '− H₂O lepas',
            productFormula: '[C₆H₅–N≡N]⁺',
            bondAction: 'Kation benzenadiazonium stabil di 0–5 °C'
          },
          arah_panah_elektron: 'Setelah –OH terprotonasi menjadi –OH₂⁺, pasangan elektron bebas atom N1 turun membentuk ikatan rangkap tiga N≡N sambil memutus ikatan N–O sehingga H₂O lepas.',
          penjelasan_kimia: 'Molekul N₂ yang terikat sangat stabil sehingga siap lepas saat dipanaskan.'
        },
        {
          judul: 'Langkah 4: Pelepasan N₂ & Serangan Nukleofilik H₂O (SN1 Aril)',
          tipe_reaksi: 'Substitusi Nukleofilik Unimolekuler Aromatik',
          struktur_smiles: 'Oc1ccccc1',
          svgCfg: {
            donorRole: 'NUKLEOFIL AIR (PELARUT)',
            donorFormula: 'H₂O',
            donorCharge: '•• pada atom oksigen',
            acceptorRole: 'KATION FENIL (HASIL −N₂)',
            acceptorFormula: '[C₆H₅]⁺',
            acceptorCharge: 'Orbital sp² kosong (+)',
            arrowCaption: 'Serang C1⁺ → Lepas H⁺',
            leavingFormula: '− H⁺ (Deprotonasi)',
            productFormula: 'C₆H₅–OH (Fenol)',
            bondAction: 'Ikatan C(aril)–O terbentuk sempurna'
          },
          arah_panah_elektron: 'Pemanasan memutus ikatan C1–N⁺ (pasangan elektron masuk ke N⁺ melepas gas N₂ ↑) membentuk kation fenil [C₆H₅]⁺. Pasangan elektron bebas atom O air langsung menyerang C1⁺, diikuti deprotonasi H⁺ menghasilkan Fenol.',
          penjelasan_kimia: 'Reaksi SN1 aril ini menjadi jalur laboratorium standar untuk sintesis fenol dari turunan anilina.'
        }
      ],
      jalur_alternatif: 'Skala industri menggunakan Proses Kumena (Hock Process): benzena + propena → kumena → autooksidasi O₂ → penataan ulang asam → Fenol + Aseton.'
    },

    aspirin: {
      key: 'aspirin',
      nama_umum: 'Aspirin (Asam Asetilsalisilat)',
      nama_iupac: 'asam 2-asetoksibenzoat',
      rumus_molekul: 'C₉H₈O₄',
      smiles: 'CC(=O)Oc1ccccc1C(=O)O',
      ringkasan_strategi: 'Retrosintesis Aspirin memutus ikatan ester C(asil)–O (diskoneksi paling strategis) menghasilkan asam salisilat dan anhidrida asetat, kemudian asam salisilat didiskoneksi lebih lanjut menjadi fenol melalui karboksilasi Kolbe-Schmitt.',
      retrosintesis: [
        {
          tahap: 'Diskoneksi 1: Pemutusan Ikatan Ester C(asil)–O',
          jenis_operasi: 'Diskoneksi Ester (C–O Acyl)',
          target_smiles: 'CC(=O)Oc1ccccc1C(=O)O',
          fragmen_smiles: 'Oc1ccccc1C(=O)O',
          svgCfg: {
            leftTitle: 'Target: Aspirin (Ar–O–COCH₃)',
            bondLeft: 'HOOC–Ar–O',
            bondRight: 'C(=O)CH₃',
            bondLabel: 'Pemutusan Ikatan Ester C(asil)–O',
            arrowTag: 'Diskoneksi C–O',
            rightFrag1: 'HO–Ar–COOH',
            synthon1: 'Nukleofil Asam Salisilat',
            rightFrag2: '[CH₃C=O]⁺',
            synthon2: 'Synthon Asilium',
            reaktanSetara: 'Asam Salisilat + Anhidrida Asetat (kat. H₂SO₄)'
          },
          penjelasan: 'Memutus gugus asetil dari oksigen fenolik menghasilkan asam salisilat (nukleofil) dan kation asilium ideal (setara dengan anhidrida asetat).'
        },
        {
          tahap: 'Diskoneksi 2: Pemutusan C–C Orto (Asam Salisilat ⇒ Fenol)',
          jenis_operasi: 'Karboksilasi Kolbe-Schmitt',
          target_smiles: 'Oc1ccccc1C(=O)O',
          fragmen_smiles: 'Oc1ccccc1',
          svgCfg: {
            leftTitle: 'Prekursor: Asam Salisilat',
            bondLeft: 'HO–C₆H₄',
            bondRight: 'COOH',
            bondLabel: 'Pemutusan Ikatan C(orto)–COOH',
            arrowTag: 'Diskoneksi C–C',
            rightFrag1: 'C₆H₅O⁻ Na⁺',
            synthon1: 'Natrium Fenoksida',
            rightFrag2: 'O=C=O',
            synthon2: 'Elektrofil CO₂',
            reaktanSetara: 'Fenol + NaOH + CO₂ (125 °C, 100 atm) → H⁺'
          },
          penjelasan: 'Gugus karboksilat pada posisi orto berasal dari adisi elektrofilik gas CO₂ ke natrium fenoksida.'
        }
      ],
      sintesis_maju: [
        {
          langkah: 'Tahap 1: Karboksilasi Kolbe-Schmitt (Fenol → Asam Salisilat)',
          reaktan_smiles: 'Oc1ccccc1',
          reaktan_nama: 'Fenol + NaOH',
          reagen_kondisi: '1) CO₂ (125 °C, 100 atm); 2) H₂SO₄ encer',
          produk_smiles: 'Oc1ccccc1C(=O)O',
          produk_nama: 'Asam Salisilat (80–85%)',
          catatan: 'Khelasi ion Na⁺ mengarahkan gugus –COOH secara selektif ke posisi orto.'
        },
        {
          langkah: 'Tahap 2: Asetilasi Esterifikasi (Asam Salisilat → Aspirin)',
          reaktan_smiles: 'Oc1ccccc1C(=O)O',
          reaktan_nama: 'Asam Salisilat + (CH₃CO)₂O',
          reagen_kondisi: 'Katalis H₂SO₄ pekat / H₃PO₄, 50–60 °C (15 menit)',
          produk_smiles: 'CC(=O)Oc1ccccc1C(=O)O',
          produk_nama: 'Aspirin + CH₃COOH (85–92%)',
          catatan: 'Anhidrida asetat mencegah terbentuknya H₂O sehingga tidak menghidrolisis ester.'
        }
      ],
      mekanisme_langkah: [
        {
          judul: 'Langkah 1: Protonasi Karbonil Anhidrida Asetat oleh Katalis H₂SO₄',
          tipe_reaksi: 'Aktivasi Elektrofil Asam',
          struktur_smiles: 'CC(=O)OC(=O)C',
          svgCfg: {
            donorRole: 'KARBONIL ANHIDRIDA ASETAT',
            donorFormula: 'CH₃–C(=O)–O–Ac',
            donorCharge: '•• pada oksigen C=O',
            acceptorRole: 'KATALIS ASAM',
            acceptorFormula: 'H⁺ (H₂SO₄)',
            acceptorCharge: 'Proton Katalis',
            arrowCaption: 'Protonasi O karbonil',
            leavingFormula: '',
            productFormula: 'CH₃–C(=O⁺H)–O–Ac',
            bondAction: 'Karbon karbonil jadi sangat elektrofilik (δ+)'
          },
          arah_panah_elektron: 'Pasangan elektron bebas atom O karbonil pada anhidrida asetat menangkap H⁺ dari H₂SO₄, menghasilkan karbonil terprotonasi yang sangat mudah diserang nukleofil.',
          penjelasan_kimia: 'Aktivasi ini penting karena –OH fenolik merupakan nukleofil yang relatif lemah.'
        },
        {
          judul: 'Langkah 2: Serangan Nukleofilik –OH Fenol ke Karbon Karbonil',
          tipe_reaksi: 'Adisi Nukleofilik Asil',
          struktur_smiles: 'Oc1ccccc1C(=O)O',
          svgCfg: {
            donorRole: 'NUKLEOFIL ASAM SALISILAT',
            donorFormula: 'Ar–OH',
            donorCharge: '•• pada O fenolik',
            acceptorRole: 'KARBONIL TERAKTIVASI',
            acceptorFormula: 'CH₃–C(=O⁺H)–OAc',
            acceptorCharge: 'Karbon C=O (δ+ kuat)',
            arrowCaption: 'Serang C=O → Buka π',
            leavingFormula: 'π C=O → O',
            productFormula: 'Ar–O⁺H–C(OH)(CH₃)OAc',
            bondAction: 'Terbentuk intermediet tetrahedral sp³'
          },
          arah_panah_elektron: 'Pasangan elektron bebas atom oksigen –OH fenolik menyerang karbon karbonil terprotonasi, sementara sepasang elektron ikatan π (C=O) naik ke atom oksigen membentuk intermediet tetrahedral.',
          penjelasan_kimia: 'Hibridisasi karbon asil berubah sementara dari sp² menjadi sp³.'
        },
        {
          judul: 'Langkah 3: Transfer Proton & Eliminasi Molekul Asam Asetat',
          tipe_reaksi: 'Eliminasi Tetrahedral & Regenerasi Katalis',
          struktur_smiles: 'CC(=O)Oc1ccccc1C(=O)O',
          svgCfg: {
            donorRole: 'INTERMEDIET TETRAHEDRAL',
            donorFormula: '–C(OH)(OAr)–O⁺HAc',
            donorCharge: '•• O kembali bentuk C=O',
            acceptorRole: 'GUGUS PERGI ASAM ASETAT',
            acceptorFormula: '–O⁺H–COCH₃',
            acceptorCharge: 'Gugus pergi netral baik',
            arrowCaption: 'Bentuk C=O → Dorong AcOH',
            leavingFormula: '− CH₃COOH lepas',
            productFormula: 'Aspirin + CH₃COOH',
            bondAction: 'Deprotonasi akhir meregenerasi H⁺'
          },
          arah_panah_elektron: 'Setelah transfer proton ke oksigen asetat, pasangan elektron bebas pada gugus –OH turun kembali membentuk ikatan rangkap C=O sambil memutus ikatan C–O dan melepaskan molekul netral CH₃COOH, diikuti pelepasan H⁺ menghasilkan Aspirin.',
          penjelasan_kimia: 'Keseluruhan proses mengikuti jalur Adisi–Eliminasi Nukleofilik Asil.'
        }
      ],
      jalur_alternatif: 'Dapat pula menggunakan asetil klorida (CH₃COCl) + basa piridina sebagai penangkap HCl.'
    }
  };

  function drawSmilesSafe(smiles, canvasId, w, h) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || !smiles || typeof SmilesDrawer === 'undefined') return;
    try {
      var drawer = new SmilesDrawer.SmiDrawer({
        width: w, height: h, bondThickness: 1.8, fontSizeLarge: 12, fontSizeSmall: 9, padding: 14
      });
      drawer.draw(smiles, '#' + canvasId, 'light');
    } catch (e) {}
  }

  // =========================================================================
  // INJECT 4 MAIN TABS: TAB 1 (SPEKTRA) | TAB 2 (SINTESIS AI) | TAB 3 (EDU SPEKTRA) | TAB 4 (EDU SINTESIS)
  // =========================================================================
  function injectFourTabsAndWorkspaces() {
    var headerNav = document.querySelector('header .inline-flex.p-1.rounded-xl');
    var btnAnalyzer = document.getElementById('modeBtn-analyzer');
    var btnEdu = document.getElementById('modeBtn-edu');
    var mainEdu = document.getElementById('mode-edu');
    if (!headerNav || !btnAnalyzer || !btnEdu || !mainEdu) return;

    headerNav.className = 'inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#11151c] border border-slate-700/80 self-start lg:self-auto';
    btnAnalyzer.innerHTML = '<span>1. Identifikasi Spektra</span>';
    btnEdu.innerHTML = '<span>3. Modul Spektra</span>';

    var btnRetroAI = document.createElement('button');
    btnRetroAI.id = 'modeBtn-retro';
    btnRetroAI.type = 'button';
    btnRetroAI.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
    btnRetroAI.innerHTML = '<span>2. Sintesis &amp; Retro (AI)</span>';
    btnRetroAI.onclick = function () { window.switchAppMode('retro'); };
    headerNav.insertBefore(btnRetroAI, btnEdu);

    var btnRetroEdu = document.createElement('button');
    btnRetroEdu.id = 'modeBtn-retro-edu';
    btnRetroEdu.type = 'button';
    btnRetroEdu.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
    btnRetroEdu.innerHTML = '<span>4. Modul Sintesis &amp; Mekanisme</span>';
    btnRetroEdu.onclick = function () { window.switchAppMode('retro-edu'); };
    headerNav.appendChild(btnRetroEdu);

    // --- WORKSPACE TAB 2: ANALISIS SINTESIS & RETROSINTESIS (AI) ---
    var mainRetroAI = document.createElement('main');
    mainRetroAI.id = 'mode-retro';
    mainRetroAI.className = 'hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5';
    mainRetroAI.innerHTML = '' +
      '<div class="rounded-2xl bg-amber-500/10 border border-amber-400/40 p-4 flex items-start gap-3 no-print">' +
      '<div class="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center font-bold text-sm shrink-0 mt-0.5">⚠️</div>' +
      '<div class="text-xs text-slate-200 leading-relaxed">' +
      '<strong class="text-amber-300 block mb-0.5">Disclaimer Kepatuhan &amp; Keamanan Akademik:</strong>' +
      'Tab ini khusus untuk analisis retrosintesis, sintesis, dan mekanisme senyawa organik umum/farmasi legal (misal <strong>Fenol, Aspirin, Parasetamol, Vanilin</strong>). Sistem <strong>tidak menampilkan</strong> jalur sintesis/retrosintesis senyawa narkotika, psikotropika, atau prekursor terlarang (seperti <em>metamfetamin, amfetamin, ketamin, MDMA</em>).' +
      '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
      '<aside class="lg:col-span-5 space-y-5 no-print">' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-4 sm:p-5 space-y-4">' +
      '<div>' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Analisis AI 1 Paket Lengkap</span>' +
      '<h2 class="text-sm font-extrabold text-white">Input Senyawa Target</h2>' +
      '</div>' +
      '<div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#11151c] border border-slate-700">' +
      '<button type="button" id="retroInputTabName" class="py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white">1. Input Nama Senyawa</button>' +
      '<button type="button" id="retroInputTabImage" class="py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white">2. Unggah Struktur 2D</button>' +
      '</div>' +
      '<div id="retroNameInputBox" class="space-y-2.5">' +
      '<label for="retroCompoundNameInput" class="block text-xs font-bold text-slate-200">Ketik Nama IUPAC atau Nama Dagang:</label>' +
      '<input id="retroCompoundNameInput" type="text" placeholder="Contoh: Fenol, Aspirin, Parasetamol, Benzokain, Etanol..." class="w-full rounded-xl border border-slate-600 bg-[#141821] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" />' +
      '</div>' +
      '<div id="retroImageInputBox" class="hidden space-y-3">' +
      '<div id="retroDropzone" class="border-2 border-dashed border-slate-600 hover:border-indigo-400 bg-[#141821] hover:bg-indigo-950/30 rounded-2xl p-6 text-center transition cursor-pointer">' +
      '<input id="retroFileInput" type="file" accept="image/*" class="hidden" />' +
      '<p class="text-xs font-extrabold text-white">Klik atau seret foto struktur 2D senyawa ke sini</p>' +
      '<p class="text-[11px] text-slate-400 mt-1">Gambar tangan, ChemDraw, atau screenshot (PNG, JPG, WEBP)</p>' +
      '</div>' +
      '<div id="retroImagePreviewBox"></div>' +
      '</div>' +
      '<button type="button" id="retroAnalyzeBtn" class="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-extrabold text-xs sm:text-sm shadow-lg transition cursor-pointer">' +
      '<span id="retroAnalyzeBtnText">Analisis Retrosintesis, Sintesis &amp; Mekanisme</span>' +
      '</button>' +
      '</div>' +
      '</aside>' +
      '<section id="retroResultsPanel" class="lg:col-span-7 print-full space-y-5"></section>' +
      '</div>';

    // --- WORKSPACE TAB 4: MODUL EDUKASI RETROSINTESIS & MEKANISME (CURATED + SVG PANAH) ---
    var mainRetroEdu = document.createElement('main');
    mainRetroEdu.id = 'mode-retro-edu';
    mainRetroEdu.className = 'hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5';
    mainRetroEdu.innerHTML = '' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-4 no-print">' +
      '<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3">' +
      '<div>' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-teal-400">Modul Edukasi Terkurasi (Tanpa API Key)</span>' +
      '<h2 class="text-sm sm:text-base font-extrabold text-white">Visualisasi Diskoneksi Retrosintesis, Sintesis Maju &amp; Panah Elektron</h2>' +
      '</div>' +
      '<span class="text-[11px] font-mono text-slate-400">Skema SVG Interaktif + Struktur 2D</span>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
      '<button type="button" id="eduRetroBtn-fenol" class="p-3 rounded-xl border text-left transition cursor-pointer bg-teal-600 text-white border-teal-400">' +
      '<div class="text-xs font-extrabold">1. Fenol (C₆H₆O) — Jalur Diazonium &amp; SN1 Aril</div>' +
      '<div class="text-[10px] text-teal-100 mt-0.5">Diskoneksi C–O &amp; C–N • 4 Tahap Sintesis Maju • 4 Langkah Panah Elektron</div>' +
      '</button>' +
      '<button type="button" id="eduRetroBtn-aspirin" class="p-3 rounded-xl border text-left transition cursor-pointer bg-[#141821] text-slate-200 border-slate-700 hover:bg-slate-800">' +
      '<div class="text-xs font-extrabold">2. Aspirin (C₉H₈O₄) — Kolbe-Schmitt &amp; Asetilasi</div>' +
      '<div class="text-[10px] text-slate-400 mt-0.5">Diskoneksi Ester C–O &amp; C–C • 2 Tahap Sintesis Maju • 3 Langkah Adisi-Eliminasi Asil</div>' +
      '</button>' +
      '</div>' +
      '</div>' +
      '<div id="eduRetroWorkspace" class="space-y-5"></div>';

    mainEdu.parentNode.insertBefore(mainRetroAI, mainEdu);
    mainEdu.parentNode.appendChild(mainRetroEdu);

    // Wire events Tab 2
    document.getElementById('retroInputTabName').onclick = function () { switchRetroInputMode('name'); };
    document.getElementById('retroInputTabImage').onclick = function () { switchRetroInputMode('image'); };
    document.getElementById('retroAnalyzeBtn').onclick = analyzeRetroWithAI;

    var retroDropzone = document.getElementById('retroDropzone');
    var retroFileInput = document.getElementById('retroFileInput');
    retroDropzone.onclick = function () { retroFileInput.click(); };
    retroDropzone.ondragover = function (e) { e.preventDefault(); retroDropzone.classList.add('border-indigo-400'); };
    retroDropzone.ondragleave = function (e) { e.preventDefault(); retroDropzone.classList.remove('border-indigo-400'); };
    retroDropzone.ondrop = function (e) {
      e.preventDefault();
      retroDropzone.classList.remove('border-indigo-400');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleRetroStructureFile(e.dataTransfer.files[0]);
    };
    retroFileInput.onchange = function () {
      if (this.files && this.files[0]) handleRetroStructureFile(this.files[0]);
      this.value = '';
    };

    // Wire events Tab 4
    document.getElementById('eduRetroBtn-fenol').onclick = function () { selectEduRetroCompound('fenol'); };
    document.getElementById('eduRetroBtn-aspirin').onclick = function () { selectEduRetroCompound('aspirin'); };

    // Override switchAppMode untuk mengelola ke-4 tab
    var originalSwitchAppMode = window.switchAppMode;
    window.switchAppMode = function (mode) {
      var allMains = ['mode-analyzer', 'mode-retro', 'mode-edu', 'mode-retro-edu'];
      var allBtns = ['modeBtn-analyzer', 'modeBtn-retro', 'modeBtn-edu', 'modeBtn-retro-edu'];
      allMains.forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
      allBtns.forEach(function (id) {
        var b = document.getElementById(id);
        if (b) b.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white flex items-center gap-1.5';
      });
      var eduSubNav = document.getElementById('eduSubNav');
      if (eduSubNav) eduSubNav.classList.add('hidden');

      if (mode === 'retro') {
        document.getElementById('mode-retro').classList.remove('hidden');
        document.getElementById('modeBtn-retro').className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white shadow-sm flex items-center gap-1.5';
      } else if (mode === 'retro-edu') {
        document.getElementById('mode-retro-edu').classList.remove('hidden');
        document.getElementById('modeBtn-retro-edu').className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-teal-600 text-white shadow-sm flex items-center gap-1.5';
        renderEduRetroModule();
      } else {
        if (typeof originalSwitchAppMode === 'function') originalSwitchAppMode(mode);
        var activeBtnId = mode === 'edu' ? 'modeBtn-edu' : 'modeBtn-analyzer';
        var ab = document.getElementById(activeBtnId);
        if (ab) ab.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white shadow-sm flex items-center gap-1.5';
      }
    };

    renderRetroAIEmptyState();
    renderEduRetroModule();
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
    if (!file || !(file.type && file.type.startsWith('image/'))) return;
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var maxDim = 1400;
        var w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var dataUrl = c.toDataURL('image/jpeg', 0.85);
        retroUploadedImage = { fileName: file.name, mimeType: 'image/jpeg', base64Data: dataUrl.split(',')[1], dataUrl: dataUrl };
        var box = document.getElementById('retroImagePreviewBox');
        box.innerHTML = '<div class="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10">' +
          '<div class="flex items-center gap-2 min-w-0"><img src="' + dataUrl + '" class="w-11 h-11 rounded bg-white object-contain"/><span class="text-xs text-white truncate">' + escapeHtml(file.name) + '</span></div>' +
          '<button type="button" id="rmRetroImg" class="text-xs font-bold text-rose-400 cursor-pointer">Hapus</button></div>';
        document.getElementById('rmRetroImg').onclick = function () { retroUploadedImage = null; box.innerHTML = ''; };
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderRetroAIEmptyState() {
    var panel = document.getElementById('retroResultsPanel');
    if (!panel) return;
    panel.innerHTML = '' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-8 text-center space-y-4">' +
      '<h3 class="text-base sm:text-lg font-extrabold text-white">Analisis Retrosintesis, Sintesis &amp; Mekanisme Panah Elektron</h3>' +
      '<p class="text-xs text-slate-300 leading-relaxed max-w-lg mx-auto">' +
      'Ketik nama senyawa target atau unggah foto struktur 2D di sebelah kiri untuk menghasilkan <strong>Skema Diskoneksi (garis putus-putus merah + ⇒)</strong>, <strong>Skema Sintesis Maju (Reaktan 2D → Produk 2D)</strong>, dan <strong>Diagram Panah Lengkung Elektron (↷)</strong>.' +
      '</p>' +
      '<button type="button" onclick="switchAppMode(\'retro-edu\')" class="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-500/15 text-teal-300 border border-teal-400/30 hover:bg-teal-500/25 transition cursor-pointer">' +
      'Lihat Contoh Visual Terkurasi (Fenol &amp; Aspirin) di Tab 4 →' +
      '</button>' +
      '</div>';
  }

  // =========================================================================
  // RENDERER BERSAMA UNTUK HASIL VISUAL (DIPAKAI TAB 2 AI & TAB 4 EDUKASI)
  // =========================================================================
  function renderReactionWorkspaceHTML(d, prefix, activeTab, activeStepIdx) {
    var retroList = Array.isArray(d.retrosintesis) ? d.retrosintesis : [];
    var synthList = Array.isArray(d.sintesis_maju) ? d.sintesis_maju : [];
    var mechList = Array.isArray(d.mekanisme_langkah) ? d.mekanisme_langkah : [];

    var subHtml = '';
    if (activeTab === 'retro') {
      subHtml = '<div class="space-y-4">' +
        retroList.map(function (step, idx) {
          var svgCfg = step.svgCfg || {
            leftTitle: 'Target / Intermediet',
            bondLeft: step.fragmen_kiri || 'Fragmen A',
            bondRight: step.fragmen_kanan || 'Gugus B',
            bondLabel: step.jenis_operasi || 'Diskoneksi Ikatan',
            arrowTag: 'Diskoneksi',
            rightFrag1: step.synthon_1 || 'Synthon 1',
            synthon1: 'Fragmen 1',
            rightFrag2: step.synthon_2 || 'Synthon 2',
            synthon2: 'Fragmen 2',
            reaktanSetara: step.reaktan_setara || '-'
          };
          return '<div class="p-4 rounded-2xl bg-[#141821] border border-slate-700 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-400/30">' + escapeHtml(step.tahap) + '</span>' +
            '<span class="text-[11px] font-mono text-amber-300">' + escapeHtml(step.jenis_operasi || '') + '</span>' +
            '</div>' +
            '<div class="overflow-x-auto">' + buildDisconnectionSVG(svgCfg) + '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">' +
            '<div class="sm:col-span-5 bg-slate-100 rounded-xl p-2 flex flex-col items-center"><span class="text-[9px] font-bold uppercase text-slate-500">Struktur 2D Target</span><canvas id="' + prefix + '_rt_' + idx + '" width="190" height="110" class="max-w-full h-auto"></canvas></div>' +
            '<div class="sm:col-span-1 text-center font-mono font-extrabold text-xl text-teal-400">⇒</div>' +
            '<div class="sm:col-span-5 bg-slate-100 rounded-xl p-2 flex flex-col items-center"><span class="text-[9px] font-bold uppercase text-slate-500">Struktur 2D Prekursor</span><canvas id="' + prefix + '_rf_' + idx + '" width="190" height="110" class="max-w-full h-auto"></canvas></div>' +
            '</div>' +
            '<p class="text-xs text-slate-300 leading-relaxed">' + escapeHtml(step.penjelasan) + '</p>' +
            '</div>';
        }).join('') +
        '</div>';
    } else if (activeTab === 'synth') {
      subHtml = '<div class="space-y-4">' +
        synthList.map(function (st, idx) {
          return '<div class="p-4 rounded-2xl bg-[#141821] border border-slate-700 space-y-3">' +
            '<div class="text-xs font-extrabold text-white">' + escapeHtml(st.langkah) + '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-11 gap-2 items-center">' +
            '<div class="md:col-span-4 bg-slate-100 rounded-xl p-2 flex flex-col items-center text-center">' +
            '<span class="text-[9px] font-bold uppercase text-slate-500">Reaktan</span>' +
            '<canvas id="' + prefix + '_sr_' + idx + '" width="180" height="110" class="max-w-full h-auto"></canvas>' +
            '<span class="text-[11px] font-bold text-slate-800 mt-1">' + escapeHtml(st.reaktan_nama || st.reaktan) + '</span>' +
            '</div>' +
            '<div class="md:col-span-3 flex flex-col items-center justify-center text-center px-1">' +
            '<span class="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-[10px] font-bold text-amber-200 leading-snug">' + escapeHtml(st.reagen_kondisi) + '</span>' +
            '<div class="text-teal-400 font-mono font-extrabold text-xl my-1">────▶</div>' +
            '</div>' +
            '<div class="md:col-span-4 bg-slate-100 rounded-xl p-2 flex flex-col items-center text-center">' +
            '<span class="text-[9px] font-bold uppercase text-emerald-700">Produk Terbentuk</span>' +
            '<canvas id="' + prefix + '_sp_' + idx + '" width="180" height="110" class="max-w-full h-auto"></canvas>' +
            '<span class="text-[11px] font-bold text-slate-800 mt-1">' + escapeHtml(st.produk_nama || st.produk) + '</span>' +
            '</div>' +
            '</div>' +
            '<p class="text-[11px] text-slate-400 leading-relaxed"><strong class="text-slate-200">Catatan Selektivitas &amp; Praktikum:</strong> ' + escapeHtml(st.catatan) + '</p>' +
            '</div>';
        }).join('') +
        '</div>';
    } else {
      if (activeStepIdx >= mechList.length) activeStepIdx = 0;
      var activeStep = mechList[activeStepIdx] || null;
      var mSvgCfg = activeStep && activeStep.svgCfg ? activeStep.svgCfg : (activeStep ? {
        donorRole: 'DONOR ELEKTRON (Nu: / π)',
        donorFormula: activeStep.donor_rumus || 'Donor (••)',
        donorCharge: activeStep.donor_muatan || 'Pasangan Elektron Bebas',
        acceptorRole: 'AKSEPTOR (ELEKTROFIL)',
        acceptorFormula: activeStep.akseptor_rumus || 'Pusat Elektrofil (δ+)',
        acceptorCharge: activeStep.akseptor_muatan || 'Kekurangan Elektron',
        arrowCaption: activeStep.label_panah || 'Serangan Elektron (2e⁻)',
        leavingFormula: activeStep.gugus_pergi || '',
        productFormula: activeStep.produk_tahap || 'Intermediet / Produk',
        bondAction: activeStep.aksi_ikatan || 'Ikatan baru terbentuk'
      } : null);

      subHtml = '<div class="space-y-4">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<span class="text-xs font-bold text-rose-300">Pilih Langkah Mekanisme (Panah Lengkung Elektron):</span>' +
        '<div class="flex flex-wrap gap-1.5">' +
        mechList.map(function (m, i) {
          var isAct = i === activeStepIdx;
          return '<button type="button" data-prefix="' + prefix + '" data-step-idx="' + i + '" class="rxn-mech-step-btn px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ' +
            (isAct ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700') + '">Langkah ' + (i + 1) + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        (activeStep
          ? '<div class="p-4 rounded-2xl bg-[#141821] border-2 border-rose-500/40 space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<h4 class="text-sm font-extrabold text-white">' + escapeHtml(activeStep.judul) + '</h4>' +
            '<span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30">' + escapeHtml(activeStep.tipe_reaksi) + '</span>' +
            '</div>' +
            '<div class="overflow-x-auto">' + buildCurvedArrowMechanismSVG(mSvgCfg) + '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">' +
            '<div class="md:col-span-5 bg-slate-100 rounded-xl p-2.5 flex flex-col items-center justify-center">' +
            '<span class="text-[9px] font-bold uppercase text-slate-500 mb-1">Struktur 2D Spesies Tahap ' + (activeStepIdx + 1) + '</span>' +
            '<canvas id="' + prefix + '_mechCanvas" width="240" height="140" class="max-w-full h-auto"></canvas>' +
            '</div>' +
            '<div class="md:col-span-7 space-y-2">' +
            '<div class="p-3 rounded-xl bg-rose-500/10 border border-rose-400/35 text-xs">' +
            '<strong class="text-rose-300 block mb-0.5">Penjelasan Pergeseran Elektron (Curved Arrows):</strong>' +
            '<span class="text-slate-200 leading-relaxed">' + escapeHtml(activeStep.arah_panah_elektron) + '</span>' +
            '</div>' +
            '<p class="text-xs text-slate-300 leading-relaxed"><strong class="text-white">Makna Kimia:</strong> ' + escapeHtml(activeStep.penjelasan_kimia) + '</p>' +
            '</div>' +
            '</div>' +
            '</div>'
          : '') +
        '</div>';
    }

    return '' +
      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-5 print-card anim-card">' +
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">' +
      '<div class="md:col-span-8 space-y-1.5">' +
      '<div class="flex items-center gap-2"><span class="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Senyawa Target</span><span class="font-mono text-xs font-bold text-amber-300">' + escapeHtml(d.rumus_molekul || '-') + '</span></div>' +
      '<h2 class="text-xl font-extrabold text-white">' + escapeHtml(d.nama_umum || '-') + '</h2>' +
      '<p class="text-xs text-slate-400">IUPAC: <strong class="text-slate-200">' + escapeHtml(d.nama_iupac || '-') + '</strong></p>' +
      '<p class="text-xs text-slate-300 leading-relaxed pt-1">' + escapeHtml(d.ringkasan_strategi || '') + '</p>' +
      '</div>' +
      '<div class="md:col-span-4 bg-slate-100 rounded-2xl border border-slate-600 p-2.5 flex flex-col items-center">' +
      '<span class="text-[9px] font-bold uppercase text-slate-500">Struktur 2D Target</span>' +
      '<canvas id="' + prefix + '_mainTarget" width="220" height="140" class="max-w-full h-auto"></canvas>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-5 print-card anim-card space-y-4">' +
      '<div class="grid grid-cols-3 gap-2 p-1 rounded-xl bg-[#11151c] border border-slate-700 no-print">' +
      '<button type="button" data-prefix="' + prefix + '" data-tab="retro" class="rxn-subtab-btn py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ' + (activeTab === 'retro' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white') + '">1. Retrosintesis (⇒)</button>' +
      '<button type="button" data-prefix="' + prefix + '" data-tab="synth" class="rxn-subtab-btn py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ' + (activeTab === 'synth' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white') + '">2. Sintesis Maju (→)</button>' +
      '<button type="button" data-prefix="' + prefix + '" data-tab="mech" class="rxn-subtab-btn py-2 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ' + (activeTab === 'mech' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:text-white') + '">3. Mekanisme Panah (↷)</button>' +
      '</div>' +
      subHtml +
      (d.jalur_alternatif ? '<div class="pt-3 border-t border-slate-700/70 text-xs text-slate-300"><strong class="text-amber-300">Jalur Alternatif / Industri: </strong>' + escapeHtml(d.jalur_alternatif) + '</div>' : '') +
      '</div>';
  }

  function hydrateReactionCanvases(d, prefix, activeTab, activeStepIdx) {
    setTimeout(function () {
      drawSmilesSafe(d.smiles, prefix + '_mainTarget', 220, 140);
      if (activeTab === 'retro') {
        (d.retrosintesis || []).forEach(function (st, idx) {
          drawSmilesSafe(st.target_smiles, prefix + '_rt_' + idx, 190, 110);
          drawSmilesSafe(st.fragmen_smiles, prefix + '_rf_' + idx, 190, 110);
        });
      } else if (activeTab === 'synth') {
        (d.sintesis_maju || []).forEach(function (st, idx) {
          drawSmilesSafe(st.reaktan_smiles, prefix + '_sr_' + idx, 180, 110);
          drawSmilesSafe(st.produk_smiles, prefix + '_sp_' + idx, 180, 110);
        });
      } else if (activeTab === 'mech' && d.mekanisme_langkah && d.mekanisme_langkah[activeStepIdx]) {
        drawSmilesSafe(d.mekanisme_langkah[activeStepIdx].struktur_smiles, prefix + '_mechCanvas', 240, 140);
      }
    }, 30);
  }

  function wireReactionWorkspaceButtons(containerEl) {
    containerEl.querySelectorAll('.rxn-subtab-btn').forEach(function (b) {
      b.onclick = function () {
        var pref = b.getAttribute('data-prefix');
        var tab = b.getAttribute('data-tab');
        if (pref === 'eduRetro') {
          eduRetroSubTab = tab;
          renderEduRetroModule();
        } else {
          aiResultTab = tab;
          renderRetroAIResults();
        }
      };
    });
    containerEl.querySelectorAll('.rxn-mech-step-btn').forEach(function (b) {
      b.onclick = function () {
        var pref = b.getAttribute('data-prefix');
        var idx = parseInt(b.getAttribute('data-step-idx'), 10) || 0;
        if (pref === 'eduRetro') {
          eduRetroStepIdx = idx;
          renderEduRetroModule();
        } else {
          aiMechStepIdx = idx;
          renderRetroAIResults();
        }
      };
    });
  }

  // --- TAB 4 RENDERER ---
  function selectEduRetroCompound(key) {
    eduRetroKey = key;
    eduRetroSubTab = 'retro';
    eduRetroStepIdx = 0;
    ['fenol', 'aspirin'].forEach(function (k) {
      var btn = document.getElementById('eduRetroBtn-' + k);
      if (!btn) return;
      btn.className = (k === key)
        ? 'p-3 rounded-xl border text-left transition cursor-pointer bg-teal-600 text-white border-teal-400'
        : 'p-3 rounded-xl border text-left transition cursor-pointer bg-[#141821] text-slate-200 border-slate-700 hover:bg-slate-800';
    });
    renderEduRetroModule();
  }

  function renderEduRetroModule() {
    var holder = document.getElementById('eduRetroWorkspace');
    var d = CURATED_RETRO_LIBRARY[eduRetroKey];
    if (!holder || !d) return;
    holder.innerHTML = renderReactionWorkspaceHTML(d, 'eduRetro', eduRetroSubTab, eduRetroStepIdx);
    wireReactionWorkspaceButtons(holder);
    hydrateReactionCanvases(d, 'eduRetro', eduRetroSubTab, eduRetroStepIdx);
  }

  // --- TAB 2 AI RENDERER & API CALL ---
  function renderRetroAIResults() {
    var panel = document.getElementById('retroResultsPanel');
    if (!panel || !aiCurrentData) return;
    panel.innerHTML = renderReactionWorkspaceHTML(aiCurrentData, 'aiRetro', aiResultTab, aiMechStepIdx);
    wireReactionWorkspaceButtons(panel);
    hydrateReactionCanvases(aiCurrentData, 'aiRetro', aiResultTab, aiMechStepIdx);
  }

  function buildRetroAIPrompt(targetDesc) {
    return [
      'Anda adalah profesor ahli kimia organik sintesis & retrosintesis.',
      'KEPATUHAN KEAMANAN: Jika senyawa target termasuk narkotika/psikotropika/prekursor terlarang (metamfetamin, amfetamin, ketamin, MDMA, heroin, kokain, fentanil, efedrin, safrol), TOLAK dan kembalikan JSON: {"refused": true, "reason": "Permintaan ditolak karena zat terkontrol/terlarang."}.',
      'Jika aman/legal, analisis: ' + targetDesc,
      'Kembalikan HANYA JSON valid (tanpa markdown ```json) dengan struktur persis berikut agar dapat digambar ke diagram SVG & SMILES 2D:',
      '{',
      '  "refused": false, "nama_umum": "string", "nama_iupac": "string", "rumus_molekul": "string", "smiles": "string SMILES valid",',
      '  "ringkasan_strategi": "string",',
      '  "retrosintesis": [ { "tahap": "string", "jenis_operasi": "string", "target_smiles": "string", "fragmen_smiles": "string", "fragmen_kiri": "string (rumus bagian kiri ikatan yang diputus)", "fragmen_kanan": "string (rumus gugus kanan ikatan yang diputus)", "synthon_1": "string", "synthon_2": "string", "reaktan_setara": "string", "penjelasan": "string" } ],',
      '  "sintesis_maju": [ { "langkah": "string", "reaktan_smiles": "string SMILES", "reaktan_nama": "string", "reagen_kondisi": "string", "produk_smiles": "string SMILES", "produk_nama": "string", "catatan": "string" } ],',
      '  "mekanisme_langkah": [ { "judul": "string", "tipe_reaksi": "string", "struktur_smiles": "string SMILES", "donor_rumus": "string", "donor_muatan": "string", "akseptor_rumus": "string", "akseptor_muatan": "string", "label_panah": "string singkat (maks 28 karakter)", "gugus_pergi": "string (atau kosong)", "produk_tahap": "string", "aksi_ikatan": "string", "arah_panah_elektron": "string detail", "penjelasan_kimia": "string" } ],',
      '  "jalur_alternatif": "string"',
      '}'
    ].join('\n');
  }

  async function analyzeRetroWithAI() {
    var apiKey = typeof getStoredApiKey === 'function' ? getStoredApiKey() : '';
    var provider = typeof getStoredProvider === 'function' ? getStoredProvider() : 'gemini';
    if (!apiKey) {
      if (typeof openApiKeyModal === 'function') openApiKeyModal();
      if (typeof showToast === 'function') showToast('Masukkan API Key AI Anda terlebih dahulu (atau pelajari contoh Fenol & Aspirin di Tab 4 tanpa API Key).', 'error');
      return;
    }

    var targetDesc = '';
    if (retroInputMode === 'name') {
      var val = (document.getElementById('retroCompoundNameInput').value || '').trim();
      if (!val) { showToast('Ketik nama senyawa terlebih dahulu.', 'error'); return; }
      if (containsBlockedSubstance(val)) { showToast('Ditolak: Senyawa termasuk zat terkontrol/terlarang.', 'error'); return; }
      targetDesc = 'Senyawa target: "' + val + '".';
    } else {
      if (!retroUploadedImage) { showToast('Unggah foto struktur 2D senyawa terlebih dahulu.', 'error'); return; }
      targetDesc = 'Senyawa target dari gambar struktur 2D terlampir (' + retroUploadedImage.fileName + ').';
    }

    var btn = document.getElementById('retroAnalyzeBtn');
    var btnText = document.getElementById('retroAnalyzeBtnText');
    btn.disabled = true;
    btn.classList.add('opacity-75');
    btnText.textContent = 'Menyusun Skema Retrosintesis, Sintesis & Panah Elektron...';

    try {
      var promptText = buildRetroAIPrompt(targetDesc);
      var parsed = null;

      if (provider === 'gemini') {
        var models = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
        var lastErr = '';
        for (var i = 0; i < models.length; i++) {
          var mId = models[i];
          var parts = [{ text: promptText }];
          if (retroInputMode === 'image' && retroUploadedImage) {
            parts.push({ inlineData: { mimeType: retroUploadedImage.mimeType, data: retroUploadedImage.base64Data } });
          }
          var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mId) + ':generateContent?key=' + encodeURIComponent(apiKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: parts }], generationConfig: { temperature: 0.15, responseMimeType: 'application/json' } })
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
        if (retroInputMode === 'image' && retroUploadedImage) contentArr.push({ type: 'image_url', image_url: { url: retroUploadedImage.dataUrl } });
        var oaRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({ model: 'gpt-4o', temperature: 0.15, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: contentArr }] })
        });
        var oaData = await oaRes.json().catch(function () { return null; });
        if (!oaRes.ok) throw new Error((oaData && oaData.error && oaData.error.message) ? oaData.error.message : ('HTTP ' + oaRes.status));
        parsed = JSON.parse(oaData.choices[0].message.content);
      } else if (provider === 'claude') {
        var clArr = [];
        if (retroInputMode === 'image' && retroUploadedImage) clArr.push({ type: 'image', source: { type: 'base64', media_type: retroUploadedImage.mimeType, data: retroUploadedImage.base64Data } });
        clArr.push({ type: 'text', text: promptText });
        var clRes = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
          body: JSON.stringify({ model: 'claude-3-5-sonnet-latest', max_tokens: 4096, temperature: 0.15, messages: [{ role: 'user', content: clArr }] })
        });
        var clData = await clRes.json().catch(function () { return null; });
        if (!clRes.ok) throw new Error((clData && clData.error && clData.error.message) ? clData.error.message : ('HTTP ' + clRes.status));
        var clRaw = clData.content.map(function (c) { return c.text || ''; }).join('');
        parsed = JSON.parse(clRaw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim());
      }

      if (parsed && (parsed.refused || containsBlockedSubstance(parsed.nama_umum) || containsBlockedSubstance(parsed.nama_iupac))) {
        showToast(parsed.reason || 'Permintaan ditolak: Senyawa termasuk zat terkontrol/terlarang.', 'error');
        return;
      }

      aiCurrentData = parsed;
      aiResultTab = 'retro';
      aiMechStepIdx = 0;
      renderRetroAIResults();
      showToast('Analisis Retrosintesis, Sintesis & Mekanisme selesai!', 'success');
    } catch (err) {
      showToast('Gagal menganalisis: ' + (err.message || 'Error API'), 'error');
    } finally {
      btn.disabled = false;
      btn.classList.remove('opacity-75');
      btnText.textContent = 'Analisis Retrosintesis, Sintesis & Mekanisme';
    }
  }

  window.addEventListener('DOMContentLoaded', injectFourTabsAndWorkspaces);
})();
