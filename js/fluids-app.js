/* ==========================================================================
   Enesthesia PharmaCalc & FluidCalc v2.0 — Perioperative Fluid Therapy App
   Shares Patient Profile & Light/Dark Theme seamlessly with index.html
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  var THEME_LS_KEY = 'enesthesia_pharmacalc_theme_v1';
  var PATIENT_LS_KEY = 'enesthesia_pharmacalc_patient_v1';

  var state = {
    patient: { age: 40, ageUnit: 'yr', sex: 'male', height: 172, weight: 70 },
    presetId: 'adult_std',
    patientCompact: false,
    activeTab: 'scenarios', // 'scenarios' | 'formulary' | 'specialized' | 'balance'

    // Tab 1: Scenarios & Live OT Calculator
    ageFilter: 'all',
    selectedScenarioId: 'liver_transplant',
    otCalc: {
      fluidId: 'plasmalyte',
      fastingHrs: 2,
      traumaRate: 5,
      eblMl: 1200,
      ascitesMlHr: 300,
      uopMlHr: 50,
      durationHrs: 6,
      startHb: 11.5,
      targetHb: 8.0
    },

    // Tab 2: Fluid Formulary
    fluidCategory: 'all',
    fluidSearch: '',
    fluidView: 'cards', // 'cards' | 'table'

    // Tab 3: Specialized Calculators (MABL, Burns, Na+ Correction)
    mabl: { startHb: 12.0, targetHb: 8.0, eblMl: 800 },
    burns: { tbsa: 30, formula: 4, hrsElapsed: 1 },
    sodium: { curNa: 118, targetNa: 126 },

    // Tab 4: Running Case Fluid Balance Sheet
    balanceLog: [],

    // Modal state
    modalFluidId: null,
    modalVolMl: 500,
    modalDurationMin: 60
  };

  var metrics = P.computePatientMetrics(state.patient);

  function $(id) { return document.getElementById(id); }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtTime() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.add('hidden'); }, 2400);
  }

  function getFluidById(id) {
    return P.FLUIDS.find(function (f) { return f.id === id; }) || P.FLUIDS[0];
  }

  // ------------------------------------------------------------------------
  // SHARED THEME & SHARED PATIENT PERSISTENCE (Syncs with index.html!)
  // ------------------------------------------------------------------------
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

  // ------------------------------------------------------------------------
  // PATIENT PANEL & SCALAR ENGINE
  // ------------------------------------------------------------------------
  function recomputeAll() {
    metrics = P.computePatientMetrics(state.patient);
    saveSharedPatient();
    renderPatientMetrics();
    renderActiveTab();
    if (state.modalFluidId) updateFluidModalStats();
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

  function syncPatientInputs() {
    $('inp-age').value = String(state.patient.age);
    $('sel-age-unit').value = state.patient.ageUnit;
    $('sel-sex').value = state.patient.sex;
    $('inp-height').value = String(state.patient.height);
    $('inp-weight').value = String(state.patient.weight);
    renderPresets();
  }

  function renderPatientMetrics() {
    var m = metrics;
    var summary = (m.sex === 'female' ? 'Female' : 'Male') + ' · ' + m.ageLabel + ' · ' + m.tbw + ' kg · ' + m.heightCm + ' cm · BMI ' + m.bmi;
    $('patient-summary-badge').textContent = summary;
    if ($('print-fluid-patient')) {
      $('print-fluid-patient').textContent = 'Patient: ' + summary + ' | EBV ' + m.ebvMl + ' mL | 4-2-1 Maint ' + m.maintMlHr + ' mL/hr | IBW ' + m.ibw + ' kg | ABW ' + m.abw + ' kg';
    }

    var fluidWt = (!m.isPaed && m.bmi >= 35) ? m.abw : m.tbw;
    var minUop = Math.round((m.isPaed ? 1.0 : 0.5) * fluidWt);
    var tiles = [
      { k: 'TBW (Actual)', v: m.tbw + ' kg', s: 'Boluses · Burns · EBV', cls: 'scalar-tile highlight' },
      { k: '4-2-1 Basal Maint.', v: m.maintMlHr + ' mL/hr', s: 'Holliday-Segar Rule', cls: 'scalar-tile highlight' },
      { k: 'Est. Blood Vol (EBV)', v: m.ebvMl + ' mL', s: m.ebvPerKg + ' mL/kg', cls: 'scalar-tile' },
      { k: 'Target Min UOP', v: '≥ ' + minUop + ' mL/hr', s: m.isPaed ? '1.0 mL/kg/hr (Paed)' : '0.5 mL/kg/hr (Adult)', cls: 'scalar-tile' },
      { k: 'IBW / ABW', v: m.ibw + ' / ' + m.abw + ' kg', s: 'Obesity Cap Reference', cls: 'scalar-tile' },
      { k: 'BMI', v: m.bmi + ' kg/m²', s: m.bmiClass, cls: m.isObese ? 'scalar-tile warn' : 'scalar-tile' },
      { k: 'BSA (Mosteller)', v: m.bsa + ' m²', s: 'Body Surface Area', cls: 'scalar-tile' },
      { k: '10 mL/kg Bolus', v: Math.round(m.tbw * 10) + ' mL', s: '20 mL/kg = ' + Math.round(m.tbw * 20) + ' mL', cls: 'scalar-tile' }
    ];

    $('scalars-grid').innerHTML = tiles.map(function (t) {
      return '<div class="' + t.cls + '"><span class="st-k">' + escHtml(t.k) + '</span><strong class="st-v">' + escHtml(t.v) + '</strong><span class="st-s">' + escHtml(t.s) + '</span></div>';
    }).join('');

    var paedBar = $('paed-airway-bar');
    if (m.airway) {
      paedBar.classList.remove('hidden');
      paedBar.innerHTML =
        '<span><strong>PAEDIATRIC FLUID &amp; AIRWAY (' + escHtml(m.ageLabel) + ' · ' + m.tbw + ' kg):</strong></span>' +
        '<span>4-2-1 Basal: <strong>' + m.maintMlHr + ' mL/hr</strong> (1% Dex ISO)</span>' +
        '<span>10 mL/kg Bolus: <strong>' + Math.round(m.tbw * 10) + ' mL</strong></span>' +
        '<span>PRBC (10–15 mL/kg): <strong>' + Math.round(m.tbw * 10) + '–' + Math.round(m.tbw * 15) + ' mL</strong></span>' +
        '<span>Cuffed ETT: <strong>' + m.airway.cuffed + ' mm</strong></span>';
    } else {
      paedBar.classList.add('hidden');
    }

    if ($('bal-count-pill')) $('bal-count-pill').textContent = String(state.balanceLog.length);
  }

  // ------------------------------------------------------------------------
  // TAB ROUTING
  // ------------------------------------------------------------------------
  function setActiveTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll('#fluid-main-tabs .mtab-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    ['scenarios', 'formulary', 'specialized', 'balance'].forEach(function (t) {
      var el = $('ftab-' + t);
      if (el) el.classList.toggle('hidden', t !== tabId);
    });
    renderActiveTab();
  }

  function renderActiveTab() {
    if (state.activeTab === 'scenarios') {
      renderScenariosTab();
    } else if (state.activeTab === 'formulary') {
      renderFluidCategories();
      renderFluidFormulary();
    } else if (state.activeTab === 'specialized') {
      renderSpecializedCalcs();
    } else if (state.activeTab === 'balance') {
      renderBalanceSheet();
    }
  }

  // ------------------------------------------------------------------------
  // TAB 1: AGE & SURGERY SCENARIOS + INTERACTIVE OT FLUID CALCULATOR + SID SIM
  // ------------------------------------------------------------------------
  function renderScenariosTab() {
    var allScenarios = P.buildFluidScenarios(metrics);

    // 1. Render Age Group Filter Pills (wrapped, zero clipping)
    var counts = { all: allScenarios.length };
    allScenarios.forEach(function (s) { counts[s.ageGroup] = (counts[s.ageGroup] || 0) + 1; });

    var pillWrap = $('scenario-age-pills');
    pillWrap.innerHTML = '';
    P.SCENARIO_AGE_GROUPS.forEach(function (g) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill' + (state.ageFilter === g.id ? ' active' : '');
      btn.dataset.agegrp = g.id;
      btn.innerHTML =
        '<span class="cat-dot" style="background:' + g.color + ';"></span>' +
        '<span>' + escHtml(g.label) + '</span>' +
        '<span class="cat-cnt">(' + (counts[g.id] || 0) + ')</span>';
      pillWrap.appendChild(btn);
    });

    // 2. Render Scenario Cards Grid
    var visible = state.ageFilter === 'all'
      ? allScenarios
      : allScenarios.filter(function (s) { return s.ageGroup === state.ageFilter; });

    if (!visible.some(function (s) { return s.id === state.selectedScenarioId; }) && visible.length) {
      state.selectedScenarioId = visible[0].id;
    }

    $('scenario-picker-grid').innerHTML = visible.map(function (sc) {
      var active = sc.id === state.selectedScenarioId;
      return (
        '<button type="button" class="sc-pick-card sev-' + escHtml(sc.severity) + (active ? ' active' : '') + '" data-scid="' + escHtml(sc.id) + '">' +
          '<div class="sc-pick-top">' +
            '<span class="badge badge-blue">' + escHtml(sc.ageBadge) + '</span>' +
          '</div>' +
          '<div class="sc-pick-title">' + escHtml(sc.title) + '</div>' +
          '<div class="sc-pick-sub">' + escHtml(sc.subtitle) + '</div>' +
        '</button>'
      );
    }).join('');

    // 3. Render Selected Scenario Full Phase-by-Phase Protocol
    var sel = allScenarios.find(function (s) { return s.id === state.selectedScenarioId; }) || allScenarios[0];
    if (sel) {
      renderSelectedScenarioProtocol(sel);
    }

    // 4. Render Live OT Fluid Calculator & SID Impact Simulator
    renderOtCalculatorOutputs();
  }

  function renderSelectedScenarioProtocol(sc) {
    var box = $('selected-protocol-panel');
    box.className = 'protocol-panel sev-' + sc.severity;

    var phasesHtml = sc.phases.map(function (ph) {
      return (
        '<div class="phase-card">' +
          '<div class="phase-name">' + escHtml(ph.name) + '</div>' +
          '<div class="phase-rate">' + escHtml(ph.rate) + '</div>' +
          '<div class="phase-detail">' + escHtml(ph.detail) + '</div>' +
        '</div>'
      );
    }).join('');

    box.innerHTML =
      '<div class="protocol-head">' +
        '<div>' +
          '<span class="badge badge-blue" style="margin-bottom:5px;">' + escHtml(sc.ageBadge) + ' · Calculated for ' + metrics.tbw + ' kg (' + escHtml(metrics.ageLabel) + ')</span>' +
          '<h3>' + escHtml(sc.title) + '</h3>' +
          '<div class="protocol-sub">' + escHtml(sc.subtitle) + '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-xs btn-ghost" id="btn-apply-sc-patient" title="Load typical age/weight for this scenario">Load Typical Patient</button>' +
      '</div>' +
      '<div class="targets-strip">TARGETS: ' + escHtml(sc.targets) + '</div>' +
      '<div class="fluid-choice-row">' +
        '<div class="choice-box good"><h4>Preferred Fluids</h4><ul>' + sc.primaryFluids.map(function (x) { return '<li>' + escHtml(x) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="choice-box avoid"><h4>Fluids to Avoid</h4><ul>' + sc.avoidFluids.map(function (x) { return '<li>' + escHtml(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="phase-list">' + phasesHtml + '</div>' +
      '<div class="calc-detail-section" style="margin-bottom:0;"><h4>Clinical Pearls</h4><p class="txt-muted">' + escHtml(sc.pearls) + '</p></div>';

    var applyBtn = $('btn-apply-sc-patient');
    if (applyBtn && sc.recommendedPatient) {
      applyBtn.addEventListener('click', function () {
        state.presetId = null;
        state.patient = Object.assign({}, sc.recommendedPatient);
        syncPatientInputs();
        recomputeAll();
        showToast('Applied typical patient for ' + sc.title);
      });
    }
  }

  function syncOtCalcInputsFromState() {
    var c = state.otCalc;
    $('sel-ot-fluid').value = c.fluidId;
    $('inp-ot-fast').value = String(c.fastingHrs);
    $('inp-ot-trauma').value = String(c.traumaRate);
    $('inp-ot-ebl').value = String(c.eblMl);
    $('inp-ot-ascites').value = String(c.ascitesMlHr);
    $('inp-ot-dur').value = String(c.durationHrs);
  }

  function renderOtCalculatorOutputs() {
    var m = metrics;
    var c = state.otCalc;
    var fluidWt = (!m.isPaed && m.bmi >= 35) ? m.abw : m.tbw;
    var fluid = getFluidById(c.fluidId);

    var maintHr = m.maintMlHr;
    // Modern ERAS note: fasting <= 2 hrs with clear fluids = 0 deficit; otherwise compute deficit
    var fastDeficitTotal = c.fastingHrs <= 2 ? 0 : Math.round(maintHr * (c.fastingHrs - 2));
    var surgLossHr = Math.round(fluidWt * c.traumaRate);
    var ongoingExtraHr = Math.round(c.ascitesMlHr || 0);

    var hr1 = Math.round(maintHr + surgLossHr + ongoingExtraHr + fastDeficitTotal * 0.5);
    var hr2 = Math.round(maintHr + surgLossHr + ongoingExtraHr + fastDeficitTotal * 0.25);
    var hr3 = Math.round(maintHr + surgLossHr + ongoingExtraHr + fastDeficitTotal * 0.25);
    var hr4 = Math.round(maintHr + surgLossHr + ongoingExtraHr);

    function gttText(mlHr) {
      var macro20 = Math.round((mlHr * 20) / 60);
      var micro60 = Math.round(mlHr);
      return m.isPaed ? (micro60 + ' µgtt/m') : (macro20 + ' gtt/m');
    }

    $('hour-schedule-grid').innerHTML =
      '<div class="hour-tile primary"><span>Hour 1</span><strong>' + hr1 + ' mL/hr</strong><small>' + gttText(hr1) + '</small></div>' +
      '<div class="hour-tile"><span>Hour 2</span><strong>' + hr2 + ' mL/hr</strong><small>' + gttText(hr2) + '</small></div>' +
      '<div class="hour-tile"><span>Hour 3</span><strong>' + hr3 + ' mL/hr</strong><small>' + gttText(hr3) + '</small></div>' +
      '<div class="hour-tile"><span>Hour 4+</span><strong>' + hr4 + ' mL/hr</strong><small>' + gttText(hr4) + '</small></div>';

    // Cumulative case volume + Blood loss guidance
    var dur = Math.max(0.5, Number(c.durationHrs) || 2);
    var basalTotal = Math.round(maintHr * dur + surgLossHr * dur + ongoingExtraHr * dur + fastDeficitTotal);
    var ebl = Math.max(0, Number(c.eblMl) || 0);
    var mablDefault = Math.round(m.ebvMl * ((c.startHb - c.targetHb) / Math.max(1, c.startHb)));
    var crystalloidEbl = Math.round(ebl * 3);
    var colloidEbl = Math.round(ebl * 1);
    var totalPredictedL = (basalTotal + Math.min(ebl, mablDefault) * 2.5) / 1000;

    $('ot-calc-breakdown').innerHTML =
      '<div><strong>4-2-1 Basal:</strong> ' + maintHr + ' mL/hr · <strong>Fasting Deficit (' + c.fastingHrs + 'h):</strong> ' + fastDeficitTotal + ' mL' + (c.fastingHrs <= 2 ? ' (ERAS clear fluid — 0 deficit)' : ' (50/25/25%)') + '</div>' +
      '<div><strong>Surgical Trauma Loss:</strong> ' + surgLossHr + ' mL/hr (' + c.traumaRate + ' mL/kg/hr)' + (ongoingExtraHr > 0 ? (' + <strong>Ascites/Drain:</strong> ' + ongoingExtraHr + ' mL/hr') : '') + '</div>' +
      '<div><strong>EBL Replacement (' + ebl + ' mL):</strong> ' + crystalloidEbl + ' mL Crystalloid (3:1) OR ' + colloidEbl + ' mL Albumin/Blood (1:1) · <strong>Est. MABL (Hb ' + c.startHb + '→' + c.targetHb + '):</strong> ' + mablDefault + ' mL</div>';

    // Blood trigger alert
    var eblWarn = $('ot-ebl-alert');
    if (ebl > 0 && ebl >= mablDefault) {
      eblWarn.className = 'sim-alert danger';
      eblWarn.textContent = 'TRANSFUSION TRIGGER REACHED: EBL (' + ebl + ' mL) ≥ MABL (' + mablDefault + ' mL, ' + Math.round((ebl / m.ebvMl) * 100) + '% EBV)! Replace further losses 1:1 with warmed PRBC (' + (m.isPaed ? (Math.round(m.tbw * 10) + '–' + Math.round(m.tbw * 15) + ' mL') : (Math.max(1, Math.ceil((ebl - mablDefault) / 300)) + '–' + Math.max(2, Math.ceil(ebl / 300)) + ' units')) + ') & check iCa²⁺ / fibrinogen!';
      eblWarn.classList.remove('hidden');
    } else if (ebl > mablDefault * 0.65) {
      eblWarn.className = 'sim-alert warn';
      eblWarn.textContent = 'APPROACHING MABL (' + Math.round((ebl / Math.max(1, mablDefault)) * 100) + '% of MABL): Crossmatch PRBCs, check Hb/lactate & consider Albumin 5% or Plasma-Lyte.';
      eblWarn.classList.remove('hidden');
    } else {
      eblWarn.classList.add('hidden');
    }

    // Novel Feature: Live Electrolyte & Strong Ion Difference (SID) Impact Simulator!
    var volL = Math.max(0.25, Math.round(totalPredictedL * 10) / 10);
    var naLoad = Math.round(fluid.na * volL);
    var clLoad = Math.round(fluid.cl * volL);
    var kLoad = P.fmtNum(fluid.k * volL);
    var glcLoad = Math.round(fluid.glucoseG * volL);

    $('sid-fluid-badge').textContent = fluid.name + ' · Est. ' + volL.toFixed(1) + ' L';
    $('sid-electrolyte-grid').innerHTML =
      '<div class="el-cell"><span>Na⁺ Load</span><strong>' + naLoad + ' mEq</strong></div>' +
      '<div class="el-cell"><span>Cl⁻ Load</span><strong>' + clLoad + ' mEq</strong></div>' +
      '<div class="el-cell"><span>K⁺ Load</span><strong>' + kLoad + ' mEq</strong></div>' +
      '<div class="el-cell"><span>Fluid SID / Osm</span><strong>' + fluid.sid + ' / ' + fluid.osm + '</strong></div>';

    var alerts = [];
    if (fluid.cl >= 150 && volL >= 1.5) {
      alerts.push({ cls: 'danger', txt: 'HYPERCHLORAEMIC ACIDOSIS RISK: ' + clLoad + ' mEq Cl⁻ (SID = 0) reduces plasma SID, risking NAGMA, renal vasoconstriction & paradoxical ↑K⁺. Switch to Sterofundin ISO or Plasma-Lyte!' });
    } else if (fluid.sid >= 28 && fluid.cl <= 130) {
      alerts.push({ cls: 'ok', txt: 'ACID-BASE BALANCED (SID ' + fluid.sid + ' mEq/L): Preserves strong ion difference & renal perfusion across ' + volL.toFixed(1) + ' L.' });
    }

    if (fluid.osm < 280 && fluid.na < 135 && fluid.na > 0) {
      alerts.push({ cls: 'warn', txt: 'MILDLY HYPOTONIC (' + fluid.osm + ' mOsm/L, Na ' + fluid.na + '): Avoid in Neurosurgery / TBI / Raised ICP (use Sterofundin ISO 309 mOsm/L instead).' });
    } else if (fluid.na < 80 && fluid.osm > 0 && fluid.category !== 'blood') {
      alerts.push({ cls: 'danger', txt: 'HYPOTONIC IN VIVO (Na ' + fluid.na + ' mEq/L): NEVER use for OT resuscitation or routine maintenance — acute fatal hyponatraemia & cerebral oedema risk!' });
    }

    if (!fluid.bloodCompat && ebl >= mablDefault && ebl > 0) {
      alerts.push({ cls: 'warn', txt: 'BLOOD-LINE CHECK: ' + fluid.name + ' contains Ca²⁺ (' + fluid.ca + ' mEq/L) or glucose — use a separate line or switch to Plasma-Lyte / 0.9% NS when infusing citrated PRBCs!' });
    } else if (fluid.bloodCompat) {
      alerts.push({ cls: 'ok', txt: 'PRBC Y-SITE COMPATIBLE: Calcium-free & isotonic — safe to co-infuse with packed red blood cells.' });
    }

    if (state.selectedScenarioId === 'liver_transplant' && fluid.id === 'ringers_lactate') {
      alerts.push({ cls: 'danger', txt: 'LIVER TRANSPLANT WARNING: Avoid Ringer’s Lactate — impaired hepatic lactate clearance! Select Plasma-Lyte A or Sterofundin ISO.' });
    }
    if (glcLoad > 0 && volL > 1.0 && fluid.glucoseG >= 50) {
      alerts.push({ cls: 'warn', txt: 'HIGH GLUCOSE LOAD (' + glcLoad + ' g): Do not bolus 5% Dextrose solutions rapidly — causes severe hyperglycaemia & osmotic diuresis.' });
    }

    $('sid-alerts-list').innerHTML = alerts.map(function (a) {
      return '<div class="sim-alert ' + a.cls + '">' + escHtml(a.txt) + '</div>';
    }).join('');
  }

  // ------------------------------------------------------------------------
  // TAB 2: COMPLETE IV FLUIDS FORMULARY (26 FLUIDS — CARDS & ELECTROLYTE TABLE)
  // ------------------------------------------------------------------------
  function getFilteredFluids() {
    var q = (state.fluidSearch || '').trim().toLowerCase();
    return P.FLUIDS.filter(function (f) {
      if (state.fluidCategory !== 'all' && f.category !== state.fluidCategory) return false;
      if (!q) return true;
      var hay = [
        f.name, f.subClass, f.tonicity, f.buffer, f.pearls,
        f.indications.join(' '), f.contraindications.join(' '), f.sideEffects.join(' ')
      ].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderFluidCategories() {
    var wrap = $('fluid-category-pills');
    var q = (state.fluidSearch || '').trim().toLowerCase();
    var counts = { all: 0 };
    P.FLUIDS.forEach(function (f) {
      if (q) {
        var hay = [f.name, f.subClass, f.tonicity, f.buffer, f.pearls, f.indications.join(' '), f.contraindications.join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return;
      }
      counts.all += 1;
      counts[f.category] = (counts[f.category] || 0) + 1;
    });

    wrap.innerHTML = '';
    P.FLUID_CATEGORIES.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill' + (state.fluidCategory === cat.id ? ' active' : '');
      btn.dataset.fcat = cat.id;
      btn.innerHTML =
        '<span class="cat-dot" style="background:' + cat.color + ';"></span>' +
        '<span>' + escHtml(cat.label) + '</span>' +
        '<span class="cat-cnt">(' + (counts[cat.id] || 0) + ')</span>';
      wrap.appendChild(btn);
    });
  }

  function calcFluidPatientDose(f) {
    var m = metrics;
    var wt = m.tbw;
    if (f.bolusMax > 0) {
      var minV = f.bolusMin * wt;
      var maxV = f.bolusMax * wt;
      var capped = false;
      if (f.bolusCapMl) {
        if (minV > f.bolusCapMl) { minV = f.bolusCapMl; capped = true; }
        if (maxV > f.bolusCapMl) { maxV = f.bolusCapMl; capped = true; }
      }
      var bolusStr = Math.abs(minV - maxV) < 0.5
        ? (P.fmtNum(minV) + ' mL bolus')
        : (P.fmtNum(minV) + '–' + P.fmtNum(maxV) + ' mL bolus');
      return { main: bolusStr, sub: f.bolusMin + (f.bolusMin === f.bolusMax ? '' : '–' + f.bolusMax) + ' mL/kg' + (capped ? ' (capped)' : ''), defaultVol: Math.round((minV + maxV) / 2) };
    }
    return { main: m.maintMlHr + ' mL/hr (4-2-1)', sub: f.maintNote, defaultVol: Math.max(100, m.maintMlHr) };
  }

  function getAgeRuleForCurrentPatient(f) {
    var a = metrics.ageYears;
    if (a < 0.09) return { grp: 'Neonate', txt: f.ageRules.neonate || f.maintNote };
    if (a < 16)   return { grp: 'Paediatric', txt: f.ageRules.paed || f.maintNote };
    if (a >= 65)  return { grp: 'Elderly (≥65y)', txt: f.ageRules.elderly || f.ageRules.adult || f.maintNote };
    return { grp: 'Adult', txt: f.ageRules.adult || f.maintNote };
  }

  function renderFluidFormulary() {
    var list = getFilteredFluids();
    $('fluid-result-count').textContent = list.length + ' of ' + P.FLUIDS.length + ' fluids';
    $('btn-clear-fsearch').classList.toggle('hidden', !state.fluidSearch);

    var cardsEl = $('fluid-cards-grid');
    var tblWrap = $('fluid-table-wrap');
    var emptyEl = $('fluid-empty');

    if (!list.length) {
      cardsEl.classList.add('hidden');
      tblWrap.classList.add('hidden');
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    if (state.fluidView === 'cards') {
      tblWrap.classList.add('hidden');
      cardsEl.classList.remove('hidden');
      cardsEl.innerHTML = list.map(function (f) {
        var dose = calcFluidPatientDose(f);
        var ageRule = getAgeRuleForCurrentPatient(f);
        var bloodBadge = f.bloodCompat
          ? '<span class="badge badge-green">PRBC Safe</span>'
          : '<span class="badge badge-amber">No PRBC Y-site</span>';
        return (
          '<article class="drug-card" style="--iso:' + escHtml(f.tagColor) + ';">' +
            '<div class="dc-head">' +
              '<div>' +
                '<div class="dc-name">' + escHtml(f.name) + '</div>' +
                '<div class="dc-sub">' + escHtml(f.subClass) + ' · ' + escHtml(f.tonicity) + '</div>' +
              '</div>' +
              bloodBadge +
            '</div>' +
            '<div class="dc-dose-box">' +
              '<div class="dc-dose-main">' +
                '<span class="dc-dose-val">' + escHtml(dose.main) + '</span>' +
                '<span class="dc-dose-rule">IV Exp: ~' + f.ivExpansionPct + '%</span>' +
              '</div>' +
              '<div class="dc-dose-vol">' + escHtml(ageRule.grp + ': ' + ageRule.txt) + '</div>' +
            '</div>' +
            '<div class="el-chips-row">' +
              '<div class="el-chip"><span>Na⁺</span><strong>' + f.na + '</strong></div>' +
              '<div class="el-chip"><span>K⁺</span><strong>' + f.k + '</strong></div>' +
              '<div class="el-chip"><span>Cl⁻</span><strong>' + f.cl + '</strong></div>' +
              '<div class="el-chip"><span>Osm / SID</span><strong>' + f.osm + '/' + f.sid + '</strong></div>' +
            '</div>' +
            '<div class="dc-effects"><strong>Buffer / Glu:</strong> ' + escHtml(f.buffer) + (f.glucoseG > 0 ? (' · Glucose ' + f.glucoseG + ' g/L') : '') + (f.ca > 0 ? (' · Ca²⁺ ' + f.ca + ' mEq/L') : '') + '</div>' +
            '<div class="dc-rescue-strip"><strong>Caution / Avoid:</strong> ' + escHtml(f.contraindications[0] || f.sideEffects[0] || 'Monitor fluid balance') + '</div>' +
            '<div class="dc-actions">' +
              '<button type="button" class="btn btn-sm btn-primary" data-open-fluid="' + escHtml(f.id) + '">Drip Calc &amp; Monograph</button>' +
              '<button type="button" class="btn btn-sm btn-ghost" data-quick-log="' + escHtml(f.id) + '">+ Log to Case</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    } else {
      cardsEl.classList.add('hidden');
      tblWrap.classList.remove('hidden');
      $('fluid-table-body').innerHTML = list.map(function (f) {
        var dose = calcFluidPatientDose(f);
        return (
          '<tr>' +
            '<td><span class="tbl-iso-dot" style="background:' + escHtml(f.tagColor) + ';"></span><strong>' + escHtml(f.name) + '</strong><div class="tbl-sub">' + escHtml(f.tonicity) + '</div></td>' +
            '<td class="mono">' + f.na + '</td>' +
            '<td class="mono">' + f.k + '</td>' +
            '<td class="mono">' + f.cl + '</td>' +
            '<td class="mono">' + f.ca + '</td>' +
            '<td class="mono">' + escHtml(f.buffer) + (f.glucoseG ? (' · ' + f.glucoseG + 'g Glu') : '') + '</td>' +
            '<td class="mono">' + f.osm + ' / <strong>' + f.sid + '</strong></td>' +
            '<td class="mono txt-dose">' + escHtml(dose.main) + '</td>' +
            '<td><button type="button" class="btn btn-xs btn-primary" data-open-fluid="' + escHtml(f.id) + '">Details</button></td>' +
          '</tr>'
        );
      }).join('');
    }
  }

  // ------------------------------------------------------------------------
  // TAB 3: SPECIALIZED CALCULATORS (MABL/TRANSFUSION, PARKLAND BURNS, NA+ CORRECTION)
  // ------------------------------------------------------------------------
  function renderSpecializedCalcs() {
    var m = metrics;
    var wt = m.tbw;

    // 1. MABL & Transfusion Calculator
    var sHb = Math.max(4, Number(state.mabl.startHb) || 12);
    var tHb = Math.max(3, Math.min(sHb - 0.5, Number(state.mabl.targetHb) || 8));
    var ebl = Math.max(0, Number(state.mabl.eblMl) || 0);
    var mablMl = Math.round(m.ebvMl * ((sHb - tHb) / sHb));
    var pctLost = m.ebvMl > 0 ? (ebl / m.ebvMl) * 100 : 0;

    var atlsCls = 'Class I (<15%)';
    var atlsBadge = 'badge-green';
    if (pctLost >= 40) { atlsCls = 'Class IV (>40% — Life Threat)'; atlsBadge = 'badge-red'; }
    else if (pctLost >= 30) { atlsCls = 'Class III (30–40% — Blood Now)'; atlsBadge = 'badge-red'; }
    else if (pctLost >= 15) { atlsCls = 'Class II (15–30% — Tachycardia)'; atlsBadge = 'badge-amber'; }

    var prbcFor2g = m.isPaed ? (Math.round(wt * 8) + '–' + Math.round(wt * 12) + ' mL') : '2 units (~560 mL)';
    var ffpDose = m.isPaed ? (Math.round(wt * 10) + '–' + Math.round(wt * 15) + ' mL') : (Math.max(2, Math.round((wt * 12) / 220)) + ' units (' + Math.round(wt * 12) + ' mL)');
    var cryoDose = m.isPaed ? (Math.max(1, Math.round(wt / 5)) + ' units') : '10 units (~150 mL)';

    $('mabl-atls-badge').className = 'badge ' + atlsBadge;
    $('mabl-atls-badge').textContent = atlsCls;
    $('mabl-results').innerHTML =
      '<div class="spec-stat"><span>Estimated Blood Vol</span><strong>' + m.ebvMl + ' mL</strong><small>' + m.ebvPerKg + ' mL/kg</small></div>' +
      '<div class="spec-stat"><span>Max Allowable Loss (MABL)</span><strong class="txt-danger">' + mablMl + ' mL</strong><small>To Hb ' + tHb + ' g/dL</small></div>' +
      '<div class="spec-stat"><span>Current Blood Vol Lost</span><strong>' + P.fmtNum(pctLost) + '% EBV</strong><small>' + (ebl >= mablMl ? 'EXCEEDS MABL — Transfuse!' : 'Within MABL buffer') + '</small></div>' +
      '<div class="spec-stat"><span>PRBC for ↑2 g/dL Hb</span><strong class="txt-vol">' + prbcFor2g + '</strong><small>FFP: ' + ffpDose + ' · Cryo: ' + cryoDose + '</small></div>';

    // 2. Parkland / ABA Burn Calculator
    var tbsa = Math.max(5, Math.min(100, Number(state.burns.tbsa) || 30));
    var mult = Number(state.burns.formula) || 4;
    var hrsEl = Math.max(0, Math.min(7.5, Number(state.burns.hrsElapsed) || 0));
    var total24 = Math.round(mult * wt * tbsa);
    var first8 = Math.round(total24 / 2);
    var remHrs = Math.max(0.5, 8 - hrsEl);
    var rateFirst8 = Math.round(first8 / remHrs);
    var rateNext16 = Math.round((total24 - first8) / 16);
    var addPaedMaint = wt < 30 ? m.maintMlHr : 0;
    var uopGoal = m.isPaed ? (Math.round(wt) + '–' + Math.round(wt * 2) + ' mL/hr') : (Math.round(wt * 0.5) + '–' + Math.round(wt * 1.0) + ' mL/hr');

    $('burns-results').innerHTML =
      '<div class="spec-stat"><span>24-Hr Resuscitation Total</span><strong>' + total24 + ' mL</strong><small>' + mult + ' mL × ' + wt + ' kg × ' + tbsa + '% RL/Sterofundin</small></div>' +
      '<div class="spec-stat"><span>First 8h Rate (' + remHrs.toFixed(1) + 'h left)</span><strong class="txt-danger">' + rateFirst8 + ' mL/hr</strong><small>Half (' + first8 + ' mL) over remaining ' + remHrs.toFixed(1) + 'h</small></div>' +
      '<div class="spec-stat"><span>Next 16h Rate (Hr 8–24)</span><strong class="txt-vol">' + rateNext16 + ' mL/hr</strong><small>Second half (' + (total24 - first8) + ' mL) / 16h</small></div>' +
      '<div class="spec-stat"><span>UOP Goal' + (addPaedMaint ? ' + Paed Maint' : '') + '</span><strong>' + uopGoal + '</strong><small>' + (addPaedMaint ? ('PLUS +' + addPaedMaint + ' mL/hr D5-ISO (<30 kg!)') : 'Titrate hourly ±20% to UOP') + '</small></div>';

    // 3. Sodium Correction (Adrogue-Madias) & Free Water Deficit
    var curNa = Math.max(95, Math.min(185, Number(state.sodium.curNa) || 118));
    var tgtNa = Math.max(100, Math.min(165, Number(state.sodium.targetNa) || 126));
    var tbwFrac = m.isPaed ? 0.6 : (m.isElderly ? (m.sex === 'female' ? 0.45 : 0.5) : (m.sex === 'female' ? 0.5 : 0.6));
    var totalBodyWaterL = wt * tbwFrac;

    var naBadge = $('na-mode-badge');
    if (curNa < 135) {
      // Hyponatraemia — 3% HTS Adrogue-Madias
      var deltaPerL3 = (513 - curNa) / (totalBodyWaterL + 1);
      var safe24Target = Math.min(tgtNa, curNa + 8);
      var safeRise = Math.max(0, safe24Target - curNa);
      var vol3NeededMl = deltaPerL3 > 0 ? Math.round((safeRise / deltaPerL3) * 1000) : 0;
      var rate3Hr = Math.round(vol3NeededMl / 24);
      var seizureBolusMl = Math.min(150, Math.round(wt * 2));

      naBadge.className = 'badge badge-red';
      naBadge.textContent = 'HYPONATRAEMIA · CAP ≤ 8 mEq/L/24h';
      $('na-results').innerHTML =
        '<div class="spec-stat"><span>1 L of 3% HTS Raises Na⁺</span><strong>+' + deltaPerL3.toFixed(1) + ' mEq/L</strong><small>TBW ' + totalBodyWaterL.toFixed(1) + ' L (Adrogue-Madias)</small></div>' +
        '<div class="spec-stat"><span>Seizure / Coma Rescue</span><strong class="txt-danger">' + seizureBolusMl + ' mL 3% HTS</strong><small>2 mL/kg over 15m (raises Na⁺ ~2 mEq/L)</small></div>' +
        '<div class="spec-stat"><span>Safe 24h Ceiling</span><strong class="txt-warn">' + safe24Target + ' mEq/L</strong><small>Max +8 mEq/L/24h (ODS prevention!)</small></div>' +
        '<div class="spec-stat"><span>3% HTS Inf. for +' + P.fmtNum(safeRise) + '</span><strong class="txt-vol">' + rate3Hr + ' mL/hr</strong><small>' + vol3NeededMl + ' mL over 24h · Check Na⁺ q4h</small></div>';
    } else if (curNa > 145) {
      // Hypernatraemia — Free Water Deficit
      var safeDropTarget = Math.max(tgtNa, curNa - 10);
      var fwdL = totalBodyWaterL * ((curNa / 140) - 1);
      var deltaD5w = (0 - curNa) / (totalBodyWaterL + 1);
      var safeDrop = Math.max(0, curNa - safeDropTarget);
      var d5w24Ml = Math.abs(deltaD5w) > 0 ? Math.round((safeDrop / Math.abs(deltaD5w)) * 1000) : 0;
      var d5wHr = Math.round(d5w24Ml / 24);

      naBadge.className = 'badge badge-amber';
      naBadge.textContent = 'HYPERNATRAEMIA · CAP ≤ 10 mEq/L/24h';
      $('na-results').innerHTML =
        '<div class="spec-stat"><span>Total Free Water Deficit</span><strong class="txt-danger">' + fwdL.toFixed(2) + ' L</strong><small>To reach Na⁺ 140 (TBW ' + totalBodyWaterL.toFixed(1) + ' L)</small></div>' +
        '<div class="spec-stat"><span>1 L D5W Lowers Na⁺</span><strong>' + deltaD5w.toFixed(1) + ' mEq/L</strong><small>1 L 0.45% NS: ' + (((77 - curNa) / (totalBodyWaterL + 1))).toFixed(1) + ' mEq/L</small></div>' +
        '<div class="spec-stat"><span>Safe 24h Floor</span><strong class="txt-warn">' + safeDropTarget + ' mEq/L</strong><small>Max -10 mEq/L/24h (cerebral oedema risk!)</small></div>' +
        '<div class="spec-stat"><span>D5W Rate for -' + P.fmtNum(safeDrop) + '</span><strong class="txt-vol">' + d5wHr + ' mL/hr</strong><small>' + d5w24Ml + ' mL over 24h + ongoing losses</small></div>';
    } else {
      naBadge.className = 'badge badge-green';
      naBadge.textContent = 'NORMOTRAEMIC (135–145 mEq/L)';
      $('na-results').innerHTML =
        '<div class="spec-stat"><span>Current Serum Na⁺</span><strong class="txt-ok">' + curNa + ' mEq/L</strong><small>Within normal physiological range</small></div>' +
        '<div class="spec-stat"><span>Total Body Water (TBW)</span><strong>' + totalBodyWaterL.toFixed(1) + ' L</strong><small>Factor ' + tbwFrac + ' × ' + wt + ' kg</small></div>' +
        '<div class="spec-stat"><span>1 L 3% HTS Delta</span><strong>+' + ((513 - curNa) / (totalBodyWaterL + 1)).toFixed(1) + ' mEq/L</strong><small>Osmotherapy reference</small></div>' +
        '<div class="spec-stat"><span>Recommended Fluid</span><strong class="txt-vol">Sterofundin / Plasma-Lyte</strong><small>Isotonic balanced maintenance</small></div>';
    }
  }

  // ------------------------------------------------------------------------
  // TAB 4: LIVE RUNNING CASE FLUID BALANCE & ELECTROLYTE SHEET
  // ------------------------------------------------------------------------
  function addBalanceEntry(dir, fluidId, label, ml) {
    var f = dir === 'in' ? P.FLUIDS.find(function (x) { return x.id === fluidId; }) : null;
    state.balanceLog.push({
      time: fmtTime(),
      dir: dir,
      fluidId: fluidId || '',
      label: f ? f.name : label,
      category: f ? f.category : 'output',
      ml: Math.round(ml),
      naMeq: f ? (f.na * ml) / 1000 : 0,
      clMeq: f ? (f.cl * ml) / 1000 : 0,
      kMeq: f ? (f.k * ml) / 1000 : 0
    });
    renderPatientMetrics();
    renderBalanceSheet();
  }

  function renderBalanceSheet() {
    var totIn = 0, totOut = 0, crystIn = 0, collIn = 0, bloodIn = 0;
    var totNa = 0, totCl = 0, totK = 0;
    state.balanceLog.forEach(function (e) {
      if (e.dir === 'in') {
        totIn += e.ml;
        totNa += e.naMeq;
        totCl += e.clMeq;
        totK += e.kMeq;
        if (e.category === 'albumin' || e.category === 'synthetic') collIn += e.ml;
        else if (e.category === 'blood') bloodIn += e.ml;
        else crystIn += e.ml;
      } else {
        totOut += e.ml;
      }
    });
    var net = totIn - totOut;
    var netCls = net > 2500 ? 'txt-warn' : (net < -500 ? 'txt-danger' : 'txt-ok');

    $('balance-kpis').innerHTML =
      '<div class="bal-kpi"><span>Total Intake</span><strong class="txt-dose">+' + totIn + ' mL</strong><small>Cryst ' + crystIn + ' · Coll ' + collIn + ' · Blood ' + bloodIn + '</small></div>' +
      '<div class="bal-kpi"><span>Total Output / Loss</span><strong class="txt-warn">-' + totOut + ' mL</strong><small>UOP + EBL + Drains/Ascites</small></div>' +
      '<div class="bal-kpi"><span>Net Fluid Balance</span><strong class="' + netCls + '">' + (net >= 0 ? '+' : '') + net + ' mL</strong><small>' + P.fmtNum(net / Math.max(1, metrics.tbw)) + ' mL/kg net</small></div>' +
      '<div class="bal-kpi"><span>Electrolyte Load In</span><strong>Na ' + Math.round(totNa) + ' · Cl ' + Math.round(totCl) + '</strong><small>mEq infused · K⁺ ' + P.fmtNum(totK) + ' mEq</small></div>';

    var body = $('balance-table-body');
    var empty = $('balance-empty');
    var wrap = $('balance-table-wrap');
    if (!state.balanceLog.length) {
      wrap.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');
    wrap.classList.remove('hidden');

    body.innerHTML = state.balanceLog.slice().reverse().map(function (e, revIdx) {
      var origIdx = state.balanceLog.length - 1 - revIdx;
      var isIn = e.dir === 'in';
      return (
        '<tr>' +
          '<td class="mono">' + escHtml(e.time) + '</td>' +
          '<td><span class="badge ' + (isIn ? 'badge-blue' : 'badge-amber') + '">' + (isIn ? 'INTAKE' : 'OUTPUT') + '</span></td>' +
          '<td><strong>' + escHtml(e.label) + '</strong></td>' +
          '<td class="mono ' + (isIn ? 'txt-dose' : 'txt-warn') + '">' + (isIn ? '+' : '-') + e.ml + ' mL</td>' +
          '<td class="mono txt-muted">' + (isIn ? ('Na ' + Math.round(e.naMeq) + ' / Cl ' + Math.round(e.clMeq) + ' / K ' + P.fmtNum(e.kMeq)) : '—') + '</td>' +
          '<td class="no-print"><button type="button" class="btn btn-xs btn-ghost" data-del-bal="' + origIdx + '">&times;</button></td>' +
        '</tr>'
      );
    }).join('');
  }

  function copyBalanceSummary() {
    if (!state.balanceLog.length) { showToast('Fluid balance log is empty'); return; }
    var m = metrics;
    var totIn = 0, totOut = 0, totNa = 0, totCl = 0, totK = 0;
    var lines = [
      'ENESTHESIA FLUIDCALC — CASE FLUID BALANCE SHEET',
      'Patient: ' + (m.sex === 'female' ? 'Female' : 'Male') + ' ' + m.ageLabel + ' | TBW ' + m.tbw + ' kg | EBV ' + m.ebvMl + ' mL',
      '------------------------------------------------------------'
    ];
    state.balanceLog.forEach(function (e) {
      if (e.dir === 'in') { totIn += e.ml; totNa += e.naMeq; totCl += e.clMeq; totK += e.kMeq; }
      else totOut += e.ml;
      lines.push('[' + e.time + '] ' + (e.dir === 'in' ? '+' : '-') + e.ml + ' mL — ' + e.label);
    });
    lines.push('------------------------------------------------------------');
    lines.push('TOTAL IN: +' + totIn + ' mL | TOTAL OUT: -' + totOut + ' mL | NET: ' + (totIn - totOut >= 0 ? '+' : '') + (totIn - totOut) + ' mL');
    lines.push('ELECTROLYTES IN: Na+ ' + Math.round(totNa) + ' mEq | Cl- ' + Math.round(totCl) + ' mEq | K+ ' + P.fmtNum(totK) + ' mEq');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lines.join('\n')).then(function () { showToast('Fluid balance copied to clipboard'); });
    } else {
      showToast('Clipboard unavailable — use Print Sheet');
    }
  }

  // ------------------------------------------------------------------------
  // FLUID MONOGRAPH & DRIP RATE CALCULATOR MODAL
  // ------------------------------------------------------------------------
  function openFluidModal(fluidId) {
    var f = getFluidById(fluidId);
    if (!f) return;
    state.modalFluidId = f.id;
    var dose = calcFluidPatientDose(f);
    state.modalVolMl = Math.max(20, Math.min(2000, dose.defaultVol || 500));
    state.modalDurationMin = f.bolusMax > 0 ? 30 : 60;

    $('fmodal-title').textContent = f.name;
    $('fmodal-sub').textContent = f.subClass + ' · ' + f.tonicity + ' · pH ' + f.ph + ' · SID ' + f.sid + ' mEq/L · Intravascular Expansion ~' + f.ivExpansionPct + '%';
    $('inp-fmodal-vol').value = String(state.modalVolMl);
    $('inp-fmodal-min').value = String(state.modalDurationMin);

    $('fmodal-electrolytes').innerHTML =
      '<tr><td class="mono">' + f.na + '</td><td class="mono">' + f.k + '</td><td class="mono">' + f.cl + '</td><td class="mono">' + f.ca + '</td><td class="mono">' + f.mg + '</td><td class="mono">' + escHtml(f.buffer) + '</td><td class="mono">' + f.glucoseG + ' g/L</td><td class="mono">' + f.osm + '</td></tr>';

    $('fmodal-age-rules').innerHTML =
      '<li><strong>Neonate (0–28d):</strong> ' + escHtml(f.ageRules.neonate || '—') + '</li>' +
      '<li><strong>Paediatric (1m–16y):</strong> ' + escHtml(f.ageRules.paed || '—') + '</li>' +
      '<li><strong>Adult (16–65y):</strong> ' + escHtml(f.ageRules.adult || '—') + '</li>' +
      '<li><strong>Elderly (≥65y):</strong> ' + escHtml(f.ageRules.elderly || '—') + '</li>';

    $('fmodal-indications').innerHTML = f.indications.map(function (x) { return '<li>' + escHtml(x) + '</li>'; }).join('');
    $('fmodal-contras').innerHTML = f.contraindications.map(function (x) { return '<li>' + escHtml(x) + '</li>'; }).join('');
    $('fmodal-rescue').textContent = f.rescue;
    $('fmodal-pearls').textContent = f.pearls;

    updateFluidModalStats();
    $('fluid-modal').classList.remove('hidden');
  }

  function updateFluidModalStats() {
    var f = getFluidById(state.modalFluidId);
    if (!f) return;
    var vol = Math.max(1, Number(state.modalVolMl) || 100);
    var mins = Math.max(5, Number(state.modalDurationMin) || 60);
    var mlHr = Math.round((vol / mins) * 60);
    var macro20 = Math.round((vol * 20) / mins);
    var micro60 = Math.round((vol * 60) / mins);
    var mlKg = P.fmtNum(vol / Math.max(1, metrics.tbw));

    $('fmodal-stat-1').textContent = mlHr + ' mL/hr';
    $('fmodal-stat-2').textContent = macro20 + ' / ' + micro60 + ' gtt/m';
    $('fmodal-stat-3').textContent = mlKg + ' mL/kg';

    var volL = vol / 1000;
    $('fmodal-el-load').textContent =
      'Delivered by ' + vol + ' mL: Na⁺ ' + Math.round(f.na * volL) + ' mEq · Cl⁻ ' + Math.round(f.cl * volL) + ' mEq · K⁺ ' + P.fmtNum(f.k * volL) + ' mEq' + (f.glucoseG ? (' · Glucose ' + P.fmtNum(f.glucoseG * volL) + ' g') : '') + ' · Est. Intravascular Gain: ~' + Math.round((vol * f.ivExpansionPct) / 100) + ' mL';
  }

  function closeFluidModal() {
    $('fluid-modal').classList.add('hidden');
    state.modalFluidId = null;
  }

  // ------------------------------------------------------------------------
  // POPULATE FLUID SELECT DROPDOWNS & BIND EVENTS
  // ------------------------------------------------------------------------
  function populateFluidSelects() {
    var otSel = $('sel-ot-fluid');
    var balSel = $('sel-bal-fluid');
    var opts = P.FLUIDS.map(function (f) {
      return '<option value="' + escHtml(f.id) + '">' + escHtml(f.name) + ' (Na ' + f.na + ', Cl ' + f.cl + ', Osm ' + f.osm + ')</option>';
    }).join('');
    if (otSel) otSel.innerHTML = opts;
    if (balSel) balSel.innerHTML = opts;
  }

  function toggleBalanceSourceSelect() {
    var dir = $('sel-bal-dir').value;
    $('bal-fluid-box').classList.toggle('hidden', dir !== 'in');
    $('bal-output-box').classList.toggle('hidden', dir !== 'out');
  }

  function bindEvents() {
    // Theme Switch
    $('theme-switch').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.theme-opt');
      if (!btn) return;
      applyTheme(btn.dataset.themeOpt, true);
    });

    // Patient Presets & Inputs
    $('patient-presets').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.preset-chip');
      if (!btn) return;
      var pr = P.PATIENT_PRESETS.find(function (x) { return x.id === btn.dataset.preset; });
      if (!pr) return;
      state.presetId = pr.id;
      state.patient = { age: pr.age, ageUnit: pr.ageUnit, sex: pr.sex, height: pr.height, weight: pr.weight };
      syncPatientInputs();
      recomputeAll();
      showToast('Loaded Preset: ' + pr.label);
    });

    function onPatientChange() {
      state.presetId = null;
      state.patient.age = Math.max(0.1, parseFloat($('inp-age').value) || 0.1);
      state.patient.ageUnit = $('sel-age-unit').value;
      state.patient.sex = $('sel-sex').value;
      state.patient.height = Math.max(42, parseFloat($('inp-height').value) || 170);
      state.patient.weight = Math.max(1.5, parseFloat($('inp-weight').value) || 70);
      renderPresets();
      recomputeAll();
    }
    ['inp-age', 'sel-age-unit', 'sel-sex', 'inp-height', 'inp-weight'].forEach(function (id) {
      $(id).addEventListener('input', onPatientChange);
      $(id).addEventListener('change', onPatientChange);
    });

    $('btn-toggle-patient').addEventListener('click', function () {
      state.patientCompact = !state.patientCompact;
      $('patient-collapsible').classList.toggle('hidden', state.patientCompact);
      $('btn-toggle-patient').textContent = state.patientCompact ? 'Expand Patient' : 'Compact';
    });

    // Main Tabs
    $('fluid-main-tabs').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.mtab-btn');
      if (!btn) return;
      setActiveTab(btn.dataset.tab);
    });

    // Tab 1: Scenario Age Filter & Scenario Card Selection
    $('scenario-age-pills').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cat-pill');
      if (!btn) return;
      state.ageFilter = btn.dataset.agegrp;
      renderScenariosTab();
    });
    $('scenario-picker-grid').addEventListener('click', function (ev) {
      var card = ev.target.closest('.sc-pick-card');
      if (!card) return;
      state.selectedScenarioId = card.dataset.scid;
      var sc = P.buildFluidScenarios(metrics).find(function (x) { return x.id === state.selectedScenarioId; });
      if (sc && sc.calcDefaults) {
        state.otCalc = Object.assign(state.otCalc, sc.calcDefaults);
        syncOtCalcInputsFromState();
      }
      renderScenariosTab();
    });

    // Tab 1: Interactive OT Calculator Inputs
    function onOtCalcChange() {
      state.otCalc.fluidId = $('sel-ot-fluid').value;
      state.otCalc.fastingHrs = Math.max(0, Math.min(24, parseFloat($('inp-ot-fast').value) || 0));
      state.otCalc.traumaRate = Math.max(0, Math.min(15, parseFloat($('inp-ot-trauma').value) || 0));
      state.otCalc.eblMl = Math.max(0, parseFloat($('inp-ot-ebl').value) || 0);
      state.otCalc.ascitesMlHr = Math.max(0, parseFloat($('inp-ot-ascites').value) || 0);
      state.otCalc.durationHrs = Math.max(0.5, parseFloat($('inp-ot-dur').value) || 1);
      renderOtCalculatorOutputs();
    }
    ['sel-ot-fluid', 'inp-ot-fast', 'inp-ot-trauma', 'inp-ot-ebl', 'inp-ot-ascites', 'inp-ot-dur'].forEach(function (id) {
      $(id).addEventListener('input', onOtCalcChange);
      $(id).addEventListener('change', onOtCalcChange);
    });

    $('btn-log-hr1').addEventListener('click', function () {
      var m = metrics;
      var fluidWt = (!m.isPaed && m.bmi >= 35) ? m.abw : m.tbw;
      var fastDef = state.otCalc.fastingHrs <= 2 ? 0 : Math.round(m.maintMlHr * (state.otCalc.fastingHrs - 2));
      var hr1 = Math.round(m.maintMlHr + fluidWt * state.otCalc.traumaRate + (state.otCalc.ascitesMlHr || 0) + fastDef * 0.5);
      addBalanceEntry('in', state.otCalc.fluidId, '', hr1);
      showToast('Logged Hour-1 (' + hr1 + ' mL) to Case Balance Sheet');
    });

    // Tab 2: Fluid Formulary Search, Category & View
    $('inp-fsearch').addEventListener('input', function (e) {
      state.fluidSearch = e.target.value;
      renderFluidCategories();
      renderFluidFormulary();
    });
    $('btn-clear-fsearch').addEventListener('click', function () {
      state.fluidSearch = '';
      $('inp-fsearch').value = '';
      renderFluidCategories();
      renderFluidFormulary();
    });
    $('btn-reset-fluid-filters').addEventListener('click', function () {
      state.fluidSearch = '';
      state.fluidCategory = 'all';
      $('inp-fsearch').value = '';
      renderFluidCategories();
      renderFluidFormulary();
    });
    $('fluid-category-pills').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.cat-pill');
      if (!btn) return;
      state.fluidCategory = btn.dataset.fcat;
      renderFluidCategories();
      renderFluidFormulary();
    });
    $('fluid-view-toggle').addEventListener('click', function (ev) {
      var btn = ev.target.closest('.seg-btn');
      if (!btn) return;
      state.fluidView = btn.dataset.view;
      document.querySelectorAll('#fluid-view-toggle .seg-btn').forEach(function (b) {
        b.classList.toggle('active', b.dataset.view === state.fluidView);
      });
      renderFluidFormulary();
    });

    // Tab 3: Specialized Calculators
    function bindSpec(ids, fn) {
      ids.forEach(function (id) {
        $(id).addEventListener('input', fn);
        $(id).addEventListener('change', fn);
      });
    }
    bindSpec(['inp-mabl-shb', 'inp-mabl-thb', 'inp-mabl-ebl'], function () {
      state.mabl.startHb = parseFloat($('inp-mabl-shb').value) || 12;
      state.mabl.targetHb = parseFloat($('inp-mabl-thb').value) || 8;
      state.mabl.eblMl = parseFloat($('inp-mabl-ebl').value) || 0;
      renderSpecializedCalcs();
    });
    bindSpec(['inp-burn-tbsa', 'sel-burn-formula', 'inp-burn-hrs'], function () {
      state.burns.tbsa = parseFloat($('inp-burn-tbsa').value) || 20;
      state.burns.formula = parseFloat($('sel-burn-formula').value) || 4;
      state.burns.hrsElapsed = parseFloat($('inp-burn-hrs').value) || 0;
      renderSpecializedCalcs();
    });
    bindSpec(['inp-na-cur', 'inp-na-tgt'], function () {
      state.sodium.curNa = parseFloat($('inp-na-cur').value) || 135;
      state.sodium.targetNa = parseFloat($('inp-na-tgt').value) || 140;
      renderSpecializedCalcs();
    });

    // Tab 4: Balance Sheet Form & Actions
    $('sel-bal-dir').addEventListener('change', toggleBalanceSourceSelect);
    $('bal-log-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var dir = $('sel-bal-dir').value;
      var ml = Math.max(1, parseFloat($('inp-bal-ml').value) || 0);
      if (!ml) return;
      if (dir === 'in') {
        addBalanceEntry('in', $('sel-bal-fluid').value, '', ml);
      } else {
        addBalanceEntry('out', '', $('sel-bal-output').value, ml);
      }
      $('inp-bal-ml').value = '';
      showToast('Logged ' + (dir === 'in' ? '+' : '-') + Math.round(ml) + ' mL');
    });
    $('btn-bal-copy').addEventListener('click', copyBalanceSummary);
    $('btn-bal-print').addEventListener('click', function () { window.print(); });
    $('btn-bal-clear').addEventListener('click', function () {
      state.balanceLog = [];
      renderPatientMetrics();
      renderBalanceSheet();
      showToast('Fluid balance log cleared');
    });

    // Global Delegation: Fluid Monograph Modal, Quick Log, Delete Balance Row
    document.addEventListener('click', function (ev) {
      var openBtn = ev.target.closest('[data-open-fluid]');
      if (openBtn) { openFluidModal(openBtn.dataset.openFluid); return; }

      var logBtn = ev.target.closest('[data-quick-log]');
      if (logBtn) {
        var f = getFluidById(logBtn.dataset.quickLog);
        var d = calcFluidPatientDose(f);
        addBalanceEntry('in', f.id, f.name, d.defaultVol || 250);
        showToast('Logged ' + (d.defaultVol || 250) + ' mL ' + f.name + ' to Balance Sheet');
        return;
      }

      var delBtn = ev.target.closest('[data-del-bal]');
      if (delBtn) {
        state.balanceLog.splice(Number(delBtn.dataset.delBal), 1);
        renderPatientMetrics();
        renderBalanceSheet();
      }
    });

    // Fluid Monograph Modal Events
    $('btn-fmodal-close').addEventListener('click', closeFluidModal);
    $('fluid-modal').addEventListener('click', function (ev) {
      if (ev.target === $('fluid-modal')) closeFluidModal();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.modalFluidId) closeFluidModal();
    });
    $('inp-fmodal-vol').addEventListener('input', function (e) {
      state.modalVolMl = Math.max(1, parseFloat(e.target.value) || 100);
      updateFluidModalStats();
    });
    $('inp-fmodal-min').addEventListener('input', function (e) {
      state.modalDurationMin = Math.max(5, parseFloat(e.target.value) || 60);
      updateFluidModalStats();
    });
    $('btn-fmodal-log').addEventListener('click', function () {
      if (!state.modalFluidId) return;
      addBalanceEntry('in', state.modalFluidId, '', state.modalVolMl);
      showToast('Logged ' + Math.round(state.modalVolMl) + ' mL to Case Balance Sheet');
    });
  }

  // ------------------------------------------------------------------------
  // BOOTSTRAP
  // ------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    loadSharedPatient();
    populateFluidSelects();
    syncPatientInputs();
    syncOtCalcInputsFromState();
    toggleBalanceSourceSelect();
    bindEvents();
    recomputeAll();
  });
})(window.PharmaCalc);
