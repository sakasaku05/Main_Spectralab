/**
 * spectra-reverse.js (Unified Card + Auto-Detect API Key & Active Gemini Model)
 * - Menggabungkan mode "Unggah Foto Spektra" & "Cari Nama Senyawa" dalam 1 kotak yang sama
 * - Otomatis mendeteksi API Key (localStorage, sessionStorage, & DOM)
 * - Otomatis memilih model Gemini yang aktif di API Key user (anti 404)
 * - Menyimpan Riwayat Pencarian (Search History)
 */

(function () {
  const HISTORY_KEY = 'spectralab_reverse_history_v1';
  const MAX_HISTORY = 15;

  function getHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveToHistory(entry) {
    let list = getHistory().filter(
      (item) => item.query.toLowerCase() !== entry.query.toLowerCase()
    );
    list.unshift(entry);
    if (list.length > MAX_HISTORY) list = list.slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    renderHistoryChips();
  }

  function clearHistory() {
    localStorage.removeItem(HISTORY_KEY);
    renderHistoryChips();
  }

  function extractKeyFromValue(val) {
    if (!val || typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (trimmed.startsWith('AIza') && trimmed.length > 25) return trimmed;
    if (trimmed.startsWith('sk-') && trimmed.length > 20) return trimmed;
    if (trimmed.startsWith('{')) {
      try {
        const obj = JSON.parse(trimmed);
        for (const v of Object.values(obj)) {
          if (typeof v === 'string' && (v.startsWith('AIza') || v.startsWith('sk-'))) {
            return v.trim();
          }
        }
      } catch {}
    }
    return '';
  }

  function getStoredApiConfig() {
    let apiKey = '';

    // 1. Scan localStorage & sessionStorage
    const storages = [localStorage, sessionStorage];
    for (const st of storages) {
      if (apiKey) break;
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        if (!k || k === HISTORY_KEY) continue;
        const found = extractKeyFromValue(st.getItem(k));
        if (found) {
          apiKey = found;
          break;
        }
      }
    }

    // 2. Fallback: cek input modal API Key di DOM
    if (!apiKey) {
      const inputs = document.querySelectorAll('input');
      for (const inp of inputs) {
        const found = extractKeyFromValue(inp.value);
        if (found) {
          apiKey = found;
          break;
        }
      }
    }

    let provider = 'gemini';
    if (apiKey.startsWith('sk-ant-')) provider = 'claude';
    else if (apiKey.startsWith('sk-')) provider = 'openai';

    return { provider, apiKey };
  }

  async function discoverGeminiModels(apiKey) {
    const fallback = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash'];
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
      );
      if (!res.ok) return fallback;
      const data = await res.json();
      const available = (data.models || [])
        .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map((m) => m.name.replace(/^models\//, ''));

      // Prioritaskan model flash agar cepat & hemat kuota
      const flashModels = available.filter((n) => n.toLowerCase().includes('flash'));
      const otherGemini = available.filter(
        (n) => n.toLowerCase().includes('gemini') && !n.toLowerCase().includes('flash')
      );
      const merged = [...flashModels, ...otherGemini, ...fallback];
      return [...new Set(merged)];
    } catch {
      return fallback;
    }
  }

  async function callAIForSpectra(compoundName) {
    const { provider, apiKey } = getStoredApiConfig();
    if (!apiKey) {
      throw new Error(
        'API Key tidak ditemukan. Klik tombol "API Key" di pojok kanan atas lalu klik Simpan.'
      );
    }

    const systemPrompt = `Anda adalah pakar spektroskopi kimia organik & analitik (standar NIST / SDBS / Silverstein).
Tugas Anda: Berikan profil data spektroskopi LENGKAP dan AKURAT untuk senyawa: "${compoundName}".

ATURAN KETAT AKURASI KIMIA:
1. Hitung rumus molekul dan berat molekul eksak (M+) dengan teliti.
2. Untuk UV-Vis: Wajib sebutkan jenis transisi/eksitasi elektronik (misal: sigma->sigma*, n->sigma*, pi->pi*, n->pi*, atau "tidak menyerap di atas 200 nm karena tidak ada kromofor terkonjugasi" untuk alkana/steroid jenuh seperti 5-alfa-kolestana).
3. Untuk EI-MS: Wajib tampilkan puncak ion molekul (M+) dan SEMUA puncak fragmentasi diagnostik utama termasuk [M-15]+, pembelahan alfa (alpha-cleavage), pembelahan beta (beta-cleavage), penataan ulang McLafferty, atau pemutusan cincin/rantai samping (khusus steroid seperti 5-alfa-kolestana: sertakan M+ 372, [M-15]+ 357, fragmen area 329/262, serta base peak khas steroid m/z 217, 218, 149).
4. Untuk FTIR, 1H NMR, dan 13C NMR: Jelaskan mode vibrasi dan lingkungan kimia/shielding.

Balas HANYA dalam format JSON valid tanpa markdown backticks, dengan struktur persis berikut:
{
  "name": "Nama Umum",
  "iupac": "Nama IUPAC lengkap",
  "formula": "Rumus Molekul",
  "mw": 372.67,
  "smiles": "SMILES valid",
  "category": "Golongan senyawa",
  "uv": {
    "summary": "Ringkasan serapan UV-Vis & eksitasi elektronik",
    "peaks": [{"lambda": 210, "intensity": "Lemah/Kuat", "transition": "pi -> pi* / n -> pi*", "note": "Penjelasan kromofor & eksitasi"}]
  },
  "ftir": {
    "peaks": [{"wn": 2930, "intensity": "Kuat", "group": "C-H alifatik (sp3)", "mode": "Vibrasi ulur asimetris"}]
  },
  "ms": {
    "peaks": [{"mz": 372, "rel": 45, "ion": "M+•", "mechanism": "Ion molekul; jelaskan pembelahan alfa/beta/cincin"}]
  },
  "hnmr": {
    "peaks": [{"ppm": "0.65 - 1.95", "mult": "m", "int": "48H", "note": "Proton alifatik (shielded)"}]
  },
  "cnmr": {
    "peaks": [{"ppm": 12.1, "note": "Karbon metil C-18 (sp3)"}]
  },
  "conclusion": "Kesimpulan analitik komprehensif dalam 2-3 kalimat."
}`;

    if (provider === 'gemini') {
      const models = await discoverGeminiModels(apiKey);
      let lastErr = '';
      for (const m of models.slice(0, 6)) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt }] }],
              generationConfig: { temperature: 0.15 }
            })
          }
        );
        if (res.ok) {
          const data = await res.json();
          const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          return parseJsonSafely(raw);
        }
        const errBody = await res.text().catch(() => '');
        lastErr = `${m} (${res.status}): ${errBody.slice(0, 120)}`;
      }
      throw new Error(`Gagal menghubungi Gemini API. Detail: ${lastErr}`);
    } else if (provider === 'openai') {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.15,
          messages: [{ role: 'user', content: systemPrompt }]
        })
      });
      if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
      const data = await res.json();
      return parseJsonSafely(data.choices[0].message.content);
    } else {
      throw new Error('Provider API belum didukung di mode ini. Gunakan Google Gemini atau OpenAI.');
    }
  }

  function parseJsonSafely(text) {
    const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('Format respons AI tidak valid.');
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  function renderResult(data, container) {
    const nistUrl = `https://webbook.nist.gov/cgi/cbook.cgi?Name=${encodeURIComponent(data.name || data.iupac)}&Units=SI`;
    const pubchemUrl = `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(data.name || data.iupac)}`;

    const msBars = (data.ms?.peaks || [])
      .slice(0, 10)
      .map(
        (p) => `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px;">
        <span style="min-width:62px;font-weight:700;color:#60a5fa;">m/z ${p.mz}</span>
        <div style="flex:1;background:rgba(148,163,184,0.18);height:10px;border-radius:999px;overflow:hidden;">
          <div style="width:${Math.min(100, Number(p.rel) || 20)}%;height:100%;background:linear-gradient(90deg,#3b82f6,#22d3ee);"></div>
        </div>
        <span style="min-width:40px;text-align:right;font-size:12px;opacity:0.85;">${p.rel}%</span>
      </div>
      <div style="font-size:12px;opacity:0.85;margin:-2px 0 10px 70px;">
        <strong>${p.ion || ''}</strong> — ${p.mechanism || ''}
      </div>`
      )
      .join('');

    container.innerHTML = `
      <div style="background:var(--card-bg,#1b2230);border:1px solid rgba(148,163,184,0.22);border-radius:14px;padding:18px;margin-top:14px;text-align:left;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:12px;">
          <div>
            <h3 style="margin:0 0 4px 0;font-size:18px;">${data.name} <span style="font-size:13px;font-weight:500;opacity:0.75;">(${data.formula || '-'})</span></h3>
            <div style="font-size:13px;opacity:0.8;">IUPAC: ${data.iupac || '-'} • Mr: <strong>${data.mw || '-'} g/mol</strong> • ${data.category || ''}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a href="${nistUrl}" target="_blank" rel="noopener" style="font-size:12px;padding:6px 10px;border-radius:8px;background:rgba(59,130,246,0.15);color:#60a5fa;text-decoration:none;border:1px solid rgba(59,130,246,0.35);">Verifikasi NIST WebBook ↗</a>
            <a href="${pubchemUrl}" target="_blank" rel="noopener" style="font-size:12px;padding:6px 10px;border-radius:8px;background:rgba(16,185,129,0.15);color:#34d399;text-decoration:none;border:1px solid rgba(16,185,129,0.35);">Cek PubChem ↗</a>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:14px;">
          <div style="background:rgba(15,23,42,0.35);padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.15);">
            <h4 style="margin:0 0 8px 0;color:#38bdf8;">1. UV-Vis (Eksitasi Elektronik)</h4>
            <p style="font-size:12.5px;margin:0 0 8px 0;opacity:0.9;">${data.uv?.summary || '-'}</p>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.5;">
              ${(data.uv?.peaks || []).map((p) => `<li><strong>${p.lambda} nm</strong> (${p.transition}) — ${p.note}</li>`).join('') || '<li>Tidak ada serapan kromofor di atas 200 nm.</li>'}
            </ul>
          </div>

          <div style="background:rgba(15,23,42,0.35);padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.15);">
            <h4 style="margin:0 0 8px 0;color:#a78bfa;">2. FTIR (Vibrasi Gugus Fungsi)</h4>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.5;">
              ${(data.ftir?.peaks || []).map((p) => `<li><strong>${p.wn} cm⁻¹</strong> (${p.intensity}) — ${p.group}: ${p.mode}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div style="background:rgba(15,23,42,0.35);padding:14px;border-radius:10px;border:1px solid rgba(148,163,184,0.15);margin-top:12px;">
          <h4 style="margin:0 0 10px 0;color:#60a5fa;">3. EI-MS (Fragmentasi, Pembelahan α/β & Pemutusan Cincin)</h4>
          ${msBars}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:12px;">
          <div style="background:rgba(15,23,42,0.35);padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.15);">
            <h4 style="margin:0 0 8px 0;color:#34d399;">4. ¹H NMR (Geseran Kimia Proton)</h4>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.5;">
              ${(data.hnmr?.peaks || []).map((p) => `<li><strong>δ ${p.ppm} ppm</strong> (${p.mult || '-'}, ${p.int || '-'}) — ${p.note}</li>`).join('')}
            </ul>
          </div>
          <div style="background:rgba(15,23,42,0.35);padding:12px;border-radius:10px;border:1px solid rgba(148,163,184,0.15);">
            <h4 style="margin:0 0 8px 0;color:#fbbf24;">5. ¹³C NMR (Rangka Karbon)</h4>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.5;">
              ${(data.cnmr?.peaks || []).map((p) => `<li><strong>δ ${p.ppm} ppm</strong> — ${p.note}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div style="margin-top:12px;padding:12px;border-radius:10px;background:rgba(59,130,246,0.1);border-left:4px solid #3b82f6;font-size:13px;">
          <strong>Kesimpulan Analitik:</strong> ${data.conclusion || '-'}
        </div>
      </div>
    `;
  }

  function renderHistoryChips() {
    const box = document.getElementById('sl-history-list');
    if (!box) return;
    const history = getHistory();
    if (!history.length) {
      box.innerHTML = `<span style="font-size:12px;opacity:0.65;">Belum ada riwayat pencarian.</span>`;
      return;
    }
    box.innerHTML = history
      .map(
        (item, idx) => `
      <button type="button" data-hist-idx="${idx}" style="cursor:pointer;font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);background:rgba(59,130,246,0.12);color:inherit;">
        🕒 ${item.query}
      </button>`
      )
      .join('');

    box.querySelectorAll('button[data-hist-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = getHistory()[Number(btn.dataset.histIdx)];
        if (!item) return;
        const input = document.getElementById('sl-reverse-input');
        const out = document.getElementById('sl-reverse-output');
        if (input) input.value = item.query;
        if (out) renderResult(item.data, out);
      });
    });
  }

  function findUploadCard() {
    const buttons = Array.from(document.querySelectorAll('button'));
    const analyzeBtn = buttons.find((b) =>
      /identifikasi\s*&\s*analisis\s*spektra/i.test(b.textContent || '')
    );
    if (analyzeBtn) {
      // Cari elemen pembungkus kartu terdekat
      let el = analyzeBtn.parentElement;
      while (el && el !== document.body) {
        if (el.querySelector('input[type="file"]') || /dropbox\s*gambar/i.test(el.textContent || '')) {
          return el;
        }
        el = el.parentElement;
      }
      return analyzeBtn.parentElement;
    }
    const fileInp = document.querySelector('input[type="file"]');
    return fileInp ? fileInp.closest('section, div') : null;
  }

  function initUnifiedUI() {
    if (document.getElementById('sl-unified-switcher')) return;

    const uploadCard = findUploadCard();
    if (!uploadCard) return;

    // Bungkus isi asli kartu upload tanpa merusak event listener bawaan
    const uploadPane = document.createElement('div');
    uploadPane.id = 'sl-pane-upload';
    while (uploadCard.firstChild) {
      uploadPane.appendChild(uploadCard.firstChild);
    }

    // Buat tombol switch 2 mode di dalam kotak yang sama
    const switcher = document.createElement('div');
    switcher.id = 'sl-unified-switcher';
    switcher.style.cssText =
      'display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;margin-bottom:14px;border-radius:10px;background:rgba(15,23,42,0.45);border:1px solid rgba(148,163,184,0.2);';

    switcher.innerHTML = `
      <button id="sl-sw-upload" type="button" style="cursor:pointer;padding:8px 10px;border-radius:8px;border:none;font-size:12.5px;font-weight:600;background:#4f46e5;color:#fff;transition:0.2s;">
        📷 Unggah Foto Spektra
      </button>
      <button id="sl-sw-search" type="button" style="cursor:pointer;padding:8px 10px;border-radius:8px;border:none;font-size:12.5px;font-weight:600;background:transparent;color:inherit;opacity:0.8;transition:0.2s;">
        🔍 Cari Nama Senyawa
      </button>
    `;

    // Buat panel pencarian nama senyawa di dalam kotak yang sama
    const searchPane = document.createElement('div');
    searchPane.id = 'sl-pane-search';
    searchPane.style.display = 'none';
    searchPane.innerHTML = `
      <div style="margin-bottom:10px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.5px;color:#38bdf8;margin-bottom:4px;">PREDIKSI 5 SPEKTRA (AI + EKSITASI & FRAGMENTASI α/β)</div>
        <div style="font-size:12.5px;opacity:0.8;">Ketik nama IUPAC atau dagang (misal: <em>5-alfa-kolestana</em>, <em>Fenol</em>, <em>Aspirin</em>).</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:8px;">
        <input id="sl-reverse-input" type="text" placeholder="Ketik nama senyawa (misal: cholestane)..." style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.45);color:inherit;font-size:14px;" />
        <button id="sl-reverse-btn" type="button" style="cursor:pointer;width:100%;padding:11px 16px;border-radius:10px;border:none;background:linear-gradient(90deg,#4f46e5,#06b6d4);color:#fff;font-weight:700;font-size:13.5px;">🔬 Tampilkan 5 Spektra Senyawa</button>
      </div>

      <div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(148,163,184,0.25);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:11.5px;font-weight:600;opacity:0.85;">Riwayat Pencarian (Tanpa Kuota API):</span>
          <button id="sl-history-clear" type="button" style="cursor:pointer;background:none;border:none;color:#f87171;font-size:11px;">Hapus</button>
        </div>
        <div id="sl-history-list" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
      </div>
    `;

    // Area output (ditempatkan tepat di bawah grid/kartu agar lebar penuh & enak dibaca)
    const outBox = document.createElement('div');
    outBox.id = 'sl-reverse-output';
    outBox.style.width = '100%';

    uploadCard.appendChild(switcher);
    uploadCard.appendChild(uploadPane);
    uploadCard.appendChild(searchPane);

    const parentRow = uploadCard.parentElement;
    if (parentRow && parentRow.parentElement) {
      parentRow.parentElement.insertBefore(outBox, parentRow.nextSibling);
    } else {
      uploadCard.insertAdjacentElement('afterend', outBox);
    }

    renderHistoryChips();

    // Logika switch mode
    const btnUp = document.getElementById('sl-sw-upload');
    const btnSr = document.getElementById('sl-sw-search');

    function setMode(mode) {
      if (mode === 'upload') {
        uploadPane.style.display = 'block';
        searchPane.style.display = 'none';
        btnUp.style.background = '#4f46e5';
        btnUp.style.color = '#fff';
        btnUp.style.opacity = '1';
        btnSr.style.background = 'transparent';
        btnSr.style.color = 'inherit';
        btnSr.style.opacity = '0.8';
      } else {
        uploadPane.style.display = 'none';
        searchPane.style.display = 'block';
        btnSr.style.background = '#4f46e5';
        btnSr.style.color = '#fff';
        btnSr.style.opacity = '1';
        btnUp.style.background = 'transparent';
        btnUp.style.color = 'inherit';
        btnUp.style.opacity = '0.8';
      }
    }

    btnUp.addEventListener('click', () => setMode('upload'));
    btnSr.addEventListener('click', () => setMode('search'));

    // Event pencarian
    const runBtn = document.getElementById('sl-reverse-btn');
    const input = document.getElementById('sl-reverse-input');
    document.getElementById('sl-history-clear').addEventListener('click', clearHistory);

    async function runSearch() {
      const q = input.value.trim();
      if (!q) return;
      runBtn.disabled = true;
      runBtn.textContent = '⏳ Menganalisis...';
      outBox.innerHTML = `<div style="margin-top:14px;padding:14px;border-radius:12px;background:var(--card-bg,#1b2230);border:1px solid rgba(148,163,184,0.2);font-size:13px;">⏳ Menghitung pola eksitasi elektronik & fragmentasi EI-MS untuk <strong>${q}</strong>...</div>`;
      try {
        const data = await callAIForSpectra(q);
        saveToHistory({ query: q, ts: Date.now(), data });
        renderResult(data, outBox);
        outBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (err) {
        outBox.innerHTML = `<div style="margin-top:14px;padding:12px;border-radius:10px;background:rgba(239,68,68,0.15);color:#fca5a5;font-size:13px;">⚠️ ${err.message}</div>`;
      } finally {
        runBtn.disabled = false;
        runBtn.textContent = '🔬 Tampilkan 5 Spektra Senyawa';
      }
    }

    runBtn.addEventListener('click', runSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initUnifiedUI, 150));
  } else {
    setTimeout(initUnifiedUI, 150);
  }
})();
