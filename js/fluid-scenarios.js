/* ==========================================================================
   Enesthesia PharmaCalc & FluidCalc v2.0 — Age-Based & Surgery-Specific
   Perioperative Fluid Scenarios (18 Clinical Scenarios)
   Includes 3-Phase Liver Transplant, 3-Phase Renal Transplant, Neonate,
   Paediatric (APA/ESPA, Pyloric Stenosis, DKA, Burns, Sepsis), Adult ERAS,
   Neuro/TBI, Trauma MTP, Obstetric PPH, TURP & Frail Elderly Protocols
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  P.SCENARIO_AGE_GROUPS = [
    { id: 'all',       label: 'All Ages & Surgeries', color: '#2563eb' },
    { id: 'neonate',   label: 'Neonate (0–28d)',      color: '#0891b2' },
    { id: 'paed',      label: 'Infant & Child',       color: '#16a34a' },
    { id: 'transplant',label: 'Transplant (Liver / Renal)', color: '#7c3aed' },
    { id: 'adult',     label: 'Adult Major & Crisis', color: '#ea580c' },
    { id: 'obstetric', label: 'Obstetric',            color: '#db2777' },
    { id: 'elderly',   label: 'Elderly / Cardiac',    color: '#64748b' }
  ];

  // Dynamic scenario builder that recalculates every mL, mL/hr, g, and vial for the active patient!
  P.buildFluidScenarios = function (m) {
    var wt = m.tbw;
    var abw = m.abw;
    var effWt = (!m.isPaed && m.bmi >= 35) ? abw : wt;
    var maint = m.maintMlHr;
    var fmt = P.fmtNum;

    function rMl(v) { return Math.round(v); }
    function rng(a, b) { return Math.round(a) + '–' + Math.round(b); }

    return [
      // ==================== TRANSPLANT SURGERIES (2) ====================
      {
        id: 'liver_transplant',
        ageGroup: 'transplant',
        ageBadge: 'Adult / Paed Transplant',
        severity: 'critical',
        title: 'Liver Transplant (OLT — 3-Phase Protocol)',
        subtitle: 'Low-CVP Dissection · Ca²⁺-Protected Anhepatic · Post-Reperfusion Rescue',
        recommendedPatient: { age: 52, ageUnit: 'yr', sex: 'male', height: 170, weight: 72 },
        calcDefaults: { fluidId: 'plasmalyte', fastingHrs: 2, traumaRate: 5, eblMl: 1200, ascitesMlHr: 300, uopMlHr: 50, durationHrs: 6 },
        primaryFluids: ['Plasma-Lyte A / Kabilyte', 'Sterofundin ISO', 'Human Albumin 5% & 20%'],
        avoidFluids: ["Ringer's Lactate (impaired hepatic lactate clearance)", '0.9% NS >2 L (hyperchloraemic acidosis)', 'HES (coagulopathy & AKI)'],
        targets: 'Dissection CVP 4–6 mmHg · MAP ≥ 65 mmHg · iCa²⁺ > 1.1 mmol/L · Hb 7–8 g/dL · Fibrinogen > 1.5–2.0 g/L',
        phases: [
          {
            name: 'Phase 1: Pre-Anhepatic (Dissection)',
            rate: 'Restrictive basal ' + rng(effWt * 2, effWt * 3) + ' mL/hr Plasma-Lyte/Sterofundin + Albumin 5%/20% for ascites',
            detail: 'Maintain low CVP (4–6 mmHg) to minimize portal/venous bleeding. Replace drained ascites with Albumin 20% at 6–8 g per liter drained (30–40 mL of 20% Albumin per liter). Avoid excessive crystalloid dilution of clotting factors.'
          },
          {
            name: 'Phase 2: Anhepatic (IVC Clamp / Piggyback)',
            rate: 'Albumin 5% ' + rng(effWt * 3, effWt * 5) + ' mL aliquots + Plasma-Lyte (Ca²⁺-free for blood warmer)',
            detail: 'Venous return drops 30–50% — support MAP ≥ 65 mmHg with Norepinephrine/Vasopressin rather than drowning the patient. ZERO hepatic citrate clearance -> monitor ionized Ca²⁺ q30m and run CaCl₂ infusion (' + fmt(Math.min(1000, wt * 15)) + ' mg boluses). Check CBG hourly (hypoglycaemia risk) & lower K⁺ < 4.2 before reperfusion!'
          },
          {
            name: 'Phase 3: Neohepatic (Reperfusion & Closure)',
            rate: 'Goal-directed Albumin 5% / Plasma-Lyte ' + rng(effWt * 3, effWt * 5) + ' mL/hr + ROTEM/TEG blood products',
            detail: 'At portal unclamping anticipate Post-Reperfusion Syndrome (PRS: ↓↓MAP, bradycardia, acute K⁺ flush!). Have CaCl₂ ' + fmt(Math.min(1000, wt * 15)) + ' mg + Epinephrine 10–50 mcg boluses + NaHCO₃ drawn up. Post-reperfusion avoid high CVP (>10) which congests the new graft!'
          }
        ],
        pearls: 'Never use Ringer’s Lactate in OLT — exogenous lactate confounds graft function assessment and cannot convert to bicarbonate during the anhepatic phase. Plasma-Lyte (acetate/gluconate, Ca-free) + Albumin 5%/20% is gold standard.'
      },
      {
        id: 'renal_transplant',
        ageGroup: 'transplant',
        ageBadge: 'Adult / Paed Transplant',
        severity: 'highlight',
        title: 'Renal Transplant (Living / Deceased Donor)',
        subtitle: 'BEST-Fluids Balanced Volume Loading · Zero HES · Post-Clamp Polyuria Match',
        recommendedPatient: { age: 44, ageUnit: 'yr', sex: 'male', height: 170, weight: 68 },
        calcDefaults: { fluidId: 'plasmalyte', fastingHrs: 2, traumaRate: 6, eblMl: 300, ascitesMlHr: 0, uopMlHr: 120, durationHrs: 3.5 },
        primaryFluids: ['Plasma-Lyte A / Kabilyte (BEST-Fluids #1)', 'Sterofundin ISO', 'Human Albumin 5% (if hypoalbuminaemic)'],
        avoidFluids: ['HES / Starches (ABSOLUTE CONTRAINDICATION — ↑graft failure & RRT!)', 'Large-volume 0.9% NS (hyperchloraemic acidosis -> ↑K⁺ & ↑Delayed Graft Function!)'],
        targets: 'Pre-clamp CVP 10–12 mmHg (or PPV < 10%) · Reperfusion MAP ≥ 85–95 mmHg · Serum K⁺ < 5.5 mEq/L · Post-op UOP matching',
        phases: [
          {
            name: 'Phase 1: Pre-Anastomosis Volume Loading',
            rate: 'Total ' + rng(effWt * 25, effWt * 40) + ' mL (' + rng(effWt * 8, effWt * 12) + ' mL/hr) Plasma-Lyte or Sterofundin ISO',
            detail: 'Correct dialysis-induced relative hypovolaemia gradually to achieve optimal graft preload (PPV < 10%, CVP 10–12 mmHg) by vascular clamp release. BEST-Fluids RCT proved Plasma-Lyte significantly reduces Delayed Graft Function (DGF) AND causes LESS hyperkalaemia than 0.9% NS.'
          },
          {
            name: 'Phase 2: Vascular Reperfusion (Clamp Release)',
            rate: 'Target MAP ≥ 85–95 mmHg · Optional Mannitol 20% ' + rMl(Math.min(250, wt * 1.5)) + '–' + rMl(Math.min(350, wt * 2.5)) + ' mL (0.3–0.5 g/kg)',
            detail: 'Ensure robust renal perfusion pressure before & during unclamping (use Norepinephrine or low-dose Dopamine if MAP < 80 despite euvolemia; avoid excessive Phenylephrine renal vasoconstriction). Give Mannitol/Furosemide only per transplant team protocol.'
          },
          {
            name: 'Phase 3: Post-Reperfusion & Polyuria Matching',
            rate: 'Basal ' + maint + ' mL/hr + replace 80–100% of previous hour urine output mL-for-mL',
            detail: 'Living donor grafts may diurese 200–600+ mL/hr! Match hourly urine output with Plasma-Lyte / Sterofundin ISO (or alternate with 0.45% NS if Na⁺ rises >145). Check serum K⁺, Na⁺ & ABG every 2–4 hours.'
          }
        ],
        pearls: 'Key board & clinical pearl: Despite Plasma-Lyte having 5 mEq/L K⁺, it produces LOWER postoperative K⁺ than K⁺-free 0.9% NS because NS causes hyperchloraemic acidosis that shifts intracellular K⁺ out into the bloodstream.'
      },

      // ==================== NEONATE SCENARIOS (2) ====================
      {
        id: 'neonate_major',
        ageGroup: 'neonate',
        ageBadge: 'Neonate (0–28d)',
        severity: 'critical',
        title: 'Neonate — Major Surgery (TEF / NEC / Gastroschisis)',
        subtitle: 'Dual-Line Strategy: Separate D10W GIR + Glucose-Free Isotonic Replacement',
        recommendedPatient: { age: 0.5, ageUnit: 'mo', sex: 'male', height: 50, weight: 3.2 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 2, traumaRate: 6, eblMl: 20, ascitesMlHr: 0, uopMlHr: 6, durationHrs: 2 },
        primaryFluids: ['Sterofundin ISO / Plasma-Lyte (losses & boluses)', 'D10W (separate basal GIR pump)', 'PRBC (10–15 mL/kg warmed)'],
        avoidFluids: ['Isolyte-P / D5W boluses (hyponatraemia!)', 'Undiluted D50W (IVH risk)', 'Ceftriaxone + Ca²⁺-containing fluids'],
        targets: 'CBG 60–140 mg/dL (GIR 4–6 mg/kg/min) · Temp 36.5–37.5°C · UOP ≥ 1–2 mL/kg/hr · EBV ' + m.ebvMl + ' mL',
        phases: [
          {
            name: 'Line 1: Basal Glucose Maintenance (Syringe Pump)',
            rate: 'D10W at ' + fmt(wt * 2.5) + '–' + fmt(wt * 3.6) + ' mL/hr (delivers GIR 4.2–6.0 mg/kg/min)',
            detail: 'Run on a dedicated syringe pump so resuscitation boluses never spike glucose! Alternatively use 1–2.5% Dextrose in balanced isotonic fluid at ' + maint + ' mL/hr (4 mL/kg/hr) with hourly CBG checks.'
          },
          {
            name: 'Line 2: Surgical / Third-Space Losses',
            rate: 'Sterofundin ISO or Plasma-Lyte ' + fmt(wt * 4) + '–' + fmt(wt * 8) + ' mL/hr (up to 10 mL/kg/hr in Gastroschisis/NEC)',
            detail: 'Never bolus glucose-containing fluid! Give ' + fmt(wt * 10) + ' mL (10 mL/kg) aliquots of warmed glucose-free isotonic crystalloid over 10–15 min for hypovolaemia.'
          },
          {
            name: 'Blood Loss & Hypoglycaemia Rescue',
            rate: 'PRBC ' + fmt(wt * 10) + '–' + fmt(wt * 15) + ' mL · Hypoglycaemia (<45 mg/dL): D10W ' + fmt(wt * 2) + ' mL IV',
            detail: 'EBV is only ' + m.ebvMl + ' mL — weigh every surgical gauze! Warm all fluids & blood; check ionized Ca²⁺ and K⁺ with PRBC transfusion.'
          }
        ],
        pearls: 'Separating basal glucose (syringe pump) from surgical replacement (glucose-free Sterofundin/Plasma-Lyte) prevents both fatal hypoglycaemia and osmotic hyperglycaemia.'
      },
      {
        id: 'pyloric_stenosis',
        ageGroup: 'neonate',
        ageBadge: 'Neonate / Infant (2–8 wk)',
        severity: 'warning',
        title: 'Infantile Pyloric Stenosis (Medical Emergency First!)',
        subtitle: 'Hypochloraemic, Hypokalaemic Metabolic Alkalosis -> 0.9% NS + KCl BEFORE OT',
        recommendedPatient: { age: 1.5, ageUnit: 'mo', sex: 'male', height: 56, weight: 4.2 },
        calcDefaults: { fluidId: 'normal_saline', fastingHrs: 4, traumaRate: 2, eblMl: 10, ascitesMlHr: 0, uopMlHr: 8, durationHrs: 1 },
        primaryFluids: ['0.9% Normal Saline (Initial Resuscitation)', 'D5NS + KCl 20–40 mEq/L (once voiding)'],
        avoidFluids: ["Ringer's Lactate / Balanced initially (contains buffer & insufficient Cl⁻ to correct alkalosis!)", 'Isolyte-P (hypotonic)'],
        targets: 'Delay surgery until: Cl⁻ > 100 mEq/L · HCO₃⁻ < 26 mEq/L · K⁺ > 3.5 mEq/L · Na⁺ > 135 · UOP ≥ 1–2 mL/kg/hr',
        phases: [
          {
            name: 'Step 1: Intravascular Resuscitation (Pre-Op)',
            rate: '0.9% Normal Saline ' + fmt(wt * 10) + '–' + fmt(wt * 20) + ' mL IV bolus (10–20 mL/kg)',
            detail: 'Pyloric stenosis is a MEDICAL, not surgical, emergency! High-chloride 0.9% NS (154 mEq/L Cl⁻) restores volume and provides chloride so kidneys can excrete excess bicarbonate.'
          },
          {
            name: 'Step 2: Deficit & Potassium Replacement',
            rate: 'D5NS (or D5 ½NS) + KCl 20–40 mEq/L at ' + fmt(maint * 1.5) + ' mL/hr (1.5× maintenance)',
            detail: 'Add KCl ONLY AFTER urine output is confirmed! Re-check VBG/electrolytes q6–12h until HCO₃⁻ < 26 and Cl⁻ > 100 mEq/L.'
          },
          {
            name: 'Step 3: Intraoperative Pyloromyotomy',
            rate: 'Isotonic balanced + 1% Dextrose at ' + maint + ' mL/hr (+ replace NG losses 1:1 with 0.9% NS)',
            detail: 'Uncorrected metabolic alkalosis causes severe post-operative central apnoea!'
          }
        ],
        pearls: 'One of the classic scenarios where 0.9% Normal Saline beats balanced crystalloids because the patient desperately needs chloride (154 mEq/L) to reverse metabolic alkalosis.'
      },

      // ==================== PAEDIATRIC SCENARIOS (5) ====================
      {
        id: 'paed_minor_espa',
        ageGroup: 'paed',
        ageBadge: 'Infant & Child (1m–16y)',
        severity: 'normal',
        title: 'Paediatric Day-Case / Minor OT (APA / ESPA)',
        subtitle: 'Isotonic Balanced + 1% Dextrose Basal · Zero Hypotonic Fluids',
        recommendedPatient: { age: 5, ageUnit: 'yr', sex: 'male', height: 108, weight: 18 },
        calcDefaults: { fluidId: 'benelyte_d1', fastingHrs: 2, traumaRate: 2, eblMl: 15, ascitesMlHr: 0, uopMlHr: 25, durationHrs: 1 },
        primaryFluids: ['1% Dextrose in Balanced ISO (Benelyte / D1-Sterofundin)', 'Sterofundin ISO (for any bolus)'],
        avoidFluids: ['Isolyte-P / 0.18%–0.45% hypotonic fluids (acute SIADH hyponatraemia!)'],
        targets: 'Liberal clear fluids up to 1 hr pre-op (ESPA) · Normoglycaemia · Euvolemia',
        phases: [
          {
            name: 'Basal Intraoperative Maintenance (4-2-1 Rule)',
            rate: '1% Dex Balanced ISO (Benelyte) at ' + maint + ' mL/hr',
            detail: 'Modern ESPA/APA consensus: Encourage clear liquids up to 1 hour pre-op (so minimal fasting deficit!). Run 1% Dextrose isotonic balanced fluid at 4-2-1 rate (' + maint + ' mL/hr).'
          },
          {
            name: 'If Prolonged Fasting (>4–6h) or Hypotension',
            rate: 'Glucose-free Sterofundin ISO / RL bolus ' + rMl(wt * 10) + ' mL (10 mL/kg)',
            detail: 'Use glucose-free balanced crystalloid for any bolus; resume oral fluids early in PACU.'
          }
        ],
        pearls: 'Never use hypotonic Isolyte-P in the paediatric OT. Surgical stress elevates ADH, causing water retention and rapid fatal hyponatraemia with hypotonic fluids.'
      },
      {
        id: 'paed_major_abd',
        ageGroup: 'paed',
        ageBadge: 'Child (1–16y)',
        severity: 'highlight',
        title: 'Paediatric Major Abdominal / Thoracic Surgery',
        subtitle: '4-2-1 Basal + 4–6 mL/kg/hr Surgical Losses + MABL Blood Triggers',
        recommendedPatient: { age: 6, ageUnit: 'yr', sex: 'female', height: 115, weight: 20 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 3, traumaRate: 5, eblMl: 150, ascitesMlHr: 0, uopMlHr: 25, durationHrs: 3 },
        primaryFluids: ['Sterofundin ISO / Plasma-Lyte', '1% Dex Balanced (basal)', 'Albumin 5% / PRBC (10–15 mL/kg)'],
        avoidFluids: ['Hypotonic Isolyte-P / D5W', 'HES starches'],
        targets: 'UOP ≥ 1 mL/kg/hr (' + rMl(wt) + ' mL/hr) · CRT < 2 s · Normal lactate · EBV ' + m.ebvMl + ' mL',
        phases: [
          {
            name: 'Basal + Third-Space Replacement',
            rate: 'Basal ' + maint + ' mL/hr (1% Dex ISO) + Surgical loss ' + rng(wt * 4, wt * 6) + ' mL/hr glucose-free Sterofundin ISO',
            detail: 'Total initial target ~' + rng(maint + wt * 4, maint + wt * 6) + ' mL/hr. Titrate boluses of ' + rMl(wt * 10) + ' mL (10 mL/kg) based on PPV/arterial waveform/lactate.'
          },
          {
            name: 'Haemorrhage / Colloid Escalation',
            rate: 'Albumin 5% ' + rMl(wt * 10) + ' mL · PRBC ' + rng(wt * 10, wt * 15) + ' mL when EBL ≥ MABL',
            detail: 'Check ABG, Hb, Ca²⁺ & BG q1–2h during long open paediatric cases.'
          }
        ],
        pearls: 'Children compensate for 25–30% blood volume loss with tachycardia before BP falls — hypotension is a LATE pre-arrest sign!'
      },
      {
        id: 'paed_sepsis',
        ageGroup: 'paed',
        ageBadge: 'Paediatric Crisis',
        severity: 'critical',
        title: 'Paediatric Septic Shock Resuscitation (SSC Paed)',
        subtitle: '10–20 mL/kg Balanced Boluses with Reassessment -> Early Epinephrine/NE',
        recommendedPatient: { age: 4, ageUnit: 'yr', sex: 'male', height: 102, weight: 16 },
        calcDefaults: { fluidId: 'plasmalyte', fastingHrs: 4, traumaRate: 4, eblMl: 0, ascitesMlHr: 0, uopMlHr: 12, durationHrs: 2 },
        primaryFluids: ['Plasma-Lyte A / Sterofundin ISO (Preferred over NS)', 'Albumin 5% (if refractory after 40 mL/kg)'],
        avoidFluids: ['HES (CONTRAINDICATED)', 'Isolyte-P / Hypotonic fluids'],
        targets: 'CRT < 2 s · Warm extremities · Normal HR/BP for age · UOP ≥ 1 mL/kg/hr · Clear lungs / no hepatomegaly',
        phases: [
          {
            name: 'First-Hour Titrated Boluses (ICU / OT Available)',
            rate: rMl(wt * 10) + '–' + rMl(wt * 20) + ' mL per bolus (10–20 mL/kg) over 10–15 min -> up to ' + rng(wt * 40, wt * 60) + ' mL in 1st hr',
            detail: 'CRITICAL: Check liver edge, lung crackles, SpO₂ & gallop after EVERY bolus! Stop boluses immediately if signs of fluid overload develop.'
          },
          {
            name: 'Fluid-Refractory Shock (After 40–60 mL/kg)',
            rate: 'Start Epinephrine (cold shock) or Norepinephrine (warm shock) 0.05–0.3 mcg/kg/min + Albumin 5% ' + rMl(wt * 10) + ' mL',
            detail: 'May start dilute peripheral Epinephrine/NE early while establishing central access; check CBG (treat < 60 with D10W ' + rMl(wt * 2) + ' mL) & ionized Ca²⁺.'
          }
        ],
        pearls: 'Balanced crystalloids (Sterofundin / Plasma-Lyte) reduce hyperchloraemic acidosis and AKI compared to 0.9% NS in paediatric septic shock.'
      },
      {
        id: 'paed_dka',
        ageGroup: 'paed',
        ageBadge: 'Paediatric Metabolic',
        severity: 'critical',
        title: 'Paediatric DKA Fluid Protocol (ISPAD / PECARN)',
        subtitle: 'Cautious 10 mL/kg Bolus -> 48-Hr Deficit + Maint. (Cerebral Oedema Protection!)',
        recommendedPatient: { age: 9, ageUnit: 'yr', sex: 'female', height: 132, weight: 28 },
        calcDefaults: { fluidId: 'plasmalyte', fastingHrs: 6, traumaRate: 0, eblMl: 0, ascitesMlHr: 0, uopMlHr: 40, durationHrs: 4 },
        primaryFluids: ['0.9% NS or Plasma-Lyte (Initial)', 'D5 ½NS or D5NS + KCl 40 mEq/L (once BG < 250–300)'],
        avoidFluids: ['Aggressive >20 mL/kg rapid boluses (cerebral oedema!)', 'NaHCO₃ routine bolus (↑cerebral oedema risk!)'],
        targets: 'Gradual BG drop 50–100 mg/dL/hr · Rising corrected Na⁺ · Close neuro checks q1h · Start Insulin AFTER 1st hr fluid!',
        phases: [
          {
            name: 'Hour 1: Cautious Initial Expansion',
            rate: rMl(wt * 10) + ' mL (10 mL/kg) 0.9% NS or Plasma-Lyte over 30–60 min',
            detail: 'Repeat 10 mL/kg ONLY if poor perfusion persists. Do NOT start insulin bolus or infusion until 1 hour of IV fluid has run.'
          },
          {
            name: 'Hours 2–48: Deficit (5–10%) + Maintenance',
            rate: 'Est. 7.5% deficit (' + rMl(wt * 75) + ' mL) over 48h = ' + rMl((wt * 75) / 48) + ' mL/hr + Maint ' + maint + ' mL/hr = ' + rMl(maint + (wt * 75) / 48) + ' mL/hr',
            detail: 'Add KCl 40 mEq/L once K⁺ < 5.5 and voiding (if K⁺ < 3.3 HOLD insulin and replace K⁺ first!).'
          },
          {
            name: 'Transition When BG < 250–300 mg/dL',
            rate: 'Switch to D5NS or D5 ½NS + KCl at same rate (' + rMl(maint + (wt * 75) / 48) + ' mL/hr)',
            detail: 'Keep insulin running at 0.05–0.1 U/kg/hr until pH > 7.30 and anion gap closes! Have 3% HTS (' + rMl(wt * 3) + ' mL) or Mannitol at bedside for cerebral oedema.'
          }
        ],
        pearls: 'Cerebral oedema is the #1 fatal complication of paediatric DKA — avoid insulin boluses, avoid NaHCO₃, and never drop serum osmolality too rapidly.'
      },
      {
        id: 'paed_burns',
        ageGroup: 'paed',
        ageBadge: 'Paediatric Burns',
        severity: 'warning',
        title: 'Paediatric Thermal Burns (>10% TBSA — Parkland + Maint)',
        subtitle: '3–4 mL/kg/%TBSA Balanced Crystalloid PLUS 4-2-1 Dextrose Maintenance (<30 kg)',
        recommendedPatient: { age: 5, ageUnit: 'yr', sex: 'male', height: 108, weight: 18 },
        calcDefaults: { fluidId: 'ringers_lactate', fastingHrs: 2, traumaRate: 6, eblMl: 50, ascitesMlHr: 0, uopMlHr: 25, durationHrs: 4 },
        primaryFluids: ["Ringer's Lactate / Sterofundin ISO (Parkland)", 'D5NS / 1% Dex Balanced (Maintenance in <30 kg)'],
        avoidFluids: ['Hypotonic Isolyte-P', 'HES starches'],
        targets: 'UOP 1.0–2.0 mL/kg/hr (' + rMl(wt) + '–' + rMl(wt * 2) + ' mL/hr) · Use Burn Calculator in Tab 3 for exact %TBSA!',
        phases: [
          {
            name: 'Example 20% TBSA — First 8 Hours (from burn time)',
            rate: 'Parkland (3–4 mL/kg/%): ' + rng((wt * 20 * 3) / 16, (wt * 20 * 4) / 16) + ' mL/hr RL/Sterofundin + Maint ' + maint + ' mL/hr D5-ISO',
            detail: 'Children < 30 kg have tiny glycogen stores — ALWAYS run separate 4-2-1 dextrose maintenance alongside Parkland resuscitation!'
          },
          {
            name: 'Hours 8–24 & Titration',
            rate: 'Halve Parkland rate to ' + rng((wt * 20 * 3) / 32, (wt * 20 * 4) / 32) + ' mL/hr + Maint ' + maint + ' mL/hr',
            detail: 'Titrate hourly rate ±20% strictly to UOP 1–2 mL/kg/hr (open Tab 3 Parkland Calculator for custom %TBSA & hours elapsed).'
          }
        ],
        pearls: 'Parkland is ONLY a starting estimate — over-resuscitation ("fluid creep") causes abdominal compartment syndrome and airway oedema.'
      },

      // ==================== ADULT MAJOR & CRISIS SCENARIOS (7) ====================
      {
        id: 'adult_minor_eras',
        ageGroup: 'adult',
        ageBadge: 'Adult Routine OT',
        severity: 'normal',
        title: 'Adult — Minor / Day-Case Surgery (ERAS Zero-Balance)',
        subtitle: 'Balanced Crystalloid 1–2 mL/kg/hr · Early Oral Intake',
        recommendedPatient: { age: 35, ageUnit: 'yr', sex: 'male', height: 174, weight: 72 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 2, traumaRate: 1.5, eblMl: 50, ascitesMlHr: 0, uopMlHr: 50, durationHrs: 1.5 },
        primaryFluids: ['Sterofundin ISO', "Ringer's Lactate", 'Plasma-Lyte A'],
        avoidFluids: ['Large volumes of 0.9% NS', 'Routine colloids'],
        targets: 'Total IV fluid 500–1500 mL · PONV reduction · Zero net weight gain',
        phases: [
          {
            name: 'Intraoperative Infusion',
            rate: rng(effWt * 1.5, effWt * 2.5) + ' mL/hr balanced crystalloid (total ~1 L over 1–2h)',
            detail: 'Moderate 1 L crystalloid reduces postoperative nausea/vomiting & dizziness in fasted day-case patients without causing tissue oedema.'
          }
        ],
        pearls: 'Patients who drank clear fluids 2 hours pre-op are euvolemic — avoid outdated aggressive "fasting deficit" flooding.'
      },
      {
        id: 'adult_major_eras',
        ageGroup: 'adult',
        ageBadge: 'Adult Major OT',
        severity: 'highlight',
        title: 'Adult — Major Abdominal / ERAS (RELIEF-Guided GDT)',
        subtitle: 'Balanced 3–5 mL/kg/hr Basal + 250 mL PPV/SV-Guided Boluses',
        recommendedPatient: { age: 58, ageUnit: 'yr', sex: 'male', height: 172, weight: 74 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 2, traumaRate: 4, eblMl: 450, ascitesMlHr: 0, uopMlHr: 45, durationHrs: 4 },
        primaryFluids: ['Sterofundin ISO', 'Plasma-Lyte A / Kabilyte', "Ringer's Lactate"],
        avoidFluids: ['Overly restrictive <2 mL/kg/hr (RELIEF trial: ↑AKI!)', 'Excessive >10 mL/kg/hr (bowel oedema & anastomotic leak)', '0.9% NS > 2 L'],
        targets: 'PPV / SVV < 12% · MAP ≥ 65 mmHg · UOP ≥ 0.5 mL/kg/hr (' + rMl(effWt * 0.5) + ' mL/hr) · Net balance +0.5 to +1.5 L',
        phases: [
          {
            name: 'Basal Intraoperative Maintenance',
            rate: rng(effWt * 3, effWt * 5) + ' mL/hr Sterofundin ISO or Plasma-Lyte',
            detail: 'RELIEF trial (3000 patients, NEJM) showed moderately liberal balanced therapy (~3–5 mL/kg/hr) causes significantly LESS AKI than strict zero-fluid restriction.'
          },
          {
            name: 'Goal-Directed Bolus Protocol (GDT)',
            rate: '250 mL balanced crystalloid (or Albumin 5% if high blood loss) over 5–10 min ONLY when PPV > 12% or SV rises > 10%',
            detail: 'If hypotensive with PPV < 10% (vasodilation from epidural/volatiles), treat with Phenylephrine / Norepinephrine instead of flooding with fluid!'
          }
        ],
        pearls: 'Epidural or volatile-induced hypotension with a normal PPV/SVV responds to a vasopressor, NOT liters of crystalloid that cause anastomotic oedema.'
      },
      {
        id: 'adult_neuro_tbi',
        ageGroup: 'adult',
        ageBadge: 'Neuro / TBI',
        severity: 'critical',
        title: 'Neurosurgery / Severe TBI & Craniotomy',
        subtitle: 'Strictly ISO-OSMOLAR (Sterofundin ISO 309 / 0.9% NS 308) · ZERO Hypotonic / Albumin!',
        recommendedPatient: { age: 42, ageUnit: 'yr', sex: 'male', height: 175, weight: 75 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 2, traumaRate: 2.5, eblMl: 350, ascitesMlHr: 0, uopMlHr: 60, durationHrs: 4 },
        primaryFluids: ['Sterofundin ISO (309 mOsm/L — Ideal!)', '0.9% Normal Saline (308 mOsm/L)', '3% HTS or Mannitol 20% (Brain Relaxation)'],
        avoidFluids: ["Ringer's Lactate (273 mOsm/L hypotonic -> ↑ICP!)", 'Human Albumin 4%/5%/20% (SAFE-TBI ↑mortality!)', 'D5W / 0.45% NS / Isolyte-P'],
        targets: 'Euvolemia · CPP 60–70 mmHg · Na⁺ 140–145 mEq/L · Serum Osm 295–315 mOsm/kg · BG 110–180 mg/dL',
        phases: [
          {
            name: 'Maintenance & Volume Replacement',
            rate: rng(effWt * 1.5, effWt * 3) + ' mL/hr Sterofundin ISO (or alternate Sterofundin / 0.9% NS)',
            detail: 'Sterofundin ISO (Na 145, Osm 309) provides true plasma iso-osmolality WITHOUT the severe hyperchloraemic acidosis of pure 0.9% NS.'
          },
          {
            name: 'Osmotherapy for Brain Relaxation / Raised ICP',
            rate: 'Mannitol 20%: ' + rMl(wt * 2.5) + ' mL (0.5 g/kg) over 15–20m  OR  3% HTS: ' + rMl(Math.min(250, wt * 3)) + ' mL over 15m',
            detail: 'Prefer 3% HTS if patient is hypotensive or hypovolaemic; replace Mannitol-induced diuresis 1:1 with Sterofundin ISO / NS to preserve CPP!'
          }
        ],
        pearls: 'SAFE-TBI landmark trial: Albumin significantly increased 2-year mortality in TBI patients compared to isotonic crystalloids. Sterofundin ISO (309 mOsm/L) is the ideal neuroanaesthesia maintenance fluid.'
      },
      {
        id: 'adult_trauma_mtp',
        ageGroup: 'adult',
        ageBadge: 'Adult Trauma',
        severity: 'critical',
        title: 'Major Trauma & Massive Haemorrhage (1:1:1 MTP)',
        subtitle: 'Limit Crystalloids (<1 L) · Early 1:1:1 Blood + TXA + Calcium · Permissive Hypotension',
        recommendedPatient: { age: 30, ageUnit: 'yr', sex: 'male', height: 176, weight: 75 },
        calcDefaults: { fluidId: 'plasmalyte', fastingHrs: 0, traumaRate: 5, eblMl: 1800, ascitesMlHr: 0, uopMlHr: 25, durationHrs: 3 },
        primaryFluids: ['PRBC : FFP : Platelets (1:1:1 Ratio)', 'Plasma-Lyte A (Ca²⁺-free blood line)', 'Cryoprecipitate / Fibrinogen'],
        avoidFluids: ['Large crystalloid resuscitation >1–1.5 L (lethal triad: hypothermia, acidosis, dilutional coagulopathy!)', 'HES starches'],
        targets: 'Permissive SBP 80–90 mmHg (UNLESS TBI -> MAP ≥ 80!) · Temp > 36°C · iCa²⁺ > 1.1 mmol/L · Fib > 1.5–2.0 g/L',
        phases: [
          {
            name: 'Immediate Resuscitation & TXA',
            rate: 'Limit Plasma-Lyte to ≤ 500–1000 mL · Give TXA ' + rMl(Math.min(1000, wt * 15)) + ' mg IV over 10 min (within 3h)',
            detail: 'Activate Massive Transfusion Protocol immediately for ABC score ≥ 2, shock index > 1.0, or ongoing EBL > 30% EBV (' + rMl(m.ebvMl * 0.3) + ' mL).'
          },
          {
            name: 'Balanced Blood Product Packs + Calcium',
            rate: 'Pack 1: 4 U PRBC + 4 U FFP + 1 SDP (or 10–15 mL/kg paed) + CaCl₂ 10% ' + rMl(Math.min(1000, wt * 15)) + ' mg after every 2–4 units',
            detail: 'Warm all blood via rapid infuser; guide ongoing packs with ROTEM/TEG and serial ABG/Hb/iCa²⁺/K⁺.'
          }
        ],
        pearls: 'Never give liters of cold crystalloid to a bleeding trauma patient — it pops the clot, chills the patient, and dilutes clotting factors.'
      },
      {
        id: 'adult_sepsis',
        ageGroup: 'adult',
        ageBadge: 'Adult ICU / OT',
        severity: 'critical',
        title: 'Adult Septic Shock (Surviving Sepsis Campaign)',
        subtitle: '30 mL/kg Balanced Crystalloid -> Dynamic Reassessment -> Early NE + Albumin',
        recommendedPatient: { age: 62, ageUnit: 'yr', sex: 'male', height: 170, weight: 72 },
        calcDefaults: { fluidId: 'plasmalyte', fastingHrs: 4, traumaRate: 4, eblMl: 100, ascitesMlHr: 0, uopMlHr: 25, durationHrs: 3 },
        primaryFluids: ['Plasma-Lyte A / Sterofundin ISO (SMART trial)', 'Human Albumin 5% or 20% (after large crystalloid vol)'],
        avoidFluids: ['HES (BLACK BOX CONTRAINDICATION — ↑mortality & RRT!)', 'Large-volume 0.9% NS (↑AKI & MAKE30)'],
        targets: 'MAP ≥ 65 mmHg (early Norepinephrine) · Lactate clearance · PPV < 12% / PLR negative · UOP ≥ 0.5 mL/kg/hr',
        phases: [
          {
            name: 'Initial Resuscitation (First 1–3 Hours)',
            rate: rMl(effWt * 30) + ' mL total (30 mL/kg) Plasma-Lyte or Sterofundin ISO in 500 mL dynamic boluses',
            detail: 'SMART & SALT-ED trials favor balanced crystalloids over 0.9% NS to prevent AKI & hyperchloraemic acidosis. Reassess lung ultrasound / PPV / passive leg raise after each 500 mL.'
          },
          {
            name: 'Ongoing Vasopressor & Albumin Adjunct',
            rate: 'Start Norepinephrine early (MAP ≥ 65) + Albumin 5% 250–500 mL (or 20% 100 mL) if > 3–4 L crystalloid given',
            detail: 'Avoid chasing vasoplegic hypotension with endless liters of crystalloid -> causes ARDS & prolonged ventilation.'
          }
        ],
        pearls: 'In morbid obesity (BMI ≥ 35), calculate the 30 mL/kg sepsis bundle on Adjusted Body Weight (' + abw + ' kg -> ' + rMl(abw * 30) + ' mL) rather than TBW to prevent massive fluid overload.'
      },
      {
        id: 'adult_burns',
        ageGroup: 'adult',
        ageBadge: 'Adult Burns',
        severity: 'warning',
        title: 'Adult Major Thermal Burns (>20% TBSA — Parkland / ABA)',
        subtitle: '2–4 mL/kg/%TBSA Balanced Crystalloid (½ First 8h, ½ Next 16h)',
        recommendedPatient: { age: 36, ageUnit: 'yr', sex: 'male', height: 174, weight: 75 },
        calcDefaults: { fluidId: 'ringers_lactate', fastingHrs: 0, traumaRate: 6, eblMl: 100, ascitesMlHr: 0, uopMlHr: 40, durationHrs: 8 },
        primaryFluids: ["Ringer's Lactate / Sterofundin ISO", 'Albumin 5% (rescue after 12–24h if fluid creep)'],
        avoidFluids: ['0.9% NS (severe hyperchloraemic acidosis at burn volumes!)', 'HES starches'],
        targets: 'UOP 0.5 mL/kg/hr (' + rMl(effWt * 0.5) + ' mL/hr) · Electrical burns/rhabdo: UOP 1.0 mL/kg/hr · Avoid fluid creep!',
        phases: [
          {
            name: 'Example 30% TBSA — First 8 Hours (from burn time)',
            rate: 'ABA (2 mL) to Parkland (4 mL): ' + rng((wt * 30 * 2) / 16, (wt * 30 * 4) / 16) + ' mL/hr RL or Sterofundin ISO',
            detail: 'Modern ABA consensus starts at 2 mL/kg/%TBSA in adults (4 mL in electrical/inhalation burns) and titrates hourly to UOP 0.5 mL/kg/hr. Use Tab 3 Burn Calculator for exact %TBSA!'
          },
          {
            name: 'Hours 8–24 & Colloid Rescue',
            rate: 'Halve rate to ' + rng((wt * 30 * 2) / 32, (wt * 30 * 4) / 32) + ' mL/hr · Add Albumin 5% if exceeding >6 mL/kg/%TBSA',
            detail: 'Do NOT aggressively chase mild hypotension with extra liters if UOP is already > 1 mL/kg/hr.'
          }
        ],
        pearls: 'Clock starts from the TIME OF BURN INJURY, not hospital arrival! Subtract pre-hospital fluids from the first 8-hour allotment.'
      },
      {
        id: 'adult_turp',
        ageGroup: 'adult',
        ageBadge: 'Urology / Elderly',
        severity: 'warning',
        title: 'TURP / Hysteroscopy (Glycine Absorption & TURP Syndrome)',
        subtitle: 'Restrict IV Crystalloids · Monitor Na⁺ & Neuro -> 3% HTS Rescue if Na⁺ < 120',
        recommendedPatient: { age: 70, ageUnit: 'yr', sex: 'male', height: 168, weight: 68 },
        calcDefaults: { fluidId: 'normal_saline', fastingHrs: 2, traumaRate: 1, eblMl: 150, ascitesMlHr: 0, uopMlHr: 40, durationHrs: 1.5 },
        primaryFluids: ['0.9% Normal Saline / Sterofundin ISO (Restricted!)', '3% Hypertonic Saline (if TURP Syndrome)'],
        avoidFluids: ["Ringer's Lactate / Hypotonic fluids (worsen hyponatraemia!)", 'Excessive IV fluid loading'],
        targets: 'Awake spinal anaesthesia (early neuro detection!) · Resection time < 60 min · Na⁺ > 130 mEq/L',
        phases: [
          {
            name: 'Intraoperative Restrictive Strategy',
            rate: 'Restrict IV 0.9% NS or Sterofundin ISO to ' + rng(effWt * 1, effWt * 2) + ' mL/hr',
            detail: 'Monopolar 1.5% glycine irrigation is absorbed at ~10–30 mL/min (~1–2 L per hour!) causing dilutional hyponatraemia, hypervolaemia & glycine visual toxicity (transient blindness).'
          },
          {
            name: 'TURP Syndrome Rescue (Na⁺ < 120 + Confusion / Seizures)',
            rate: 'STOP surgery + 3% HTS ' + rMl(Math.min(150, wt * 2)) + ' mL over 15–20 min + Furosemide 20–40 mg IV',
            detail: 'Aim to raise Na⁺ acutely by 4–6 mEq/L to stop seizures/coma, while capping 24-hr rise ≤ 8 mEq/L.'
          }
        ],
        pearls: 'Bipolar TURP uses 0.9% saline irrigation, eliminating hyponatraemia — though intravascular volume overload / pulmonary oedema can still occur!'
      },

      // ==================== OBSTETRIC & ELDERLY SCENARIOS (2) ====================
      {
        id: 'obstetric_lscs_pph',
        ageGroup: 'obstetric',
        ageBadge: 'Obstetric (Female)',
        severity: 'highlight',
        title: 'Obstetric — C-Section Spinal Co-Load & Major PPH',
        subtitle: '10–15 mL/kg Co-Load + Phenylephrine -> Early TXA, Blood & Fibrinogen in PPH',
        recommendedPatient: { age: 29, ageUnit: 'yr', sex: 'female', height: 162, weight: 76 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 2, traumaRate: 3, eblMl: 600, ascitesMlHr: 0, uopMlHr: 50, durationHrs: 1.5 },
        primaryFluids: ['Sterofundin ISO / Plasma-Lyte / RL (Co-load)', 'PRBC + FFP + Cryoprecipitate (Major PPH)'],
        avoidFluids: ['Pre-loading >2 L crystalloid in Preeclampsia (flash pulmonary oedema!)', 'D5W boluses (neonatal rebound hypoglycaemia!)'],
        targets: 'MAP ≥ 90% baseline (Phenylephrine 50 mcg/min) · PPH Fibrinogen ≥ 2.0 g/L · Left uterine tilt',
        phases: [
          {
            name: 'Spinal Anaesthesia Co-Load (Normotensive)',
            rate: 'Rapid co-load ' + rMl(wt * 10) + '–' + rMl(Math.min(1000, wt * 15)) + ' mL Sterofundin / RL at intrathecal injection + Phenylephrine',
            detail: 'In Severe Preeclampsia, RESTRICT total maintenance + co-load to ~80 mL/hr (max 250–500 mL bolus) due to high pulmonary oedema risk!'
          },
          {
            name: 'Major Obstetric Haemorrhage (PPH > 1000 mL)',
            rate: 'Limit crystalloid ≤ 2 L · TXA 1 g IV + PRBC : FFP (1:1) + Cryoprecipitate 10 U (target Fib > 2.0 g/L)',
            detail: 'Term pregnant fibrinogen is normally 4–6 g/L — a drop below 2.0 g/L has 100% positive predictive value for severe PPH!'
          }
        ],
        pearls: 'Never give dextrose boluses before delivery — maternal hyperglycaemia crosses the placenta and triggers fetal insulin surge -> neonatal hypoglycaemia.'
      },
      {
        id: 'elderly_cardiac',
        ageGroup: 'elderly',
        ageBadge: 'Elderly / HFrEF (≥65y)',
        severity: 'warning',
        title: 'Elderly Frail / Heart Failure / Aortic Stenosis',
        subtitle: 'Cautious 1–2 mL/kg/hr + 100–150 mL Mini-Challenges · Early Vasopressor',
        recommendedPatient: { age: 78, ageUnit: 'yr', sex: 'female', height: 158, weight: 54 },
        calcDefaults: { fluidId: 'sterofundin_iso', fastingHrs: 2, traumaRate: 1.5, eblMl: 200, ascitesMlHr: 0, uopMlHr: 30, durationHrs: 2.5 },
        primaryFluids: ['Sterofundin ISO / Plasma-Lyte (Low Volume)', 'PRBC slowly (if Hb < 8 g/dL — prevent TACO)'],
        avoidFluids: ['Rapid 500–1000 mL blind boluses (acute flash pulmonary oedema!)', '0.9% NS (salt/Cl⁻ overload)'],
        targets: 'MAP within ±15–20% baseline · Preserve sinus rhythm · Lung POCUS A-lines (stop if B-lines appear!)',
        phases: [
          {
            name: 'Basal & Mini-Fluid Challenge Protocol',
            rate: 'Basal ' + rng(effWt * 1, effWt * 2) + ' mL/hr balanced crystalloid · Mini-bolus 100–150 mL over 5–10 min',
            detail: 'Use early Phenylephrine / Norepinephrine for anaesthetic vasodilation rather than fluid loading. Transfuse PRBCs slowly (1 unit over 2–3 hrs) if non-bleeding to avoid TACO.'
          }
        ],
        pearls: 'Stiff elderly ventricles sit on a steep Starling curve — both hypovolaemia (preload-dependent AS/diastolic dysfunction) and 1 L excess fluid (flash pulmonary oedema) are poorly tolerated.'
      }
    ];
  };
})(window.PharmaCalc);
