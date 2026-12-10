/**
 * modul-quiz.js
 * Fitur untuk Tab 3 (Modul Edukasi Spektra):
 * 1. Ringkasan Pendalaman Eksitasi Elektronik (UV-Vis) & Pembelahan Alfa/Beta (EI-MS)
 * 2. Generator Latihan Soal Pilihan Ganda (10 Soal Acak Unlimited dari Bank Data Lokal)
 */

(function () {
  const COMPOUND_BANK = [
    {
      name: 'Kafein',
      formula: 'C8H10N4O2',
      mw: 194,
      dbe: 6,
      uvLambda: '273 nm',
      uvExcitation: 'transisi π → π* dan n → π* pada sistem cincin purina terkonjugasi dengan gugus karbonil',
      irPeak: '1700 & 1655 cm⁻¹ (vibrasi ulur C=O amida siklik)',
      msFrag: 'm/z 194 (M+•) dan m/z 109 (pelepasan fragmen metil isosianat CH3N=C=O melalui pembelahan cincin pirimidindion)',
      nmrShift: 'δ 7.52 ppm (1H singlet proton C8 aromatik) & tiga singlet N-CH3 di δ 3.40–4.00 ppm'
    },
    {
      name: 'Furaneol',
      formula: 'C6H8O3',
      mw: 128,
      dbe: 3,
      uvLambda: '285 nm',
      uvExcitation: 'transisi π → π* pada sistem enon terkonjugasi (C=C–C=O) yang diperkuat efek auksokrom -OH',
      irPeak: '3350 cm⁻¹ (O-H enol melebar) & 1695 cm⁻¹ (C=O keton terkonjugasi)',
      msFrag: 'm/z 128 (M+•) dan m/z 43 (ion asilium CH3C≡O+ hasil pembelahan α terhadap karbonil)',
      nmrShift: 'δ 2.25 ppm (singlet 3H metil vinilik) & δ 1.45 ppm (duplet 3H metil C5)'
    },
    {
      name: 'Vanilin',
      formula: 'C8H8O3',
      mw: 152,
      dbe: 5,
      uvLambda: '280 & 310 nm',
      uvExcitation: 'transisi π → π* cincin benzena tersubstitusi dan n → π* gugus aldehida terkonjugasi',
      irPeak: '1665 cm⁻¹ (C=O aldehida terkonjugasi) & 2730/2830 cm⁻¹ (duplet Fermi C-H aldehida)',
      msFrag: 'm/z 151 ([M-1]+ hasil pembelahan α melepaskan radikal H• dari gugus aldehida) & m/z 123 ([M-1-CO]+)',
      nmrShift: 'δ 9.83 ppm (1H singlet proton aldehida yang sangat terdeshielding)'
    },
    {
      name: 'Fenol',
      formula: 'C6H6O',
      mw: 94,
      dbe: 4,
      uvLambda: '270 nm',
      uvExcitation: 'transisi π → π* cincin aromatik yang mengalami pergeseran batokromik akibat pasangan elektron bebas oksigen (-OH)',
      irPeak: '3300 cm⁻¹ (O-H ikatan hidrogen melebar) & 1230 cm⁻¹ (ulur C-O fenolik)',
      msFrag: 'm/z 94 (M+•, base peak) dan m/z 66 (pelepasan molekul netral CO membentuk ion siklopentadiena)',
      nmrShift: 'δ 6.80–7.25 ppm (5H multiplet aromatik) & δ 5.30 ppm (1H singlet lebar -OH)'
    },
    {
      name: 'Aspirin',
      formula: 'C9H8O4',
      mw: 180,
      dbe: 6,
      uvLambda: '229 & 276 nm',
      uvExcitation: 'transisi π → π* sistem aromatik karboksilat dan n → π* gugus karbonil ester/asam',
      irPeak: '1750 cm⁻¹ (C=O ester fenil), 1685 cm⁻¹ (C=O asam karboksilat), & 2500–3300 cm⁻¹ (O-H asam sangat lebar)',
      msFrag: 'm/z 138 (pelepasan ketena CH2=C=O dari gugus asetil) dan m/z 120 (pelepasan H2O efek orto)',
      nmrShift: 'δ 2.35 ppm (3H singlet metil gugus asetil) & δ 11.2 ppm (1H singlet lebar -COOH)'
    },
    {
      name: 'Amfetamin',
      formula: 'C9H13N',
      mw: 135,
      dbe: 4,
      uvLambda: '257 nm',
      uvExcitation: 'transisi π → π* terlarang simetri (pita B) khas cincin benzena monosubstitusi tanpa konjugasi tambahan',
      irPeak: '3370 & 3290 cm⁻¹ (dua pita tajam N-H amina primer)',
      msFrag: 'm/z 44 (base peak ion iminium [CH3CH=NH2]+ hasil pembelahan β terhadap cincin aromatik / pembelahan α terhadap nitrogen) & m/z 91 (ion tropilium)',
      nmrShift: 'δ 1.12 ppm (3H duplet metil rantai samping) & δ 7.15–7.30 ppm (5H aromatik)'
    },
    {
      name: 'Metamfetamin',
      formula: 'C10H15N',
      mw: 149,
      dbe: 4,
      uvLambda: '257 nm',
      uvExcitation: 'transisi π → π* (pita B) cincin fenil monosubstitusi yang terisolasi oleh jembatan metilen',
      irPeak: '3320 cm⁻¹ (satu pita N-H amina sekunder) & 2960 cm⁻¹ (C-H alifatik)',
      msFrag: 'm/z 58 (base peak ion iminium [CH3CH=NHCH3]+ hasil pembelahan α terhadap atom N / pembelahan β terhadap cincin fenil) & m/z 91 (tropilium)',
      nmrShift: 'δ 2.40 ppm (3H singlet N-CH3) & δ 1.08 ppm (3H duplet metil)'
    },
    {
      name: 'Ketamin',
      formula: 'C13H16ClNO',
      mw: 237,
      dbe: 6,
      uvLambda: '269 nm',
      uvExcitation: 'transisi π → π* cincin klorofenil dan n → π* gugus keton sikloheksanon',
      irPeak: '1720 cm⁻¹ (C=O keton siklik 6-anggota) & 3350 cm⁻¹ (N-H amina sekunder)',
      msFrag: 'm/z 180 (base peak hasil pelepasan CO dan fragmen rantai samping melalui pembelahan α karbonil) dengan pola isotop M/M+2 (3:1) khas atom Cl',
      nmrShift: 'δ 2.10 ppm (3H singlet N-CH3) & δ 7.20–7.55 ppm (4H aromatik orto-kloro)'
    }
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickDistractors(correctName, count = 3) {
    return shuffle(COMPOUND_BANK.filter((c) => c.name !== correctName))
      .slice(0, count)
      .map((c) => c.name);
  }

  function generateQuestions(total = 10) {
    const templates = [
      (c) => ({
        q: `Pada spektrum UV-Vis, senyawa manakah yang menunjukkan serapan di ${c.uvLambda} akibat ${c.uvExcitation}?`,
        answer: c.name,
        options: shuffle([c.name, ...pickDistractors(c.name)]),
        explain: `${c.name} (${c.formula}) menyerap pada ${c.uvLambda} karena ${c.uvExcitation}.`
      }),
      (c) => ({
        q: `Pola fragmentasi EI-MS yang menampilkan ${c.msFrag} merupakan karakteristik utama dari senyawa...`,
        answer: c.name,
        options: shuffle([c.name, ...pickDistractors(c.name)]),
        explain: `Fragmen khas ${c.name} (Mr = ${c.mw}) adalah ${c.msFrag}.`
      }),
      (c) => ({
        q: `Spektrum FTIR suatu senyawa menunjukkan pita diagnostik pada ${c.irPeak}. Senyawa yang paling sesuai adalah...`,
        answer: c.name,
        options: shuffle([c.name, ...pickDistractors(c.name)]),
        explain: `${c.name} memiliki gugus fungsi khas yang teramati pada ${c.irPeak}.`
      }),
      (c) => ({
        q: `Pada spektrum ¹H NMR, muncul sinyal khas berupa ${c.nmrShift}. Senyawa apakah yang dimaksud?`,
        answer: c.name,
        options: shuffle([c.name, ...pickDistractors(c.name)]),
        explain: `Lingkungan kimia proton pada ${c.name} menghasilkan sinyal ${c.nmrShift}.`
      }),
      (c) => {
        const wrongDbe = shuffle([1, 2, 3, 4, 5, 6, 7, 8].filter((d) => d !== c.dbe)).slice(0, 3);
        return {
          q: `Berapakah nilai Double Bond Equivalent (DBE) untuk senyawa ${c.name} dengan rumus molekul ${c.formula}?`,
          answer: `DBE = ${c.dbe}`,
          options: shuffle([`DBE = ${c.dbe}`, ...wrongDbe.map((d) => `DBE = ${d}`)]),
          explain: `Rumus molekul ${c.name} adalah ${c.formula}, yang menghasilkan nilai DBE = ${c.dbe}.`
        };
      }
    ];

    const questions = [];
    for (let i = 0; i < total; i++) {
      const comp = COMPOUND_BANK[Math.floor(Math.random() * COMPOUND_BANK.length)];
      const tpl = templates[Math.floor(Math.random() * templates.length)];
      questions.push(tpl(comp));
    }
    return questions;
  }

  function initQuizModule() {
    if (document.getElementById('sl-quiz-wrapper')) return;

    const target =
      document.querySelector('#tab-module, #panel-module, #module-view, #edukasi-spektra') ||
      document.querySelector('main') ||
      document.body;

    const wrapper = document.createElement('section');
    wrapper.id = 'sl-quiz-wrapper';
    wrapper.style.cssText =
      'margin:24px 0;padding:20px;border-radius:14px;background:var(--card-bg,#1b2230);border:1px solid rgba(148,163,184,0.22);';

    wrapper.innerHTML = `
      <div style="margin-bottom:18px;padding:14px;border-radius:10px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.3);">
        <h3 style="margin:0 0 8px 0;font-size:15.5px;color:#60a5fa;">📘 Catatan Lanjutan Spektroskopi (Eksitasi Elektronik & Pembelahan α/β)</h3>
        <div style="font-size:12.5px;line-height:1.6;opacity:0.9;">
          • <strong>UV-Vis (Eksitasi):</strong> Transisi <em>π → π*</em> (ε besar, 200–300 nm) terjadi pada ikatan rangkap/aromatik terkonjugasi, sedangkan <em>n → π*</em> (ε lemah, 270–350 nm) terjadi pada heteroatom karbonil (C=O).<br>
          • <strong>EI-MS (Pembelahan α & β):</strong> <em>Pembelahan α (α-cleavage)</em> memutus ikatan tepat di sebelah atom heteroatom/karbonil (misal: ion iminium m/z 44 pada Amfetamin & m/z 58 pada Metamfetamin, serta ion asilium m/z 43 pada Furaneol). <em>Pembelahan β</em> umum terjadi pada posisi benzilik menghasilkan ion tropilium (m/z 91).
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
        <div>
          <h3 style="margin:0;font-size:17px;">🎯 Latihan Soal Interaktif (10 Soal Acak Unlimited)</h3>
          <p style="margin:4px 0 0 0;font-size:12.5px;opacity:0.78;">Di-generate otomatis dari bank data 8 senyawa modul (UV-Vis, FTIR, EI-MS α/β, NMR, dan DBE).</p>
        </div>
        <button id="sl-quiz-regen" type="button" style="cursor:pointer;padding:8px 14px;border-radius:10px;border:none;background:#10b981;color:#fff;font-weight:600;font-size:13px;">🔄 Generate 10 Soal Baru</button>
      </div>

      <div id="sl-quiz-list"></div>
      <div id="sl-quiz-footer" style="margin-top:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        <button id="sl-quiz-submit" type="button" style="cursor:pointer;padding:10px 18px;border-radius:10px;border:none;background:#2563eb;color:#fff;font-weight:600;font-size:13.5px;">Periksa Jawaban</button>
        <span id="sl-quiz-score" style="font-weight:700;font-size:14px;"></span>
      </div>
    `;

    target.appendChild(wrapper);

    let currentQuestions = [];

    function renderQuiz() {
      currentQuestions = generateQuestions(10);
      const listEl = document.getElementById('sl-quiz-list');
      const scoreEl = document.getElementById('sl-quiz-score');
      scoreEl.textContent = '';

      listEl.innerHTML = currentQuestions
        .map(
          (item, idx) => `
        <div class="sl-q-card" data-qidx="${idx}" style="margin-bottom:12px;padding:14px;border-radius:10px;background:rgba(15,23,42,0.35);border:1px solid rgba(148,163,184,0.18);">
          <div style="font-size:13.5px;font-weight:600;margin-bottom:8px;">${idx + 1}. ${item.q}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;">
            ${item.options
              .map(
                (opt) => `
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;padding:7px 10px;border-radius:8px;background:rgba(148,163,184,0.08);cursor:pointer;">
                <input type="radio" name="sl_q_${idx}" value="${opt}" />
                <span>${opt}</span>
              </label>`
              )
              .join('')}
          </div>
          <div class="sl-q-explain" style="display:none;margin-top:8px;font-size:12.5px;padding:8px 10px;border-radius:8px;"></div>
        </div>`
        )
        .join('');
    }

    document.getElementById('sl-quiz-regen').addEventListener('click', renderQuiz);

    document.getElementById('sl-quiz-submit').addEventListener('click', () => {
      let correct = 0;
      currentQuestions.forEach((item, idx) => {
        const selected = document.querySelector(`input[name="sl_q_${idx}"]:checked`);
        const card = document.querySelector(`.sl-q-card[data-qidx="${idx}"]`);
        const expEl = card.querySelector('.sl-q-explain');
        expEl.style.display = 'block';

        if (selected && selected.value === item.answer) {
          correct++;
          expEl.style.background = 'rgba(16,185,129,0.16)';
          expEl.style.color = '#6ee7b7';
          expEl.innerHTML = `✅ <strong>Benar!</strong> ${item.explain}`;
        } else {
          expEl.style.background = 'rgba(239,68,68,0.16)';
          expEl.style.color = '#fca5a5';
          expEl.innerHTML = `❌ <strong>Jawaban benar: ${item.answer}.</strong> ${item.explain}`;
        }
      });
      document.getElementById('sl-quiz-score').textContent = `Skor Anda: ${correct} / ${currentQuestions.length} (${correct * 10}%)`;
    });

    renderQuiz();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuizModule);
  } else {
    initQuizModule();
  }
})();
