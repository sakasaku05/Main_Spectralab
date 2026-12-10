/**
 * modul-spektra.js — Mengisi Tab 3 (#tab-3-root) secara terisolasi
 */
(function () {
  const DATA = [
    {
      name: 'Kafein', formula: 'C8H10N4O2', mw: 194.19, dbe: 6,
      smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)n2C',
      uv: '273 nm — Transisi π → π* & n → π* pada sistem cincin purina terkonjugasi karbonil.',
      ir: '1700 & 1655 cm⁻¹ (ulur C=O amida siklik), 2955 cm⁻¹ (C-H metil), 1548 cm⁻¹ (C=N/C=C cincin).',
      ms: 'm/z 194 (M+•, base peak), m/z 109 (pelepasan CH3N=C=O via pembelahan cincin pirimidindion), m/z 82, 67, 55.',
      hnmr: 'δ 7.52 ppm (1H, s, H-8 aromatik), δ 3.98, 3.57, 3.40 ppm (masing-masing 3H, s, tiga gugus N-CH3).',
      cnmr: 'δ 155.4 & 151.7 ppm (C=O amida), δ 148.7 & 141.4 ppm (C=N/C=C purina), δ 33.6, 29.8, 27.9 ppm (N-CH3).'
    },
    {
      name: 'Furaneol', formula: 'C6H8O3', mw: 128.13, dbe: 3,
      smiles: 'CC1OC(C)=C(O)C1=O',
      uv: '285 nm — Transisi π → π* pada sistem enon terkonjugasi (C=C–C=O) diperkuat auksokrom -OH.',
      ir: '3350 cm⁻¹ (O-H enol melebar), 1695 cm⁻¹ (C=O keton terkonjugasi), 1620 cm⁻¹ (C=C enol).',
      ms: 'm/z 128 (M+•), m/z 43 (base peak, ion asilium CH3C≡O+ hasil pembelahan α terhadap karbonil), m/z 57, 85.',
      hnmr: 'δ 4.50 ppm (1H, q, CH-O), δ 2.25 ppm (3H, s, CH3 vinilik), δ 1.45 ppm (3H, d, CH3 pada C-5).',
      cnmr: 'δ 195.8 ppm (C=O), δ 173.2 & 136.4 ppm (C=C enol), δ 77.5 ppm (C-O), δ 15.6 & 14.1 ppm (CH3).'
    },
    {
      name: 'Vanilin', formula: 'C8H8O3', mw: 152.15, dbe: 5,
      smiles: 'COc1cc(C=O)ccc1O',
      uv: '280 & 310 nm — Transisi π → π* cincin benzena tersubstitusi & n → π* aldehida terkonjugasi.',
      ir: '3180 cm⁻¹ (O-H fenol), 2730/2830 cm⁻¹ (duplet Fermi C-H aldehida), 1665 cm⁻¹ (C=O aldehida), 1265 cm⁻¹ (C-O eter).',
      ms: 'm/z 152 (M+•), m/z 151 (base peak [M-1]+ hasil pembelahan α melepas H• aldehida), m/z 123 ([M-1-CO]+), m/z 109.',
      hnmr: 'δ 9.83 ppm (1H, s, -CHO sangat terdeshielding), δ 7.42–7.04 ppm (3H, m, aromatik), δ 6.25 (1H, s, -OH), δ 3.96 (3H, s, -OCH3).',
      cnmr: 'δ 191.0 ppm (C=O aldehida), δ 151.7 & 147.2 ppm (C-O aromatik), δ 129.9–108.8 ppm (C aromatik), δ 56.1 ppm (-OCH3).'
    },
    {
      name: 'Fenol', formula: 'C6H6O', mw: 94.11, dbe: 4,
      smiles: 'Oc1ccccc1',
      uv: '270 nm — Transisi π → π* cincin aromatik dengan pergeseran batokromik akibat pasangan elektron bebas -OH.',
      ir: '3300 cm⁻¹ (O-H ikatan hidrogen lebar), 1595 & 1495 cm⁻¹ (C=C aromatik), 1230 cm⁻¹ (ulur C-O fenolik).',
      ms: 'm/z 94 (M+•, base peak), m/z 66 (pelepasan CO netral membentuk ion siklopentadiena), m/z 65 (C5H5+).',
      hnmr: 'δ 7.25 ppm (2H, t, H-meta), δ 6.94 ppm (1H, t, H-para), δ 6.84 ppm (2H, d, H-orto), δ 5.30 ppm (1H, s lebar, -OH).',
      cnmr: 'δ 155.4 ppm (C1-OH), δ 129.7 ppm (C-meta), δ 120.8 ppm (C-para), δ 115.3 ppm (C-orto).'
    },
    {
      name: 'Aspirin', formula: 'C9H8O4', mw: 180.16, dbe: 6,
      smiles: 'CC(=O)Oc1ccccc1C(=O)O',
      uv: '229 & 276 nm — Transisi π → π* sistem aromatik karboksilat & n → π* karbonil ester/asam.',
      ir: '2500–3300 cm⁻¹ (O-H asam sangat lebar), 1750 cm⁻¹ (C=O ester fenil), 1685 cm⁻¹ (C=O asam karboksilat).',
      ms: 'm/z 180 (M+• lemah), m/z 138 (pelepasan ketena CH2=C=O), m/z 120 (base peak, pelepasan H2O efek orto), m/z 43 (CH3CO+).',
      hnmr: 'δ 11.2 ppm (1H, s lebar, -COOH), δ 8.12–7.12 ppm (4H, m, aromatik orto), δ 2.35 ppm (3H, s, -OCOCH3).',
      cnmr: 'δ 170.2 ppm (C=O ester), δ 169.8 ppm (C=O asam), δ 151.2–122.4 ppm (C aromatik), δ 21.0 ppm (CH3 asetil).'
    },
    {
      name: 'Amfetamin', formula: 'C9H13N', mw: 135.21, dbe: 4,
      smiles: 'CC(N)Cc1ccccc1',
      uv: '257 nm — Transisi π → π* pita B khas cincin benzena monosubstitusi tanpa konjugasi tambahan.',
      ir: '3370 & 3290 cm⁻¹ (dua pita tajam N-H amina primer), 3025 cm⁻¹ (C-H aromatik), 1600 cm⁻¹ (tekuk N-H).',
      ms: 'm/z 44 (base peak, ion iminium [CH3CH=NH2]+ hasil pembelahan α terhadap N / β terhadap fenil), m/z 91 (tropilium), m/z 120 ([M-15]+).',
      hnmr: 'δ 7.15–7.30 ppm (5H, m, aromatik), δ 3.15 (1H, m, CH-N), δ 2.65 (2H, d, CH2 benzilik), δ 1.12 ppm (3H, d, CH3).',
      cnmr: 'δ 139.6–126.2 ppm (C aromatik), δ 48.5 ppm (CH-N), δ 46.6 ppm (CH2 benzilik), δ 23.4 ppm (CH3).'
    },
    {
      name: 'Metamfetamin', formula: 'C10H15N', mw: 149.23, dbe: 4,
      smiles: 'CNC(C)Cc1ccccc1',
      uv: '257 nm — Transisi π → π* (pita B) cincin fenil monosubstitusi terisolasi jembatan metilen.',
      ir: '3320 cm⁻¹ (satu pita N-H amina sekunder), 2960 cm⁻¹ (C-H alifatik), 700 & 745 cm⁻¹ (benzena monosubstitusi).',
      ms: 'm/z 58 (base peak, ion iminium [CH3CH=NHCH3]+ hasil pembelahan α terhadap N / β terhadap fenil), m/z 91 (tropilium), m/z 134 ([M-15]+).',
      hnmr: 'δ 7.15–7.30 ppm (5H, m, aromatik), δ 2.75 (3H, m, CH & CH2), δ 2.40 ppm (3H, s, N-CH3), δ 1.08 ppm (3H, d, CH3).',
      cnmr: 'δ 139.2–126.3 ppm (C aromatik), δ 56.4 ppm (CH-N), δ 43.2 ppm (CH2), δ 33.9 ppm (N-CH3), δ 19.6 ppm (CH3).'
    },
    {
      name: 'Ketamin', formula: 'C13H16ClNO', mw: 237.73, dbe: 6,
      smiles: 'CNC1(c2ccccc2Cl)CCCCC1=O',
      uv: '269 nm — Transisi π → π* cincin klorofenil & n → π* gugus keton sikloheksanon.',
      ir: '3350 cm⁻¹ (N-H amina sekunder), 1720 cm⁻¹ (C=O keton siklik 6-anggota), 755 cm⁻¹ (aromatik orto-disubstitusi).',
      ms: 'm/z 180 (base peak, pelepasan CO & rantai via pembelahan α karbonil), m/z 209 ([M-CO]+), pola isotop M/M+2 (3:1) khas Cl.',
      hnmr: 'δ 7.20–7.55 ppm (4H, m, aromatik), δ 2.10 ppm (3H, s, N-CH3), δ 1.60–2.80 ppm (8H, m, cincin sikloheksanon).',
      cnmr: 'δ 209.1 ppm (C=O keton), δ 138.0–126.9 ppm (C aromatik), δ 70.1 ppm (C kuarterner), δ 39.0–21.8 ppm (CH2), δ 29.1 ppm (N-CH3).'
    }
  ];

  function shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function genQuiz() {
    const tpls = [
      c => ({ q: `Senyawa manakah yang menunjukkan serapan UV-Vis: "${c.uv}"?`, a: c.name, e: `${c.name} (${c.formula}): ${c.uv}` }),
      c => ({ q: `Pola fragmentasi EI-MS "${c.ms}" adalah karakteristik utama senyawa...`, a: c.name, e: `Fragmentasi khas ${c.name} (Mr ${c.mw}): ${c.ms}` }),
      c => ({ q: `Pita FTIR "${c.ir}" paling cocok untuk senyawa...`, a: c.name, e: `Pita FTIR ${c.name}: ${c.ir}` }),
      c => ({ q: `Sinyal ¹H NMR "${c.hnmr}" dimiliki oleh senyawa...`, a: c.name, e: `Geseran ¹H NMR ${c.name}: ${c.hnmr}` }),
      c => ({ q: `Berapa nilai DBE senyawa ${c.name} (${c.formula})?`, a: `DBE = ${c.dbe}`, isDbe: true, e: `Rumus ${c.formula} memiliki DBE = ${c.dbe}.` })
    ];
    return Array.from({ length: 10 }, () => {
      const c = DATA[Math.floor(Math.random() * DATA.length)];
      const item = tpls[Math.floor(Math.random() * tpls.length)](c);
      if (item.isDbe) {
        const wrongs = shuffle([2, 3, 4, 5, 6, 7, 8].filter(x => x !== c.dbe)).slice(0, 3).map(x => `DBE = ${x}`);
        item.opts = shuffle([item.a, ...wrongs]);
      } else {
        const wrongs = shuffle(DATA.filter(x => x.name !== c.name)).slice(0, 3).map(x => x.name);
        item.opts = shuffle([item.a, ...wrongs]);
      }
      return item;
    });
  }

  function renderTab3() {
    const root = document.getElementById('tab-3-root');
    if (!root) return;

    root.innerHTML = `
      <h2 style="margin:0 0 6px;">📚 Modul Edukasi Interaktif (8 Senyawa Lengkap)</h2>
      <p style="margin:0 0 14px;font-size:13px;color:var(--muted);">Pilih senyawa untuk melihat struktur 2D, eksitasi UV-Vis, vibrasi FTIR, pembelahan α/β EI-MS, serta ¹H & ¹³C NMR.</p>
      <div id="m3-pills" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
        ${DATA.map((c, i) => `<button class="chip" data-ci="${i}" style="${i === 0 ? 'background:var(--accent);color:#fff;' : ''}">${c.name}</button>`).join('')}
      </div>
      <div id="m3-detail"></div>

      <div style="margin:20px 0;padding:14px;border-radius:10px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.3);font-size:12.5px;line-height:1.6;">
        <strong style="color:#60a5fa;">📘 Catatan Lanjutan (Eksitasi & Pembelahan α/β):</strong><br/>
        • <strong>UV-Vis:</strong> Transisi <em>π → π*</em> (ε besar) terjadi pada sistem terkonjugasi/aromatik, sedangkan <em>n → π*</em> (ε lemah) pada gugus karbonil (C=O).<br/>
        • <strong>EI-MS:</strong> <em>Pembelahan α</em> memutus ikatan tepat di sebelah heteroatom/karbonil (misal m/z 44 Amfetamin, m/z 58 Metamfetamin, m/z 43 Furaneol). <em>Pembelahan β</em> benzilik menghasilkan ion tropilium (m/z 91).
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="margin:0;">🎯 Latihan Soal Pilihan Ganda (10 Soal Acak Unlimited)</h3>
          <div style="font-size:12.5px;color:var(--muted);">Di-generate otomatis dari bank data lokal (UV-Vis, FTIR, EI-MS α/β, NMR & DBE).</div>
        </div>
        <button id="m3-regen" class="pill-btn" style="background:var(--success);color:#fff;border:none;">🔄 Generate 10 Soal Baru</button>
      </div>
      <div id="m3-quiz"></div>
      <div style="margin-top:12px;display:flex;align-items:center;gap:12px;">
        <button id="m3-submit" class="primary-btn" style="width:auto;">Periksa Jawaban</button>
        <span id="m3-score" style="font-weight:700;"></span>
      </div>
    `;

    function showCompound(idx) {
      const c = DATA[idx];
      root.querySelectorAll('#m3-pills button').forEach((b, i) => {
        b.style.background = i === idx ? 'var(--accent)' : 'rgba(79,70,229,0.12)';
        b.style.color = i === idx ? '#fff' : 'var(--text)';
      });
      document.getElementById('m3-detail').innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;align-items:start;">
          <div style="background:#fff;border-radius:12px;padding:10px;text-align:center;">
            <canvas id="m3-smiles-canvas" width="200" height="180"></canvas>
            <div style="color:#0f172a;font-size:12px;font-weight:700;margin-top:4px;">${c.name} (${c.formula})</div>
            <div style="color:#475569;font-size:11px;">Mr: ${c.mw} • DBE: ${c.dbe}</div>
          </div>
          <div style="display:grid;gap:10px;font-size:13px;line-height:1.55;">
            <div style="padding:10px;border-radius:10px;background:var(--bg-input);border:1px solid var(--border);"><strong style="color:#38bdf8;">1. UV-Vis (Eksitasi):</strong> ${c.uv}</div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-input);border:1px solid var(--border);"><strong style="color:#a78bfa;">2. FTIR:</strong> ${c.ir}</div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-input);border:1px solid var(--border);"><strong style="color:#60a5fa;">3. EI-MS (Pembelahan α/β):</strong> ${c.ms}</div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-input);border:1px solid var(--border);"><strong style="color:#34d399;">4. ¹H NMR:</strong> ${c.hnmr}</div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-input);border:1px solid var(--border);"><strong style="color:#fbbf24;">5. ¹³C NMR:</strong> ${c.cnmr}</div>
          </div>
        </div>
      `;
      if (window.SmilesDrawer) {
        const drawer = new SmilesDrawer.Drawer({ width: 200, height: 180 });
        SmilesDrawer.parse(c.smiles, tree => drawer.draw(tree, 'm3-smiles-canvas', 'light', false));
      }
    }

    root.querySelectorAll('#m3-pills button').forEach(b =>
      b.addEventListener('click', () => showCompound(Number(b.dataset.ci)))
    );
    showCompound(0);

    let qs = [];
    function drawQuiz() {
      qs = genQuiz();
      document.getElementById('m3-score').textContent = '';
      document.getElementById('m3-quiz').innerHTML = qs.map((q, i) => `
        <div class="m3-q" style="padding:12px;border-radius:10px;background:var(--bg-input);border:1px solid var(--border);margin-bottom:10px;">
          <div style="font-size:13px;font-weight:600;margin-bottom:8px;">${i + 1}. ${q.q}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px;">
            ${q.opts.map(o => `<label style="display:flex;gap:6px;align-items:center;font-size:12.5px;cursor:pointer;"><input type="radio" name="m3q_${i}" value="${o}" /> ${o}</label>`).join('')}
          </div>
          <div id="m3e_${i}" style="display:none;margin-top:8px;font-size:12px;padding:6px 10px;border-radius:8px;"></div>
        </div>
      `).join('');
    }
    drawQuiz();
    document.getElementById('m3-regen').addEventListener('click', drawQuiz);
    document.getElementById('m3-submit').addEventListener('click', () => {
      let ok = 0;
      qs.forEach((q, i) => {
        const sel = document.querySelector(`input[name="m3q_${i}"]:checked`);
        const exp = document.getElementById(`m3e_${i}`);
        exp.style.display = 'block';
        if (sel && sel.value === q.a) {
          ok++;
          exp.style.background = 'rgba(16,185,129,0.15)'; exp.style.color = '#34d399';
          exp.innerHTML = `✅ <strong>Benar!</strong> ${q.e}`;
        } else {
          exp.style.background = 'rgba(239,68,68,0.15)'; exp.style.color = '#fca5a5';
          exp.innerHTML = `❌ <strong>Jawaban: ${q.a}.</strong> ${q.e}`;
        }
      });
      document.getElementById('m3-score').textContent = `Skor: ${ok} / 10 (${ok * 10}%)`;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderTab3);
  else renderTab3();
})();
