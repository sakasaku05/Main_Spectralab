// =========================================================================
// SPECTRALAB ISO — FILE: spectra-reverse.js
// Menambahkan opsi B ("Ketik Nama Senyawa") pada Tab 1 untuk menghasilkan
// 5 grafik spektra lengkap (UV-Vis, FTIR, EI-MS, 1H NMR, 13C NMR)
// =========================================================================

(function () {
  var analyzerSubMode = 'upload'; // 'upload' | 'name'
  var lastReverseData = null;

  function injectReverseSpectraUI() {
    var aside = document.querySelector('#mode-analyzer aside');
    var uploadCard = aside ? aside.querySelectorAll('.bg-\\[\\#1b2230\\]')[1] : null;
    if (!aside || !uploadCard) return;

    // 1. Sisipkan pemilih mode di atas kartu upload Tab 1
    var switcherBox = document.createElement('div');
    switcherBox.className = 'bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-3 space-y-2';
    switcherBox.innerHTML = '' +
      '<div class="text-[10px] font-bold uppercase tracking-wider text-indigo-400 px-1">Pilih Metode di Tab Identifikasi Spektra</div>' +
      '<div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#11151c] border border-slate-700">' +
      '<button type="button" id="specSubBtn-upload" class="py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white">' +
      'A. Unggah Foto Spektra' +
      '</button>' +
      '<button type="button" id="specSubBtn-name" class="py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white">' +
      'B. Ketik Nama Senyawa' +
      '</button>' +
      '</div>';

    aside.insertBefore(switcherBox, uploadCard);
    uploadCard.id = 'analyzerUploadCard';

    // 2. Buat kartu khusus input nama senyawa -> tampilkan 5 grafik spektra
    var nameCard = document.createElement('div');
    nameCard.id = 'analyzerNameCard';
    nameCard.className = 'hidden bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-4 sm:p-5 space-y-4';
    nameCard.innerHTML = '' +
      '<div>' +
      '<span class="text-[10px] font-bold uppercase tracking-wider text-teal-400">Mode Pencarian Spektra Senyawa</span>' +
      '<h2 class="text-sm font-extrabold text-white">Tampilkan 5 Spektra dari Nama Senyawa</h2>' +
      '<p class="text-[11px] text-slate-400 mt-1 leading-relaxed">' +
      'Ketik nama senyawa apa saja (nama IUPAC maupun nama dagang), lalu AI akan memetakan karakteristik spektra <strong>UV-Vis, FTIR, EI-MS, ¹H NMR, dan ¹³C NMR</strong> dalam bentuk grafik interaktif.' +
      '</p>' +
      '</div>' +
      '<div class="space-y-2">' +
      '<label for="reverseCompoundInput" class="block text-xs font-bold text-slate-200">Nama Senyawa (IUPAC / Umum / Dagang):</label>' +
      '<input id="reverseCompoundInput" type="text" placeholder="Contoh: Fenol, Aspirin, Metamfetamin, Parasetamol, Etanol..." ' +
      'class="w-full rounded-xl border border-slate-600 bg-[#141821] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500" />' +
      '<div class="flex flex-wrap gap-1.5 pt-1">' +
      '<span class="text-[10px] text-slate-400 self-center">Coba cepat:</span>' +
      '<button type="button" class="rev-quick-btn px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-200 hover:bg-teal-600 hover:text-white transition cursor-pointer" data-val="Parasetamol">Parasetamol</button>' +
      '<button type="button" class="rev-quick-btn px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-200 hover:bg-teal-600 hover:text-white transition cursor-pointer" data-val="Ibuprofen">Ibuprofen</button>' +
      '<button type="button" class="rev-quick-btn px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-200 hover:bg-teal-600 hover:text-white transition cursor-pointer" data-val="Metamfetamin">Metamfetamin</button>' +
      '<button type="button" class="rev-quick-btn px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-200 hover:bg-teal-600 hover:text-white transition cursor-pointer" data-val="Asam Benzoat">Asam Benzoat</button>' +
      '</div>' +
      '</div>' +
      '<button type="button" id="reverseAnalyzeBtn" class="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 via-emerald-600 to-indigo-600 hover:from-teal-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer">' +
      '<span id="reverseAnalyzeBtnText">Generate 5 Grafik Spektra Senyawa</span>' +
      '</button>';

    aside.appendChild(nameCard);

    // Wire events
    document.getElementById('specSubBtn-upload').onclick = function () { switchAnalyzerSubMode('upload'); };
    document.getElementById('specSubBtn-name').onclick = function () { switchAnalyzerSubMode('name'); };
    document.getElementById('reverseAnalyzeBtn').onclick = generateSpectraFromName;

    var inp = document.getElementById('reverseCompoundInput');
    if (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') generateSpectraFromName();
      });
    }
    document.querySelectorAll('.rev-quick-btn').forEach(function (b) {
      b.onclick = function () {
        document.getElementById('reverseCompoundInput').value = b.getAttribute('data-val');
      };
    });
  }

  function switchAnalyzerSubMode(mode) {
    analyzerSubMode = mode;
    var btnUp = document.getElementById('specSubBtn-upload');
    var btnNm = document.getElementById('specSubBtn-name');
    var cardUp = document.getElementById('analyzerUploadCard');
    var cardNm = document.getElementById('analyzerNameCard');

    if (mode === 'name') {
      btnNm.className = 'py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer bg-teal-600 text-white';
      btnUp.className = 'py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white';
      cardUp.classList.add('hidden');
      cardNm.classList.remove('hidden');
    } else {
      btnUp.className = 'py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer bg-indigo-600 text-white';
      btnNm.className = 'py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer text-slate-300 hover:text-white';
      cardNm.classList.add('hidden');
      cardUp.classList.remove('hidden');
    }
  }

  function buildReverseSpectraPrompt(compoundName) {
    return [
      'Anda adalah dosen ahli spektroskopi organik dan kimia analitik (referensi NIST / SDBS / SWGDRUG).',
      'Pengguna ingin mempelajari profil karakteristik spektra analitik (untuk keperluan edukasi identifikasi instrumen) dari senyawa: "' + compoundName + '".',
      'Berikan data puncak spektra yang akurat secara ilmiah dalam Bahasa Indonesia untuk ke-5 instrumen: UV-Vis, FTIR, EI-MS, 1H NMR, dan 13C NMR.',
      'Kembalikan HANYA JSON valid (tanpa markdown ```json) dengan struktur persis berikut:',
      '{',
      '  "nama_umum": "string",',
      '  "nama_iupac": "string",',
      '  "rumus_molekul": "string (misal C8H9NO2)",',
      '  "berat_molekul": "string (misal 151,16 g/mol)",',
      '  "smiles": "string SMILES valid",',
      '  "dbe": 5,',
      '  "ringkasan_senyawa": "string penjelasan singkat struktur & karakter spektroskopinya",',
      '  "uv": {',
      '    "ringkasan": "string",',
      '    "peaks": [ { "id": "p1", "nm": 245, "height": 0.85, "shortLabel": "π -> π* Ar", "label": "λmax ~245 nm", "why": "string alasan transisi" } ]',
      '  },',
      '  "ir": {',
      '    "ringkasan": "string",',
      '    "peaks": [ { "id": "ir1", "wn": 3320, "trans": 25, "broad": true, "shortLabel": "O-H / N-H", "label": "3320 cm⁻¹", "why": "string vibrasi gugus" } ]',
      '  },',
      '  "ms": {',
      '    "ringkasan": "string",',
      '    "maxMz": 200,',
      '    "peaks": [ { "id": "ms1", "mz": 151, "rel": 85, "shortLabel": "Ion Molekul M+", "label": "m/z 151 (85%)", "why": "string fragmentasi" } ]',
      '  },',
      '  "nmr": {',
      '    "ringkasan": "string",',
      '    "maxPpm": 10.5,',
      '    "peaks": [ { "id": "h1", "ppm": 7.35, "intg": "2H, d", "mult": 2, "height": 160, "shortLabel": "Ar-H", "label": "δ 7,35 ppm (2H, d)", "why": "string lingkungan kimia" } ]',
      '  },',
      '  "cnmr": {',
      '    "ringkasan": "string",',
      '    "peaks": [ { "id": "c1", "ppm": 168.5, "height": 150, "shortLabel": "C=O Amida", "label": "δ 168,5 ppm", "why": "string karbon terkait" } ]',
      '  }',
      '}'
    ].join('\n');
  }

  async function generateSpectraFromName() {
    var apiKey = typeof getStoredApiKey === 'function' ? getStoredApiKey() : '';
    var provider = typeof getStoredProvider === 'function' ? getStoredProvider() : 'gemini';
    if (!apiKey) {
      if (typeof openApiKeyModal === 'function') openApiKeyModal();
      if (typeof showToast === 'function') showToast('Masukkan API Key AI Anda terlebih dahulu untuk membuat grafik spektra senyawa.', 'error');
      return;
    }

    var compName = (document.getElementById('reverseCompoundInput').value || '').trim();
    if (!compName) {
      if (typeof showToast === 'function') showToast('Ketik nama senyawa terlebih dahulu.', 'error');
      return;
    }

    var btn = document.getElementById('reverseAnalyzeBtn');
    var btnText = document.getElementById('reverseAnalyzeBtnText');
    btn.disabled = true;
    btn.classList.add('opacity-75');
    btnText.textContent = 'Mengambil Data 5 Spektra dari AI...';

    try {
      var promptText = buildReverseSpectraPrompt(compName);
      var parsed = null;
      var usedModel = '';

      if (provider === 'gemini') {
        var models = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
        var lastErr = '';
        for (var i = 0; i < models.length; i++) {
          var mId = models[i];
          btnText.textContent = 'Memetakan 5 Spektra via ' + mId + '...';
          var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mId) + ':generateContent?key=' + encodeURIComponent(apiKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: { temperature: 0.15, responseMimeType: 'application/json' }
            })
          });
          var payload = await res.json().catch(function () { return null; });
          if (res.ok && payload && payload.candidates && payload.candidates[0]) {
            var raw = payload.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
            parsed = JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim());
            usedModel = mId;
            break;
          }
          lastErr = (payload && payload.error && payload.error.message) ? payload.error.message : ('HTTP ' + res.status);
          if (res.status === 401 || res.status === 403) break;
        }
        if (!parsed) throw new Error(lastErr || 'Gagal mengambil data spektra dari Gemini.');
      } else if (provider === 'openai') {
        var oaRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
          body: JSON.stringify({
            model: 'gpt-4o',
            temperature: 0.15,
            response_format: { type: 'json_object' },
            messages: [{ role: 'user', content: promptText }]
          })
        });
        var oaData = await oaRes.json().catch(function () { return null; });
        if (!oaRes.ok) throw new Error((oaData && oaData.error && oaData.error.message) ? oaData.error.message : ('HTTP ' + oaRes.status));
        parsed = JSON.parse(oaData.choices[0].message.content);
        usedModel = 'OpenAI GPT-4o';
      } else if (provider === 'claude') {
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
            messages: [{ role: 'user', content: promptText }]
          })
        });
        var clData = await clRes.json().catch(function () { return null; });
        if (!clRes.ok) throw new Error((clData && clData.error && clData.error.message) ? clData.error.message : ('HTTP ' + clRes.status));
        var clRaw = clData.content.map(function (c) { return c.text || ''; }).join('');
        parsed = JSON.parse(clRaw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim());
        usedModel = 'Claude 3.5 Sonnet';
      }

      lastReverseData = parsed;
      renderReverseSpectraOutput(parsed, usedModel);
      if (typeof showToast === 'function') showToast('Berhasil memetakan 5 spektra untuk ' + (parsed.nama_umum || compName) + '!', 'success');
    } catch (err) {
      if (typeof showToast === 'function') showToast('Gagal membuat spektra: ' + (err.message || 'Error API'), 'error');
    } finally {
      btn.disabled = false;
      btn.classList.remove('opacity-75');
      btnText.textContent = 'Generate 5 Grafik Spektra Senyawa';
    }
  }

  function renderPeakTableHtml(peaks) {
    if (!Array.isArray(peaks) || !peaks.length) return '';
    return '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">' +
      peaks.map(function (pk) {
        return '<div class="p-2.5 rounded-xl bg-[#1b2230] border border-slate-700 text-xs">' +
          '<div class="font-mono font-extrabold text-indigo-300">' + escapeHtml(pk.label || pk.shortLabel) + '</div>' +
          '<div class="text-[11px] text-slate-300 mt-0.5 leading-snug">' + escapeHtml(pk.why || pk.shortLabel) + '</div>' +
          '</div>';
      }).join('') +
      '</div>';
  }

  function renderReverseSpectraOutput(d, usedModel) {
    var panel = document.getElementById('resultsPanel');
    if (!panel || !d) return;

    var calcDbe = typeof computeDeterministicDBE === 'function' ? computeDeterministicDBE(d.rumus_molekul) : d.dbe;
    var uvCfg = { chartTitle: (d.nama_umum || 'SENYAWA').toUpperCase() + ' — UV-VIS', peaks: (d.uv && d.uv.peaks) || [] };
    var irCfg = { chartTitle: (d.nama_umum || 'SENYAWA').toUpperCase() + ' — FTIR', peaks: (d.ir && d.ir.peaks) || [] };
    var msPeaks = (d.ms && d.ms.peaks) || [];
    var maxMzVal = (d.ms && d.ms.maxMz) ? Number(d.ms.maxMz) : (msPeaks.reduce(function (mx, p) { return Math.max(mx, Number(p.mz) || 0); }, 150) + 20);
    var msCfg = { chartTitle: (d.nama_umum || 'SENYAWA').toUpperCase() + ' — EI-MS', maxMz: maxMzVal, sticks: [], peaks: msPeaks };
    var nmrCfg = { chartTitle: (d.nama_umum || 'SENYAWA').toUpperCase() + ' — ¹H NMR', maxPpm: (d.nmr && d.nmr.maxPpm) || 10.5, peaks: (d.nmr && d.nmr.peaks) || [] };
    var cnmrCfg = { chartTitle: (d.nama_umum || 'SENYAWA').toUpperCase() + ' — ¹³C NMR', peaks: (d.cnmr && d.cnmr.peaks) || [] };

    var uvSvg = typeof buildGenericUVSVG === 'function' && uvCfg.peaks.length ? buildGenericUVSVG(uvCfg, uvCfg.peaks[0].id, false) : '';
    var irSvg = typeof buildGenericIRSVG === 'function' && irCfg.peaks.length ? buildGenericIRSVG(irCfg, irCfg.peaks[0].id, false) : '';
    var msSvg = typeof buildGenericMSSVG === 'function' && msCfg.peaks.length ? buildGenericMSSVG(msCfg, msCfg.peaks[0].id, false) : '';
    var nmrSvg = typeof buildGenericHNMRSVG === 'function' && nmrCfg.peaks.length ? buildGenericHNMRSVG(nmrCfg, nmrCfg.peaks[0].id, false) : '';
    var cnmrSvg = typeof buildGenericCNMRSVG === 'function' && cnmrCfg.peaks.length ? buildGenericCNMRSVG(cnmrCfg, cnmrCfg.peaks[0].id, false) : '';

    var specBlocks = [
      { title: '1. Spektrum UV-Vis', svg: uvSvg, summary: d.uv && d.uv.ringkasan, peaks: uvCfg.peaks },
      { title: '2. Spektrum FTIR (4000–400 cm⁻¹)', svg: irSvg, summary: d.ir && d.ir.ringkasan, peaks: irCfg.peaks },
      { title: '3. Spektrum Massa / EI-MS', svg: msSvg, summary: d.ms && d.ms.ringkasan, peaks: msCfg.peaks },
      { title: '4. Spektrum ¹H NMR', svg: nmrSvg, summary: d.nmr && d.nmr.ringkasan, peaks: nmrCfg.peaks },
      { title: '5. Spektrum ¹³C NMR', svg: cnmrSvg, summary: d.cnmr && d.cnmr.ringkasan, peaks: cnmrCfg.peaks }
    ];

    panel.innerHTML = '' +
      '<div class="bg-[#1b2230] rounded-2xl border border-teal-500/40 shadow-lg p-5 print-card anim-card">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-700/70">' +
      '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-400/30">Profil 5 Spektra AI (' + escapeHtml(usedModel) + ')</span>' +
      '<span class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#11151c] text-amber-300 border border-slate-700">DBE = ' + escapeHtml(calcDbe !== null ? calcDbe : '-') + '</span>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">' +
      '<div class="md:col-span-7 space-y-2">' +
      '<h2 class="text-xl font-extrabold text-white">' + escapeHtml(d.nama_umum || '-') + '</h2>' +
      '<p class="text-xs text-slate-400">IUPAC: <strong class="text-slate-200">' + escapeHtml(d.nama_iupac || '-') + '</strong></p>' +
      '<div class="flex flex-wrap gap-2 font-mono text-xs">' +
      '<span class="px-2.5 py-1 rounded-lg bg-[#141821] border border-slate-700 text-white">' + escapeHtml(d.rumus_molekul || '-') + '</span>' +
      '<span class="px-2.5 py-1 rounded-lg bg-[#141821] border border-slate-700 text-slate-300">' + escapeHtml(d.berat_molekul || '-') + '</span>' +
      '</div>' +
      '<p class="text-xs text-slate-300 leading-relaxed pt-1">' + escapeHtml(d.ringkasan_senyawa || '') + '</p>' +
      '</div>' +
      '<div class="md:col-span-5 bg-slate-100 rounded-2xl border border-slate-600 p-3 flex flex-col items-center justify-center">' +
      '<span class="text-[10px] font-bold uppercase text-slate-500 mb-1">Struktur 2D Molekul</span>' +
      '<canvas id="reverseSmilesCanvas" width="260" height="170" class="max-w-full h-auto"></canvas>' +
      '</div>' +
      '</div>' +
      '</div>' +
      specBlocks.map(function (blk) {
        return '<div class="bg-[#1b2230] rounded-2xl border border-slate-700/80 shadow-lg p-5 print-card anim-card space-y-3">' +
          '<h3 class="text-sm font-extrabold text-white">' + blk.title + '</h3>' +
          (blk.svg ? '<div class="bg-white rounded-xl border border-slate-600 p-2 overflow-x-auto">' + blk.svg + '</div>' : '') +
          (blk.summary ? '<p class="text-xs text-slate-300 leading-relaxed">' + escapeHtml(blk.summary) + '</p>' : '') +
          renderPeakTableHtml(blk.peaks) +
          '</div>';
      }).join('');

    setTimeout(function () {
      if (typeof renderSmilesCanvas === 'function') {
        renderSmilesCanvas(d.smiles, 'reverseSmilesCanvas', null, 260, 170);
      }
    }, 30);
  }

  window.addEventListener('DOMContentLoaded', injectReverseSpectraUI);
})();
