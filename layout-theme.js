// =========================================================================
// SPECTRALAB ISO — FILE: layout-theme.js
// 1. Memindahkan 4 Tab Navigasi Utama dari Header Atas ke Sidebar Kiri
// 2. Menambahkan Switch Button Light Mode / Dark Mode untuk seluruh halaman
//    (otomatis menyelaraskan index.html, retrosintesis.js, spectra-reverse.js)
// =========================================================================

(function () {
  var THEME_STORAGE_KEY = 'spectralab_iso_theme';
  var currentTheme = 'dark';
  var currentActiveMode = 'analyzer';

  // -------------------------------------------------------------------------
  // 1. INJECT CSS UNTUK SIDEBAR KIRI & PALET LIGHT MODE / DARK MODE
  // -------------------------------------------------------------------------
  function injectLayoutAndThemeCSS() {
    if (document.getElementById('sl-layout-theme-style')) return;
    var style = document.createElement('style');
    style.id = 'sl-layout-theme-style';
    style.textContent = [
      /* --- SIDEBAR LAYOUT (DESKTOP >= 1024px) --- */
      '#sl-sidebar {',
      '  position: fixed;',
      '  top: 0;',
      '  left: 0;',
      '  bottom: 0;',
      '  width: 264px;',
      '  z-index: 45;',
      '  display: flex;',
      '  flex-direction: column;',
      '  background-color: #151a24;',
      '  border-right: 1px solid rgba(51, 65, 85, 0.8);',
      '  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease, border-color 0.2s ease;',
      '}',
      '#sl-sidebar-backdrop {',
      '  position: fixed;',
      '  inset: 0;',
      '  background: rgba(0, 0, 0, 0.6);',
      '  backdrop-filter: blur(3px);',
      '  z-index: 40;',
      '  display: none;',
      '}',
      '#sl-sidebar-backdrop.open { display: block; }',
      '@media (max-width: 1023px) {',
      '  #sl-sidebar { transform: translateX(-100%); }',
      '  #sl-sidebar.open { transform: translateX(0); box-shadow: 0 20px 50px rgba(0,0,0,0.45); }',
      '}',
      '@media (min-width: 1024px) {',
      '  body.sl-has-sidebar header,',
      '  body.sl-has-sidebar main,',
      '  body.sl-has-sidebar #sl-toast-wrapper { margin-left: 264px; }',
      '  #sl-mobile-menu-btn, #sl-sidebar-close-btn { display: none !important; }',
      '}',

      /* Sidebar Navigation Button Styles */
      '.sl-nav-btn {',
      '  width: 100%;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 10px;',
      '  padding: 11px 13px;',
      '  border-radius: 12px;',
      '  font-size: 12.5px;',
      '  font-weight: 700;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  border: 1px solid transparent;',
      '  transition: all 0.18s ease;',
      '  color: #cbd5e1;',
      '  background: transparent;',
      '}',
      '.sl-nav-btn:hover { background: rgba(99, 102, 241, 0.12); color: #ffffff; }',
      '.sl-nav-btn.sl-active-indigo {',
      '  background: linear-gradient(135deg, #4f46e5, #4338ca);',
      '  color: #ffffff !important;',
      '  border-color: rgba(129, 140, 248, 0.5);',
      '  box-shadow: 0 6px 16px -4px rgba(79, 70, 229, 0.45);',
      '}',
      '.sl-nav-btn.sl-active-teal {',
      '  background: linear-gradient(135deg, #0d9488, #0f766e);',
      '  color: #ffffff !important;',
      '  border-color: rgba(45, 212, 191, 0.5);',
      '  box-shadow: 0 6px 16px -4px rgba(13, 148, 136, 0.45);',
      '}',

      /* Theme Toggle Switch Pill */
      '.sl-theme-switch {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  padding: 6px 12px;',
      '  border-radius: 12px;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  border: 1px solid rgba(71, 85, 105, 0.8);',
      '  background: #1e293b;',
      '  color: #f8fafc;',
      '  transition: all 0.2s ease;',
      '}',
      '.sl-theme-switch:hover { border-color: #6366f1; }',
      '.sl-switch-track {',
      '  width: 34px; height: 18px; border-radius: 999px; padding: 2px;',
      '  background: #4f46e5; display: inline-flex; align-items: center;',
      '  transition: background 0.2s ease;',
      '}',
      '.sl-switch-thumb {',
      '  width: 14px; height: 14px; border-radius: 999px; background: #ffffff;',
      '  transform: translateX(16px); transition: transform 0.2s ease;',
      '}',

      /* --- LIGHT MODE OVERRIDES (CLEAN SLATE-WHITE + BENZENE PATTERN) --- */
      'html.light-mode body {',
      '  background-color: #f1f5f9 !important;',
      '  color: #0f172a !important;',
      '  background-image: url("data:image/svg+xml,%3Csvg width=\'120\' height=\'104\' viewBox=\'0 0 120 104\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' stroke=\'%2394a3b8\' stroke-opacity=\'0.24\' stroke-width=\'1.1\'%3E%3Cpolygon points=\'30,4 56,19 56,49 30,64 4,49 4,19\'/%3E%3Ccircle cx=\'30\' cy=\'34\' r=\'14\'/%3E%3Cpolygon points=\'90,56 116,71 116,101 90,116 64,101 64,71\'/%3E%3Ccircle cx=\'90\' cy=\'86\' r=\'14\'/%3E%3Cline x1=\'56\' y1=\'19\' x2=\'70\' y2=\'11\'/%3E%3Cline x1=\'30\' y1=\'64\' x2=\'30\' y2=\'82\'/%3E%3C/g%3E%3C/svg%3E") !important;',
      '}',
      'html.light-mode #sl-sidebar {',
      '  background-color: #ffffff !important;',
      '  border-right-color: #cbd5e1 !important;',
      '}',
      'html.light-mode .sl-nav-btn { color: #334155 !important; }',
      'html.light-mode .sl-nav-btn:hover { background: #eef2ff !important; color: #312e81 !important; }',
      'html.light-mode .sl-nav-btn.sl-active-indigo, html.light-mode .sl-nav-btn.sl-active-teal { color: #ffffff !important; }',

      'html.light-mode .sl-theme-switch {',
      '  background: #ffffff !important;',
      '  color: #0f172a !important;',
      '  border-color: #cbd5e1 !important;',
      '}',
      'html.light-mode .sl-switch-track { background: #cbd5e1 !important; }',
      'html.light-mode .sl-switch-thumb { transform: translateX(0px) !important; background: #f59e0b !important; }',

      /* Surface & Card Backgrounds in Light Mode */
      'html.light-mode header { background-color: rgba(255, 255, 255, 0.94) !important; border-bottom-color: #cbd5e1 !important; }',
      'html.light-mode #eduSubNav { background-color: #f8fafc !important; border-top-color: #e2e8f0 !important; }',
      'html.light-mode [class*="bg-[#1b2230]"] { background-color: #ffffff !important; }',
      'html.light-mode [class*="bg-[#141821]"] { background-color: #f8fafc !important; }',
      'html.light-mode [class*="bg-[#11151c]"] { background-color: #eef2f6 !important; }',
      'html.light-mode [class*="bg-[#1e2636]"] { background-color: #ffffff !important; }',
      'html.light-mode .bg-slate-800 { background-color: #e2e8f0 !important; }',
      'html.light-mode .hover\\:bg-slate-700:hover, html.light-mode .hover\\:bg-slate-800:hover { background-color: #cbd5e1 !important; }',

      /* Borders in Light Mode */
      'html.light-mode [class*="border-slate-700"], html.light-mode [class*="border-slate-600"] { border-color: #cbd5e1 !important; }',

      /* Text Colors in Light Mode */
      'html.light-mode .text-white, html.light-mode .text-slate-100 { color: #0f172a !important; }',
      'html.light-mode .text-slate-200 { color: #1e293b !important; }',
      'html.light-mode .text-slate-300 { color: #334155 !important; }',
      'html.light-mode .text-slate-400 { color: #475569 !important; }',
      'html.light-mode .text-indigo-300, html.light-mode .text-indigo-400 { color: #4338ca !important; }',
      'html.light-mode .text-teal-300, html.light-mode .text-teal-400 { color: #0f766e !important; }',
      'html.light-mode .text-amber-200, html.light-mode .text-amber-300, html.light-mode .text-amber-400 { color: #b45309 !important; }',
      'html.light-mode .text-rose-200, html.light-mode .text-rose-300, html.light-mode .text-rose-400 { color: #be123c !important; }',
      'html.light-mode .text-emerald-200, html.light-mode .text-emerald-300, html.light-mode .text-emerald-400 { color: #047857 !important; }',

      /* Inputs & Placeholders in Light Mode */
      'html.light-mode input, html.light-mode textarea, html.light-mode select {',
      '  background-color: #ffffff !important;',
      '  color: #0f172a !important;',
      '  border-color: #cbd5e1 !important;',
      '}',

      /* Protect White Text inside Solid Colored / Gradient Buttons & Badges */
      'html.light-mode [class*="bg-indigo-600"],',
      'html.light-mode [class*="bg-teal-600"],',
      'html.light-mode [class*="bg-rose-600"],',
      'html.light-mode [class*="bg-gradient-to-"] {',
      '  color: #ffffff !important;',
      '}',
      'html.light-mode [class*="bg-indigo-600"] *,',
      'html.light-mode [class*="bg-teal-600"] *,',
      'html.light-mode [class*="bg-rose-600"] *,',
      'html.light-mode [class*="bg-gradient-to-"] * {',
      '  color: #ffffff !important;',
      '}',
      'html.light-mode [class*="bg-indigo-600"] .text-amber-200 { color: #fef08a !important; }',
      'html.light-mode [class*="bg-teal-600"] .text-teal-100 { color: #ccfbf1 !important; }',

      /* Print Cleanup */
      '@media print {',
      '  #sl-sidebar, #sl-sidebar-backdrop, #sl-mobile-menu-btn, .sl-theme-switch { display: none !important; }',
      '  body.sl-has-sidebar header, body.sl-has-sidebar main, body.sl-has-sidebar #sl-toast-wrapper { margin-left: 0 !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // -------------------------------------------------------------------------
  // 2. THEME STATE MANAGEMENT (LOCALSTORAGE)
  // -------------------------------------------------------------------------
  function getSavedTheme() {
    try {
      var saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
  }

  function applyTheme(theme) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    var root = document.documentElement;
    if (currentTheme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light-mode');
    } else {
      root.classList.remove('light-mode');
      root.classList.add('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
    } catch (e) {}
    updateThemeButtonsUI();
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }

  function updateThemeButtonsUI() {
    var isLight = currentTheme === 'light';
    var labels = document.querySelectorAll('.sl-theme-label');
    labels.forEach(function (el) {
      el.textContent = isLight ? 'Light Mode' : 'Dark Mode';
    });
    var icons = document.querySelectorAll('.sl-theme-icon');
    icons.forEach(function (el) {
      el.textContent = isLight ? '☀️' : '🌙';
    });
  }

  // -------------------------------------------------------------------------
  // 3. SIDEBAR BUILDER & TAB MIGRATION
  // -------------------------------------------------------------------------
  function openMobileSidebar() {
    var sb = document.getElementById('sl-sidebar');
    var bd = document.getElementById('sl-sidebar-backdrop');
    if (sb) sb.classList.add('open');
    if (bd) bd.classList.add('open');
  }

  function closeMobileSidebar() {
    var sb = document.getElementById('sl-sidebar');
    var bd = document.getElementById('sl-sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
  }

  function styleSidebarButtons(activeMode) {
    currentActiveMode = activeMode || 'analyzer';
    var mapping = [
      { id: 'modeBtn-analyzer', mode: 'analyzer', icon: '🔬', label: '1. Identifikasi Spektra', activeClass: 'sl-active-indigo' },
      { id: 'modeBtn-retro', mode: 'retro', icon: '⚗️', label: '2. Sintesis & Retro (AI)', activeClass: 'sl-active-indigo' },
      { id: 'modeBtn-edu', mode: 'edu', icon: '📚', label: '3. Modul Spektra', activeClass: 'sl-active-teal' },
      { id: 'modeBtn-retro-edu', mode: 'retro-edu', icon: '🧭', label: '4. Modul Sintesis & Mekanisme', activeClass: 'sl-active-teal' }
    ];

    mapping.forEach(function (item) {
      var btn = document.getElementById(item.id);
      if (!btn) return;
      btn.className = 'sl-nav-btn' + (item.mode === currentActiveMode ? (' ' + item.activeClass) : '');
      btn.innerHTML = '<span style="font-size:15px;line-height:1;">' + item.icon + '</span><span style="flex:1;">' + item.label + '</span>';
    });
  }

  function buildSidebarAndThemeControls() {
    injectLayoutAndThemeCSS();
    document.body.classList.add('sl-has-sidebar');

    // Tandai wrapper toast agar ikut bergeser rapi di desktop
    var toastEl = document.getElementById('toastBanner');
    if (toastEl && toastEl.parentElement) {
      toastEl.parentElement.id = 'sl-toast-wrapper';
    }

    // Buat Backdrop Mobile
    var backdrop = document.createElement('div');
    backdrop.id = 'sl-sidebar-backdrop';
    backdrop.onclick = closeMobileSidebar;
    document.body.appendChild(backdrop);

    // Buat Sidebar Kiri
    var sidebar = document.createElement('aside');
    sidebar.id = 'sl-sidebar';
    sidebar.className = 'no-print';
    sidebar.innerHTML = '' +
      '<div style="padding:18px 16px;border-bottom:1px solid rgba(51,65,85,0.55);display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
      '  <div style="display:flex;align-items:center;gap:10px;">' +
      '    <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-teal-600 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-md">ISO<sub class="text-[9px] text-amber-300">Lab</sub></div>' +
      '    <div>' +
      '      <div class="text-sm font-extrabold text-white leading-tight">SpectraLab ISO</div>' +
      '      <div class="text-[10px] font-semibold text-slate-400">Workspace Kimia Organik</div>' +
      '    </div>' +
      '  </div>' +
      '  <button id="sl-sidebar-close-btn" type="button" aria-label="Tutup Menu" class="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 font-bold text-xs cursor-pointer">✕</button>' +
      '</div>' +
      '<div style="padding:14px 12px;flex:1;overflow-y:auto;">' +
      '  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400" style="padding:0 8px 8px 8px;">Menu Utama</div>' +
      '  <nav id="sl-sidebar-nav" style="display:flex;flex-direction:column;gap:6px;"></nav>' +
      '</div>' +
      '<div style="padding:14px 12px;border-top:1px solid rgba(51,65,85,0.55);display:flex;flex-direction:column;gap:8px;">' +
      '  <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400" style="padding:0 4px;">Tampilan Tema</div>' +
      '  <button type="button" id="sl-sidebar-theme-btn" class="sl-theme-switch" style="width:100%;justify-content:space-between;">' +
      '    <span style="display:inline-flex;align-items:center;gap:6px;"><span class="sl-theme-icon">🌙</span><span class="sl-theme-label">Dark Mode</span></span>' +
      '    <span class="sl-switch-track"><span class="sl-switch-thumb"></span></span>' +
      '  </button>' +
      '</div>';

    document.body.insertBefore(sidebar, document.body.firstChild);

    // Pindahkan tombol-tombol tab dari header atas ke #sl-sidebar-nav
    var sidebarNav = document.getElementById('sl-sidebar-nav');
    var tabIds = ['modeBtn-analyzer', 'modeBtn-retro', 'modeBtn-edu', 'modeBtn-retro-edu'];
    var oldNavParent = null;

    tabIds.forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) {
        if (!oldNavParent && btn.parentElement) oldNavParent = btn.parentElement;
        sidebarNav.appendChild(btn);
      }
    });

    // Sembunyikan wadah tab lama di header atas agar header lebih lega
    if (oldNavParent) {
      oldNavParent.style.display = 'none';
    }

    // Tambahkan tombol Hamburger (khusus mobile) di kiri header
    var headerBrandRow = document.querySelector('header .flex.items-center.gap-3');
    if (headerBrandRow) {
      var menuBtn = document.createElement('button');
      menuBtn.id = 'sl-mobile-menu-btn';
      menuBtn.type = 'button';
      menuBtn.setAttribute('aria-label', 'Buka Menu Navigasi');
      menuBtn.className = 'w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 flex items-center justify-center shrink-0 cursor-pointer';
      menuBtn.innerHTML = '<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>';
      menuBtn.onclick = openMobileSidebar;
      headerBrandRow.insertBefore(menuBtn, headerBrandRow.firstChild);
    }

    // Tambahkan tombol Switch Light/Dark Mode cepat di pojok kanan header (sebelah API Key)
    var headerRightActions = document.getElementById('apiKeyStatusBtn')
      ? document.getElementById('apiKeyStatusBtn').parentElement
      : null;
    if (headerRightActions) {
      var headerThemeBtn = document.createElement('button');
      headerThemeBtn.id = 'sl-header-theme-btn';
      headerThemeBtn.type = 'button';
      headerThemeBtn.className = 'sl-theme-switch';
      headerThemeBtn.title = 'Ganti tema Light Mode / Dark Mode';
      headerThemeBtn.innerHTML = '<span class="sl-theme-icon">🌙</span><span class="sl-theme-label">Dark Mode</span><span class="sl-switch-track"><span class="sl-switch-thumb"></span></span>';
      headerThemeBtn.onclick = toggleTheme;
      headerRightActions.insertBefore(headerThemeBtn, headerRightActions.firstChild);
    }

    // Wire event tombol tutup mobile & switch tema sidebar
    var closeBtn = document.getElementById('sl-sidebar-close-btn');
    if (closeBtn) closeBtn.onclick = closeMobileSidebar;
    var sbThemeBtn = document.getElementById('sl-sidebar-theme-btn');
    if (sbThemeBtn) sbThemeBtn.onclick = toggleTheme;

    // Bungkus window.switchAppMode agar gaya sidebar tetap sinkron & drawer mobile otomatis menutup
    var prevSwitchAppMode = window.switchAppMode;
    window.switchAppMode = function (mode) {
      if (typeof prevSwitchAppMode === 'function') {
        prevSwitchAppMode(mode);
      }
      styleSidebarButtons(mode);
      closeMobileSidebar();
    };

    // Terapkan gaya aktif awal & tema tersimpan
    styleSidebarButtons(currentActiveMode);
    applyTheme(getSavedTheme());
  }

  // Terapkan tema awal secepat mungkin untuk mencegah kedipan layar
  applyTheme(getSavedTheme());

  // Jalankan setelah DOM & script retrosintesis.js selesai memuat 4 tab
  window.addEventListener('DOMContentLoaded', function () {
    setTimeout(buildSidebarAndThemeControls, 15);
  });
})();
