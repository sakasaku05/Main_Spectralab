/**
 * retrosintesis.js — Mengisi Tab 2 (#tab-2-root) & Tab 4 (#tab-4-root)
 */
(function () {
  const BLOCKED = [
    'metamfetamin', 'methamphetamine', 'meth', 'sabu', 'amfetamin', 'amphetamine',
    'ketamin', 'ketamine', 'mdma', 'ekstasi', 'ecstasy', 'kokain', 'cocaine',
    'heroin', 'fentanil', 'fentanyl', 'lsd', 'morfin', 'morphine', 'ganja', 'thc', 'ephedrine', 'efedrin'
  ];

  function isBlocked(text) {
    const low = (text || '').toLowerCase();
    return BLOCKED.some(w => low.includes(w));
  }

  function renderTab2() {
    const root = document.getElementById('tab-2-root');
    if (!root) return;

    root.innerHTML = `
      <div style="padding:12px;border-radius:10px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.4);font-size:12.5px;margin-bottom:16px;">
        <strong>⚠️ Kebijakan Kepatuhan & Keamanan:</strong> Fitur sintesis dan retrosintesis <strong>tidak melayani</strong> senyawa narkotika, psikotropika, atau prekursor terlarang. Gunakan senyawa organik legal/akademis (misal: <em>Fenol</em>, <em>Aspirin</em>, <em>Parasetamol</em>, <em>Ibuprofen</em>).
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">
        <div>
          <h3 style="margin:0 0 8px;">⚗️ Analisis Sintesis & Retrosintesis (AI)</h3>
          <input id="r2-name" class="input" type="text" placeholder="Ketik nama senyawa (IUPAC / dagang), misal: Parasetamol..." />
          <label class="dropzone" style="display:block;padding:14px;">
            <input id="r2-file" type="file" accept="image/*" style="display:none;" />
            <div style="font-size:12.5px;font-weight:600;">📷 Opsional: Unggah Foto Struktur 2D</div>
            <div id="r2-file-st" style="font-size:11.5px;color:var(--muted);margin-top:2px;">PNG/JPG struktur molekul target</div>
          </label>
          <button id="r2-run" class="primary-btn" type="button">🚀 Analisis Retrosintesis, Sintesis & Mekanisme</button>
        </div>
        <div id="r2-out" style="padding:14px;border-radius:12px;background:var(--bg-input);border:1px solid var(--border);min-height:220px;">
          <div style="color:var(--muted);font-size:13px;">Hasil analisis (Pohon Diskoneksi Retrosintesis, Jalur Sintesis Maju, dan Tahapan Mekanisme Pergeseran Elektron) akan muncul di sini.</div>
        </div>
      </div>
    `;

    let imgFile = null;
    document.getElementById('r2-file').addEventListener('change', e => {
      imgFile = e.target.files?.[0] || null;
      document.getElementById('r2-file-st').textContent = imgFile ? `Terpilih: ${imgFile.name}` : 'PNG/JPG struktur molekul target';
    });

    document.getElementById('r2-run').addEventListener('click', async () => {
      const name = document.getElementById('r2-name').value.trim();
      const out = document.getElementById('r2-out');
      if (!name && !imgFile) return alert('Ketik nama senyawa atau unggah foto struktur 2D terlebih dahulu.');
      if (isBlocked(name)) {
        out.innerHTML = `<div style="color:#fca5a5;font-size:13px;">🚫 <strong>Akses Diblokir:</strong> Permintaan sintesis/retrosintesis untuk senyawa terkontrol/terlarang tidak diperbolehkan.</div>`;
        return;
      }

      const btn = document.getElementById('r2-run');
      btn.disabled = true; btn.textContent = '⏳ Merancang Jalur...';
      out.innerHTML = `⏳ Menganalisis diskoneksi retrosintesis & mekanisme panah elektron...`;

      try {
        const imgs = [];
        if (imgFile) {
          const b64 = await new Promise((res, rej) => {
            const r = new FileReader();
            r.onload = () => res({ mime: imgFile.type || 'image/png', data: r.result.split(',')[1] });
            r.onerror = rej;
            r.readAsDataURL(imgFile);
          });
          imgs.push(b64);
        }

        const prompt = `Anda dosen kimia organik (standar Clayden / Warren Retrosynthesis).
Tolak jika senyawa target adalah narkotika/psikotropika/prekursor terlarang.
Analisis 1 paket lengkap untuk senyawa target: "${name || 'sesuai gambar struktur 2D terlampir'}".
Balas HANYA JSON valid:
{
  "target": "Nama Senyawa (Rumus)",
  "retro_steps": ["Diskoneksi (ikatan apa yang diputus, synthon, dan ekuivalen sintetik/reaktan)"],
  "forward_route": "Skema sintesis maju: Reaktan + Reagen/Kondisi -> Produk",
  "mechanism_steps": ["Tahap 1: Jelaskan atom donor elektron menyerang atom elektrofil & ikatan yang putus", "Tahap 2: ..."],
  "alternatives": "Catatan singkat 1-2 jalur alternatif"
}`;
        const raw = await window.SpectraLab.callAI(prompt, imgs);
        const d = window.SpectraLab.parseJSON(raw);
        out.innerHTML = `
          <h3 style="margin:0 0 10px;color:#38bdf8;">${d.target || name}</h3>
          <div style="margin-bottom:12px;">
            <strong>1. Retrosintesis (Diskoneksi & Synthon):</strong>
            <ul style="margin:6px 0;padding-left:18px;font-size:13px;line-height:1.55;">${(d.retro_steps || []).map(s => `<li>${s}</li>`).join('')}</ul>
          </div>
          <div style="margin-bottom:12px;padding:10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);font-size:13px;">
            <strong>2. Jalur Sintesis Maju:</strong><br/>${d.forward_route || '-'}
          </div>
          <div style="margin-bottom:12px;">
            <strong>3. Mekanisme Pergeseran Elektron (Step-by-Step):</strong>
            <ol style="margin:6px 0;padding-left:18px;font-size:13px;line-height:1.6;">${(d.mechanism_steps || []).map(s => `<li>${s}</li>`).join('')}</ol>
          </div>
          <div style="font-size:12.5px;color:var(--muted);"><strong>Jalur Alternatif:</strong> ${d.alternatives || '-'}</div>
        `;
      } catch (err) {
        out.innerHTML = `<div style="color:#fca5a5;font-size:13px;">⚠️ ${err.message}</div>`;
      } finally {
        btn.disabled = false; btn.textContent = '🚀 Analisis Retrosintesis, Sintesis & Mekanisme';
      }
    });
  }

  function renderTab4() {
    const root = document.getElementById('tab-4-root');
    if (!root) return;

    const CASES = {
      aspirin: {
        title: 'Aspirin (Asam Asetilsalisilat) — Asetilasi Asam Salisilat',
        svg: `<svg viewBox="0 0 640 170" style="width:100%;max-width:640px;background:#fff;border-radius:10px;padding:8px;">
          <text x="16" y="24" font-size="13" font-weight="bold" fill="#0f172a">Retrosintesis (Diskoneksi C–O Ester) &amp; Panah Elektron Mekanisme:</text>
          <rect x="20" y="45" width="150" height="80" rx="8" fill="#f8fafc" stroke="#94a3b8"/>
          <text x="95" y="75" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f172a">Ar–O — C(=O)CH₃</text>
          <line x1="88" y1="55" x2="88" y2="95" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5,4"/>
          <text x="95" y="112" text-anchor="middle" font-size="11" fill="#ef4444">Diskoneksi C–O</text>
          <text x="200" y="90" font-size="24" font-weight="bold" fill="#4f46e5">⇒</text>
          <rect x="240" y="45" width="160" height="80" rx="8" fill="#f0fdf4" stroke="#10b981"/>
          <text x="320" y="78" text-anchor="middle" font-size="12" font-weight="bold" fill="#065f46">Asam Salisilat (Ar–OH)</text>
          <text x="320" y="98" text-anchor="middle" font-size="11" fill="#047857">+ Anhidrida Asetat (Ac₂O)</text>
          <text x="422" y="90" font-size="20" font-weight="bold" fill="#0f172a">→</text>
          <rect x="450" y="45" width="170" height="80" rx="8" fill="#eff6ff" stroke="#3b82f6"/>
          <text x="535" y="74" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">Serangan Nukleofil</text>
          <path d="M 480 105 Q 535 78 585 102" fill="none" stroke="#ef4444" stroke-width="2" marker-end="url(#arr)"/>
          <text x="535" y="116" text-anchor="middle" font-size="10.5" fill="#ef4444">PEB :O–H ↷ C=O (Ac₂O)</text>
          <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#ef4444"/></marker></defs>
        </svg>`,
        steps: [
          'Tahap 1 (Aktivasi): Katalis asam (H₂SO₄/H₃PO₄) memprotonasi oksigen karbonil anhidrida asetat sehingga karbon karbonil makin elektrofilik (δ+).',
          'Tahap 2 (Adisi Nukleofilik): Pasangan elektron bebas atom O gugus –OH fenolik asam salisilat menyerang karbon karbonil anhidrida asetat, mendorong elektron ikatan π (C=O) ke atom O membentuk intermediet tetrahedral.',
          'Tahap 3 (Eliminasi & Deprotonasi): Elektron dari O⁻ kembali membentuk ikatan C=O sambil melepaskan gugus pergi asam asetat (CH₃COOH), diikuti deprotonasi menghasilkan Aspirin.'
        ]
      },
      fenol: {
        title: 'Fenol — Hidrolisis Garam Diazonium (Skala Lab) & Proses Kumena',
        svg: `<svg viewBox="0 0 640 170" style="width:100%;max-width:640px;background:#fff;border-radius:10px;padding:8px;">
          <text x="16" y="24" font-size="13" font-weight="bold" fill="#0f172a">Retrosintesis Fenol (Diskoneksi C–O Aromatik) &amp; Mekanisme SN1 Aril:</text>
          <rect x="20" y="45" width="140" height="80" rx="8" fill="#f8fafc" stroke="#94a3b8"/>
          <text x="90" y="75" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f172a">Ph — OH</text>
          <line x1="93" y1="55" x2="93" y2="95" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5,4"/>
          <text x="90" y="112" text-anchor="middle" font-size="11" fill="#ef4444">Diskoneksi C–O</text>
          <text x="190" y="90" font-size="24" font-weight="bold" fill="#4f46e5">⇒</text>
          <rect x="230" y="45" width="170" height="80" rx="8" fill="#f0fdf4" stroke="#10b981"/>
          <text x="315" y="76" text-anchor="middle" font-size="12" font-weight="bold" fill="#065f46">Ph–N₂⁺ Cl⁻ (Diazonium)</text>
          <text x="315" y="98" text-anchor="middle" font-size="11" fill="#047857">dari Anilin + NaNO₂ / HCl</text>
          <text x="422" y="90" font-size="20" font-weight="bold" fill="#0f172a">→</text>
          <rect x="450" y="45" width="170" height="80" rx="8" fill="#eff6ff" stroke="#3b82f6"/>
          <text x="535" y="74" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">Pelepasan N₂ &amp; Serangan H₂O</text>
          <path d="M 480 105 Q 535 78 585 102" fill="none" stroke="#ef4444" stroke-width="2" marker-end="url(#arr2)"/>
          <text x="535" y="116" text-anchor="middle" font-size="10.5" fill="#ef4444">H₂O: ↷ Ph⁺ (Kation Fenil)</text>
          <defs><marker id="arr2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#ef4444"/></marker></defs>
        </svg>`,
        steps: [
          'Tahap 1 (Diazotasi): Anilin direaksikan dengan NaNO₂ + HCl (0–5 °C) membentuk garam benzenadiazonium (Ph–N₂⁺).',
          'Tahap 2 (Pelepasan N₂): Pemanasan ringan dalam air memutus ikatan C–N secara heterolitik melepaskan gas N₂ yang sangat stabil dan membentuk kation fenil (Ph⁺).',
          'Tahap 3 (Serangan H₂O & Deprotonasi): Pasangan elektron bebas molekul H₂O menyerang kation fenil membentuk Ph–OH₂⁺, lalu melepas H⁺ menjadi Fenol.'
        ]
      }
    };

    root.innerHTML = `
      <h2 style="margin:0 0 6px;">🧭 Modul Edukasi Retrosintesis & Mekanisme (Tanpa API Key)</h2>
      <p style="margin:0 0 14px;font-size:13px;color:var(--muted);">Studi kasus terkurasi dengan skema garis diskoneksi merah putus-putus dan panah lengkung pergeseran elektron.</p>
      <div style="display:flex;gap:8px;margin-bottom:16px;">
        <button id="m4-asp" class="chip" style="background:var(--accent);color:#fff;">Aspirin (Asetilasi)</button>
        <button id="m4-fen" class="chip">Fenol (Diazonium)</button>
      </div>
      <div id="m4-body"></div>
    `;

    function showCase(k) {
      const c = CASES[k];
      document.getElementById('m4-asp').style.background = k === 'aspirin' ? 'var(--accent)' : 'rgba(79,70,229,0.12)';
      document.getElementById('m4-asp').style.color = k === 'aspirin' ? '#fff' : 'var(--text)';
      document.getElementById('m4-fen').style.background = k === 'fenol' ? 'var(--accent)' : 'rgba(79,70,229,0.12)';
      document.getElementById('m4-fen').style.color = k === 'fenol' ? '#fff' : 'var(--text)';

      document.getElementById('m4-body').innerHTML = `
        <h3 style="margin:0 0 10px;">${c.title}</h3>
        <div style="margin-bottom:14px;">${c.svg}</div>
        <ol style="margin:0;padding-left:18px;font-size:13px;line-height:1.65;">
          ${c.steps.map(s => `<li style="margin-bottom:6px;">${s}</li>`).join('')}
        </ol>
      `;
    }

    document.getElementById('m4-asp').addEventListener('click', () => showCase('aspirin'));
    document.getElementById('m4-fen').addEventListener('click', () => showCase('fenol'));
    showCase('aspirin');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { renderTab2(); renderTab4(); });
  } else {
    renderTab2(); renderTab4();
  }
})();
