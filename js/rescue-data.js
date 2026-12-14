/* ==========================================================================
   Enesthesia PharmaCalc v1.1 — Emergency Toxicity & Rescue Protocols
   (ASRA LAST, MHAUS Malignant Hyperthermia, NAP6/AAGBI Anaphylaxis,
    CICO Sugammadex 16 mg/kg, & Live Weight-Calculated Antidote Table)
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  P.buildRescueProtocols = function (m) {
    var wt = m.tbw;
    var ibw = Math.min(m.tbw, m.ibw);
    var fmt = P.fmtNum;

    // 1. ASRA LAST (2020) — Exact <70 kg vs >=70 kg Branching
    var isHeavy = wt >= 70;
    var lastBolusMl = isHeavy ? 100 : Math.round(wt * 1.5);
    var lastInfMlMin = isHeavy ? null : fmt(wt * 0.25);
    var lastInfMlHr = isHeavy ? '800–1000 mL/hr (200–250 mL over 15–20m)' : (Math.round(wt * 0.25 * 60) + ' mL/hr (' + lastInfMlMin + ' mL/min)');
    var lastMaxMl = Math.round(wt * 12);
    var lastEpiMcg = Math.min(100, Math.round(wt * 1.0));
    var lastMidazMg = fmt(Math.min(5, wt * 0.05));

    // 2. MHAUS Malignant Hyperthermia
    var dantInitialMg = Math.round(wt * 2.5);
    var dantVials20 = Math.ceil(dantInitialMg / 20);
    var dantWaterMl = dantVials20 * 60;
    var ryanodexVials = Math.ceil(dantInitialMg / 250);
    var dantMax10Mg = Math.round(wt * 10);
    var mhCaClMg = Math.min(1000, Math.round(wt * 15));
    var mhInsU = fmt(Math.min(10, wt * 0.1));

    // 3. Perioperative Anaphylaxis (NAP6 / AAGBI)
    var anaEpiIv = m.isPaed ? (fmt(Math.min(100, wt * 1.0)) + '–' + fmt(Math.min(200, wt * 2.0)) + ' mcg IV') : '50 mcg IV (Grade II) / 100–200 mcg IV (Grade III)';
    var anaEpiIm = m.isPaed ? (fmt(Math.min(500, wt * 10)) + ' mcg IM') : '500 mcg (0.5 mg) IM';
    var anaFluidMl = Math.min(1000, Math.round(wt * 20));
    var anaHydroMg = Math.min(200, Math.round(wt * 2));
    var anaGlucMg = m.isPaed ? fmt(Math.min(2, wt * 0.03)) : '1–2';

    // 4. CICO Emergency NMBA Reversal (Sugammadex 16 mg/kg TBW)
    var cicoSugMg = Math.round(wt * 16);
    var cicoSugMl = fmt(cicoSugMg / 100);
    var cicoVials200 = Math.ceil(cicoSugMg / 200);

    var cards = [
      {
        id: 'last',
        badge: 'ASRA 2020',
        severity: 'critical',
        title: 'Local Anaesthetic Systemic Toxicity (LAST)',
        subtitle: 'Intralipid 20% Protocol · ' + (isHeavy ? 'Patient ≥ 70 kg Fixed Regimen' : 'Patient < 70 kg Weight-Based Regimen'),
        drugId: 'intralipid',
        steps: [
          { k: '1. Immediate Action', v: 'STOP LA injection. Call for help & Lipid Rescue Kit. Secure airway, 100% O₂, avoid hypercapnia/acidosis.' },
          { k: '2. Intralipid 20% Bolus', v: lastBolusMl + ' mL IV over 2–3 min (' + (isHeavy ? 'fixed ≥70 kg' : '1.5 mL/kg') + '). Repeat once if persistent collapse.' },
          { k: '3. Intralipid 20% Infusion', v: lastInfMlHr + ' · Max cumulative limit: ' + lastMaxMl + ' mL (12 mL/kg).' },
          { k: '4. Seizure Control', v: 'Midazolam ' + lastMidazMg + ' mg IV (avoid large Propofol doses if haemodynamically unstable).' },
          { k: '5. Modified ACLS', v: 'Reduce Epinephrine to ≤ ' + lastEpiMcg + ' mcg IV (≤1 mcg/kg)! AVOID Vasopressin, CCBs, β-blockers & Lidocaine.' }
        ]
      },
      {
        id: 'mh',
        badge: 'MHAUS',
        severity: 'critical',
        title: 'Malignant Hyperthermia (MH) Crisis',
        subtitle: 'Dantrolene Sodium 2.5 mg/kg TBW (' + wt + ' kg)',
        drugId: 'dantrolene',
        steps: [
          { k: '1. Stop Triggers', v: 'Turn Volatile OFF immediately. Hyperventilate with 100% O₂ ≥ 10 L/min (insert charcoal filters if available).' },
          { k: '2. Dantrolene Load', v: dantInitialMg + ' mg IV rapid push (2.5 mg/kg). Repeat until ↑EtCO₂/rigidity/temp resolve (up to ' + dantMax10Mg + ' mg).' },
          { k: '3. Vial Preparation', v: 'Dantrium/Revonto (20 mg): ' + dantVials20 + ' vials + ' + dantWaterMl + ' mL sterile water · OR Ryanodex (250 mg): ' + ryanodexVials + ' vial(s) + ' + (ryanodexVials * 5) + ' mL water.' },
          { k: '4. Hyperkalaemia & Cooling', v: 'CaCl₂ 10% ' + mhCaClMg + ' mg IV + Regular Insulin ' + mhInsU + ' U + Dextrose + NaHCO₃. Active cooling until < 38°C.' },
          { k: '5. Avoid', v: 'NEVER give Calcium Channel Blockers (Verapamil/Diltiazem) with Dantrolene -> fatal hyperkalaemic arrest!' }
        ]
      },
      {
        id: 'anaphylaxis',
        badge: 'NAP6 / AAGBI',
        severity: 'danger',
        title: 'Perioperative Anaphylaxis (Grade II–IV)',
        subtitle: 'IV Epinephrine + Aggressive Crystalloid (' + wt + ' kg)',
        drugId: 'epinephrine',
        steps: [
          { k: '1. Remove Trigger', v: 'Stop antibiotics, colloids, chlorhexidine, latex, or suspected NMBA. Call for help; 100% O₂ & elevate legs.' },
          { k: '2. Epinephrine (First-Line)', v: anaEpiIv + ' (if no IV access: ' + anaEpiIm + '). Repeat q1–2 min; start infusion if refractory.' },
          { k: '3. Rapid Fluid Bolus', v: anaFluidMl + ' mL balanced crystalloid rapidly (20 mL/kg); repeat generously for capillary leak.' },
          { k: '4. Secondary Adjuncts', v: 'Hydrocortisone ' + anaHydroMg + ' mg IV + Antihistamine + Salbutamol in-line if persistent bronchospasm.' },
          { k: '5. β-Blocked Refractory Shock', v: 'Glucagon ' + anaGlucMg + ' mg IV + Vasopressin/Norepinephrine infusion. Send Mast Cell Tryptase (1h, 3h, 24h).' }
        ]
      },
      {
        id: 'cico',
        badge: 'DAS / CICO',
        severity: 'warning',
        title: 'CICO Immediate Rocuronium Reversal',
        subtitle: 'Sugammadex 16 mg/kg TBW (' + wt + ' kg)',
        drugId: 'sugammadex',
        steps: [
          { k: '1. Emergency Dose', v: cicoSugMg + ' mg IV rapid bolus (16 mg/kg TBW) — reverses 1.2 mg/kg Rocuronium within ~1.5–3 min.' },
          { k: '2. Volume & Vials', v: cicoSugMl + ' mL of 100 mg/mL solution (' + cicoVials200 + ' × 200 mg vials).' },
          { k: '3. Critical Caveat', v: 'Does NOT reverse airway oedema, laryngospasm, Propofol/opioid apnoea, or Atracurium/Cisatracurium!' },
          { k: '4. Parallel Action', v: 'Continue oxygenation attempts & prepare eFONA (scalpel-bougie-tube) without delaying for drug draw-up.' }
        ]
      }
    ];

    var quickTable = [
      { toxin: 'Opioid Overdose / Apnoea',      antidote: 'Naloxone',            drugId: 'naloxone',         dose: (m.isPaed ? (fmt(Math.min(400, wt * 10)) + ' mcg IV') : '40–100 mcg IV q2m (max 400 mcg)'), note: 'Titrate to RR > 10; watch for renarcotization.' },
      { toxin: 'Benzodiazepine Oversedation',   antidote: 'Flumazenil',          drugId: 'flumazenil',       dose: fmt(Math.min(0.2, wt * 0.01)) + ' mg IV q60s (max 1 mg)', note: 'Avoid in chronic benzo/TCA/seizure patients.' },
      { toxin: 'Central Anticholinergic Delirium',antidote: 'Physostigmine',     drugId: 'physostigmine',    dose: fmt(Math.min(2, wt * 0.02)) + ' mg IV over 3–5 min', note: 'Reverses Atropine/Scopolamine delirium.' },
      { toxin: 'Residual NMBA (Roc/Vec)',       antidote: 'Sugammadex',          drugId: 'sugammadex',       dose: Math.round(wt * 2) + ' mg (TOF ≥2) / ' + Math.round(wt * 4) + ' mg (Deep)', note: 'Instant reversal; monitor for bradycardia.' },
      { toxin: 'Residual NMBA (Any NDMR)',      antidote: 'Neostigmine + Glyco', drugId: 'neostigmine',      dose: fmt(Math.min(5, wt * 0.05)) + ' mg Neo + ' + fmt(Math.min(1, wt * 0.01)) + ' mg Glyco', note: 'Only give when TOF ≥ 2 twitches.' },
      { toxin: 'Methaemoglobinaemia (Prilocaine)',antidote: 'Methylene Blue 1%', drugId: 'methylene_blue',   dose: fmt(Math.min(200, ibw * 1.5)) + ' mg IV over 5–10 min', note: '1–2 mg/kg; avoid in G6PD & SSRI use.' },
      { toxin: 'Magnesium Toxicity (Lost DTR)', antidote: 'Calcium Gluconate 10%',drugId: 'calcium_gluconate',dose: fmt(Math.min(1000, wt * 30)) + ' mg (' + fmt(Math.min(10, wt * 0.3)) + ' mL) IV', note: 'Stop MgSO₄ immediately.' },
      { toxin: 'Heparin Bleeding / Overdose',   antidote: 'Protamine Sulphate',  drugId: 'protamine',        dose: '1 mg per 100 IU Heparin (max 50 mg) over 10m', note: 'Slow infusion to avoid Type I/III reaction.' },
      { toxin: 'SNP Cyanide Toxicity',          antidote: 'Hydroxocobalamin',    drugId: 'hydroxocobalamin', dose: fmt(Math.min(5000, wt * 70)) + ' mg IV over 15 min', note: '5 g adult / 70 mg/kg paed.' },
      { toxin: 'Vasopressor Extravasation',     antidote: 'Phentolamine',        drugId: 'phentolamine',     dose: '5–10 mg in 10–15 mL NS infiltrated locally', note: 'Infiltrate blanched skin promptly.' },
      { toxin: 'β-Blocker / CCB Shock',         antidote: 'Glucagon + CaCl₂',    drugId: 'glucagon',         dose: 'Glucagon ' + fmt(Math.min(5, wt * 0.05)) + ' mg + CaCl₂ ' + Math.min(1000, Math.round(wt * 15)) + ' mg', note: 'Give Ondansetron before Glucagon.' },
      { toxin: 'Acute Hyperkalaemia (Peaked T)',antidote: 'CaCl₂ + Insulin/Dex', drugId: 'calcium_chloride', dose: 'CaCl₂ ' + mhCaClMg + ' mg + Insulin ' + mhInsU + ' U + Dextrose', note: 'Plus Salbutamol neb + NaHCO₃ if acidotic.' }
    ];

    return { cards: cards, quickTable: quickTable };
  };
})(window.PharmaCalc);
