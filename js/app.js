/* ==========================================================================
   Enesthesia PharmaCalc & FluidCalc v2.0 — Main Interactive UI Controller
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  var state = {
    patient: {
      age: 40,
      ageUnit: 'yr',
      sex: 'male',
      height: 172,
      weight: 70
    },
    presetId: 'adult_std',
    scalarOverride: 'AUTO', // 'AUTO' | 'TBW' | 'IBW' | 'LBW' | 'ABW'
    activeTab: 'formulary', // 'formulary' | 'rescue' | 'lamixer' | 'tray'
    activeCategory: 'all',
    searchQuery: '',
    viewMode: 'cards', // 'cards' | 'table'
    patientCompact: false,
    tray: [], // [{ drugId, dosePerKg, conc }]
    mixerRows: [
      { agentId: 'bupi_p', pct: 0.5, ml: 20 },
      { agentId: 'lido_e', pct: 2.0, ml: 10 },
      { agentId: 'none',   pct: 0.5, ml: 0 }
    ],
    modalDrugId: null,
    modalDose: 0,
    modalConc: 1
  };

  var metrics = P.computePatientMetrics(state.patient);

  function $(id) { return document.getElementById(id); }

  var THEME_LS_KEY = 'enesthesia_pharmacalc_theme_v1';
  var PATIENT_LS_KEY = 'enesthesia_pharmacalc_patient_v1';

  function saveSharedPatient() {
    try {
      localStorage.setItem(PATIENT_LS_KEY, JSON.stringify({
        patient: state.patient,
        presetId: state.presetId
      }));
    } catch (e) {}
  }

  function loadSharedPatient() {
    try {
      var raw = localStorage.getItem(PATIENT_LS_KEY);
      if (!raw) return;
      var obj = JSON.parse(raw);
      if (obj && obj.patient && obj.patient.weight) {
        state.patient = Object.assign(state.patient, obj.patient);
        state.presetId = obj.presetId || null;
      }
    } catch (e) {}
  }

  function applyTheme(mode, persist) {
    var m = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', m);
    document.querySelectorAll('#theme-switch .theme-opt').forEach(function (btn) {
      var active = btn.dataset.themeOpt === m;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (persist) {
      try { localStorage.setItem(THEME_LS_KEY, m); } catch (e) {}
    }
  }

  function initTheme() {
    var saved = 'light';
    try {
      var stored = localStorage.getItem(THEME_LS_KEY);
      if (stored === 'dark' || stored === 'light') saved = stored;
    } catch (e) {}
    applyTheme(saved, false);
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.add('hidden'); }, 2400);
  }

  function getDrugById(id) {
    return P.DRUGS.find(function (d) { return d.id === id; }) || null;
  }

  function getCategoryObj(id) {
    return P.CATEGORIES.find(function (c) { return c.id === id; }) || P.CATEGORIES[0];
  }

  // ------------------------------------------------------------------------
  // PATIENT METRICS & ANTHROPOMETRICS RENDERING
  // ------------------------------------------------------------------------
  function recomputeAll() {
    metrics = P.computePatientMetrics(state.patient);
    saveSharedPatient();
    renderPatientMetrics();
    renderMainActiveTab();
    if (state.modalDrugId) {
      updateModalCalculation();
    }
  }

  function renderPresets() {
    var wrap = $('patient-presets');
    if (!wrap) return;
    wrap.innerHTML = '';
    P.PATIENT_PRESETS.forEach(function (pr) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-chip' + (state.presetId === pr.id ? ' active' : '');
      btn.textContent = pr.label;
      btn.title = pr.sub;
      btn.dataset.preset = pr.id;
      wrap.appendChild(btn);
    });
  }

  function syncPatientInputsFromState() {
    $('inp-age').value = String(state.patient.age);
    $('sel-age-unit').value = state.patient.ageUnit;
    $('sel-sex').value = state.patient.sex;
    $('inp-height').value = String(state.patient.height);
    $('inp-weight').value = String(state.patient.weight);
    $('sel-scalar').value = state.scalarOverride;
    renderPresets();
  }

  function renderPatientMetrics() {
    var m = metrics;
    var summary = (m.sex === 'female' ? 'Female' : 'Male') + ' · ' + m.ageLabel + ' · ' + m.tbw + ' kg · ' + m.heightCm + ' cm · BMI ' + m.bmi;
    if ($('patient-summary-badge')) $('patient-summary-badge').textContent = summary;
    if ($('print-patient-header')) {
      $('print-patient-header').textContent = 'Patient: ' + summary + ' | IBW ' + m.ibw + ' kg | LBW ' + m.lbw + ' kg | ABW ' + m.abw + ' kg | Scalar: ' + state.scalarOverride;
    }

    var bmiTileCls = m.isObese ? 'scalar-tile warn' : 'scalar-tile';
    var tiles = [
      { k: 'TBW (Actual)', v: m.tbw + ' kg', s: 'Sux · Sugammadex · Fluids', cls: 'scalar-tile highlight' },
      { k: 'IBW (' + (m.isPaed ? 'Traub' : 'Devine') + ')', v: m.ibw + ' kg', s: 'NMBAs · LAs · Morphine', cls: 'scalar-tile' },
      { k: 'LBW (Janmahasatian)', v: m.lbw + ' kg', s: 'Propofol Ind · Opioids', cls: 'scalar-tile' },
      { k: 'ABW (IBW+40%)', v: m.abw + ' kg', s: 'Propofol Maint · Antibiotics', cls: 'scalar-tile' },
      { k: 'BMI', v: m.bmi + ' kg/m²', s: m.bmiClass, cls: bmiTileCls },
      { k: 'BSA (Mosteller)', v: m.bsa + ' m²', s: 'Body Surface Area', cls: 'scalar-tile' },
      { k: 'Mapleson MAC', v: '×' + m.macFactor.toFixed(2), s: 'vs Age 40 Baseline', cls: 'scalar-tile' },
      { k: 'Est. Blood Vol', v: m.ebvMl + ' mL', s: m.ebvPerKg + ' mL/kg', cls: 'scalar-tile' },
      { k: '4-2-1 Maint.', v: m.maintMlHr + ' mL/hr', s: 'Holliday-Segar', cls: 'scalar-tile' }
    ];

    $('scalars-grid').innerHTML = tiles.map(function (t) {
      return '<div class="' + t.cls + '"><span class="st-k">' + escHtml(t.k) + '</span><strong class="st-v">' + escHtml(t.v) + '</strong><span class="st-s">' + escHtml(t.s) + '</span></div>';
    }).join('');

    var paedBar = $('paed-airway-bar');
    if (m.airway) {
      paedBar.classList.remove('hidden');
      paedBar.innerHTML =
        '<span><strong>PAEDIATRIC AIRWAY (' + escHtml(m.ageLabel) + ' · ' + m.tbw + ' kg):</strong></span>' +
        '<span>Cuffed ETT: <strong>' + m.airway.cuffed + ' mm</strong></span>' +
        '<span>Uncuffed ETT: <strong>' + m.airway.uncuffed + ' mm</strong></span>' +
        '<span>Oral Depth: <strong>' + m.airway.depthCm + ' cm</strong></span>' +
        '<span>LMA: <strong>#' + escHtml(m.airway.lma) + '</strong></span>' +
        '<span>Blade: <strong>' + escHtml(m.airway.blade) + '</strong></span>';
    } else {
      paedBar.classList.add('hidden');
    }

    if ($('header-tray-count')) $('header-tray-count').textContent = String(state.tray.length);
    if ($('tab-tray-count')) $('tab-tray-count').textContent = String(state.tray.length);
  }

  // ------------------------------------------------------------------------
  // TAB ROUTING (Strict Visibility Isolation — Zero Leaking Elements!)
  // ------------------------------------------------------------------------
  function setActiveTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll('#main-tabs .mtab-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    ['formulary', 'rescue', 'lamixer', 'tray'].forEach(function (t) {
      var el = $('tab-' + t);
      if (el) el.classList.toggle('hidden', t !== tabId);
    });
    renderMainActiveTab();
  }

  function renderMainActiveTab() {
    if (state.activeTab === 'formulary') {
      renderCategoryPills();
      renderFormulary();
    } else if (state.activeTab === 'rescue') {
      renderRescueHub();
    } else if (state.activeTab === 'lamixer') {
      renderLaMixer();
    } else if (state.activeTab === 'tray') {
      renderTray();
    }
  }

  // ------------------------------------------------------------------------
  // TAB 1: FORMULARY — SEARCH, FULLY WRAPPED CATEGORY MENU, CARDS & TABLE
  // ------------------------------------------------------------------------
  function getFilteredDrugs() {
    var q = (state.searchQuery || '').trim().toLowerCase();
    return P.DRUGS.filter(function (d) {
      if (state.activeCategory !== 'all' && d.category !== state.activeCategory) return false;
      if (!q) return true;
      var hay = [
        d.name, d.subClass, d.category, d.route, d.pearls,
        d.sideEffects.join(' '),
        d.toxicitySigns.join(' '),
        d.rescue ? (d.rescue.name + ' ' + d.rescue.note) : ''
      ].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderCategoryPills() {
    var wrap = $('category-pills');
    if (!wrap) return;
    var q = (state.searchQuery || '').trim().toLowerCase();

    // Count matches per category respecting current search query
    var counts = { all: 0 };
    P.DRUGS.forEach(function (d) {
      if (q) {
        var hay = [d.name, d.subClass, d.category, d.route, d.pearls, d.sideEffects.join(' '), d.toxicitySigns.join(' '), d.rescue ? d.rescue.name : ''].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return;
      }
      counts.all += 1;
      counts[d.category] = (counts[d.category] || 0) + 1;
    });

    wrap.innerHTML = '';
    P.CATEGORIES.forEach(function (cat) {
      var cnt = counts[cat.id] || 0;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill' + (state.activeCategory === cat.id ? ' active' : '');
      btn.dataset.cat = cat.id;
      btn.innerHTML =
        '<span class="cat-dot" style="background:' + cat.color + ';"></span>' +
        '<span>' + escHtml(cat.label) + '</span>' +
        '<span class="cat-cnt">(' + cnt + ')</span>';
      wrap.appendChild(btn);
    });
  }

  function renderFormulary() {
    var list = getFilteredDrugs();
    $('result-count-lbl').textContent = list.length + ' of ' + P.DRUGS.length + ' drugs';
    $('btn-clear-search').classList.toggle('hidden', !state.searchQuery);

    var cardsEl = $('drug-cards-grid');
    var tableWrap = $('drug-table-wrap');
    var emptyEl = $('formulary-empty');

    if (!list.length) {
      cardsEl.classList.add('hidden');
      tableWrap.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    if (state.viewMode === 'cards') {
      tableWrap.classList.add('hidden');
      cardsEl.classList.remove('hidden');
      cardsEl.innerHTML = list.map(function (drug) {
        var calc = P.calculateDrugDose(drug, metrics, state.scalarOverride);
        var ruleTxt = drug.doseType === 'volatile'
          ? ('MAC₄₀ ' + drug.mac40 + '%')
          : (drug.doseMin === drug.doseMax
            ? (P.fmtNum(drug.doseMin) + ' ' + drug.doseUnit)
            : (P.fmtNum(drug.doseMin) + '–' + P.fmtNum(drug.doseMax) + ' ' + drug.doseUnit));

        var scalarBadge = '<span class="badge badge-blue">' + escHtml(calc.scalarUsed) + (calc.scalarUsed !== 'FIXED' && calc.scalarUsed !== 'AGE-MAC' ? (' ' + calc.weightUsed + 'kg') : '') + '</span>';
        var capHtml = calc.capped ? '<div class="dc-warn-note">Capped at max single dose (' + P.fmtNum(calc.maxCap) + ' ' + escHtml(drug.baseUnit) + ')</div>' : '';
        var eldHtml = calc.elderlyNote ? '<div class="dc-warn-note">' + escHtml(calc.elderlyNote) + '</div>' : '';
        var subVol = calc.isVolatile ? calc.detailText : calc.volText;

        var inTray = state.tray.some(function (t) { return t.drugId === drug.id; });
        return (
          '<article class="drug-card" style="--iso:' + escHtml(drug.isoColor) + ';">' +
            '<div class="dc-head">' +
              '<div>' +
                '<div class="dc-name">' + escHtml(drug.name) + '</div>' +
                '<div class="dc-sub">' + escHtml(drug.subClass) + ' · ' + escHtml(drug.route) + '</div>' +
              '</div>' +
              scalarBadge +
            '</div>' +
            '<div class="dc-dose-box">' +
              '<div class="dc-dose-main">' +
                '<span class="dc-dose-val">' + escHtml(calc.summaryText) + '</span>' +
                '<span class="dc-dose-rule">' + escHtml(ruleTxt) + '</span>' +
              '</div>' +
              (subVol ? ('<div class="dc-dose-vol">' + escHtml(subVol) + '</div>') : '') +
              capHtml + eldHtml +
            '</div>' +
            '<div class="dc-meta-row">' +
              '<span>Onset: <strong>' + escHtml(drug.onset) + '</strong></span>' +
              '<span>Dur: <strong>' + escHtml(drug.duration) + '</strong></span>' +
            '</div>' +
            '<div class="dc-effects"><strong>Side Effects:</strong> ' + escHtml(drug.sideEffects.slice(0, 3).join(' · ')) + '</div>' +
            '<div class="dc-rescue-strip"><strong>Rescue / Antidote:</strong> ' + escHtml(drug.rescue.name) + '</div>' +
            '<div class="dc-actions">' +
              '<button type="button" class="btn btn-sm btn-primary" data-open-calc="' + escHtml(drug.id) + '">Calculator &amp; Details</button>' +
              '<button type="button" class="btn btn-sm ' + (inTray ? 'btn-accent' : 'btn-ghost') + '" data-quick-tray="' + escHtml(drug.id) + '">' + (inTray ? '✓ In Tray' : '+ Tray') + '</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    } else {
      cardsEl.classList.add('hidden');
      tableWrap.classList.remove('hidden');
      $('drug-table-body').innerHTML = list.map(function (drug) {
        var calc = P.calculateDrugDose(drug, metrics, state.scalarOverride);
        var ruleTxt = drug.doseType === 'volatile'
          ? ('MAC₄₀ ' + drug.mac40 + '%')
          : (drug.doseMin === drug.doseMax
            ? (P.fmtNum(drug.doseMin) + ' ' + drug.doseUnit)
            : (P.fmtNum(drug.doseMin) + '–' + P.fmtNum(drug.doseMax) + ' ' + drug.doseUnit));
        return (
          '<tr>' +
            '<td><span class="tbl-iso-dot" style="background:' + escHtml(drug.isoColor) + ';"></span><strong>' + escHtml(drug.name) + '</strong><div class="tbl-sub">' + escHtml(drug.subClass) + '</div></td>' +
            '<td class="mono">' + escHtml(ruleTxt) + '</td>' +
            '<td><span class="badge badge-blue">' + escHtml(calc.scalarUsed) + '</span></td>' +
            '<td class="mono txt-dose">' + escHtml(calc.summaryText) + '<div class="tbl-sub txt-vol">' + escHtml(calc.isVolatile ? calc.detailText : calc.volText) + '</div></td>' +
            '<td class="txt-muted" style="font-size:11.5px;">' + escHtml(drug.sideEffects.slice(0, 2).join(', ')) + '</td>' +
            '<td class="txt-danger" style="font-size:11.5px;">' + escHtml(drug.rescue.name) + '</td>' +
            '<td><div style="display:flex;gap:5px;"><button type="button" class="btn btn-xs btn-primary" data-open-calc="' + escHtml(drug.id) + '">Calc</button><button type="button" class="btn btn-xs btn-ghost" data-quick-tray="' + escHtml(drug.id) + '">+Tray</button></div></td>' +
          '</tr>'
        );
      }).join('');
    }
  }

  // ------------------------------------------------------------------------
  // TAB 2: EMERGENCY TOXICITY & RESCUE HUB
  // ------------------------------------------------------------------------
  function renderRescueHub() {
    var data = P.buildRescueProtocols(metrics);
    $('rescue-cards-grid').innerHTML = data.cards.map(function (c) {
      var stepsHtml = c.steps.map(function (st) {
        return '<div class="rescue-step"><strong>' + escHtml(st.k) + '</strong><span>' + escHtml(st.v) + '</span></div>';
      }).join('');
      return (
        '<section class="rescue-card sev-' + escHtml(c.severity) + '">' +
          '<div class="rescue-head">' +
            '<div>' +
              '<h3>' + escHtml(c.title) + '</h3>' +
              '<div class="rescue-sub">' + escHtml(c.subtitle) + '</div>' +
            '</div>' +
            '<span class="badge ' + (c.severity === 'warning' ? 'badge-amber' : 'badge-red') + '">' + escHtml(c.badge) + '</span>' +
          '</div>' +
          '<div class="rescue-steps">' + stepsHtml + '</div>' +
          '<div><button type="button" class="btn btn-sm btn-primary" data-open-calc="' + escHtml(c.drugId) + '">Open Rescue Drug Calculator &rarr;</button></div>' +
        '</section>'
      );
    }).join('');

    $('rescue-table-body').innerHTML = data.quickTable.map(function (row) {
      return (
        '<tr>' +
          '<td><strong>' + escHtml(row.toxin) + '</strong></td>' +
          '<td><button type="button" class="btn btn-xs btn-danger" data-open-calc="' + escHtml(row.drugId) + '">' + escHtml(row.antidote) + '</button></td>' +
          '<td class="mono txt-dose">' + escHtml(row.dose) + '</td>' +
          '<td style="color:var(--text-muted);font-size:12px;">' + escHtml(row.note) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  // ------------------------------------------------------------------------
  // TAB 3: LOCAL ANAESTHETIC COMBINED TOXICITY MIXER
  // ------------------------------------------------------------------------
  function renderLaMixer() {
    var wt = Math.min(metrics.tbw, metrics.ibw); // IBW (clamped to TBW in underweight/paed)
    var wrap = $('la-mixer-rows');
    if (!wrap) return;

    var totalPct = 0;
    var rowsHtml = state.mixerRows.map(function (row, idx) {
      var opts = '<option value="none"' + (row.agentId === 'none' ? ' selected' : '') + '>— None —</option>' +
        P.LA_MIXER_AGENTS.map(function (a) {
          return '<option value="' + escHtml(a.id) + '"' + (row.agentId === a.id ? ' selected' : '') + '>' + escHtml(a.name) + ' (max ' + a.maxMgKg + ' mg/kg)</option>';
        }).join('');

      var ag = P.LA_MIXER_AGENTS.find(function (x) { return x.id === row.agentId; });
      var outHtml = '<span style="color:var(--text-dim);">Inactive slot</span>';
      if (ag && row.ml > 0 && row.pct > 0) {
        var mgGiven = row.pct * 10 * row.ml; // 1% = 10 mg/mL
        var maxAllowed = Math.min(ag.maxAbs, ag.maxMgKg * wt);
        var pctOfMax = maxAllowed > 0 ? (mgGiven / maxAllowed) * 100 : 0;
        totalPct += pctOfMax;
        var cls = pctOfMax >= 100 ? 'txt-danger' : (pctOfMax >= 70 ? 'txt-warn' : 'txt-ok');
        outHtml =
          '<div><strong>' + P.fmtNum(mgGiven) + ' mg</strong> / ' + P.fmtNum(maxAllowed) + ' mg max</div>' +
          '<div class="' + cls + '">' + P.fmtNum(pctOfMax) + '% of safe limit</div>';
      } else if (ag) {
        var maxAl = Math.min(ag.maxAbs, ag.maxMgKg * wt);
        outHtml = '<div style="color:var(--text-muted);">Max: ' + P.fmtNum(maxAl) + ' mg (' + P.fmtNum(maxAl / Math.max(0.1, row.pct * 10)) + ' mL @ ' + row.pct + '%)</div>';
      }

      return (
        '<div class="mixer-row">' +
          '<div class="field-box"><label>Agent #' + (idx + 1) + '</label><select data-mix-idx="' + idx + '" data-mix-field="agentId">' + opts + '</select></div>' +
          '<div class="field-box"><label>Conc (%)</label><input type="number" step="0.05" min="0.05" max="5" value="' + row.pct + '" data-mix-idx="' + idx + '" data-mix-field="pct" ' + (row.agentId === 'none' ? 'disabled' : '') + ' /></div>' +
          '<div class="field-box"><label>Volume (mL)</label><input type="number" step="1" min="0" max="200" value="' + row.ml + '" data-mix-idx="' + idx + '" data-mix-field="ml" ' + (row.agentId === 'none' ? 'disabled' : '') + ' /></div>' +
          '<div class="mixer-row-out">' + outHtml + '</div>' +
        '</div>'
      );
    }).join('');

    wrap.innerHTML = rowsHtml;

    var roundedTot = Math.round(totalPct);
    var fill = $('mixer-meter-fill');
    var pctEl = $('mixer-total-pct');
    var statusEl = $('mixer-status-badge');
    $('mixer-wt-note').textContent = 'Calculated on Dosing Weight (IBW/TBW min): ' + wt + ' kg · Additive toxicity assumes independent LAs combine linearly.';

    pctEl.textContent = roundedTot + '%';
    fill.style.width = Math.min(100, roundedTot) + '%';
    fill.classList.remove('warn', 'danger');

    pctEl.classList.remove('txt-ok', 'txt-warn', 'txt-danger');
    if (roundedTot >= 100) {
      fill.classList.add('danger');
      pctEl.classList.add('txt-danger');
      statusEl.className = 'badge badge-red';
      statusEl.textContent = 'TOXIC LIMIT EXCEEDED — HIGH LAST RISK!';
    } else if (roundedTot >= 70) {
      fill.classList.add('warn');
      pctEl.classList.add('txt-warn');
      statusEl.className = 'badge badge-amber';
      statusEl.textContent = 'APPROACHING MAX SAFE DOSE';
    } else {
      pctEl.classList.add('txt-ok');
      statusEl.className = 'badge badge-green';
      statusEl.textContent = 'WITHIN SAFE TOXICITY MARGIN';
    }
  }

  // ------------------------------------------------------------------------
  // TAB 4: PRINTABLE OT SYRINGE TRAY
  // ------------------------------------------------------------------------
  function addToTray(drugId, customDose, customConc) {
    var drug = getDrugById(drugId);
    if (!drug) return;
    if (drug.doseType === 'volatile') {
      showToast('Volatile gases are dialed on the vaporizer (not syringes)');
      return;
    }
    var existing = state.tray.find(function (t) { return t.drugId === drugId; });
    var defDose = customDose !== undefined ? customDose : ((drug.doseMin + drug.doseMax) / 2);
    var defConc = customConc !== undefined ? customConc : drug.defaultConc;
    if (existing) {
      existing.dosePerKg = defDose;
      existing.conc = defConc;
      showToast('Updated ' + drug.name + ' in OT Syringe Tray');
    } else {
      state.tray.push({ drugId: drugId, dosePerKg: defDose, conc: defConc });
      showToast('Added ' + drug.name + ' to OT Syringe Tray');
    }
    renderPatientMetrics();
    if (state.activeTab === 'formulary') renderFormulary();
    if (state.activeTab === 'tray') renderTray();
  }

  function renderTray() {
    var body = $('tray-table-body');
    var empty = $('tray-empty');
    var wrap = $('tray-table-wrap');
    if (!state.tray.length) {
      wrap.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    wrap.classList.remove('hidden');

    body.innerHTML = state.tray.map(function (item, idx) {
      var drug = getDrugById(item.drugId);
      if (!drug) return '';
      var calc = P.calculateDrugDose(drug, metrics, state.scalarOverride, item.dosePerKg, item.conc);
      var drawStr = calc.isInfusion
        ? (P.fmtNum(calc.mlHrSelected) + ' mL/hr')
        : (P.fmtNum(calc.volSelected) + ' mL');
      var doseStr = calc.isInfusion
        ? (P.fmtNum(calc.doseSelected) + ' ' + drug.doseUnit)
        : (P.fmtNum(calc.totalSelected) + ' ' + calc.totalUnit);
      return (
        '<tr>' +
          '<td><span class="tbl-iso-dot" style="background:' + escHtml(drug.isoColor) + ';"></span><strong>' + escHtml(drug.name) + '</strong></td>' +
          '<td class="mono">' + P.fmtNum(item.conc) + ' ' + escHtml(drug.concUnit) + '</td>' +
          '<td class="mono">' + P.fmtNum(item.dosePerKg) + ' ' + escHtml(drug.doseUnit) + '</td>' +
          '<td><span class="badge badge-blue">' + escHtml(calc.scalarUsed) + '</span></td>' +
          '<td class="mono txt-dose">' + escHtml(doseStr) + '</td>' +
          '<td class="mono txt-vol">' + escHtml(drawStr) + '</td>' +
          '<td class="no-print"><div style="display:flex;gap:4px;"><button type="button" class="btn btn-xs btn-primary" data-open-calc="' + escHtml(drug.id) + '">Edit</button><button type="button" class="btn btn-xs btn-ghost" data-del-tray="' + idx + '">&times;</button></div></td>' +
        '</tr>'
      );
    }).join('');
  }

  function copyTrayText() {
    if (!state.tray.length) { showToast('Tray is empty'); return; }
    var m = metrics;
    var lines = [
      'ENESTHESIA PHARMACALC — OT SYRINGE TRAY',
      'Patient: ' + (m.sex === 'female' ? 'Female' : 'Male') + ' ' + m.ageLabel + ' | TBW ' + m.tbw + ' kg | IBW ' + m.ibw + ' kg | LBW ' + m.lbw + ' kg | ABW ' + m.abw + ' kg',
      '------------------------------------------------------------'
    ];
    state.tray.forEach(function (item) {
      var drug = getDrugById(item.drugId);
      if (!drug) return;
      var calc = P.calculateDrugDose(drug, m, state.scalarOverride, item.dosePerKg, item.conc);
      var drawStr = calc.isInfusion ? (P.fmtNum(calc.mlHrSelected) + ' mL/hr') : (P.fmtNum(calc.volSelected) + ' mL');
      lines.push(drug.name + ': ' + P.fmtNum(calc.totalSelected) + ' ' + calc.totalUnit + ' -> ' + drawStr + ' (@ ' + item.conc + ' ' + drug.concUnit + ', ' + calc.scalarUsed + ')');
    });
    var txt = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { showToast('Syringe tray copied to clipboard'); });
    } else {
      showToast('Clipboard unavailable — use Print button');
    }
  }

  // ------------------------------------------------------------------------
  // INTERACTIVE SYRINGE / PUMP CALCULATOR & MONOGRAPH MODAL
  // ------------------------------------------------------------------------
  function openDrugModal(drugId) {
    var drug = getDrugById(drugId);
    if (!drug) return;
    state.modalDrugId = drug.id;

    var trayHit = state.tray.find(function (t) { return t.drugId === drug.id; });
    state.modalDose = trayHit ? trayHit.dosePerKg : ((drug.doseMin + drug.doseMax) / 2);
    state.modalConc = trayHit ? trayHit.conc : (drug.defaultConc || 1);

    $('calc-modal-title').textContent = drug.name;
    $('calc-modal-sub').textContent = drug.subClass + ' · ' + drug.route + ' · Onset ' + drug.onset + ' · Duration ' + drug.duration;

    var ctrlPanel = $('calc-controls-panel');
    if (drug.doseType === 'volatile') {
      ctrlPanel.classList.add('hidden');
      $('btn-modal-add-tray').classList.add('hidden');
    } else {
      ctrlPanel.classList.remove('hidden');
      $('btn-modal-add-tray').classList.remove('hidden');

      var sMin = Math.max(0.001, drug.doseMin * 0.25);
      var sMax = Math.max(drug.doseMax * 2, drug.doseMin * 2);
      var sStep = sMax <= 0.1 ? 0.002 : (sMax <= 1 ? 0.01 : (sMax <= 10 ? 0.1 : (sMax <= 100 ? 0.5 : 5)));

      $('lbl-modal-dose-unit').textContent = 'Target Dose (' + drug.doseUnit + ')';
      $('rng-modal-dose').min = String(sMin);
      $('rng-modal-dose').max = String(sMax);
      $('rng-modal-dose').step = String(sStep);
      $('rng-modal-dose').value = String(state.modalDose);
      $('inp-modal-dose').value = String(state.modalDose);
      $('inp-modal-dose').step = String(sStep);

      $('lbl-modal-conc-unit').textContent = 'Syringe / Bag Conc (' + drug.concUnit + ')';
      $('inp-modal-conc').value = String(state.modalConc);
    }

    $('modal-side-effects').innerHTML = drug.sideEffects.map(function (x) { return '<li>' + escHtml(x) + '</li>'; }).join('');
    $('modal-toxicity').innerHTML = drug.toxicitySigns.map(function (x) { return '<li>' + escHtml(x) + '</li>'; }).join('');
    $('modal-pearls').textContent = drug.pearls || '—';

    var rBox = $('modal-rescue-box');
    var jumpBtn = drug.rescue.drugId
      ? ('<div style="margin-top:8px;"><button type="button" class="btn btn-xs btn-danger" data-open-calc="' + escHtml(drug.rescue.drugId) + '">Open Antidote: ' + escHtml(getDrugById(drug.rescue.drugId).name) + ' &rarr;</button></div>')
      : '';
    rBox.innerHTML = '<strong>' + escHtml(drug.rescue.name) + '</strong><p class="modal-rescue-note">' + escHtml(drug.rescue.note) + '</p>' + jumpBtn;

    updateModalCalculation();
    $('calc-modal').classList.remove('hidden');
  }

  function updateModalCalculation() {
    var drug = getDrugById(state.modalDrugId);
    if (!drug) return;
    var calc = P.calculateDrugDose(drug, metrics, state.scalarOverride, state.modalDose, state.modalConc);

    if (calc.isVolatile) {
      $('modal-stat-1-lbl').textContent = 'Age-Adjusted 1.0 MAC';
      $('modal-stat-1-val').textContent = P.fmtNum(calc.mac1) + '%';
      $('modal-stat-2-lbl').textContent = 'MAC-Awake (0.33 MAC)';
      $('modal-stat-2-val').textContent = P.fmtNum(calc.macAwake) + '%';
      $('modal-stat-3-lbl').textContent = 'MAC-BAR (1.5 MAC)';
      $('modal-stat-3-val').textContent = P.fmtNum(calc.macBar) + '%';
    } else if (calc.isInfusion) {
      $('modal-stat-1-lbl').textContent = 'Pump Rate';
      $('modal-stat-1-val').textContent = P.fmtNum(calc.mlHrSelected) + ' mL/hr';
      $('modal-stat-2-lbl').textContent = 'Drug Delivery Rate';
      $('modal-stat-2-val').textContent = P.fmtNum(calc.totalSelected) + ' ' + calc.totalUnit;
      $('modal-stat-3-lbl').textContent = 'Scalar Used';
      $('modal-stat-3-val').textContent = calc.scalarUsed + (calc.scalarUsed === 'FIXED' ? '' : (' · ' + calc.weightUsed + ' kg'));
    } else {
      $('modal-stat-1-lbl').textContent = 'Calculated Dose' + (calc.capped ? ' (CAPPED)' : '');
      $('modal-stat-1-val').textContent = P.fmtNum(calc.totalSelected) + ' ' + calc.totalUnit;
      $('modal-stat-2-lbl').textContent = 'Draw-Up Volume';
      $('modal-stat-2-val').textContent = P.fmtNum(calc.volSelected) + ' mL';
      $('modal-stat-3-lbl').textContent = 'Scalar Used';
      $('modal-stat-3-val').textContent = calc.scalarUsed + (calc.scalarUsed === 'FIXED' ? '' : (' · ' + calc.weightUsed + ' kg'));
    }

    var warnEl = $('modal-warn-banner');
    var notes = [];
    if (calc.capped) notes.push('Capped at clinical max single dose (' + P.fmtNum(calc.maxCap) + ' ' + drug.baseUnit + ').');
    if (calc.elderlyNote) notes.push(calc.elderlyNote);
    if (notes.length) {
      warnEl.textContent = notes.join(' · ');
      warnEl.classList.remove('hidden');
    } else {
      warnEl.classList.add('hidden');
    }
  }

  function closeModal() {
    $('calc-modal').classList.add('hidden');
    state.modalDrugId = null;
  }

  // ------------------------------------------------------------------------
  // EVENT BINDINGS
  // ------------------------------------------------------------------------
  function bindEvents() {
    // Patient Preset Chips
    $('patient-presets').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.preset-chip');
      if (!btn) return;
      var pr = P.PATIENT_PRESETS.find(function (x) { return x.id === btn.dataset.preset; });
      if (!pr) return;
      state.presetId = pr.id;
      state.patient = { age: pr.age, ageUnit: pr.ageUnit, sex: pr.sex, height: pr.height, weight: pr.weight };
      syncPatientInputsFromState();
      recomputeAll();
      showToast('Loaded Preset: ' + pr.label);
    });

    // Patient Inputs
    function onPatientInput() {
      state.presetId = null;
      state.patient.age = Math.max(0.1, parseFloat($('inp-age').value) || 0.1);
      state.patient.ageUnit = $('sel-age-unit').value;
      state.patient.sex = $('sel-sex').value;
      state.patient.height = Math.max(42, parseFloat($('inp-height').value) || 170);
      state.patient.weight = Math.max(1.5, parseFloat($('inp-weight').value) || 70);
      state.scalarOverride = $('sel-scalar').value;
      renderPresets();
      recomputeAll();
    }
    ['inp-age', 'sel-age-unit', 'sel-sex', 'inp-height', 'inp-weight', 'sel-scalar'].forEach(function (id) {
      $(id).addEventListener('input', onPatientInput);
      $(id).addEventListener('change', onPatientInput);
    });

    // Toggle Patient Details Compact Mode
    $('btn-toggle-patient').addEventListener('click', function () {
      state.patientCompact = !state.patientCompact;
      $('patient-collapsible').classList.toggle('hidden', state.patientCompact);
      $('btn-toggle-patient').textContent = state.patientCompact ? 'Expand Patient' : 'Compact';
    });

    // Light / Dark Theme Switch
    var themeWrap = $('theme-switch');
    if (themeWrap) {
      themeWrap.addEventListener('click', function (ev) {
        var btn = ev.target.closest('.theme-opt');
        if (!btn) return;
        applyTheme(btn.dataset.themeOpt, true);
      });
    }

    // Header Shortcut Buttons
    $('btn-header-rescue').addEventListener('click', function () { setActiveTab('rescue'); });
    $('btn-header-tray').addEventListener('click', function () { setActiveTab('tray'); });

    // Main Workspace Tabs
    $('main-tabs').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.mtab-btn');
      if (!btn) return;
      setActiveTab(btn.dataset.tab);
    });

    // Formulary Search & Clear
    $('inp-search').addEventListener('input', function (e) {
      state.searchQuery = e.target.value;
      renderCategoryPills();
      renderFormulary();
    });
    $('btn-clear-search').addEventListener('click', function () {
      state.searchQuery = '';
      $('inp-search').value = '';
      renderCategoryPills();
      renderFormulary();
      $('inp-search').focus();
    });
    $('btn-reset-filters').addEventListener('click', function () {
      state.searchQuery = '';
      state.activeCategory = 'all';
      $('inp-search').value = '';
      renderCategoryPills();
      renderFormulary();
    });

    // Wrapped Category Pills Selection
    $('category-pills').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cat-pill');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      renderCategoryPills();
      renderFormulary();
    });

    // Card vs Table View Switch
    $('view-toggle').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.viewMode = btn.dataset.view;
      document.querySelectorAll('#view-toggle .seg-btn').forEach(function (b) {
        b.classList.toggle('active', b.dataset.view === state.viewMode);
      });
      renderFormulary();
    });

    // Global Event Delegation for Opening Drug Calculators & Adding/Deleting Tray Items
    document.addEventListener('click', function (ev) {
      var openBtn = ev.target.closest('[data-open-calc]');
      if (openBtn) {
        openDrugModal(openBtn.dataset.openCalc);
        return;
      }
      var trayBtn = ev.target.closest('[data-quick-tray]');
      if (trayBtn) {
        addToTray(trayBtn.dataset.quickTray);
        return;
      }
      var delBtn = ev.target.closest('[data-del-tray]');
      if (delBtn) {
        state.tray.splice(Number(delBtn.dataset.delTray), 1);
        renderPatientMetrics();
        renderTray();
      }
    });

    // LA Mixer Controls
    $('la-mixer-rows').addEventListener('change', function (ev) {
      var el = ev.target;
      if (!el.dataset.mixField) return;
      var idx = Number(el.dataset.mixIdx);
      var field = el.dataset.mixField;
      if (field === 'agentId') {
        state.mixerRows[idx].agentId = el.value;
        var ag = P.LA_MIXER_AGENTS.find(function (x) { return x.id === el.value; });
        if (ag) state.mixerRows[idx].pct = ag.defaultPct;
        if (el.value === 'none') state.mixerRows[idx].ml = 0;
        renderLaMixer();
      } else {
        state.mixerRows[idx][field] = Math.max(0, parseFloat(el.value) || 0);
        renderLaMixer();
      }
    });
    $('la-mixer-rows').addEventListener('input', function (ev) {
      var el = ev.target;
      if (el.dataset.mixField === 'pct' || el.dataset.mixField === 'ml') {
        var idx = Number(el.dataset.mixIdx);
        state.mixerRows[idx][el.dataset.mixField] = Math.max(0, parseFloat(el.value) || 0);
        // Update live meter & output without rebuilding inputs while typing
        updateLaMixerOutputsOnly();
      }
    });
    $('btn-mixer-reset').addEventListener('click', function () {
      state.mixerRows = [
        { agentId: 'bupi_p', pct: 0.5, ml: 20 },
        { agentId: 'lido_e', pct: 2.0, ml: 10 },
        { agentId: 'none',   pct: 0.5, ml: 0 }
      ];
      renderLaMixer();
    });
    $('btn-mixer-open-last').addEventListener('click', function () { setActiveTab('rescue'); });

    // Syringe Tray Buttons
    $('btn-tray-load-adult').addEventListener('click', function () {
      state.tray = JSON.parse(JSON.stringify(P.TRAY_PRESETS.adult_ga));
      renderPatientMetrics();
      renderTray();
      showToast('Loaded Standard Adult GA Syringe Tray');
    });
    $('btn-tray-load-paed').addEventListener('click', function () {
      state.tray = JSON.parse(JSON.stringify(P.TRAY_PRESETS.paed_ga));
      renderPatientMetrics();
      renderTray();
      showToast('Loaded Paediatric GA Syringe Tray');
    });
    $('btn-tray-copy').addEventListener('click', copyTrayText);
    $('btn-tray-print').addEventListener('click', function () { window.print(); });
    $('btn-tray-clear').addEventListener('click', function () {
      state.tray = [];
      renderPatientMetrics();
      renderTray();
      showToast('Syringe tray cleared');
    });

    // Calculator Modal Controls
    $('btn-calc-close').addEventListener('click', closeModal);
    $('calc-modal').addEventListener('click', function (ev) {
      if (ev.target === $('calc-modal')) closeModal();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.modalDrugId) closeModal();
    });
    $('rng-modal-dose').addEventListener('input', function (e) {
      state.modalDose = parseFloat(e.target.value) || 0;
      $('inp-modal-dose').value = String(state.modalDose);
      updateModalCalculation();
    });
    $('inp-modal-dose').addEventListener('input', function (e) {
      state.modalDose = Math.max(0, parseFloat(e.target.value) || 0);
      $('rng-modal-dose').value = String(state.modalDose);
      updateModalCalculation();
    });
    $('inp-modal-conc').addEventListener('input', function (e) {
      var c = parseFloat(e.target.value);
      if (c > 0) {
        state.modalConc = c;
        updateModalCalculation();
      }
    });
    $('btn-modal-add-tray').addEventListener('click', function () {
      if (state.modalDrugId) addToTray(state.modalDrugId, state.modalDose, state.modalConc);
    });
  }

  function updateLaMixerOutputsOnly() {
    var wt = Math.min(metrics.tbw, metrics.ibw);
    var totalPct = 0;
    var outEls = document.querySelectorAll('#la-mixer-rows .mixer-row-out');
    state.mixerRows.forEach(function (row, idx) {
      var ag = P.LA_MIXER_AGENTS.find(function (x) { return x.id === row.agentId; });
      var outEl = outEls[idx];
      if (!outEl) return;
      if (ag && row.ml > 0 && row.pct > 0) {
        var mgGiven = row.pct * 10 * row.ml;
        var maxAllowed = Math.min(ag.maxAbs, ag.maxMgKg * wt);
        var pctOfMax = maxAllowed > 0 ? (mgGiven / maxAllowed) * 100 : 0;
        totalPct += pctOfMax;
        var cls = pctOfMax >= 100 ? 'txt-danger' : (pctOfMax >= 70 ? 'txt-warn' : 'txt-ok');
        outEl.innerHTML = '<div><strong>' + P.fmtNum(mgGiven) + ' mg</strong> / ' + P.fmtNum(maxAllowed) + ' mg max</div><div class="' + cls + '">' + P.fmtNum(pctOfMax) + '% of safe limit</div>';
      } else if (ag) {
        var maxAl = Math.min(ag.maxAbs, ag.maxMgKg * wt);
        outEl.innerHTML = '<div style="color:var(--text-muted);">Max: ' + P.fmtNum(maxAl) + ' mg</div>';
      }
    });
    var roundedTot = Math.round(totalPct);
    var fill = $('mixer-meter-fill');
    var pctEl = $('mixer-total-pct');
    var statusEl = $('mixer-status-badge');
    pctEl.textContent = roundedTot + '%';
    fill.style.width = Math.min(100, roundedTot) + '%';
    fill.classList.remove('warn', 'danger');
    pctEl.classList.remove('txt-ok', 'txt-warn', 'txt-danger');
    if (roundedTot >= 100) {
      fill.classList.add('danger'); pctEl.classList.add('txt-danger');
      statusEl.className = 'badge badge-red'; statusEl.textContent = 'TOXIC LIMIT EXCEEDED — HIGH LAST RISK!';
    } else if (roundedTot >= 70) {
      fill.classList.add('warn'); pctEl.classList.add('txt-warn');
      statusEl.className = 'badge badge-amber'; statusEl.textContent = 'APPROACHING MAX SAFE DOSE';
    } else {
      pctEl.classList.add('txt-ok');
      statusEl.className = 'badge badge-green'; statusEl.textContent = 'WITHIN SAFE TOXICITY MARGIN';
    }
  }

  // ------------------------------------------------------------------------
  // BOOTSTRAP
  // ------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    loadSharedPatient();
    // Pre-populate Adult GA Tray so users see a live ready-to-print tray immediately
    state.tray = JSON.parse(JSON.stringify(P.TRAY_PRESETS.adult_ga));
    syncPatientInputsFromState();
    bindEvents();
    recomputeAll();
  });
})(window.PharmaCalc);
