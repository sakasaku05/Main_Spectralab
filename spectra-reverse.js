/**
 * spectra-reverse.js (Fixed API Key Auto-Detection)
 * Fitur:
 * 1. Auto-detect API Key dari index.html (localStorage / DOM modal)
 * 2. Prediksi 5 Spektra (UV-Vis, FTIR, EI-MS, 1H NMR, 13C NMR) + Eksitasi & Fragmentasi alfa/beta
 * 3. Tautan Verifikasi Silang NIST WebBook & PubChem
 * 4. Riwayat Pencarian (Search History) tersimpan di localStorage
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

  function getStoredApiConfig() {
    let apiKey = '';
    let provider = '';

    // 1. Cek nama key umum di localStorage
    const knownKeyNames = [
      'spectralab_api_key',
      'spectralab_iso_api_key',
      'gemini_api_key',
      'GEMINI_API_KEY',
      'ai_api_key',
      'api_key',
      'apiKey',
      'openai_api_key',
      'claude_api_key'
    ];
    for (const k of knownKeyNames) {
      const val = (localStorage.getItem(k) || '').trim();
      if (val && val.length > 10) {
        apiKey = val;
        break;
      }
    }

    // 2. Scan seluruh localStorage jika nama key di index.html berbeda
    if (!apiKey) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || k === HISTORY_KEY) continue;
        const val = (localStorage.getItem(k) || '').trim();
        if (
          val.startsWith('AIza') ||
          val.startsWith('sk-') ||
          (k.toLowerCase().includes('key') && val.length > 15 && !val.startsWith('{') && !val.startsWith('['))
        ) {
          apiKey = val;
          break;
        }
        // Cek jika tersimpan dalam format JSON object (misal { apiKey: "...", provider: "..." })
        if (val.startsWith('{') && val.includes('AIza')) {
          try {
            const parsed = JSON.parse(val);
            const found = parsed.apiKey || parsed.key || parsed.geminiKey || '';
            if (found) {
              apiKey = String(found).trim();
              if (parsed.provider) provider = String(parsed.provider).toLowerCase();
              break;
            }
          } catch {}
        }
      }
    }

    // 3. Fallback: cek langsung dari input modal API Key di DOM
    if (!apiKey) {
      const inputs = document.querySelectorAll('input[type="password"], input[id*="api" i], input[id*="key" i]');
      for (const inp of inputs) {
        const val = (inp.value || '').trim();
        if (val.startsWith('AIza') || val.startsWith('sk-')) {
          apiKey = val;
          break;
        }
      }
    }

    // 4. Deteksi provider otomatis dari prefix API Key atau localStorage
    if (!provider) {
      if (apiKey.startsWith('AIza')) provider = 'gemini';
      else if (apiKey.startsWith('sk-ant-')) provider = 'claude';
      else if (apiKey.startsWith('sk-')) provider = 'openai';
      else {
        provider = (
          localStorage.getItem('spectralab_provider') ||
          localStorage.getItem('ai_provider') ||
          localStorage.getItem('provider') ||
          'gemini'
        ).toLowerCase();
      }
    }

    return { provider, apiKey };
  }

  async function callAIForSpectra(compoundName) {
    const { provider, apiKey } = getStoredApiConfig();
    if (!apiKey) {
      throw new Error(
        'API Key belum terdeteksi. Coba klik tombol "API Key" di pojok kanan atas lalu klik Simpan sekali lagi.'
      );
    }

    const systemPrompt = `Anda adalah pakar spektroskopi kimia organik & analitik (standar NIST / SDBS / Silverstein).
Tugas Anda: Berikan profil data spektroskopi LENGKAP dan AKURAT untuk senyawa: "${compoundName}".

ATURAN KETAT AKURASI KIMIA:
1. Hitung rumus molekul dan berat molekul eksak (M+) dengan teliti.
2. Untuk UV-Vis: Wajib sebutkan jenis transisi/eksitasi elektronik (misal: sigma->sigma*, n->sigma*, pi->pi*, n->pi*, atau "tidak menyerap di atas 200 nm karena tidak ada kromofor terkonjugasi" untuk alkana/steroid jenuh seperti 5-alfa-kolestana).
3. Untuk EI-MS: Wajib tampilkan puncak ion molekul (M+) dan SEMUA puncak fragmentasi diagnostik utama termasuk kehilangan gugus metil [M-15]+, pembelahan alfa (alpha-cleavage), pembelahan beta (beta-cleavage), penataan ulang McLafferty, atau pemutusan cincin D/rantai samping (khusus steroid/hidrokarbon seperti 5-alfa-kolestana: sertakan M+ 372, [M-15]+ 357, fragmen area 329/262, serta base peak khas steroid m/z 217, 218, 149). Jangan melewatkan puncak utama!
4. Untuk FTIR, 1H NMR, dan 13C NMR: Jelaskan mode vibrasi (ulur/tekuk) dan lingkungan kimia/shielding/deshielding.

Balas HANYA dalam format JSON valid tanpa markdown backticks, dengan struktur persis berikut:
{
  "name": "Nama Umum",
  "iupac": "Nama IUPAC lengkap",
  "formula": "Rumus Molekul (misal C27H48)",
  "mw": 372.67,
  "smiles": "SMILES valid",
  "category": "Golongan senyawa (misal Steroid Hidrokarbon / Aromatik / dll)",
  "uv": {
    "summary": "Ringkasan serapan UV-Vis & eksitasi elektronik",
    "peaks": [{"lambda": 210, "intensity": "Lemah/Kuat", "transition": "pi -> pi* / n -> pi* / sigma -> sigma*", "note": "Penjelasan kromofor & eksitasi"}]
  },
  "ftir": {
    "peaks": [{"wn": 2930, "intensity": "Kuat", "group": "C-H alifatik (sp3)", "mode": "Vibrasi ulur asimetris (stretching)"}]
  },
  "ms": {
    "peaks": [{"mz": 372, "rel": 45, "ion": "M+•", "mechanism": "Ion molekul; jelaskan pembelahan alfa/beta/cincin secara spesifik"}]
  },
  "hnmr": {
    "peaks": [{"ppm": "0.65 - 1.95", "mult": "m", "int": "48H", "note": "Proton metil/metilen alifatik (terlindungi/shielded)"}]
  },
  "cnmr": {
    "peaks": [{"ppm": 12.1, "note": "Karbon metil C-18 (sp3)"}]
  },
  "conclusion": "Kesimpulan analitik komprehensif dalam 2-3 kalimat."
}`;

    if (provider.includes('gemini') || apiKey.startsWith('AIza')) {
      const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
      let lastErr = '';
      for (const m of models) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`,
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
        lastErr = `Model ${m} status ${res.status}`;
      }
      throw new Error(`Gagal menghubungi Gemini API (${lastErr}).`);
    } else if (provider.includes('openai') || apiKey.startsWith('sk-')) {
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
      <div style="background:var(--card-bg,#1b2230);border:1px solid rgba(148,163,184,0.22);border-radius:14px;padding:18px;margin-top:16px;">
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

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:14px;">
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

        <div style="background:rgba(15,23,42,0.35);padding:14px;border-radius:10px;border:1px solid rgba(148,163,184,0.15);margin-top:14px;">
          <h4 style="margin:0 0 10px 0;color:#60a5fa;">3. EI-MS (Fragmentasi, Pembelahan α/β & Pemutusan Cincin)</h4>
          ${msBars}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:14px;">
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

        <div style="margin-top:14px;padding:12px;border-radius:10px;background:rgba(59,130,246,0.1);border-left:4px solid #3b82f6;font-size:13px;">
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
      box.innerHTML = `<span style="font-size:12px;opacity:0.65;">Belum ada riwayat pencarian senyawa.</span>`;
      return;
    }
    box.innerHTML = history
      .map(
        (item, idx) => `
      <button type="button" data-hist-idx="${idx}" style="cursor:pointer;font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);background:rgba(59,130,246,0.12);color:inherit;transition:0.2s;">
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

  function initReverseSpectraUI() {
    if (document.getElementById('sl-reverse-card')) return;
    const target =
      document.querySelector('#tab-analyzer, #panel-analyzer, #analyzer-view, .tab-content') ||
      document.querySelector('main') ||
      document.body;

    const card = document.createElement('section');
    card.id = 'sl-reverse-card';
    card.style.cssText =
      'margin:18px 0;padding:18px;border-radius:14px;background:var(--card-bg,#1b2230);border:1px solid rgba(148,163,184,0.22);';

    card.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <div>
          <h3 style="margin:0;font-size:16px;">🔬 Prediksi 5 Spektra dari Nama Senyawa (AI + Eksitasi & Fragmentasi α/β)</h3>
          <p style="margin:4px 0 0 0;font-size:12.5px;opacity:0.78;">Ketik nama IUPAC atau dagang (contoh: <em>5-alfa-kolestana</em>, <em>Fenol</em>, <em>Aspirin</em>, <em>Metamfetamin</em>) untuk memprediksi UV-Vis, FTIR, EI-MS, ¹H & ¹³C NMR.</p>
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <input id="sl-reverse-input" type="text" placeholder="Ketik nama senyawa (misal: 5-alfa-kolestana)..." style="flex:1;min-width:220px;padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:rgba(15,23,42,0.45);color:inherit;font-size:14px;" />
        <button id="sl-reverse-btn" type="button" style="cursor:pointer;padding:10px 16px;border-radius:10px;border:none;background:#2563eb;color:#fff;font-weight:600;font-size:13.5px;">Analisis Spektra</button>
      </div>

      <div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(148,163,184,0.25);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:12px;font-weight:600;opacity:0.85;">Riwayat Pencarian (Klik untuk muat ulang tanpa API):</span>
          <button id="sl-history-clear" type="button" style="cursor:pointer;background:none;border:none;color:#f87171;font-size:11.5px;">Hapus Riwayat</button>
        </div>
        <div id="sl-history-list" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
      </div>

      <div id="sl-reverse-output"></div>
    `;

    target.appendChild(card);
    renderHistoryChips();

    const btn = document.getElementById('sl-reverse-btn');
    const input = document.getElementById('sl-reverse-input');
    const out = document.getElementById('sl-reverse-output');

    document.getElementById('sl-history-clear').addEventListener('click', clearHistory);

    async function runSearch() {
      const q = input.value.trim();
      if (!q) return;
      btn.disabled = true;
      btn.textContent = 'Memproses...';
      out.innerHTML = `<div style="margin-top:12px;font-size:13px;opacity:0.85;">⏳ Menghitung pola eksitasi elektronik & fragmentasi EI-MS untuk <strong>${q}</strong>...</div>`;
      try {
        const data = await callAIForSpectra(q);
        saveToHistory({ query: q, ts: Date.now(), data });
        renderResult(data, out);
      } catch (err) {
        out.innerHTML = `<div style="margin-top:12px;padding:10px;border-radius:8px;background:rgba(239,68,68,0.15);color:#fca5a5;font-size:13px;">⚠️ ${err.message}</div>`;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Analisis Spektra';
      }
    }

    btn.addEventListener('click', runSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReverseSpectraUI);
  } else {
    initReverseSpectraUI();
  }
})();
