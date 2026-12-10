/**
 * modul-spektra.js (v3.2)
 * - Tab 3 (#tab-3-root): Modul 8 Senyawa dengan Struktur 2D + 5 Grafik Spektra Visual SVG (TANPA KUIS)
 * - Tab 5 (#tab-5-root): Kuis Spektra / ISO khusus (10 Soal Acak Unlimited + Visual Spektra pada Soal)
 */
(function () {
  const DATA = [
    {
      name: 'Kafein', eng: 'Caffeine', formula: 'C8H10N4O2', mw: 194.19, dbe: 6,
      smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)n2C',
      uvSummary: 'Serapan kuat di 205 nm & 273 nm akibat transisi π → π* dan n → π* pada sistem cincin purina terkonjugasi karbonil.',
      uvPeaks: [{ lambda: 205, abs: 0.88, transition: 'π → π*', note: 'Transisi cincin heterosiklik purina' }, { lambda: 273, abs: 0.74, transition: 'π → π* & n → π*', note: 'Konjugasi sistem xantina-karbonil' }],
      ftir: [
        { wn: 3110, trans: 55, group: 'C-H aromatik', note: 'Ulur C-H pada posisi C-8 purina' },
        { wn: 2955, trans: 40, group: 'C-H metil (sp3)', note: 'Ulur asimetris tiga gugus N-CH3' },
        { wn: 1700, trans: 12, group: 'C=O amida', note: 'Ulur karbonil siklik posisi C-2' },
        { wn: 1655, trans: 10, group: 'C=O amida', note: 'Ulur karbonil siklik terkonjugasi C-6' },
        { wn: 1548, trans: 28, group: 'C=N / C=C', note: 'Vibrasi rangka cincin purina' },
        { wn: 745, trans: 32, group: 'Tekuk cincin', note: 'Deformasi luar bidang cincin xantina' }
      ],
      ms: [
        { mz: 194, rel: 100, ion: 'M+• (Base Peak)', note: 'Ion molekul sangat stabil (cincin purina aromatik)' },
        { mz: 109, rel: 66, ion: '[M-85]+', note: 'Pelepasan metil isosianat (CH3N=C=O) + CO via pembelahan cincin' },
        { mz: 82, rel: 36, ion: 'C4H6N2+•', note: 'Fragmen cincin imidazol hasil pelepasan HCN' },
        { mz: 67, rel: 44, ion: 'C3H3N2+', note: 'Fragmentasi lanjutan cincin imidazol' },
        { mz: 55, rel: 40, ion: 'C3H5N+', note: 'Fragmen massa rendah ber-nitrogen' }
      ],
      hnmr: [
        { ppm: 7.52, int: 1, mult: 's', note: 'Proton tunggal aromatik H-8' },
        { ppm: 3.98, int: 3, mult: 's', note: 'N7-CH3 (paling terdeshielding)' },
        { ppm: 3.57, int: 3, mult: 's', note: 'N3-CH3' },
        { ppm: 3.40, int: 3, mult: 's', note: 'N1-CH3' }
      ],
      cnmr: [
        { ppm: 155.4, note: 'C-6 (C=O amida)' }, { ppm: 151.7, note: 'C-2 (C=O amida)' },
        { ppm: 148.7, note: 'C-4 (C=C jembatan)' }, { ppm: 141.4, note: 'C-8 (CH=N)' },
        { ppm: 107.6, note: 'C-5 (C=C jembatan)' }, { ppm: 33.6, note: 'N7-CH3' },
        { ppm: 29.8, note: 'N3-CH3' }, { ppm: 27.9, note: 'N1-CH3' }
      ]
    },
    {
      name: 'Furaneol', eng: 'Furaneol', formula: 'C6H8O3', mw: 128.13, dbe: 3,
      smiles: 'CC1OC(C)=C(O)C1=O',
      uvSummary: 'Serapan kuat di 285 nm akibat eksitasi π → π* sistem enon terkonjugasi (C=C–C=O) yang diperkuat auksokrom -OH.',
      uvPeaks: [{ lambda: 285, abs: 0.86, transition: 'π → π*', note: 'Kromofor hidroksifuranon terkonjugasi' }],
      ftir: [
        { wn: 3350, trans: 22, group: 'O-H enol', note: 'Pita lebar ikatan hidrogen intramolekul' },
        { wn: 2980, trans: 42, group: 'C-H sp3', note: 'Ulur C-H gugus metil' },
        { wn: 1695, trans: 14, group: 'C=O keton', note: 'Ulur karbonil terkonjugasi dalam cincin 5-anggota' },
        { wn: 1620, trans: 18, group: 'C=C enol', note: 'Ulur ikatan rangkap terkonjugasi dengan O' },
        { wn: 1120, trans: 25, group: 'C-O-C eter', note: 'Ulur eter siklik cincin furan' }
      ],
      ms: [
        { mz: 128, rel: 45, ion: 'M+•', note: 'Ion molekul Furaneol' },
        { mz: 85, rel: 24, ion: '[M-43]+', note: 'Kehilangan gugus asetil (CH3CO•)' },
        { mz: 57, rel: 36, ion: 'C3H5O+', note: 'Fragmen pembelahan cincin furanon' },
        { mz: 43, rel: 100, ion: 'CH3C≡O+ (Base Peak)', note: 'Ion asilium hasil pembelahan α terhadap karbonil' }
      ],
      hnmr: [
        { ppm: 6.45, int: 1, mult: 's', note: 'Proton hidroksil -OH enol' },
        { ppm: 4.50, int: 1, mult: 'q', note: 'Proton metin CH-O pada C-5' },
        { ppm: 2.25, int: 3, mult: 's', note: 'Metil vinilik pada C-2' },
        { ppm: 1.45, int: 3, mult: 'd', note: 'Metil pada C-5 (terbelah oleh H-5)' }
      ],
      cnmr: [
        { ppm: 195.8, note: 'C=O keton' }, { ppm: 173.2, note: 'C-2 (=C-O)' },
        { ppm: 136.4, note: 'C-4 (=C-OH)' }, { ppm: 77.5, note: 'C-5 (CH-O)' },
        { ppm: 15.6, note: 'CH3 C-5' }, { ppm: 14.1, note: 'CH3 vinilik' }
      ]
    },
    {
      name: 'Vanilin', eng: 'Vanillin', formula: 'C8H8O3', mw: 152.15, dbe: 5,
      smiles: 'COc1cc(C=O)ccc1O',
      uvSummary: 'Tiga pita serapan (231, 280, 310 nm) dari transisi π → π* cincin aromatik tersubstitusi dan n → π* aldehida terkonjugasi.',
      uvPeaks: [
        { lambda: 231, abs: 0.85, transition: 'π → π*', note: 'Pita E2 cincin aromatik' },
        { lambda: 280, abs: 0.72, transition: 'π → π*', note: 'Konjugasi aromatik-karbonil' },
        { lambda: 310, abs: 0.65, transition: 'n → π*', note: 'Pergeseran batokromik auksokrom -OH/-OCH3' }
      ],
      ftir: [
        { wn: 3180, trans: 20, group: 'O-H fenol', note: 'Ulur O-H melebar' },
        { wn: 2830, trans: 48, group: 'C-H aldehida', note: 'Duplet Fermi (bersama 2730 cm⁻¹)' },
        { wn: 1665, trans: 10, group: 'C=O aldehida', note: 'Ulur karbonil aldehida terkonjugasi aromatik' },
        { wn: 1590, trans: 22, group: 'C=C aromatik', note: 'Vibrasi rangka cincin benzena' },
        { wn: 1265, trans: 18, group: 'C-O eter', note: 'Ulur aril-alkil eter (-OCH3)' }
      ],
      ms: [
        { mz: 152, rel: 92, ion: 'M+•', note: 'Ion molekul Vanilin' },
        { mz: 151, rel: 100, ion: '[M-1]+ (Base Peak)', note: 'Pembelahan α melepaskan radikal H• dari gugus aldehida' },
        { mz: 123, rel: 32, ion: '[M-29]+', note: 'Pelepasan CO dari ion [M-1]+' },
        { mz: 109, rel: 26, ion: '[M-43]+', note: 'Kehilangan CH3• dan CO' },
        { mz: 81, rel: 30, ion: 'C5H5O+', note: 'Fragmen pemutusan cincin aromatik' }
      ],
      hnmr: [
        { ppm: 9.83, int: 1, mult: 's', note: 'Proton aldehida (-CHO) sangat terdeshielding' },
        { ppm: 7.42, int: 2, mult: 'm', note: 'Proton aromatik orto terhadap -CHO' },
        { ppm: 7.04, int: 1, mult: 'd', note: 'Proton aromatik orto terhadap -OH' },
        { ppm: 6.25, int: 1, mult: 's', note: 'Proton fenolik (-OH)' },
        { ppm: 3.96, int: 3, mult: 's', note: 'Gugus metoksi (-OCH3)' }
      ],
      cnmr: [
        { ppm: 191.0, note: 'C=O aldehida' }, { ppm: 151.7, note: 'C-OH aromatik' },
        { ppm: 147.2, note: 'C-OCH3 aromatik' }, { ppm: 129.9, note: 'C-CHO aromatik' },
        { ppm: 127.5, note: 'CH aromatik' }, { ppm: 114.4, note: 'CH aromatik' },
        { ppm: 108.8, note: 'CH aromatik' }, { ppm: 56.1, note: '-OCH3 metoksi' }
      ]
    },
    {
      name: 'Fenol', eng: 'Phenol', formula: 'C6H6O', mw: 94.11, dbe: 4,
      smiles: 'Oc1ccccc1',
      uvSummary: 'Serapan 210 nm & 270 nm dari transisi π → π* cincin aromatik yang mengalami pergeseran batokromik akibat pasangan elektron bebas -OH.',
      uvPeaks: [
        { lambda: 210, abs: 0.86, transition: 'π → π*', note: 'Pita primer aromatik' },
        { lambda: 270, abs: 0.56, transition: 'π → π* (Pita B)', note: 'Bergeser ke λ lebih panjang dari benzena (254 nm) oleh -OH' }
      ],
      ftir: [
        { wn: 3300, trans: 16, group: 'O-H fenol', note: 'Pita lebar ikatan hidrogen antarmolekul' },
        { wn: 3050, trans: 55, group: 'C-H aromatik', note: 'Ulur C-H sp2' },
        { wn: 1595, trans: 26, group: 'C=C aromatik', note: 'Ulur cincin benzena' },
        { wn: 1495, trans: 22, group: 'C=C aromatik', note: 'Ulur cincin benzena' },
        { wn: 1230, trans: 18, group: 'C-O fenolik', note: 'Ulur C-O terkonjugasi cincin' },
        { wn: 750, trans: 20, group: 'C-H tekuk', note: 'Khas benzena monosubstitusi (bersama 690 cm⁻¹)' }
      ],
      ms: [
        { mz: 94, rel: 100, ion: 'M+• (Base Peak)', note: 'Ion molekul fenol sangat stabil' },
        { mz: 66, rel: 42, ion: '[M-28]+•', note: 'Pelepasan molekul netral CO membentuk ion siklopentadiena' },
        { mz: 65, rel: 28, ion: 'C5H5+', note: 'Kehilangan radikal H• dari m/z 66' },
        { mz: 39, rel: 24, ion: 'C3H3+', note: 'Ion siklopropenil hasil pemutusan cincin' }
      ],
      hnmr: [
        { ppm: 7.25, int: 2, mult: 't', note: 'Proton aromatik H-meta' },
        { ppm: 6.94, int: 1, mult: 't', note: 'Proton aromatik H-para' },
        { ppm: 6.84, int: 2, mult: 'd', note: 'Proton aromatik H-orto (terlindungi resonansi -OH)' },
        { ppm: 5.30, int: 1, mult: 's', note: 'Proton hidroksil (-OH)' }
      ],
      cnmr: [
        { ppm: 155.4, note: 'C-1 (C-OH)' }, { ppm: 129.7, note: 'C-meta' },
        { ppm: 120.8, note: 'C-para' }, { ppm: 115.3, note: 'C-orto' }
      ]
    },
    {
      name: 'Aspirin', eng: 'Aspirin', formula: 'C9H8O4', mw: 180.16, dbe: 6,
      smiles: 'CC(=O)Oc1ccccc1C(=O)O',
      uvSummary: 'Serapan 229 nm & 276 nm berasal dari transisi π → π* cincin aromatik tersubstitusi dan n → π* gugus karbonil ester/karboksilat.',
      uvPeaks: [
        { lambda: 229, abs: 0.88, transition: 'π → π*', note: 'Kromofor benzoil aromatik' },
        { lambda: 276, abs: 0.48, transition: 'π → π* / n → π*', note: 'Pita B aromatik & karbonil' }
      ],
      ftir: [
        { wn: 3000, trans: 28, group: 'O-H asam', note: 'Pita sangat lebar (2500–3300 cm⁻¹) dimer asam karboksilat' },
        { wn: 1750, trans: 12, group: 'C=O ester', note: 'Ulur karbonil ester fenil' },
        { wn: 1685, trans: 10, group: 'C=O asam', note: 'Ulur karbonil asam karboksilat terkonjugasi' },
        { wn: 1605, trans: 30, group: 'C=C aromatik', note: 'Vibrasi cincin aromatik' },
        { wn: 1185, trans: 16, group: 'C-O ester', note: 'Ulur C-O ikatan ester fenil' }
      ],
      ms: [
        { mz: 180, rel: 10, ion: 'M+•', note: 'Ion molekul lemah karena gugus asetil mudah lepas' },
        { mz: 138, rel: 68, ion: '[M-42]+•', note: 'Pelepasan ketena (CH2=C=O) membentuk asam salisilat' },
        { mz: 120, rel: 100, ion: '[M-60]+• (Base Peak)', note: 'Pelepasan H2O (efek orto) dari m/z 138' },
        { mz: 92, rel: 36, ion: '[120-CO]+•', note: 'Pelepasan CO dari m/z 120' },
        { mz: 43, rel: 58, ion: 'CH3C≡O+', note: 'Ion asilium hasil pembelahan α gugus asetil' }
      ],
      hnmr: [
        { ppm: 11.20, int: 1, mult: 's', note: 'Proton asam karboksilat (-COOH)' },
        { ppm: 8.12, int: 1, mult: 'dd', note: 'H-6 aromatik (orto terhadap -COOH)' },
        { ppm: 7.60, int: 1, mult: 't', note: 'H-4 aromatik' },
        { ppm: 7.34, int: 1, mult: 't', note: 'H-5 aromatik' },
        { ppm: 7.12, int: 1, mult: 'd', note: 'H-3 aromatik (orto terhadap -OAc)' },
        { ppm: 2.35, int: 3, mult: 's', note: 'Metil asetil (-OCOCH3)' }
      ],
      cnmr: [
        { ppm: 170.2, note: 'C=O ester' }, { ppm: 169.8, note: 'C=O asam' },
        { ppm: 151.2, note: 'C-O aromatik' }, { ppm: 134.8, note: 'CH aromatik' },
        { ppm: 132.4, note: 'CH aromatik' }, { ppm: 126.2, note: 'CH aromatik' },
        { ppm: 123.9, note: 'CH aromatik' }, { ppm: 122.4, note: 'C-COOH' },
        { ppm: 21.0, note: 'CH3 asetil' }
      ]
    },
    {
      name: 'Amfetamin', eng: 'Amphetamine', formula: 'C9H13N', mw: 135.21, dbe: 4,
      smiles: 'CC(N)Cc1ccccc1',
      uvSummary: 'Serapan 206 nm & 257 nm (pita B halus) khas cincin benzena monosubstitusi terisolasi (tanpa konjugasi dengan atom N).',
      uvPeaks: [
        { lambda: 206, abs: 0.85, transition: 'π → π*', note: 'Pita primer benzena' },
        { lambda: 257, abs: 0.34, transition: 'π → π* (Pita B)', note: 'Kromofor fenil terisolasi' }
      ],
      ftir: [
        { wn: 3370, trans: 42, group: 'N-H primer', note: 'Ulur asimetris -NH2 (pita kembar dengan 3290 cm⁻¹)' },
        { wn: 3290, trans: 45, group: 'N-H primer', note: 'Ulur simetris -NH2' },
        { wn: 2960, trans: 25, group: 'C-H alifatik', note: 'Ulur C-H sp3 rantai propil' },
        { wn: 1600, trans: 35, group: 'N-H tekuk', note: 'Scissoring amina primer + C=C aromatik' },
        { wn: 745, trans: 22, group: 'C-H aromatik', note: 'Benzena monosubstitusi (bersama 700 cm⁻¹)' }
      ],
      ms: [
        { mz: 135, rel: 4, ion: 'M+•', note: 'Ion molekul ganjil (Aturan Nitrogen: 1 atom N), sangat lemah' },
        { mz: 120, rel: 10, ion: '[M-15]+', note: 'Kehilangan gugus metil' },
        { mz: 91, rel: 28, ion: 'C7H7+', note: 'Ion tropilium (pembelahan β terhadap cincin fenil)' },
        { mz: 65, rel: 14, ion: 'C5H5+', note: 'Pelepasan asetilena (C2H2) dari tropilium' },
        { mz: 44, rel: 100, ion: '[CH3CH=NH2]+ (Base Peak)', note: 'Ion iminium hasil pembelahan α terhadap N / β terhadap fenil' }
      ],
      hnmr: [
        { ppm: 7.25, int: 5, mult: 'm', note: '5H cincin fenil monosubstitusi' },
        { ppm: 3.15, int: 1, mult: 'm', note: 'Metin CH-NH2' },
        { ppm: 2.65, int: 2, mult: 'd', note: 'Metilen benzilik (Ph-CH2)' },
        { ppm: 1.40, int: 2, mult: 's', note: 'Proton amina (-NH2)' },
        { ppm: 1.12, int: 3, mult: 'd', note: 'Gugus metil (-CH3)' }
      ],
      cnmr: [
        { ppm: 139.6, note: 'C-ipso aromatik' }, { ppm: 129.3, note: 'C-orto' },
        { ppm: 128.4, note: 'C-meta' }, { ppm: 126.2, note: 'C-para' },
        { ppm: 48.5, note: 'CH-N' }, { ppm: 46.6, note: 'CH2 benzilik' }, { ppm: 23.4, note: 'CH3' }
      ]
    },
    {
      name: 'Metamfetamin', eng: 'Methamphetamine', formula: 'C10H15N', mw: 149.23, dbe: 4,
      smiles: 'CNC(C)Cc1ccccc1',
      uvSummary: 'Serapan 206 nm & 257 nm (pita B) khas cincin fenil monosubstitusi terisolasi oleh jembatan metilen (identik kromofornya dengan Amfetamin).',
      uvPeaks: [
        { lambda: 206, abs: 0.85, transition: 'π → π*', note: 'Pita primer cincin fenil' },
        { lambda: 257, abs: 0.34, transition: 'π → π* (Pita B)', note: 'Transisi benzena monosubstitusi terisolasi' }
      ],
      ftir: [
        { wn: 3320, trans: 48, group: 'N-H sekunder', note: 'SATU pita tajam N-H (membedakan dari 2 pita Amfetamin)' },
        { wn: 3025, trans: 52, group: 'C-H aromatik', note: 'Ulur C-H sp2 fenil' },
        { wn: 2960, trans: 22, group: 'C-H alifatik', note: 'Ulur C-H sp3 metil & N-CH3' },
        { wn: 1495, trans: 32, group: 'C=C aromatik', note: 'Vibrasi rangka cincin benzena' },
        { wn: 745, trans: 18, group: 'C-H tekuk', note: 'Khas benzena monosubstitusi (bersama 700 cm⁻¹)' }
      ],
      ms: [
        { mz: 149, rel: 3, ion: 'M+•', note: 'Ion molekul ganjil (1 atom N), intensitas sangat kecil' },
        { mz: 134, rel: 8, ion: '[M-15]+', note: 'Pelepasan radikal metil' },
        { mz: 91, rel: 24, ion: 'C7H7+', note: 'Ion tropilium (pembelahan β terhadap cincin fenil)' },
        { mz: 58, rel: 100, ion: '[CH3CH=NHCH3]+ (Base Peak)', note: 'Ion iminium khas Metamfetamin hasil pembelahan α terhadap N / β terhadap fenil' }
      ],
      hnmr: [
        { ppm: 7.24, int: 5, mult: 'm', note: '5H cincin fenil monosubstitusi' },
        { ppm: 2.75, int: 3, mult: 'm', note: 'CH-N dan CH2 benzilik' },
        { ppm: 2.40, int: 3, mult: 's', note: 'Singlet khas N-CH3 (tidak ada pada Amfetamin)' },
        { ppm: 1.45, int: 1, mult: 's', note: 'Proton amina sekunder (-NH-)' },
        { ppm: 1.08, int: 3, mult: 'd', note: 'Metil rantai samping (-CH3)' }
      ],
      cnmr: [
        { ppm: 139.2, note: 'C-ipso aromatik' }, { ppm: 129.3, note: 'C-orto' },
        { ppm: 128.4, note: 'C-meta' }, { ppm: 126.3, note: 'C-para' },
        { ppm: 56.4, note: 'CH-N' }, { ppm: 43.2, note: 'CH2 benzilik' },
        { ppm: 33.9, note: 'N-CH3' }, { ppm: 19.6, note: 'CH3' }
      ]
    },
    {
      name: 'Ketamin', eng: 'Ketamine', formula: 'C13H16ClNO', mw: 237.73, dbe: 6,
      smiles: 'CNC1(c2ccccc2Cl)CCCCC1=O',
      uvSummary: 'Serapan 215 nm & 269 nm dari transisi π → π* cincin orto-klorofenil serta transisi lemah n → π* gugus keton sikloheksanon.',
      uvPeaks: [
        { lambda: 215, abs: 0.86, transition: 'π → π*', note: 'Kromofor klorofenil' },
        { lambda: 269, abs: 0.44, transition: 'π → π* & n → π*', note: 'Pita B klorofenil + karbonil keton' }
      ],
      ftir: [
        { wn: 3350, trans: 42, group: 'N-H sekunder', note: 'Ulur N-H gugus metilamino' },
        { wn: 2940, trans: 24, group: 'C-H alifatik', note: 'Ulur CH2 cincin sikloheksanon' },
        { wn: 1720, trans: 10, group: 'C=O keton', note: 'Ulur karbonil keton siklik 6-anggota' },
        { wn: 1445, trans: 34, group: 'CH2 tekuk', note: 'Scissoring metilen siklik' },
        { wn: 755, trans: 20, group: 'C-H aromatik', note: 'Khas benzena orto-disubstitusi (orto-kloro)' }
      ],
      ms: [
        { mz: 237, rel: 8, ion: 'M+•', note: 'Ion molekul (35Cl) dengan M+2 pada m/z 239 (rasio 3:1)' },
        { mz: 209, rel: 30, ion: '[M-CO]+•', note: 'Pelepasan CO dari cincin sikloheksanon' },
        { mz: 182, rel: 33, ion: '[180+2]+ (37Cl)', note: 'Puncak isotop 37Cl (rasio ~1/3 dari m/z 180)' },
        { mz: 180, rel: 100, ion: 'Base Peak (35Cl)', note: 'Pelepasan CO & fragmen cincin melalui pembelahan α karbonil' },
        { mz: 152, rel: 25, ion: 'C9H9Cl+', note: 'Fragmen aromatik klorofenil' },
        { mz: 138, rel: 20, ion: 'C8H7Cl+', note: 'Fragmen cincin klorofenil lanjutan' }
      ],
      hnmr: [
        { ppm: 7.45, int: 4, mult: 'm', note: '4H cincin orto-klorofenil' },
        { ppm: 2.50, int: 4, mult: 'm', note: 'Proton CH2 α terhadap C=O & C kuarterner' },
        { ppm: 2.10, int: 3, mult: 's', note: 'Gugus N-CH3' },
        { ppm: 1.80, int: 4, mult: 'm', note: 'Proton CH2 cincin sikloheksanon lainnya' }
      ],
      cnmr: [
        { ppm: 209.1, note: 'C=O keton sikloheksanon' }, { ppm: 138.0, note: 'C-ipso aromatik' },
        { ppm: 133.8, note: 'C-Cl aromatik' }, { ppm: 131.2, note: 'CH aromatik' },
        { ppm: 129.4, note: 'CH aromatik' }, { ppm: 126.9, note: 'CH aromatik' },
        { ppm: 70.1, note: 'C kuarterner (C-NHCH3)' }, { ppm: 39.0, note: 'CH2-CO' },
        { ppm: 29.1, note: 'N-CH3' }, { ppm: 21.8, note: 'CH2 cincin' }
      ]
    }
  ];

  // === TAB 3: MODUL SPEKTRA (8 SENYAWA + 5 GRAFIK VISUAL, TANPA KUIS) ===
  function renderTab3() {
    const root = document.getElementById('tab-3-root');
    if (!root || !window.SpectraLab?.Charts) return;
    const Charts = window.SpectraLab.Charts;

    root.innerHTML = `
      <h2 style="margin:0 0 6px;">📚 Modul Edukasi Spektra (8 Senyawa Lengkap + Grafik Visual)</h2>
      <p style="margin:0 0 14px;font-size:13px;color:var(--muted);">Pilih senyawa untuk mempelajari Struktur 2D dan kelima grafik spektra adaptif (UV-Vis eksitasi, FTIR, EI-MS pembelahan α/β, ¹H & ¹³C NMR). Untuk latihan soal, buka <strong>Tab 5: Kuis Spektra (ISO)</strong>.</p>
      <div id="m3-pills" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
        ${DATA.map((c, i) => `<button class="chip" data-ci="${i}">${c.name}</button>`).join('')}
      </div>
      <div id="m3-detail"></div>

      <div style="margin-top:20px;padding:14px;border-radius:10px;background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.3);font-size:12.5px;line-height:1.65;">
        <strong style="color:var(--col-uv);">📘 Panduan Cepat Membaca Spektra (Standar Perkuliahan ISO):</strong><br/>
        • <strong>UV-Vis (Eksitasi):</strong> Transisi <em>π → π*</em> (ε besar, 200–300 nm) menandakan ikatan rangkap/aromatik terkonjugasi, sedangkan <em>n → π*</em> (ε lemah, 270–350 nm) berasal dari elektron bebas karbonil (C=O).<br/>
        • <strong>EI-MS (Pembelahan α & β):</strong> <em>Pembelahan α</em> memutus ikatan tepat di sebelah heteroatom/karbonil (m/z 44 Amfetamin, m/z 58 Metamfetamin, m/z 43 Furaneol). <em>Pembelahan β</em> benzilik menghasilkan ion tropilium (m/z 91).
      </div>
    `;

    function showCompound(idx) {
      const c = DATA[idx];
      root.querySelectorAll('#m3-pills button').forEach((b, i) => {
        b.style.background = i === idx ? 'var(--accent)' : 'rgba(79,70,229,0.12)';
        b.style.color = i === idx ? '#fff' : 'var(--text)';
      });

      const pubchemImg = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(c.eng)}/PNG?image_size=420x420`;
      const nist = `https://webbook.nist.gov/cgi/cbook.cgi?Name=${encodeURIComponent(c.eng)}&Units=SI`;

      document.getElementById('m3-detail').innerHTML = `
        <div class="struct-header">
          <div class="struct-card">
            <img id="m3-struct-img" src="${pubchemImg}" alt="${c.name}" title="Klik untuk memperbesar" />
            <canvas id="m3-smiles-canvas" width="235" height="185" style="display:none;"></canvas>
            <div style="color:#0f172a;font-size:11.5px;font-weight:700;margin-top:6px;">${c.name} (${c.formula}) • Klik untuk perbesar</div>
          </div>
          <div>
            <h3 style="margin:0 0 6px;font-size:20px;">${c.name} <span style="font-size:14px;color:var(--muted);">(${c.eng})</span></h3>
            <div style="font-size:13px;color:var(--muted);line-height:1.6;">
              <strong>Rumus Molekul:</strong> ${c.formula}<br/>
              <strong>Massa Relatif (Mr):</strong> ${c.mw} g/mol • <strong>DBE:</strong> ${c.dbe}
            </div>
            <div style="margin-top:10px;">
              <a href="${nist}" target="_blank" rel="noopener" class="chip" style="text-decoration:none;">Referensi NIST WebBook ↗</a>
            </div>
          </div>
        </div>

        <div class="spec-box">
          <h4 style="margin:0;color:var(--col-uv);">1. Spektrum UV-Vis (Eksitasi Elektronik)</h4>
          <div style="font-size:12.5px;color:var(--muted);margin-top:4px;">${c.uvSummary}</div>
          ${Charts.drawUvSvg(c.uvPeaks)}
          <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.55;">
            ${c.uvPeaks.map(p => `<li><strong>${p.lambda} nm</strong> (${p.transition}) — ${p.note}</li>`).join('')}
          </ul>
        </div>

        <div class="spec-box">
          <h4 style="margin:0;color:var(--col-ir);">2. Spektrum FTIR (4000 → 400 cm⁻¹)</h4>
          ${Charts.drawFtirSvg(c.ftir)}
          <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.55;">
            ${c.ftir.map(p => `<li><strong>${p.wn} cm⁻¹</strong> (${p.group}) — ${p.note}</li>`).join('')}
          </ul>
        </div>

        <div class="spec-box">
          <h4 style="margin:0;color:var(--col-ms);">3. Spektrum Massa EI-MS (Ion Molekul & Pembelahan α/β)</h4>
          ${Charts.drawMsSvg(c.ms)}
          <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.55;">
            ${c.ms.map(p => `<li><strong>m/z ${p.mz}</strong> (${p.rel}% — ${p.ion}): ${p.note}</li>`).join('')}
          </ul>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;">
          <div class="spec-box">
            <h4 style="margin:0;color:var(--col-hnmr);">4. Spektrum ¹H NMR (12 → 0 ppm)</h4>
            ${Charts.drawNmrSvg(c.hnmr, 12, 'var(--col-hnmr)')}
            <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.55;">
              ${c.hnmr.map(p => `<li><strong>δ ${p.ppm} ppm</strong> (${p.mult}, ${p.int}H) — ${p.note}</li>`).join('')}
            </ul>
          </div>
          <div class="spec-box">
            <h4 style="margin:0;color:var(--col-cnmr);">5. Spektrum ¹³C NMR (220 → 0 ppm)</h4>
            ${Charts.drawNmrSvg(c.cnmr, 220, 'var(--col-cnmr)')}
            <ul style="margin:0;padding-left:16px;font-size:12px;line-height:1.55;">
              ${c.cnmr.map(p => `<li><strong>δ ${p.ppm} ppm</strong> — ${p.note}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;

      Charts.bindStructureImage('m3-struct-img', 'm3-smiles-canvas', c.eng, c.smiles);
    }

    root.querySelectorAll('#m3-pills button').forEach(b =>
      b.addEventListener('click', () => showCompound(Number(b.dataset.ci)))
    );
    showCompound(0);
  }

  // === TAB 5: KUIS SPEKTRA / ISO (TERPISAH DI TAB BARU + VISUAL SPEKTRA) ===
  function shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function generateQuizQuestions() {
    const Charts = window.SpectraLab.Charts;
    const templates = [
      c => ({
        tag: 'EI-MS Visual',
        q: 'Perhatikan spektrum massa EI-MS di bawah ini. Berdasarkan ion molekul (M+) dan puncak pembelahan α/β-nya, senyawa apakah ini?',
        visual: Charts.drawMsSvg(c.ms),
        a: c.name,
        e: `${c.name} (${c.formula}, Mr ${c.mw}) memiliki puncak utama: ${c.ms.slice(0, 3).map(p => `m/z ${p.mz} (${p.ion})`).join(', ')}.`
      }),
      c => ({
        tag: 'FTIR Visual',
        q: 'Amati pola pita serapan FTIR berikut. Senyawa manakah yang paling sesuai dengan spektrum tersebut?',
        visual: Charts.drawFtirSvg(c.ftir),
        a: c.name,
        e: `${c.name} dicirikan oleh pita FTIR di ${c.ftir.slice(0, 3).map(p => `${p.wn} cm⁻¹ (${p.group})`).join(', ')}.`
      }),
      c => ({
        tag: 'UV-Vis & Eksitasi',
        q: `Suatu senyawa menunjukkan spektrum UV-Vis berikut (${c.uvPeaks.map(p => p.lambda + ' nm').join(' & ')}). Senyawa apakah ini?`,
        visual: Charts.drawUvSvg(c.uvPeaks),
        a: c.name,
        e: `${c.name}: ${c.uvSummary}`
      }),
      c => ({
        tag: '¹H NMR Visual',
        q: 'Berdasarkan spektrum ¹H NMR berikut, senyawa organik manakah yang paling tepat?',
        visual: Charts.drawNmrSvg(c.hnmr, 12, 'var(--col-hnmr)'),
        a: c.name,
        e: `${c.name} memiliki sinyal ¹H NMR: ${c.hnmr.slice(0, 3).map(p => `δ ${p.ppm} ppm (${p.mult}, ${p.int}H)`).join('; ')}.`
      }),
      c => ({
        tag: 'Perhitungan DBE',
        q: `Berapakah nilai Double Bond Equivalent (DBE) dari senyawa ${c.name} dengan rumus molekul ${c.formula}?`,
        visual: '',
        a: `DBE = ${c.dbe}`,
        isDbe: true,
        e: `Untuk ${c.name} (${c.formula}), perhitungan DBE = C - (H+X)/2 + N/2 + 1 menghasilkan DBE = ${c.dbe}.`
      })
    ];

    return Array.from({ length: 10 }, () => {
      const c = DATA[Math.floor(Math.random() * DATA.length)];
      const item = templates[Math.floor(Math.random() * templates.length)](c);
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

  function renderTab5() {
    const root = document.getElementById('tab-5-root');
    if (!root || !window.SpectraLab?.Charts) return;

    root.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;border-bottom:1px solid var(--border);padding-bottom:14px;">
        <div>
          <h2 style="margin:0 0 4px;">🎯 Kuis Spektra & Elusidasi (ISO)</h2>
          <div style="font-size:13px;color:var(--muted);">10 soal pilihan ganda acak <em>unlimited</em> dilengkapi grafik spektra visual (UV-Vis, FTIR, EI-MS, ¹H NMR, dan DBE).</div>
        </div>
        <button id="q5-regen" class="pill-btn" style="background:var(--success);color:#fff;border:none;">🔄 Generate 10 Soal Baru</button>
      </div>
      <div id="q5-list"></div>
      <div style="margin-top:16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
        <button id="q5-submit" class="primary-btn" style="width:auto;padding:12px 24px;">✅ Periksa Semua Jawaban</button>
        <span id="q5-score" style="font-weight:800;font-size:15px;"></span>
      </div>
    `;

    let currentQs = [];
    function drawQuiz() {
      currentQs = generateQuizQuestions();
      document.getElementById('q5-score').textContent = '';
      document.getElementById('q5-list').innerHTML = currentQs.map((q, i) => `
        <div style="padding:16px;border-radius:12px;background:var(--bg-input);border:1px solid var(--border);margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:13.5px;">Soal ${i + 1}. ${q.q}</strong>
            <span class="chip" style="font-size:11px;flex-shrink:0;">${q.tag}</span>
          </div>
          ${q.visual ? `<div style="max-width:560px;margin-bottom:10px;">${q.visual}</div>` : ''}
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
            ${q.opts.map(o => `
              <label style="display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:var(--bg-panel);font-size:13px;cursor:pointer;">
                <input type="radio" name="q5_${i}" value="${o}" /> <span>${o}</span>
              </label>
            `).join('')}
          </div>
          <div id="q5e_${i}" style="display:none;margin-top:10px;font-size:12.5px;padding:8px 12px;border-radius:8px;"></div>
        </div>
      `).join('');
    }

    drawQuiz();
    document.getElementById('q5-regen').addEventListener('click', () => {
      drawQuiz();
      root.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('q5-submit').addEventListener('click', () => {
      let ok = 0;
      currentQs.forEach((q, i) => {
        const sel = document.querySelector(`input[name="q5_${i}"]:checked`);
        const exp = document.getElementById(`q5e_${i}`);
        exp.style.display = 'block';
        if (sel && sel.value === q.a) {
          ok++;
          exp.style.background = 'rgba(16,185,129,0.14)';
          exp.style.color = '#10b981';
          exp.innerHTML = `✅ <strong>Benar!</strong> ${q.e}`;
        } else {
          exp.style.background = 'rgba(239,68,68,0.14)';
          exp.style.color = '#ef4444';
          exp.innerHTML = `❌ <strong>Jawaban benar: ${q.a}.</strong> ${q.e}`;
        }
      });
      document.getElementById('q5-score').textContent = `Skor Akhir: ${ok} / 10 (${ok * 10}%)`;
    });
  }

  function boot() {
    renderTab3();
    renderTab5();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
