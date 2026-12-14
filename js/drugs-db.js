/* ==========================================================================
   Enesthesia PharmaCalc v1.1 — Complete Anaesthesia Pharmacology Database
   108 Perioperative Drugs Across 12 Clinical Categories
   Includes Scalar Recommendations, ISO Syringe Colors, Side Effects,
   Toxicity Signs & Linked Rescue Antidotes
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  // Concise, non-clipping category definitions (all 12 wrap cleanly in UI)
  P.CATEGORIES = [
    { id: 'all',          label: 'All Drugs',                     color: '#3b82f6' },
    { id: 'induction',    label: 'IV Induction',                  color: '#facc15' },
    { id: 'volatile',     label: 'Volatile Gases',                color: '#eab308' },
    { id: 'analgesics',   label: 'Opioids & Analgesics',          color: '#38bdf8' },
    { id: 'nmba',         label: 'NMBAs',                         color: '#ef4444' },
    { id: 'reversal',     label: 'Reversal & Antichol.',          color: '#22c55e' },
    { id: 'local',        label: 'Local Anaesthetics',            color: '#94a3b8' },
    { id: 'vasopressors', label: 'Vasopressors & Inotropes',      color: '#a855f7' },
    { id: 'cardio',       label: 'Antihypertensives & Rhythm',    color: '#fb923c' },
    { id: 'antiemetics',  label: 'Antiemetics & Steroids',        color: '#f472b6' },
    { id: 'airway',       label: 'Airway & Uterotonics',          color: '#2dd4bf' },
    { id: 'coag',         label: 'Coag & Electrolytes',           color: '#60a5fa' },
    { id: 'antidotes',    label: 'Emergency Antidotes',           color: '#f43f5e' }
  ];

  // Compact helper to build well-typed drug objects with zero missing fields
  function D(o) {
    return {
      id: o.id,
      name: o.name,
      category: o.category,
      subClass: o.subClass || '',
      isoColor: o.isoColor || '#3b82f6',
      scalar: o.scalar || 'TBW',
      route: o.route || 'IV',
      doseType: o.doseType || 'bolus', // 'bolus' | 'infusion' | 'volatile' | 'fixed'
      doseMin: o.doseMin !== undefined ? o.doseMin : 0,
      doseMax: o.doseMax !== undefined ? o.doseMax : 0,
      doseUnit: o.doseUnit || 'mg/kg',
      baseUnit: o.baseUnit || 'mg',
      mac40: o.mac40 || 0,
      defaultConc: o.defaultConc || 1,
      concUnit: o.concUnit || 'mg/mL',
      maxSingle: o.maxSingle || null,
      elderlyReducePct: o.elderlyReducePct || 0,
      onset: o.onset || '1–2 min',
      duration: o.duration || '15–30 min',
      sideEffects: o.sideEffects || [],
      toxicitySigns: o.toxicitySigns || [],
      rescue: o.rescue || { name: 'Supportive Care', drugId: null, note: 'Airway, 100% O₂, fluids & vasopressors.' },
      pearls: o.pearls || ''
    };
  }

  P.DRUGS = [
    // ==================== 1. IV INDUCTION & SEDATION (10) ====================
    D({
      id: 'propofol_ind', name: 'Propofol (Induction)', category: 'induction', subClass: 'Alkylphenol Hypnotic', isoColor: '#facc15',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 1.5, doseMax: 2.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 300, elderlyReducePct: 40, onset: '20–40 s', duration: '5–10 min',
      sideEffects: ['Marked hypotension (↓SVR)', 'Apnoea', 'Pain on injection', 'Bradycardia'],
      toxicitySigns: ['Refractory shock', 'Propofol Infusion Syndrome (PRIS): metabolic acidosis, rhabdomyolysis, hyperkalaemia, Brugada ECG'],
      rescue: { name: 'Phenylephrine / Ephedrine + Stop Infusion', drugId: 'phenylephrine', note: 'Support BP with Phenylephrine 50–100 mcg or Ephedrine 6 mg; in PRIS stop immediately and treat acidosis/hyperK.' },
      pearls: 'Use LBW for induction in obesity; reduce by 30–50% in elderly, hypovolaemic, or cardiac patients. Paediatrics often require 2.5–3.5 mg/kg.'
    }),
    D({
      id: 'propofol_tiva', name: 'Propofol (TIVA Infusion)', category: 'induction', subClass: 'Maintenance Hypnotic', isoColor: '#facc15',
      scalar: 'ABW', route: 'IV Infusion', doseType: 'infusion', doseMin: 50, doseMax: 150, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 10, concUnit: 'mg/mL', elderlyReducePct: 30, onset: '1–2 min', duration: 'CSHT 10–40 min',
      sideEffects: ['Dose-dependent vasodilation', 'Respiratory depression', 'Hypertriglyceridaemia'],
      toxicitySigns: ['PRIS (>4 mg/kg/hr for >48h)', 'Lactic acidosis', 'Green urine', 'Refractory bradycardia'],
      rescue: { name: 'Stop Propofol + Vasopressor / CRRT', drugId: 'norepinephrine', note: 'Discontinue immediately; switch to volatile or Midazolam/Ketamine; support haemodynamics.' },
      pearls: 'Maintenance in obese patients scales best to ABW (TBW risks overdose). Avoid >4 mg/kg/hr prolonged in ICU.'
    }),
    D({
      id: 'etomidate', name: 'Etomidate', category: 'induction', subClass: 'Imidazole Hypnotic', isoColor: '#facc15',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.2, doseMax: 0.4, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 40, elderlyReducePct: 25, onset: '15–30 s', duration: '3–6 min',
      sideEffects: ['Adrenal suppression (11β-hydroxylase inhibition)', 'Myoclonus', 'PONV', 'Pain on injection'],
      toxicitySigns: ['Refractory hypotension in septic shock (adrenal insufficiency)', 'Prolonged myoclonus'],
      rescue: { name: 'Hydrocortisone (if adrenal crisis)', drugId: 'hydrocortisone', note: 'Stress-dose Hydrocortisone 100 mg IV if refractory septic shock; Midazolam pre-treatment blunts myoclonus.' },
      pearls: 'Haemodynamically stable induction agent of choice in severe shock, aortic stenosis, or poor EF.'
    }),
    D({
      id: 'ketamine_ind', name: 'Ketamine (Induction)', category: 'induction', subClass: 'NMDA Antagonist', isoColor: '#facc15',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 1.0, doseMax: 2.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 50, concUnit: 'mg/mL', maxSingle: 200, onset: '30–60 s', duration: '10–20 min',
      sideEffects: ['↑HR & ↑BP (sympathetic)', 'Emergence delirium / hallucinations', 'Hypersalivation', 'Nystagmus'],
      toxicitySigns: ['Severe agitation / psychosis', 'Laryngospasm (secretions)', 'Myocardial depression in catecholamine-depleted shock'],
      rescue: { name: 'Midazolam + Glycopyrrolate', drugId: 'midazolam', note: 'Midazolam 1–2 mg IV for emergence agitation; Glycopyrrolate 0.2 mg for secretions.' },
      pearls: 'Preserves airway reflexes and bronchodilates; analgesic sub-dissociative dose is 0.15–0.3 mg/kg IV.'
    }),
    D({
      id: 'thiopentone', name: 'Thiopentone Sodium', category: 'induction', subClass: 'Barbiturate Hypnotic', isoColor: '#facc15',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 3.0, doseMax: 5.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 25, concUnit: 'mg/mL', maxSingle: 500, elderlyReducePct: 35, onset: '15–30 s', duration: '5–10 min',
      sideEffects: ['Venodilation & hypotension', 'Apnoea', 'Histamine release', 'Tissue necrosis on extravasation'],
      toxicitySigns: ['Intra-arterial injection -> severe vasospasm & distal gangrene', 'Acute intermittent porphyria crisis'],
      rescue: { name: 'Papaverine / Lidocaine IA + Heparin', drugId: 'lidocaine_plain', note: 'Keep cannula in situ for IA injection: flush saline + Lidocaine 1% / Papaverine + systemic Heparin + stellate block.' },
      pearls: 'Strongly alkaline (pH 10.5)—never mix with acidic drugs (Rocuronium/Sux precipitates). Contraindicated in porphyria.'
    }),
    D({
      id: 'midazolam', name: 'Midazolam', category: 'induction', subClass: 'Benzodiazepine', isoColor: '#fb923c',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.02, doseMax: 0.05, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 5, elderlyReducePct: 50, onset: '2–3 min', duration: '30–60 min',
      sideEffects: ['Sedation & anterograde amnesia', 'Synergistic respiratory depression with opioids', 'Post-op delirium in elderly'],
      toxicitySigns: ['Deep coma', 'Apnoea / hypercapnia', 'Airway obstruction'],
      rescue: { name: 'Flumazenil', drugId: 'flumazenil', note: 'Flumazenil 0.2 mg IV over 15s (paed 0.01 mg/kg), repeat q60s up to 1 mg. Caution in chronic benzo/TCA users (seizures).' },
      pearls: 'Anxiolysis dose 0.02–0.05 mg/kg; induction dose 0.1–0.2 mg/kg. Oral paed premedication 0.5 mg/kg (max 15 mg).'
    }),
    D({
      id: 'dexmedetomidine', name: 'Dexmedetomidine', category: 'induction', subClass: 'Selective α2-Agonist', isoColor: '#facc15',
      scalar: 'IBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 0.2, doseMax: 0.7, doseUnit: 'mcg/kg/hr', baseUnit: 'mcg',
      defaultConc: 4, concUnit: 'mcg/mL', elderlyReducePct: 30, onset: '5–10 min', duration: '1–2 hr',
      sideEffects: ['Profound bradycardia', 'Biphasic BP (transient ↑ on load, then ↓BP)', 'Dry mouth'],
      toxicitySigns: ['Severe sinus bradycardia / sinus arrest', 'Refractory hypotension'],
      rescue: { name: 'Atropine / Glycopyrrolate + Ephedrine', drugId: 'atropine', note: 'Atropine 0.6 mg IV (paed 20 mcg/kg) for bradycardia; Ephedrine/Phenylephrine for hypotension.' },
      pearls: 'Optional loading dose 0.5–1 mcg/kg over 10 min (often omitted in elderly/fragile patients to prevent bradycardia). Preserves spontaneous drive.'
    }),
    D({
      id: 'remimazolam', name: 'Remimazolam', category: 'induction', subClass: 'Ultra-Short Benzodiazepine', isoColor: '#fb923c',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.1, doseMax: 0.2, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 12, elderlyReducePct: 30, onset: '1–2 min', duration: '8–12 min',
      sideEffects: ['Mild hypotension (less than propofol)', 'Somnolence', 'Mild respiratory depression'],
      toxicitySigns: ['Prolonged oversedation', 'Hypoventilation'],
      rescue: { name: 'Flumazenil', drugId: 'flumazenil', note: 'Flumazenil 0.2 mg IV rapidly reverses sedation (watch for resedation).' },
      pearls: 'Rapidly metabolized by tissue esterases to inactive metabolite; organ-independent clearance.'
    }),
    D({
      id: 'lorazepam', name: 'Lorazepam', category: 'induction', subClass: 'Long-Acting Benzodiazepine', isoColor: '#fb923c',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.02, doseMax: 0.05, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 4, elderlyReducePct: 50, onset: '5–15 min', duration: '6–8 hr',
      sideEffects: ['Prolonged sedation', 'Respiratory depression', 'Propylene glycol toxicity on high-dose infusion'],
      toxicitySigns: ['Deep coma', 'High-anion-gap lactic acidosis (propylene glycol)'],
      rescue: { name: 'Flumazenil', drugId: 'flumazenil', note: 'Flumazenil 0.2 mg IV incremental titration.' },
      pearls: 'First-line IV drug for status epilepticus (0.1 mg/kg, max 4 mg); avoid routine OT premedication due to slow offset.'
    }),
    D({
      id: 'diazepam', name: 'Diazepam', category: 'induction', subClass: 'Benzodiazepine', isoColor: '#fb923c',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.05, doseMax: 0.15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 10, elderlyReducePct: 50, onset: '1–3 min', duration: '2–6 hr (active metab)',
      sideEffects: ['Venous thrombophlebitis', 'Prolonged somnolence', 'Airway obstruction'],
      toxicitySigns: ['Apnoea', 'Coma'],
      rescue: { name: 'Flumazenil', drugId: 'flumazenil', note: 'Flumazenil 0.2 mg IV titrated.' },
      pearls: 'Active metabolites (desmethyldiazepam) accumulate in renal/hepatic impairment.'
    }),

    // ==================== 2. VOLATILE & INHALED GASES (6) ====================
    D({
      id: 'sevoflurane', name: 'Sevoflurane', category: 'volatile', subClass: 'Halogenated Ether (Yellow)', isoColor: '#facc15',
      scalar: 'AGE-MAC', route: 'Inhalation', doseType: 'volatile', mac40: 2.0, onset: 'Rapid (λb/g 0.65)', duration: 'Fast offset',
      sideEffects: ['Dose-dependent ↓SVR/BP', 'Bronchodilation', 'Emergence agitation in children', 'PONV'],
      toxicitySigns: ['Malignant Hyperthermia (↑↑EtCO₂, rigidity, hyperthermia, hyperK)', 'Compound A (theoretical with <1 L/min dry soda lime)'],
      rescue: { name: 'Dantrolene + Stop Volatile + 100% O₂', drugId: 'dantrolene', note: 'MH: Turn vaporizer OFF, 100% O₂ ≥10 L/min, Dantrolene 2.5 mg/kg IV immediately, active cooling.' },
      pearls: 'Non-pungent; agent of choice for inhalational induction in children and difficult airways.'
    }),
    D({
      id: 'isoflurane', name: 'Isoflurane', category: 'volatile', subClass: 'Halogenated Ether (Purple)', isoColor: '#a855f7',
      scalar: 'AGE-MAC', route: 'Inhalation', doseType: 'volatile', mac40: 1.15, onset: 'Moderate (λb/g 1.4)', duration: 'Moderate offset',
      sideEffects: ['Profound vasodilation (↓↓SVR)', 'Reflex tachycardia', 'Airway pungency / coughing', 'Bronchodilation'],
      toxicitySigns: ['Malignant Hyperthermia trigger', 'Severe hypotension in hypovolaemia'],
      rescue: { name: 'Dantrolene (MH) / Phenylephrine (↓BP)', drugId: 'dantrolene', note: 'MH: Stop volatile + Dantrolene 2.5 mg/kg IV. Hypotension: reduce dial + Phenylephrine.' },
      pearls: 'Cost-effective maintenance volatile with preserved cardiac output and coronary vasodilation.'
    }),
    D({
      id: 'desflurane', name: 'Desflurane', category: 'volatile', subClass: 'Fluorinated Ether (Blue)', isoColor: '#38bdf8',
      scalar: 'AGE-MAC', route: 'Inhalation', doseType: 'volatile', mac40: 6.0, onset: 'Ultra-fast (λb/g 0.42)', duration: 'Ultra-fast offset',
      sideEffects: ['Airway irritation / laryngospasm', 'Sympathetic surge (↑HR & ↑BP) on rapid dial increase', 'High greenhouse GWP'],
      toxicitySigns: ['Malignant Hyperthermia trigger', 'CO production with desiccated CO₂ absorbent'],
      rescue: { name: 'Dantrolene (MH) / Esmolol (Surge)', drugId: 'dantrolene', note: 'MH: Stop gas + Dantrolene 2.5 mg/kg IV. Blunt sympathetic surge with opioid or Esmolol.' },
      pearls: 'Requires heated pressurized TEC-6 vaporizer; fastest emergence in morbid obesity, unsuitable for mask induction.'
    }),
    D({
      id: 'halothane', name: 'Halothane', category: 'volatile', subClass: 'Halogenated Alkane (Red)', isoColor: '#ef4444',
      scalar: 'AGE-MAC', route: 'Inhalation', doseType: 'volatile', mac40: 0.75, onset: 'Slow (λb/g 2.4)', duration: 'Slow offset',
      sideEffects: ['Myocardial depression & bradycardia', 'Sensitizes heart to catecholamines (ventricular arrhythmias)', 'Hepatotoxicity'],
      toxicitySigns: ['Malignant Hyperthermia trigger', 'Halothane hepatitis (immune-mediated)', 'VT/VF with adrenaline >1.5 mcg/kg'],
      rescue: { name: 'Dantrolene (MH) / Atropine (Brady)', drugId: 'dantrolene', note: 'Stop volatile; Dantrolene 2.5 mg/kg for MH; avoid exogenous adrenaline.' },
      pearls: 'Historical/low-resource inhalational induction agent; largely replaced by Sevoflurane.'
    }),
    D({
      id: 'nitrous_oxide', name: 'Nitrous Oxide (N₂O)', category: 'volatile', subClass: 'Inorganic Carrier Gas (Blue)', isoColor: '#60a5fa',
      scalar: 'AGE-MAC', route: 'Inhalation', doseType: 'volatile', mac40: 105, onset: 'Very fast (λb/g 0.47)', duration: 'Rapid washout',
      sideEffects: ['Expands air-filled cavities (pneumothorax, middle ear, bowel)', 'PONV', 'Diffusion hypoxia on washout', 'Inactivates Vitamin B12'],
      toxicitySigns: ['Tension pneumothorax expansion', 'Subacute combined degeneration (chronic abuse/prolonged use)'],
      rescue: { name: '100% O₂ Flush + Stop N₂O', drugId: null, note: 'Switch N₂O OFF and give 100% O₂ for 3–5 min to prevent diffusion hypoxia.' },
      pearls: 'Non-MH trigger! Second-gas effect accelerates volatile induction; always keep FiO₂ ≥ 30%.'
    }),
    D({
      id: 'xenon', name: 'Xenon', category: 'volatile', subClass: 'Noble Gas Anaesthetic', isoColor: '#94a3b8',
      scalar: 'AGE-MAC', route: 'Inhalation', doseType: 'volatile', mac40: 63, onset: 'Ultra-fast (λb/g 0.115)', duration: 'Ultra-fast offset',
      sideEffects: ['Increased airway resistance (high density)', 'PONV', 'High cost (requires closed circuit)'],
      toxicitySigns: ['Hypoxia if FiO₂ not monitored strictly'],
      rescue: { name: '100% O₂ Washout', drugId: null, note: 'Discontinue and deliver 100% O₂.' },
      pearls: 'Minimal cardiovascular depression, neuroprotective, non-MH triggering.'
    }),

    // ==================== 3. OPIOIDS & ANALGESICS (14) ====================
    D({
      id: 'fentanyl', name: 'Fentanyl', category: 'analgesics', subClass: 'Synthetic μ-Opioid', isoColor: '#38bdf8',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 1.0, doseMax: 2.0, doseUnit: 'mcg/kg', baseUnit: 'mcg',
      defaultConc: 50, concUnit: 'mcg/mL', maxSingle: 250, elderlyReducePct: 40, onset: '1–2 min', duration: '30–45 min',
      sideEffects: ['Respiratory depression / apnoea', 'Bradycardia', 'Chest wall rigidity (high rapid dose)', 'PONV / pruritus'],
      toxicitySigns: ['Pinpoint pupils', 'Severe hypoventilation / apnoea', 'Wooden chest rigidity preventing bag-mask ventilation'],
      rescue: { name: 'Naloxone (+ NMBA if rigid chest)', drugId: 'naloxone', note: 'Naloxone 40–100 mcg IV incremental (paed 10 mcg/kg); if severe chest wall rigidity impairs ventilation, give Sux/Roc.' },
      pearls: '100× potency of morphine; blunts laryngoscopy response best when given 3–5 min before intubation.'
    }),
    D({
      id: 'remifentanil', name: 'Remifentanil (Infusion)', category: 'analgesics', subClass: 'Ultra-Short μ-Opioid', isoColor: '#38bdf8',
      scalar: 'LBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 0.05, doseMax: 0.25, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 50, concUnit: 'mcg/mL', elderlyReducePct: 40, onset: '1 min', duration: 'CSHT 3–4 min',
      sideEffects: ['Marked bradycardia & hypotension', 'Profound apnoea', 'Acute opioid-induced hyperalgesia on stop'],
      toxicitySigns: ['Severe bradycardia / asystole', 'Wooden chest rigidity'],
      rescue: { name: 'Stop Infusion + Glyco/Atropine + Naloxone', drugId: 'naloxone', note: 'Offsets in 3–5 min once stopped; give Atropine/Glyco for bradycardia and transitional long-acting analgesic before stopping.' },
      pearls: 'Metabolized by non-specific plasma esterases—context-sensitive half-time remains 3–4 min regardless of infusion duration.'
    }),
    D({
      id: 'sufentanil', name: 'Sufentanil', category: 'analgesics', subClass: 'High-Potency μ-Opioid', isoColor: '#38bdf8',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.1, doseMax: 0.3, doseUnit: 'mcg/kg', baseUnit: 'mcg',
      defaultConc: 5, concUnit: 'mcg/mL', maxSingle: 30, elderlyReducePct: 40, onset: '1–2 min', duration: '30–60 min',
      sideEffects: ['Apnoea', 'Bradycardia', 'Chest wall rigidity'],
      toxicitySigns: ['Severe respiratory arrest', 'Miosis'],
      rescue: { name: 'Naloxone', drugId: 'naloxone', note: 'Naloxone 40–100 mcg IV titrated (repeat as needed).' },
      pearls: '5–10× potency of fentanyl; widely used in cardiac anaesthesia and epidural analgesia.'
    }),
    D({
      id: 'alfentanil', name: 'Alfentanil', category: 'analgesics', subClass: 'Rapid-Onset μ-Opioid', isoColor: '#38bdf8',
      scalar: 'LBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 10, doseMax: 20, doseUnit: 'mcg/kg', baseUnit: 'mcg',
      defaultConc: 500, concUnit: 'mcg/mL', maxSingle: 2000, elderlyReducePct: 40, onset: '30–60 s', duration: '10–15 min',
      sideEffects: ['Rapid apnoea', 'Bradycardia', 'Chest wall rigidity'],
      toxicitySigns: ['Immediate respiratory arrest', 'Rigidity'],
      rescue: { name: 'Naloxone', drugId: 'naloxone', note: 'Naloxone 40–100 mcg IV incremental.' },
      pearls: 'Low pKa (6.5) gives fastest onset among bolus opioids (~1 min); ideal for brief intense stimulation.'
    }),
    D({
      id: 'morphine', name: 'Morphine', category: 'analgesics', subClass: 'Prototypical μ-Opioid', isoColor: '#38bdf8',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.05, doseMax: 0.1, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 10, elderlyReducePct: 40, onset: '10–15 min', duration: '3–4 hr',
      sideEffects: ['Delayed respiratory depression', 'Histamine release (wheeze/flushing)', 'PONV', 'Urinary retention / constipation'],
      toxicitySigns: ['Pinpoint pupils', 'RR < 8 / apnoea', 'Accumulation of M6G in renal failure -> prolonged coma'],
      rescue: { name: 'Naloxone', drugId: 'naloxone', note: 'Naloxone 40–100 mcg IV q2min until RR >10; monitor 2+ hrs for renarcotization.' },
      pearls: 'Avoid in severe renal failure (active Morphine-6-glucuronide accumulates).'
    }),
    D({
      id: 'hydromorphone', name: 'Hydromorphone', category: 'analgesics', subClass: 'Semi-Synthetic μ-Opioid', isoColor: '#38bdf8',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.01, doseMax: 0.02, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 0.2, concUnit: 'mg/mL', maxSingle: 2, elderlyReducePct: 40, onset: '5–10 min', duration: '3–4 hr',
      sideEffects: ['Respiratory depression', 'Sedation', 'Nausea', 'Minimal histamine release'],
      toxicitySigns: ['Apnoea', 'Neuroexcitation (H3G metabolite at extreme doses)'],
      rescue: { name: 'Naloxone', drugId: 'naloxone', note: 'Naloxone 40–100 mcg IV titrated.' },
      pearls: '5–7× potency of morphine; safer choice than morphine in renal dysfunction and asthma.'
    }),
    D({
      id: 'pethidine', name: 'Pethidine (Meperidine)', category: 'analgesics', subClass: 'Phenylpiperidine Opioid', isoColor: '#38bdf8',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.3, doseMax: 0.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 50, elderlyReducePct: 40, onset: '3–5 min', duration: '2–3 hr',
      sideEffects: ['Tachycardia (atropine-like)', 'Sedation', 'PONV', 'Histamine release'],
      toxicitySigns: ['Norpethidine neurotoxicity (tremors, myoclonus, seizures)', 'Serotonin syndrome with MAOIs/SSRIs'],
      rescue: { name: 'Naloxone (Resp) / Midazolam (Seizures)', drugId: 'naloxone', note: 'Naloxone reverses respiratory depression (NOT norpethidine seizures — treat seizures with Midazolam).' },
      pearls: 'Low-dose 12.5–25 mg IV effectively abolishes post-anaesthetic shivering (κ-receptor action).'
    }),
    D({
      id: 'tramadol', name: 'Tramadol', category: 'analgesics', subClass: 'Atypical Opioid + SNRI', isoColor: '#38bdf8',
      scalar: 'IBW', route: 'IV Slow', doseType: 'bolus', doseMin: 1.0, doseMax: 1.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 50, concUnit: 'mg/mL', maxSingle: 100, elderlyReducePct: 25, onset: '10–15 min', duration: '4–6 hr',
      sideEffects: ['High PONV incidence', 'Dizziness', 'Sweating', 'Lowers seizure threshold'],
      toxicitySigns: ['Generalized seizures', 'Serotonin syndrome', 'Respiratory depression (partial)'],
      rescue: { name: 'Midazolam (Seizures) + Naloxone', drugId: 'naloxone', note: 'Give Ondansetron concurrently; treat seizures with Midazolam; Naloxone partially reverses respiratory depression.' },
      pearls: 'Avoid in children <12y (CYP2D6 ultra-rapid metabolizer risk) and patients with epilepsy or on SSRIs.'
    }),
    D({
      id: 'nalbuphine', name: 'Nalbuphine', category: 'analgesics', subClass: 'κ-Agonist / μ-Antagonist', isoColor: '#38bdf8',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.1, doseMax: 0.2, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 20, onset: '2–3 min', duration: '3–6 hr',
      sideEffects: ['Sedation', 'Dry mouth', 'Ceiling effect on respiratory depression'],
      toxicitySigns: ['Precipitates acute withdrawal in opioid-dependent patients'],
      rescue: { name: 'Naloxone', drugId: 'naloxone', note: 'Naloxone reverses κ-sedation if excessive.' },
      pearls: 'Small doses (2.5–5 mg IV) effectively treat neuraxial opioid-induced pruritus without reversing analgesia.'
    }),
    D({
      id: 'butorphanol', name: 'Butorphanol', category: 'analgesics', subClass: 'Mixed Agonist-Antagonist', isoColor: '#38bdf8',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.015, doseMax: 0.03, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 2, onset: '2–3 min', duration: '3–4 hr',
      sideEffects: ['Marked sedation', 'Dizziness', 'Ceiling respiratory depression'],
      toxicitySigns: ['Acute withdrawal in chronic opioid users', 'Oversedation'],
      rescue: { name: 'Naloxone', drugId: 'naloxone', note: 'Naloxone 0.4 mg IV if needed.' },
      pearls: 'Widely used in Indian OTs for short procedures and post-op shivering (0.5–1 mg IV).'
    }),
    D({
      id: 'paracetamol', name: 'Paracetamol (IV)', category: 'analgesics', subClass: 'Central Non-Opioid Analgesic', isoColor: '#38bdf8',
      scalar: 'TBW', route: 'IV over 15 min', doseType: 'bolus', doseMin: 15, doseMax: 15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 1000, onset: '15–30 min', duration: '4–6 hr',
      sideEffects: ['Transient mild hypotension on fast infusion', 'Well tolerated'],
      toxicitySigns: ['Hepatotoxicity (centrilobular necrosis) at >4 g/day (>75 mg/kg/day paed) or >150 mg/kg acute'],
      rescue: { name: 'N-Acetylcysteine (NAC)', drugId: 'nac', note: 'NAC 150 mg/kg IV over 1 hr loading dose (guided by Rumack-Matthew nomogram).' },
      pearls: 'Cornerstone of multimodal analgesia; max 1 g/dose (max 4 g/24h; 2–3 g/24h in liver disease or <50 kg).'
    }),
    D({
      id: 'ketorolac', name: 'Ketorolac', category: 'analgesics', subClass: 'IV NSAID (COX-1/2)', isoColor: '#38bdf8',
      scalar: 'TBW', route: 'IV Slow', doseType: 'bolus', doseMin: 0.5, doseMax: 0.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 30, concUnit: 'mg/mL', maxSingle: 30, elderlyReducePct: 50, onset: '15–30 min', duration: '6 hr',
      sideEffects: ['Platelet dysfunction / bleeding', 'Acute kidney injury', 'GI ulceration', 'Aspirin-exacerbated bronchospasm'],
      toxicitySigns: ['Oliguric AKI', 'Severe GI haemorrhage', 'Bronchospasm'],
      rescue: { name: 'IV Fluids + PPI + Salbutamol (if wheeze)', drugId: 'salbutamol', note: 'Stop NSAID; hydrate for renal perfusion; Salbutamol/Epi if NSAID bronchospasm.' },
      pearls: 'Analgesic ceiling at 15 mg IV in many adults (30 mg max; 15 mg max in elderly ≥65y or <50 kg).'
    }),
    D({
      id: 'diclofenac', name: 'Diclofenac (IV)', category: 'analgesics', subClass: 'NSAID Analgesic', isoColor: '#38bdf8',
      scalar: 'TBW', route: 'IV Infusion', doseType: 'bolus', doseMin: 1.0, doseMax: 1.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 25, concUnit: 'mg/mL', maxSingle: 75, elderlyReducePct: 30, onset: '15–30 min', duration: '6–8 hr',
      sideEffects: ['Nephrotoxicity', 'GI irritation', 'Injection site phlebitis', 'Antiplatelet effect'],
      toxicitySigns: ['Acute renal failure', 'Bronchospasm', 'Hyperkalaemia'],
      rescue: { name: 'Supportive + IV Crystalloid', drugId: null, note: 'Discontinue NSAID, maintain renal perfusion, give PPI.' },
      pearls: 'Dilute 75 mg in 100 mL saline and infuse over 30 min (or use aqueous transdermal/IV formulation). Avoid in CKD/pregnancy 3rd trimester.'
    }),
    D({
      id: 'parecoxib', name: 'Parecoxib', category: 'analgesics', subClass: 'Selective COX-2 Inhibitor', isoColor: '#38bdf8',
      scalar: 'FIXED', route: 'IV Bolus', doseType: 'fixed', doseMin: 40, doseMax: 40, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 20, concUnit: 'mg/mL', elderlyReducePct: 50, onset: '10–15 min', duration: '6–12 hr',
      sideEffects: ['Renal sodium/water retention', 'Pro-thrombotic risk in CABG', 'Sulphonamide cross-reactivity'],
      toxicitySigns: ['Anaphylaxis (sulfa allergy)', 'AKI'],
      rescue: { name: 'Epinephrine (if anaphylaxis)', drugId: 'epinephrine', note: 'Contraindicated in sulphonamide allergy and post-CABG.' },
      pearls: 'Spares platelet COX-1 aggregation (no increased surgical bleeding); 20 mg in elderly <50 kg.'
    }),

    // ==================== 4. NMBAs — MUSCLE RELAXANTS (9) ====================
    D({
      id: 'succinylcholine', name: 'Succinylcholine (Sux)', category: 'nmba', subClass: 'Depolarizing NMBA', isoColor: '#ef4444',
      scalar: 'TBW', route: 'IV Bolus (RSI)', doseType: 'bolus', doseMin: 1.0, doseMax: 1.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 50, concUnit: 'mg/mL', maxSingle: 200, onset: '45–60 s', duration: '5–10 min',
      sideEffects: ['Fasciculations & myalgia', '↑K+ (+0.5 mEq/L normal)', 'Bradycardia (esp. children/repeat dose)', '↑IOP & ↑ICP'],
      toxicitySigns: ['Life-threatening hyperkalaemic VF arrest (burns, denervation, crush, immobilisation)', 'Malignant Hyperthermia', 'Prolonged apnoea (pseudocholinesterase deficiency)'],
      rescue: { name: 'Calcium Chloride + Insulin/Dex (HyperK) / Dantrolene (MH)', drugId: 'calcium_chloride', note: 'HyperK arrest: CaCl2 1 g + Insulin/Dextrose + NaHCO3. MH: Dantrolene 2.5 mg/kg. Bradycardia: Atropine. Apnoea: ventilate & sedate.' },
      pearls: 'ONLY NMBA dosed strictly on Total Body Weight (TBW) in obesity (high plasma pseudocholinesterase activity). Infants require 2 mg/kg.'
    }),
    D({
      id: 'rocuronium', name: 'Rocuronium', category: 'nmba', subClass: 'Aminosteroid NMBA', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.6, doseMax: 1.2, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 120, onset: '60–90 s (0.6) · 45–60 s (1.2)', duration: '30–60 min',
      sideEffects: ['Pain on injection', 'Mild vagolysis', 'Anaphylaxis (most common NMBA trigger)'],
      toxicitySigns: ['Residual curarization (TOF < 0.9 -> hypoxia/aspiration)', 'Perioperative anaphylaxis (shock + bronchospasm)'],
      rescue: { name: 'Sugammadex (2/4/16 mg/kg) or Neostigmine', drugId: 'sugammadex', note: 'Routine TOF ≥2: Sugammadex 2 mg/kg or Neostigmine 50 mcg/kg. Deep block: 4 mg/kg. CICO rescue: 16 mg/kg TBW.' },
      pearls: '0.6 mg/kg IBW for routine intubation; 1.2 mg/kg IBW for RSI. Fully reversible at any depth with Sugammadex.'
    }),
    D({
      id: 'vecuronium', name: 'Vecuronium', category: 'nmba', subClass: 'Aminosteroid NMBA', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.08, doseMax: 0.1, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 10, onset: '2–3 min', duration: '30–45 min',
      sideEffects: ['Cardiovascularly clean (no histamine/vagolysis)', 'Prolonged block in renal/hepatic failure'],
      toxicitySigns: ['Residual neuromuscular blockade', 'Active 3-desacetyl metabolite accumulation in renal failure'],
      rescue: { name: 'Neostigmine + Glyco / Sugammadex', drugId: 'neostigmine', note: 'Reverse with Neostigmine 0.05 mg/kg + Glycopyrrolate 0.01 mg/kg (when TOF ≥2) or Sugammadex.' },
      pearls: 'Haemodynamically very stable; must reconstitute lyophilized powder (typically 4 mg or 10 mg vials).'
    }),
    D({
      id: 'atracurium', name: 'Atracurium', category: 'nmba', subClass: 'Benzylisoquinolinium NMBA', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.4, doseMax: 0.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 50, onset: '2–3 min', duration: '25–35 min',
      sideEffects: ['Dose-dependent histamine release (flushing, ↓BP, bronchospasm)', 'Laudanosine accumulation (high ICU infusions)'],
      toxicitySigns: ['Hypotension / bronchospasm', 'Residual paralysis', 'Seizures (extreme laudanosine)'],
      rescue: { name: 'Neostigmine + Glycopyrrolate (NOT Sugammadex)', drugId: 'neostigmine', note: 'Sugammadex does NOT work on benzylisoquinoliniums! Reverse with Neostigmine + Glyco once TOF ≥2.' },
      pearls: 'Organ-independent Hofmann elimination + ester hydrolysis—safe in renal and hepatic failure. Inject slowly over 30–60 s.'
    }),
    D({
      id: 'cisatracurium', name: 'Cisatracurium', category: 'nmba', subClass: 'Benzylisoquinolinium NMBA', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.15, doseMax: 0.2, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 20, onset: '2–3 min', duration: '40–55 min',
      sideEffects: ['Virtually ZERO histamine release', 'Cardiovascularly very stable'],
      toxicitySigns: ['Residual neuromuscular blockade'],
      rescue: { name: 'Neostigmine + Glycopyrrolate (NOT Sugammadex)', drugId: 'neostigmine', note: 'Reverse with Neostigmine 0.05 mg/kg + Glycopyrrolate once TOF ≥2.' },
      pearls: 'Pure 1R-cis,1′R-cis isomer of atracurium; organ-independent Hofmann degradation without histamine release. Ideal for hepatic/renal failure & asthma.'
    }),
    D({
      id: 'pancuronium', name: 'Pancuronium', category: 'nmba', subClass: 'Long-Acting Aminosteroid', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.08, doseMax: 0.1, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 10, onset: '3–4 min', duration: '60–100 min',
      sideEffects: ['Vagolytic tachycardia (↑HR 10–15%)', 'High risk of prolonged post-op residual paralysis'],
      toxicitySigns: ['Prolonged weakness (80% renal excretion)'],
      rescue: { name: 'Neostigmine + Glycopyrrolate', drugId: 'neostigmine', note: 'Monitor quantitative TOF closely; reverse with Neostigmine when TOF ≥2.' },
      pearls: 'Avoid in short surgeries, ischaemic heart disease (tachycardia), and renal insufficiency.'
    }),
    D({
      id: 'mivacurium', name: 'Mivacurium', category: 'nmba', subClass: 'Short-Acting Benzylisoquinolinium', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.15, doseMax: 0.25, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 25, onset: '2–3 min', duration: '15–20 min',
      sideEffects: ['Histamine release (flushing, ↓BP on rapid bolus)'],
      toxicitySigns: ['Prolonged apnoea in pseudocholinesterase deficiency'],
      rescue: { name: 'Neostigmine + Glycopyrrolate / Ventilation', drugId: 'neostigmine', note: 'Metabolized by plasma cholinesterase; if deficient, ventilate & sedate until recovery.' },
      pearls: 'Shortest-acting non-depolarizing relaxant; give over 30–60 s to minimize histamine release.'
    }),
    D({
      id: 'pipecuronium', name: 'Pipecuronium', category: 'nmba', subClass: 'Long-Acting Aminosteroid', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.07, doseMax: 0.085, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 8, onset: '3–5 min', duration: '60–120 min',
      sideEffects: ['Cardiovascularly neutral (no vagolysis)', 'Prolonged duration in renal failure'],
      toxicitySigns: ['Residual paralysis'],
      rescue: { name: 'Neostigmine + Glycopyrrolate', drugId: 'neostigmine', note: 'Reverse once TOF ≥2.' },
      pearls: 'Used in prolonged cardiac or neurosurgical cases when tachycardia from pancuronium is undesirable.'
    }),
    D({
      id: 'cisatracurium_inf', name: 'Cisatracurium (ICU Inf)', category: 'nmba', subClass: 'Continuous NMBA Infusion', isoColor: '#ef4444',
      scalar: 'IBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 1.0, doseMax: 3.0, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 2, concUnit: 'mg/mL', onset: '3–5 min', duration: '45–60 min post-stop',
      sideEffects: ['ICU-acquired weakness', 'Corneal drying (tape eyes)', 'Risk of awareness without sedation'],
      toxicitySigns: ['Prolonged weakness', 'Ventilator disconnection apnoea'],
      rescue: { name: 'Stop Infusion + Neostigmine (when TOF ≥2)', drugId: 'neostigmine', note: 'Ensure deep sedation + analgesia continuously; titrate to TOF 1–2/4.' },
      pearls: 'Preferred ICU continuous paralytic in severe ARDS (P/F < 150) due to organ-independent Hofmann clearance.'
    }),

    // ==================== 5. REVERSAL & ANTICHOLINERGICS (7) ====================
    D({
      id: 'sugammadex', name: 'Sugammadex (Routine/Deep)', category: 'reversal', subClass: 'γ-Cyclodextrin Encapsulator', isoColor: '#22c55e',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 2.0, doseMax: 4.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 100, concUnit: 'mg/mL', onset: '1–3 min', duration: 'Permanent binding',
      sideEffects: ['Marked bradycardia (rare asystole)', 'Anaphylaxis (~1:3500)', 'Binds hormonal contraceptives for 7 days', 'Transient ↑aPTT/PT'],
      toxicitySigns: ['Severe bradycardia / cardiac arrest', 'Anaphylaxis'],
      rescue: { name: 'Atropine (Brady) / Epinephrine (Anaphylaxis)', drugId: 'atropine', note: 'Atropine 0.6 mg IV immediately for sudden bradycardia; standard anaphylaxis protocol if shock.' },
      pearls: '2 mg/kg (TOF ≥2), 4 mg/kg (PTC 1–2), 16 mg/kg (immediate CICO rescue after 1.2 mg/kg Roc). Only reverses Rocuronium/Vecuronium!'
    }),
    D({
      id: 'neostigmine', name: 'Neostigmine', category: 'reversal', subClass: 'Acetylcholinesterase Inhibitor', isoColor: '#22c55e',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.04, doseMax: 0.05, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 0.5, concUnit: 'mg/mL', maxSingle: 5.0, onset: '3–7 min', duration: '45–60 min',
      sideEffects: ['Severe bradycardia / AV block', 'Bronchospasm & secretions', 'PONV', 'Paradoxical weakness if given at TOF 4/4'],
      toxicitySigns: ['Cholinergic crisis (SLUDGE: salivation, lacrimation, bradycardia, bronchospasm)', 'Depolarizing block if overdosed'],
      rescue: { name: 'Glycopyrrolate or Atropine', drugId: 'glycopyrrolate', note: 'Always co-administer Glycopyrrolate 0.01 mg/kg (0.2 mg per 1 mg Neostigmine) or Atropine 0.02 mg/kg.' },
      pearls: 'Never give before TOF ≥2 twitches! Ceiling dose 5 mg (or 0.07 mg/kg max). Verify TOF ratio ≥ 0.9 before extubation.'
    }),
    D({
      id: 'edrophonium', name: 'Edrophonium', category: 'reversal', subClass: 'Rapid AChE Inhibitor', isoColor: '#22c55e',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.5, doseMax: 1.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 70, onset: '1–2 min', duration: '30–60 min',
      sideEffects: ['Rapid muscarinic bradycardia', 'Salivation'],
      toxicitySigns: ['Cholinergic bradycardia / bronchospasm'],
      rescue: { name: 'Atropine', drugId: 'atropine', note: 'Pair with Atropine 0.007–0.014 mg/kg (matches rapid onset better than Glycopyrrolate).' },
      pearls: 'Faster onset than neostigmine but less reliable for deep neuromuscular blockade.'
    }),
    D({
      id: 'glycopyrrolate', name: 'Glycopyrrolate', category: 'reversal', subClass: 'Quaternary Anticholinergic', isoColor: '#22c55e',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.005, doseMax: 0.01, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 0.2, concUnit: 'mg/mL', maxSingle: 0.6, onset: '2–3 min', duration: '2–4 hr',
      sideEffects: ['Tachycardia', 'Xerostomia (dry mouth)', 'Urinary retention'],
      toxicitySigns: ['Severe sinus tachycardia', 'Hyperthermia (anhidrosis)'],
      rescue: { name: 'Esmolol / Metoprolol (if tachy)', drugId: 'esmolol', note: 'Does NOT cross BBB -> zero central anticholinergic delirium.' },
      pearls: 'Antisialogogue dose 0.2 mg IV; reversal pairing 0.01 mg/kg (0.2 mg per 1 mg Neostigmine).'
    }),
    D({
      id: 'atropine', name: 'Atropine', category: 'reversal', subClass: 'Tertiary Anticholinergic', isoColor: '#22c55e',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.01, doseMax: 0.02, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 0.6, concUnit: 'mg/mL', maxSingle: 1.0, onset: '30–60 s', duration: '30–60 min',
      sideEffects: ['Tachycardia (↑MVO2)', 'Mydriasis', 'Dry mouth', 'Central anticholinergic delirium (crosses BBB)'],
      toxicitySigns: ['Anticholinergic toxidrome (agitation, delirium, flushed dry skin, hyperthermia, ileus, urinary retention)'],
      rescue: { name: 'Physostigmine', drugId: 'physostigmine', note: 'Physostigmine 0.5–2 mg IV slowly reverses central anticholinergic delirium.' },
      pearls: 'ACLS symptomatic bradycardia: 0.5–1 mg IV q3–5 min (max 3 mg). Paediatrics: 0.02 mg/kg (min 0.1 mg to avoid paradoxical bradycardia).'
    }),
    D({
      id: 'scopolamine', name: 'Scopolamine (Hyoscine)', category: 'reversal', subClass: 'Anticholinergic / Antiemetic', isoColor: '#22c55e',
      scalar: 'FIXED', route: 'IV / Patch', doseType: 'fixed', doseMin: 0.3, doseMax: 0.4, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 0.4, concUnit: 'mg/mL', onset: '5–10 min (IV)', duration: '2–4 hr (72h patch)',
      sideEffects: ['Sedation & amnesia', 'Blurred vision / mydriasis', 'Dry mouth', 'Delirium in elderly'],
      toxicitySigns: ['Central anticholinergic syndrome (delirium, hallucinations, tachycardia)'],
      rescue: { name: 'Physostigmine', drugId: 'physostigmine', note: 'Physostigmine 1–2 mg IV slowly.' },
      pearls: 'Transdermal 1.5 mg patch applied night before or 2h pre-op for high-risk PONV/motion sickness; avoid in elderly.'
    }),
    D({
      id: 'physostigmine', name: 'Physostigmine', category: 'reversal', subClass: 'Tertiary AChE Inhibitor', isoColor: '#22c55e',
      scalar: 'TBW', route: 'IV Slow (over 3–5 min)', doseType: 'bolus', doseMin: 0.015, doseMax: 0.03, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 2.0, onset: '3–5 min', duration: '30–60 min',
      sideEffects: ['Bradycardia', 'Nausea/vomiting', 'Bronchorrhoea', 'Seizures on rapid IV push'],
      toxicitySigns: ['Cholinergic crisis', 'Asystole (contraindicated in TCA overdose with wide QRS)'],
      rescue: { name: 'Atropine', drugId: 'atropine', note: 'Atropine 0.5–1 mg IV immediately if severe bradycardia/bronchospasm.' },
      pearls: 'Crosses BBB—specific antidote for Central Anticholinergic Syndrome (Atropine/Scopolamine/Antihistamine delirium).'
    }),

    // ==================== 6. LOCAL ANAESTHETICS (10) ====================
    D({
      id: 'lidocaine_plain', name: 'Lidocaine (Plain — Max Safe)', category: 'local', subClass: 'Amide Local Anaesthetic', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Infiltration / Block / IV', doseType: 'bolus', doseMin: 1.5, doseMax: 4.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 20, concUnit: 'mg/mL', maxSingle: 300, onset: '2–5 min', duration: '60–120 min',
      sideEffects: ['Perioral numbness / metallic taste', 'Tinnitus', 'Dizziness'],
      toxicitySigns: ['LAST: agitation -> tonic-clonic seizures -> CNS coma -> bradycardia, wide QRS, VF/asystole'],
      rescue: { name: 'Intralipid 20% (ASRA LAST Protocol)', drugId: 'intralipid', note: 'STOP LA immediately! 100% O₂, Midazolam for seizures, Intralipid 20% 1.5 mL/kg (or 100 mL if ≥70 kg).' },
      pearls: 'Max safe plain dose 4.5 mg/kg IBW (max 300 mg). IV analgesic/airway blunting bolus is 1–1.5 mg/kg. 2% = 20 mg/mL; 1% = 10 mg/mL.'
    }),
    D({
      id: 'lidocaine_epi', name: 'Lidocaine + Adrenaline', category: 'local', subClass: 'Amide LA + Vasoconstrictor', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Block / Epidural', doseType: 'bolus', doseMin: 3.0, doseMax: 7.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 20, concUnit: 'mg/mL', maxSingle: 500, onset: '2–5 min', duration: '120–240 min',
      sideEffects: ['Tachycardia / tremor from adrenaline', 'Hypertension if intravascular'],
      toxicitySigns: ['LAST (seizures, arrhythmia, cardiovascular collapse)'],
      rescue: { name: 'Intralipid 20% (ASRA LAST)', drugId: 'intralipid', note: 'Intralipid 20% bolus + infusion; avoid Vasopressin, CCBs, Beta-blockers, and Lidocaine for arrhythmias.' },
      pearls: 'Adrenaline slows systemic absorption raising max dose to 7 mg/kg IBW (max 500 mg) and acts as intravascular test-dose marker.'
    }),
    D({
      id: 'bupivacaine_plain', name: 'Bupivacaine (Plain — Max)', category: 'local', subClass: 'Long-Acting Amide LA', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Spinal / Epidural / Block', doseType: 'bolus', doseMin: 1.0, doseMax: 2.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 175, onset: '10–20 min', duration: '3–8 hr',
      sideEffects: ['Sympathetic blockade -> hypotension (spinal/epidural)', 'Motor blockade'],
      toxicitySigns: ['HIGHEST CARDIOTOXICITY! Refractory VF / malignant arrhythmias often BEFORE or WITH seizures'],
      rescue: { name: 'Intralipid 20% (Immediate LAST)', drugId: 'intralipid', note: 'Give Intralipid 20% early + low-dose Epi (≤1 mcg/kg) + prepare for prolonged CPR/ECMO.' },
      pearls: 'Max safe plain dose 2.5 mg/kg IBW (max 175 mg). Spinal hyperbaric 0.5% dose is typically 10–15 mg (2–3 mL) adult. NEVER use for IVRA (Bier block)!'
    }),
    D({
      id: 'bupivacaine_epi', name: 'Bupivacaine + Adrenaline', category: 'local', subClass: 'Long-Acting Amide + Epi', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Epidural / Plexus Block', doseType: 'bolus', doseMin: 1.5, doseMax: 3.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 225, onset: '10–20 min', duration: '4–10 hr',
      sideEffects: ['Motor block', 'Hypotension', 'Adrenaline tachycardia'],
      toxicitySigns: ['Refractory cardiotoxic LAST (VF/asystole)'],
      rescue: { name: 'Intralipid 20%', drugId: 'intralipid', note: 'Immediate ASRA Intralipid 20% resuscitation.' },
      pearls: 'Max safe dose 3 mg/kg IBW (max 225 mg); aspirate every 3–5 mL under ultrasound guidance.'
    }),
    D({
      id: 'levobupivacaine', name: 'Levobupivacaine', category: 'local', subClass: 'S(-)-Enantiomer Amide LA', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Epidural / Block / Spinal', doseType: 'bolus', doseMin: 1.0, doseMax: 2.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 150, onset: '10–15 min', duration: '3–8 hr',
      sideEffects: ['Hypotension', 'Motor block'],
      toxicitySigns: ['LAST (seizures, arrhythmias — lower cardiotoxicity than racemic bupivacaine but still fatal)'],
      rescue: { name: 'Intralipid 20%', drugId: 'intralipid', note: 'ASRA LAST protocol with Intralipid 20%.' },
      pearls: 'Pure S(-)-isomer with wider cardiac safety margin than racemic bupivacaine. Max 2.5–3 mg/kg IBW (max 150 mg single dose).'
    }),
    D({
      id: 'ropivacaine', name: 'Ropivacaine', category: 'local', subClass: 'S-Enantiomer Amide LA', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Epidural / Nerve Block', doseType: 'bolus', doseMin: 1.5, doseMax: 3.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 225, onset: '10–15 min', duration: '3–8 hr',
      sideEffects: ['Less motor block at 0.2% (sensory-motor differential)', 'Intrinsic mild vasoconstriction'],
      toxicitySigns: ['LAST: tinnitus, circumoral numbness, seizures, bradycardia/arrhythmia'],
      rescue: { name: 'Intralipid 20%', drugId: 'intralipid', note: 'ASRA Intralipid 20% bolus + infusion.' },
      pearls: 'Preferred for labour epidurals (0.1–0.2%), TAP/erector spinae blocks, and ambulatory surgery. Max 3 mg/kg IBW (225 mg).'
    }),
    D({
      id: 'mepivacaine', name: 'Mepivacaine', category: 'local', subClass: 'Intermediate Amide LA', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Peripheral Block', doseType: 'bolus', doseMin: 2.0, doseMax: 5.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 15, concUnit: 'mg/mL', maxSingle: 400, onset: '3–5 min', duration: '90–180 min',
      sideEffects: ['Mild vasoconstriction', 'Low TNS risk compared to intrathecal lidocaine'],
      toxicitySigns: ['LAST: CNS excitation -> seizures -> CV collapse'],
      rescue: { name: 'Intralipid 20%', drugId: 'intralipid', note: 'ASRA LAST protocol.' },
      pearls: '5 mg/kg plain (7 mg/kg with epi). Avoid in obstetrics/neonates (poor neonatal hepatic metabolism -> ion trapping).'
    }),
    D({
      id: 'prilocaine', name: 'Prilocaine', category: 'local', subClass: 'Amide LA (IVRA / Spinal)', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'IVRA / Spinal / Block', doseType: 'bolus', doseMin: 3.0, doseMax: 6.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 400, onset: '2–5 min', duration: '60–120 min',
      sideEffects: ['Least cardiotoxic amide LA', 'o-Toluidine metabolite oxidizes Hb'],
      toxicitySigns: ['Methaemoglobinaemia (chocolate blood, SpO₂ plateau at ~85% unresponsive to O₂) at >600 mg', 'LAST'],
      rescue: { name: 'Methylene Blue (MetHb) / Intralipid (LAST)', drugId: 'methylene_blue', note: 'Methylene Blue 1–2 mg/kg IV over 5 min for symptomatic MetHb; Intralipid for LAST.' },
      pearls: 'Safest LA for Bier block (IVRA, 0.5% plain); hyperbaric 2% used for short day-case spinals.'
    }),
    D({
      id: 'chloroprocaine', name: '2-Chloroprocaine', category: 'local', subClass: 'Ultra-Short Ester LA', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Epidural / Spinal', doseType: 'bolus', doseMin: 4.0, doseMax: 11.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 30, concUnit: 'mg/mL', maxSingle: 800, onset: '3–5 min', duration: '30–60 min',
      sideEffects: ['Rapid block offset', 'PABA allergic reactions (ester)', 'Back pain if EDTA-preserved'],
      toxicitySigns: ['Very low LAST risk (rapid plasma esterase hydrolysis)', 'Allergy'],
      rescue: { name: 'Intralipid 20% / Epinephrine (allergy)', drugId: 'intralipid', note: 'Use preservative-free formulation for intrathecal/epidural use.' },
      pearls: 'Fastest epidural top-up for Category-1 emergency C-section (3% PF); preservative-free 1% (40–50 mg) ideal for short ambulatory spinals.'
    }),
    D({
      id: 'tetracaine', name: 'Tetracaine', category: 'local', subClass: 'Long-Acting Ester LA', isoColor: '#94a3b8',
      scalar: 'IBW', route: 'Spinal / Topical', doseType: 'bolus', doseMin: 0.5, doseMax: 1.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 100, onset: '5–10 min', duration: '2–4 hr',
      sideEffects: ['Dense motor block', 'Hypotension', 'PABA allergy'],
      toxicitySigns: ['High systemic toxicity if absorbed from mucosa -> LAST'],
      rescue: { name: 'Intralipid 20%', drugId: 'intralipid', note: 'ASRA LAST protocol.' },
      pearls: 'Spinal dose typically 8–15 mg; topical max 1.5 mg/kg.'
    }),

    // ==================== 7. VASOPRESSORS & INOTROPES (10) ====================
    D({
      id: 'epinephrine', name: 'Epinephrine (Adrenaline)', category: 'vasopressors', subClass: 'α1/β1/β2 Catecholamine', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Infusion / Bolus', doseType: 'infusion', doseMin: 0.02, doseMax: 0.3, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 40, concUnit: 'mcg/mL', onset: '15–30 s', duration: '2–5 min',
      sideEffects: ['Severe tachycardia & arrhythmias', 'Hyperglycaemia & lactic acidosis (β2)', 'Hypokalaemia', 'Myocardial ischaemia'],
      toxicitySigns: ['Hypertensive crisis', 'VT / VF', 'Pulmonary oedema'],
      rescue: { name: 'Stop Infusion + Esmolol / Phentolamine (extrav)', drugId: 'esmolol', note: 'Short half-life (~2 min); Esmolol for severe tachyarrhythmia; Phentolamine locally for extravasation.' },
      pearls: 'Cardiac arrest: 1 mg IV (paed 10 mcg/kg). Anaphylaxis: 50–100 mcg IV titrated or 0.5 mg IM. LAST arrest: reduce to ≤1 mcg/kg!'
    }),
    D({
      id: 'norepinephrine', name: 'Norepinephrine', category: 'vasopressors', subClass: 'α1 > β1 Vasopressor', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Infusion (Central)', doseType: 'infusion', doseMin: 0.02, doseMax: 0.5, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 80, concUnit: 'mcg/mL', onset: '30–60 s', duration: '2–4 min',
      sideEffects: ['Reflex bradycardia', 'Digital/mesenteric ischaemia at high doses', 'Tissue necrosis on extravasation'],
      toxicitySigns: ['Severe hypertension', 'Peripheral gangrene', 'Extravasation blanching'],
      rescue: { name: 'Phentolamine (Extravasation) / Stop Inf', drugId: 'phentolamine', note: 'Infiltrate 5–10 mg Phentolamine in 10–15 mL NS locally around extravasation site immediately.' },
      pearls: 'First-line vasopressor for septic shock and vasodilatory hypotension (also dilute 4–8 mcg boluses for spinal hypotension).'
    }),
    D({
      id: 'phenylephrine', name: 'Phenylephrine', category: 'vasopressors', subClass: 'Pure α1 Agonist', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.5, doseMax: 2.0, doseUnit: 'mcg/kg', baseUnit: 'mcg',
      defaultConc: 100, concUnit: 'mcg/mL', maxSingle: 200, onset: '15–30 s', duration: '5–10 min',
      sideEffects: ['Baroreceptor reflex bradycardia', '↑Afterload -> ↓CO in failing heart', 'Extravasation ischaemia'],
      toxicitySigns: ['Severe bradycardia', 'Hypertensive overshoot'],
      rescue: { name: 'Atropine / Glycopyrrolate (if severe brady)', drugId: 'atropine', note: 'Switch to Ephedrine if hypotensive + bradycardic; Phentolamine for extravasation.' },
      pearls: 'First-line vasopressor for C-section spinal hypotension (50–100 mcg bolus or 25–50 mcg/min infusion; best fetal pH).'
    }),
    D({
      id: 'ephedrine', name: 'Ephedrine', category: 'vasopressors', subClass: 'Indirect/Direct α & β Agonist', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.05, doseMax: 0.15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 6, concUnit: 'mg/mL', maxSingle: 15, onset: '1–2 min', duration: '10–20 min',
      sideEffects: ['Tachycardia', 'Tachyphylaxis (depletes NE stores)', 'Fetal acidaemia at high doses in LSCS'],
      toxicitySigns: ['Severe hypertension / tachyarrhythmia', 'Hypertensive crisis with MAOIs'],
      rescue: { name: 'Esmolol / Labetalol', drugId: 'esmolol', note: 'Esmolol 0.5 mg/kg IV for tachycardia/HTN.' },
      pearls: 'Classic adult bolus 3–6 mg IV; ideal when hypotension is accompanied by bradycardia (e.g., high spinal).'
    }),
    D({
      id: 'vasopressin', name: 'Vasopressin', category: 'vasopressors', subClass: 'V1 Receptor Vasopressor', isoColor: '#a855f7',
      scalar: 'FIXED', route: 'IV Infusion', doseType: 'fixed', doseMin: 0.03, doseMax: 0.04, doseUnit: 'U/min', baseUnit: 'U/min',
      defaultConc: 0.4, concUnit: 'U/mL', onset: '1–2 min', duration: '10–20 min',
      sideEffects: ['Mesenteric & coronary ischaemia', 'Hyponatraemia (V2)', 'Spares pulmonary vasculature (↓PVR/SVR ratio)'],
      toxicitySigns: ['Skin/digital necrosis', 'Myocardial ischaemia'],
      rescue: { name: 'Stop Infusion + Nitroglycerin', drugId: 'nitroglycerin', note: 'Discontinue infusion; GTN for coronary vasospasm.' },
      pearls: 'Fixed-dose adjunct (0.03 U/min = 1.8 U/hr) in catecholamine-refractory septic shock, vasoplegia (ACEi/ARB), and right heart failure.'
    }),
    D({
      id: 'dopamine', name: 'Dopamine', category: 'vasopressors', subClass: 'Dose-Dependent D1/β1/α1', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 3, doseMax: 15, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 1600, concUnit: 'mcg/mL', onset: '2–5 min', duration: '5–10 min',
      sideEffects: ['Sinus tachycardia & AFib/VT', '↑MVO2', 'Blunts hypoxic ventilatory drive'],
      toxicitySigns: ['Tachyarrhythmias', 'Extravasation necrosis'],
      rescue: { name: 'Stop Infusion + Esmolol / Phentolamine', drugId: 'esmolol', note: 'Stop infusion; Phentolamine for extravasation.' },
      pearls: '3–10 mcg/kg/min β1 inotropic/chronotropic; >10 mcg/kg/min α1 vasoconstriction. Superseded by Norepinephrine in septic shock.'
    }),
    D({
      id: 'dobutamine', name: 'Dobutamine', category: 'vasopressors', subClass: 'β1 > β2 Inodilator', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 2.5, doseMax: 15, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 1000, concUnit: 'mcg/mL', onset: '1–2 min', duration: '5–10 min',
      sideEffects: ['Tachycardia / AFib rapid RVR', 'Mild hypotension (β2 vasodilation)', 'Ectopy'],
      toxicitySigns: ['Myocardial ischaemia', 'Hypotension', 'VT'],
      rescue: { name: 'Stop Infusion + Norepinephrine / Esmolol', drugId: 'esmolol', note: 'Very short half-life (~2 min); pair with Norepinephrine if vasodilated.' },
      pearls: 'First-line inotrope for low cardiac output syndrome and cardiogenic shock.'
    }),
    D({
      id: 'milrinone', name: 'Milrinone', category: 'vasopressors', subClass: 'PDE-3 Inhibitor Inodilator', isoColor: '#a855f7',
      scalar: 'IBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 0.25, doseMax: 0.75, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 200, concUnit: 'mcg/mL', onset: '5–15 min', duration: '2–4 hr (renal)',
      sideEffects: ['Systemic hypotension (↓SVR)', 'Pulmonary vasodilation (↓PVR)', 'Arrhythmias', 'Thrombocytopenia'],
      toxicitySigns: ['Profound refractory hypotension (long half-life in CKD)'],
      rescue: { name: 'Norepinephrine / Vasopressin', drugId: 'norepinephrine', note: 'Counter systemic vasodilation with Norepinephrine or Vasopressin; reduce dose in renal impairment.' },
      pearls: 'Works independently of β-receptors (effective in β-blocked patients) and ideal for RV failure / pulmonary hypertension.'
    }),
    D({
      id: 'isoproterenol', name: 'Isoproterenol', category: 'vasopressors', subClass: 'Pure β1/β2 Agonist', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 0.02, doseMax: 0.1, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 20, concUnit: 'mcg/mL', onset: 'Immediate', duration: '2–5 min',
      sideEffects: ['Marked tachycardia', 'Diastolic hypotension (↓SVR)', 'Myocardial ischaemia'],
      toxicitySigns: ['VT/VF', 'Severe ischaemia'],
      rescue: { name: 'Stop Infusion + Esmolol', drugId: 'esmolol', note: 'Discontinue immediately; Esmolol for refractory tachyarrhythmia.' },
      pearls: 'Chemical pacemaker for refractory complete heart block, denervated heart transplant bradycardia, or Torsades bridge.'
    }),
    D({
      id: 'mephentermine', name: 'Mephentermine', category: 'vasopressors', subClass: 'Indirect Sympathomimetic', isoColor: '#a855f7',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.05, doseMax: 0.15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 3, concUnit: 'mg/mL', maxSingle: 15, onset: '1–2 min', duration: '15–30 min',
      sideEffects: ['Tachycardia', 'Hypertension', 'Tachyphylaxis'],
      toxicitySigns: ['Arrhythmias', 'CNS stimulation'],
      rescue: { name: 'Esmolol / Labetalol', drugId: 'esmolol', note: 'Esmolol for tachyarrhythmia/HTN.' },
      pearls: 'Commonly used in Indian OTs (3–6 mg IV aliquots) for spinal hypotension; monitor HR closely.'
    }),

    // ==================== 8. ANTIHYPERTENSIVES & ANTIARRHYTHMICS (12) ====================
    D({
      id: 'esmolol', name: 'Esmolol', category: 'cardio', subClass: 'Ultra-Short β1-Blocker', isoColor: '#fb923c',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.5, doseMax: 1.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 100, onset: '1–2 min', duration: '9–15 min',
      sideEffects: ['Bradycardia', 'Hypotension', 'Heart block', 'Mild bronchospasm at high doses'],
      toxicitySigns: ['Severe bradycardia / cardiogenic shock'],
      rescue: { name: 'Atropine + Glucagon / Epinephrine', drugId: 'glucagon', note: 'Rapid RBC esterase offset (~9 min); Atropine for bradycardia, Glucagon 3–5 mg IV for refractory β-blockade.' },
      pearls: 'Gold standard for blunting intubation/extubation sympathetic surges and acute rate control (infusion 50–200 mcg/kg/min).'
    }),
    D({
      id: 'labetalol', name: 'Labetalol', category: 'cardio', subClass: 'Combined α1/β-Blocker (1:7 IV)', isoColor: '#fb923c',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.1, doseMax: 0.3, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 20, onset: '2–5 min', duration: '2–4 hr',
      sideEffects: ['Bradycardia', 'Orthostatic hypotension', 'Bronchospasm (non-selective β)', 'Fetal bradycardia (rare)'],
      toxicitySigns: ['Prolonged severe bradycardia / shock', 'Severe asthma exacerbation'],
      rescue: { name: 'Glucagon + Atropine + Salbutamol', drugId: 'glucagon', note: 'Glucagon 3–5 mg IV (bypasses β-receptor via cAMP) + Atropine + Epinephrine.' },
      pearls: 'First-line IV antihypertensive in severe Preeclampsia (20 mg -> 40 mg -> 80 mg q10min, max 300 mg) and aortic dissection.'
    }),
    D({
      id: 'metoprolol', name: 'Metoprolol', category: 'cardio', subClass: 'Cardioselective β1-Blocker', isoColor: '#fb923c',
      scalar: 'FIXED', route: 'IV Slow', doseType: 'fixed', doseMin: 2.5, doseMax: 5.0, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', onset: '2–5 min', duration: '3–6 hr',
      sideEffects: ['Bradycardia', 'Hypotension', 'AV block'],
      toxicitySigns: ['Cardiogenic shock', 'Complete heart block'],
      rescue: { name: 'Atropine + Glucagon', drugId: 'glucagon', note: 'Atropine 0.6 mg IV; Glucagon 3–5 mg IV if refractory.' },
      pearls: 'Give 1–5 mg IV slowly q5min up to 15 mg for intraoperative tachycardia or rate control in AFib.'
    }),
    D({
      id: 'nitroglycerin', name: 'Nitroglycerin (GTN)', category: 'cardio', subClass: 'Venodilator > Arteriolar', isoColor: '#fb923c',
      scalar: 'TBW', route: 'IV Infusion', doseType: 'infusion', doseMin: 0.5, doseMax: 3.0, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 100, concUnit: 'mcg/mL', onset: '1–2 min', duration: '3–5 min',
      sideEffects: ['Hypotension (preload-dependent)', 'Reflex tachycardia', 'Headache', 'Tachyphylaxis (>24h)'],
      toxicitySigns: ['Severe shock (esp. with PDE-5 inhibitors like Sildenafil!)', 'Methaemoglobinaemia (rare high dose)'],
      rescue: { name: 'Stop GTN + Fluid + Phenylephrine', drugId: 'phenylephrine', note: 'Stop infusion, legs up, 500 mL crystalloid, Phenylephrine. Methylene Blue if MetHb.' },
      pearls: 'First-line for intraoperative myocardial ischaemia, flash pulmonary oedema, and acute uterine relaxation (50–100 mcg IV bolus).'
    }),
    D({
      id: 'snp', name: 'Sodium Nitroprusside', category: 'cardio', subClass: 'Potent Arteriolar/Venous Dilator', isoColor: '#fb923c',
      scalar: 'TBW', route: 'IV Infusion (Art Line)', doseType: 'infusion', doseMin: 0.3, doseMax: 3.0, doseUnit: 'mcg/kg/min', baseUnit: 'mcg',
      defaultConc: 200, concUnit: 'mcg/mL', onset: '30–60 s', duration: '1–3 min',
      sideEffects: ['Profound hypotension', 'Reflex tachycardia', '↑ICP', 'Inhibits HPV (↓SpO₂)'],
      toxicitySigns: ['CYANIDE TOXICITY (>2 mcg/kg/min prolonged): tachyphylaxis, lactic acidosis, high SvO₂, confusion'],
      rescue: { name: 'Hydroxocobalamin (Cyanide) + Stop SNP', drugId: 'hydroxocobalamin', note: 'Stop SNP immediately; give Hydroxocobalamin 5 g IV (paed 70 mg/kg) + Sodium Thiosulphate.' },
      pearls: 'Protect infusion bag from light! Requires invasive arterial line monitoring.'
    }),
    D({
      id: 'nicardipine', name: 'Nicardipine', category: 'cardio', subClass: 'Dihydropyridine CCB', isoColor: '#fb923c',
      scalar: 'FIXED', route: 'IV Infusion', doseType: 'fixed', doseMin: 5, doseMax: 15, doseUnit: 'mg/hr', baseUnit: 'mg/hr',
      defaultConc: 0.2, concUnit: 'mg/mL', onset: '5–10 min', duration: '1–4 hr',
      sideEffects: ['Reflex tachycardia', 'Flushing', 'Headache', 'Phlebitis (dilute peripherally)'],
      toxicitySigns: ['Prolonged hypotension'],
      rescue: { name: 'Calcium Chloride / Gluconate + Norepinephrine', drugId: 'calcium_chloride', note: 'Stop infusion; Calcium Chloride 1 g IV + vasopressor support.' },
      pearls: 'Titratable arterial vasodilator of choice in neurosurgery/stroke HTN (start 5 mg/hr, ↑2.5 mg/hr q5–15 min, max 15 mg/hr).'
    }),
    D({
      id: 'clevidipine', name: 'Clevidipine', category: 'cardio', subClass: 'Ultra-Short DHP CCB', isoColor: '#fb923c',
      scalar: 'FIXED', route: 'IV Lipid Infusion', doseType: 'fixed', doseMin: 1, doseMax: 16, doseUnit: 'mg/hr', baseUnit: 'mg/hr',
      defaultConc: 0.5, concUnit: 'mg/mL', onset: '2–4 min', duration: '5–15 min',
      sideEffects: ['Mild reflex tachycardia', 'Lipid load (soy/egg allergy contraindicated)'],
      toxicitySigns: ['Hypotension', 'Hypertriglyceridaemia'],
      rescue: { name: 'Stop Infusion + Calcium / Phenylephrine', drugId: 'phenylephrine', note: 'Rapid plasma esterase clearance (~1 min half-life).' },
      pearls: 'Start 1–2 mg/hr, double q90s to target BP; pure arteriolar vasodilator without preload drop.'
    }),
    D({
      id: 'hydralazine', name: 'Hydralazine', category: 'cardio', subClass: 'Direct Arteriolar Dilator', isoColor: '#fb923c',
      scalar: 'FIXED', route: 'IV Bolus', doseType: 'fixed', doseMin: 5, doseMax: 10, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 20, concUnit: 'mg/mL', onset: '10–20 min', duration: '2–6 hr',
      sideEffects: ['Unpredictable delayed hypotension', 'Reflex tachycardia', 'Headache'],
      toxicitySigns: ['Prolonged hypotension -> uteroplacental hypoperfusion'],
      rescue: { name: 'IV Crystalloid + Phenylephrine', drugId: 'phenylephrine', note: 'Wait full 20 min before redosing to prevent stacking hypotension!' },
      pearls: 'Obstetric PET alternative when Labetalol is contraindicated (asthma/bradycardia): 5–10 mg IV q20min.'
    }),
    D({
      id: 'amiodarone', name: 'Amiodarone', category: 'cardio', subClass: 'Class III Antiarrhythmic', isoColor: '#fb923c',
      scalar: 'TBW', route: 'IV Load (10–20 min)', doseType: 'bolus', doseMin: 2.0, doseMax: 5.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 50, concUnit: 'mg/mL', maxSingle: 300, onset: '5–15 min', duration: 'Days–Weeks',
      sideEffects: ['Hypotension (polysorbate-80 solvent)', 'Bradycardia / QT prolongation', 'Phlebitis (central line preferred)'],
      toxicitySigns: ['Severe bradycardia / heart block', 'Torsades (rare)', 'Pulmonary/thyroid toxicity (chronic)'],
      rescue: { name: 'Slow Infusion + Calcium / Vasopressor / Pacing', drugId: 'atropine', note: 'In pulse VT/AFib give 150 mg over 10 min; in VF/pVT arrest give 300 mg IV push (paed 5 mg/kg).' },
      pearls: 'Dilute in D5W (not NS); adult load 150 mg over 10 min (pulse) or 300 mg push (VF/pVT arrest).'
    }),
    D({
      id: 'adenosine', name: 'Adenosine', category: 'cardio', subClass: 'AV Nodal Blocker (SVT)', isoColor: '#fb923c',
      scalar: 'TBW', route: 'Rapid IV Push + Flush', doseType: 'bolus', doseMin: 0.1, doseMax: 0.2, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 3, concUnit: 'mg/mL', maxSingle: 12, onset: '10–20 s', duration: '10–20 s',
      sideEffects: ['Transient asystole (5–15 s)', 'Chest tightness / impending doom', 'Flushing', 'Bronchospasm'],
      toxicitySigns: ['Severe bronchospasm in asthmatics', 'Pre-excited AFib (WPW) -> VF'],
      rescue: { name: 'Aminophylline (antagonist) / Defib (if WPW VF)', drugId: 'aminophylline', note: 'Ultra-short t1/2 (<10s); warn awake patient beforehand; NEVER give in irregular wide-complex tach.' },
      pearls: 'Adult: 6 mg rapid IV push via proximal vein + 20 mL saline flush, then 12 mg if needed. Paed: 0.1 mg/kg (max 6 mg), then 0.2 mg/kg (max 12 mg).'
    }),
    D({
      id: 'lidocaine_arr', name: 'Lidocaine (Antiarrhythmic)', category: 'cardio', subClass: 'Class IB Antiarrhythmic', isoColor: '#fb923c',
      scalar: 'IBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 1.0, doseMax: 1.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 20, concUnit: 'mg/mL', maxSingle: 100, onset: '45–90 s', duration: '10–20 min',
      sideEffects: ['Perioral paraesthesia', 'Drowsiness', 'Slurred speech'],
      toxicitySigns: ['Seizures', 'Heart block / asystole'],
      rescue: { name: 'Intralipid 20% + Midazolam', drugId: 'intralipid', note: 'Stop infusion; Midazolam for seizures; Intralipid if cardiovascular toxicity.' },
      pearls: 'ACLS alternative to Amiodarone for refractory VF/pVT (1–1.5 mg/kg, then 0.5–0.75 mg/kg; maintenance 1–4 mg/min).'
    }),
    D({
      id: 'verapamil', name: 'Verapamil', category: 'cardio', subClass: 'Non-DHP CCB (Class IV)', isoColor: '#fb923c',
      scalar: 'FIXED', route: 'IV Slow (over 2 min)', doseType: 'fixed', doseMin: 2.5, doseMax: 5.0, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 2.5, concUnit: 'mg/mL', onset: '2–5 min', duration: '30–60 min',
      sideEffects: ['Negative inotropy & hypotension', 'AV nodal block / bradycardia'],
      toxicitySigns: ['Refractory shock & complete heart block (especially with β-blockers or infants <1y)'],
      rescue: { name: 'Calcium Chloride 10% + Glucagon / High-Dose Insulin', drugId: 'calcium_chloride', note: 'Calcium Chloride 1 g IV + Atropine/Epinephrine. Contraindicated in infants <1 yr and WPW!' },
      pearls: 'Effective for narrow-complex SVT or AFib rate control in preserved EF; avoid in HFrEF and with IV β-blockers.'
    }),

    // ==================== 9. ANTIEMETICS & STEROIDS (8) ====================
    D({
      id: 'ondansetron', name: 'Ondansetron', category: 'antiemetics', subClass: '5-HT3 Antagonist', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Slow', doseType: 'bolus', doseMin: 0.1, doseMax: 0.15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2, concUnit: 'mg/mL', maxSingle: 4, onset: '15–30 min', duration: '4–8 hr',
      sideEffects: ['QTc prolongation', 'Headache', 'Constipation'],
      toxicitySigns: ['Torsades de Pointes (long QT)', 'Serotonin syndrome (rare)'],
      rescue: { name: 'Magnesium Sulphate (if Torsades)', drugId: 'magnesium', note: 'MgSO4 2 g IV for Torsades.' },
      pearls: 'Adult standard dose 4 mg IV given 20–30 min before end of surgery (paed 0.1 mg/kg, max 4 mg).'
    }),
    D({
      id: 'granisetron', name: 'Granisetron', category: 'antiemetics', subClass: '5-HT3 Antagonist', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Slow', doseType: 'bolus', doseMin: 0.02, doseMax: 0.04, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 1, onset: '15–30 min', duration: '12–24 hr',
      sideEffects: ['Headache', 'Mild QTc prolongation'],
      toxicitySigns: ['Arrhythmia in congenital long QT'],
      rescue: { name: 'Supportive / MgSO₄', drugId: 'magnesium', note: 'Longer duration than Ondansetron.' },
      pearls: 'Adult PONV dose 1 mg IV; longer half-life (~9 hr) than ondansetron.'
    }),
    D({
      id: 'palonosetron', name: 'Palonosetron', category: 'antiemetics', subClass: '2nd-Gen 5-HT3 Antagonist', isoColor: '#f472b6',
      scalar: 'FIXED', route: 'IV Bolus', doseType: 'fixed', doseMin: 0.075, doseMax: 0.075, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 0.05, concUnit: 'mg/mL', onset: '30 min', duration: '40–72 hr',
      sideEffects: ['Minimal QTc effect', 'Headache', 'Constipation'],
      toxicitySigns: ['Rare hypersensitivity'],
      rescue: { name: 'Supportive Care', drugId: null, note: 'Safest 5-HT3 in patients with borderline QTc prolongation.' },
      pearls: 'Single 75 mcg (0.075 mg) IV dose prevents both early and delayed PONV up to 72 hrs.'
    }),
    D({
      id: 'dexamethasone', name: 'Dexamethasone', category: 'antiemetics', subClass: 'Long-Acting Glucocorticoid', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Slow (after induction)', doseType: 'bolus', doseMin: 0.1, doseMax: 0.15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 4, concUnit: 'mg/mL', maxSingle: 8, onset: '1–2 hr', duration: '24–36 hr',
      sideEffects: ['Perineal burning/pruritus if given rapidly awake', 'Mild hyperglycaemia', 'Insomnia'],
      toxicitySigns: ['Hyperglycaemia in uncontrolled DM'],
      rescue: { name: 'Insulin (if severe hyperglycaemia)', drugId: 'insulin_hyperk', note: 'Give slowly AFTER induction to avoid distressing perineal burning.' },
      pearls: '4–8 mg IV at induction reduces PONV, airway oedema, and post-op pain/opioid need (paed 0.15 mg/kg, max 8 mg).'
    }),
    D({
      id: 'hydrocortisone', name: 'Hydrocortisone', category: 'antiemetics', subClass: 'Gluco/Mineralocorticoid', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 1.5, doseMax: 2.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 50, concUnit: 'mg/mL', maxSingle: 100, onset: '30–60 min', duration: '6–8 hr',
      sideEffects: ['Hyperglycaemia', 'Sodium/fluid retention', 'Hypokalaemia'],
      toxicitySigns: ['Hypertension / fluid overload with repeated doses'],
      rescue: { name: 'Supportive / Potassium replacement', drugId: null, note: 'Monitor blood glucose.' },
      pearls: 'Standard perioperative steroid cover (chronic steroid users), anaphylaxis (100–200 mg IV), and refractory septic shock (50 mg Q6H).'
    }),
    D({
      id: 'methylprednisolone', name: 'Methylprednisolone', category: 'antiemetics', subClass: 'Intermediate Steroid', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Slow', doseType: 'bolus', doseMin: 1.0, doseMax: 2.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 40, concUnit: 'mg/mL', maxSingle: 125, onset: '1–2 hr', duration: '12–24 hr',
      sideEffects: ['Hyperglycaemia', 'Hypokalaemia', 'Arrhythmia on ultra-high pulse push'],
      toxicitySigns: ['Hyperglycaemia', 'Fluid retention'],
      rescue: { name: 'Supportive Care', drugId: null, note: 'Administer slowly over 5–10 min.' },
      pearls: 'Used for acute severe asthma/COPD bronchospasm (40–125 mg IV) and post-extubation stridor prophylaxis.'
    }),
    D({
      id: 'metoclopramide', name: 'Metoclopramide', category: 'antiemetics', subClass: 'D2 Antagonist / Prokinetic', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Slow', doseType: 'bolus', doseMin: 0.1, doseMax: 0.15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', maxSingle: 10, onset: '5–10 min', duration: '2–4 hr',
      sideEffects: ['Extrapyramidal symptoms (akathisia, acute dystonia)', 'Diarrhoea', 'Sedation'],
      toxicitySigns: ['Oculogyric crisis / torticollis', 'Neuroleptic malignant syndrome (rare)'],
      rescue: { name: 'Diphenhydramine / Promethazine / Midazolam', drugId: 'midazolam', note: 'Diphenhydramine 25–50 mg IV rapidly resolves acute dystonia.' },
      pearls: '10 mg IV accelerates gastric emptying & raises LES tone (full-stomach/obstetric prophylaxis). Contraindicated in Parkinson’s & bowel obstruction.'
    }),
    D({
      id: 'droperidol', name: 'Droperidol', category: 'antiemetics', subClass: 'Butyrophenone Antiemetic', isoColor: '#f472b6',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 0.01, doseMax: 0.02, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 2.5, concUnit: 'mg/mL', maxSingle: 1.25, onset: '5–10 min', duration: '4–8 hr',
      sideEffects: ['QTc prolongation', 'Mild sedation / dysphoria', 'Mild α-blockade'],
      toxicitySigns: ['Torsades de Pointes', 'Extrapyramidal dystonia'],
      rescue: { name: 'Magnesium Sulphate (Torsades) / Diphenhydramine', drugId: 'magnesium', note: 'Check baseline ECG QTc before giving; adult PONV dose is very low (0.625–1.25 mg IV).' },
      pearls: 'Highly effective, inexpensive rescue antiemetic at low 0.625–1.25 mg IV doses.'
    }),

    // ==================== 10. AIRWAY & UTEROTONICS (6) ====================
    D({
      id: 'salbutamol', name: 'Salbutamol (Albuterol)', category: 'airway', subClass: 'β2-Agonist Bronchodilator', isoColor: '#2dd4bf',
      scalar: 'FIXED', route: 'In-Line Neb / MDI', doseType: 'fixed', doseMin: 2.5, doseMax: 5.0, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 5, concUnit: 'mg/mL', onset: '2–5 min', duration: '3–6 hr',
      sideEffects: ['Sinus tachycardia', 'Hypokalaemia (intracellular shift)', 'Fine tremor', 'Mild lactic acidosis'],
      toxicitySigns: ['Severe tachyarrhythmia', 'K+ < 3.0 mEq/L'],
      rescue: { name: 'Potassium Replacement + Esmolol (rare)', drugId: 'esmolol', note: 'In severe intraoperative bronchospasm, deliver 6–10 puffs MDI via ETT adapter or 5 mg in-line nebulizer + deepen Sevoflurane.' },
      pearls: 'Also lowers serum K+ by ~0.5–1.0 mEq/L in acute hyperkalaemia (10–20 mg nebulized).'
    }),
    D({
      id: 'ipratropium', name: 'Ipratropium Bromide', category: 'airway', subClass: 'Inhaled Antimuscarinic', isoColor: '#2dd4bf',
      scalar: 'FIXED', route: 'Nebulized', doseType: 'fixed', doseMin: 0.25, doseMax: 0.5, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 0.25, concUnit: 'mg/mL', onset: '15–30 min', duration: '4–6 hr',
      sideEffects: ['Dry mouth', 'Minimal systemic absorption'],
      toxicitySigns: ['Mydriasis if nebulizer mist contacts eyes'],
      rescue: { name: 'Supportive Care', drugId: null, note: 'Combine with Salbutamol in severe asthma/COPD.' },
      pearls: '0.5 mg adult (0.25 mg child) nebulized Q20min × 3 for acute severe bronchospasm.'
    }),
    D({
      id: 'aminophylline', name: 'Aminophylline', category: 'airway', subClass: 'Methylxanthine Bronchodilator', isoColor: '#2dd4bf',
      scalar: 'IBW', route: 'IV Load over 20–30 min', doseType: 'bolus', doseMin: 5.0, doseMax: 6.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 25, concUnit: 'mg/mL', maxSingle: 500, onset: '10–20 min', duration: '6–8 hr',
      sideEffects: ['Tachycardia / AFib / VT', 'Nausea', 'Hypokalaemia', 'Lowers seizure threshold'],
      toxicitySigns: ['Narrow therapeutic index! Refractory seizures, SVT/VT, severe hypotension'],
      rescue: { name: 'Esmolol (Arrhythmia) + Midazolam (Seizures)', drugId: 'esmolol', note: 'NEVER give loading bolus if patient already takes oral theophylline! Infuse strictly over 20–30 min.' },
      pearls: 'Third-line rescue for refractory status asthmaticus and reverses adenosine toxicity.'
    }),
    D({
      id: 'oxytocin', name: 'Oxytocin (Syntocinon)', category: 'airway', subClass: 'First-Line Uterotonic', isoColor: '#2dd4bf',
      scalar: 'FIXED', route: 'IV Slow / Infusion', doseType: 'fixed', doseMin: 3, doseMax: 5, doseUnit: 'IU', baseUnit: 'IU',
      defaultConc: 5, concUnit: 'IU/mL', onset: '1 min', duration: '20–30 min',
      sideEffects: ['PROFOUND VASODILATION (↓↓SVR/BP) & reflex ↑HR on rapid bolus', 'ST depression / chest pain', 'Water intoxication (ADH-like)'],
      toxicitySigns: ['Cardiovascular collapse on rapid 10 IU IV push (especially in hypovolaemia/preeclampsia)', 'Severe hyponatraemia'],
      rescue: { name: 'Phenylephrine + Stop Rapid Push', drugId: 'phenylephrine', note: 'Give SLOWLY (1–3 IU over 1–2 min, rule-of-threes) followed by infusion 10–40 IU in 500–1000 mL; treat ↓BP with Phenylephrine.' },
      pearls: 'Rule of Threes for elective C-section: 3 IU IV slowly over 30 s, reassess tone at 3 min -> repeat 3 IU if needed -> maintenance infusion.'
    }),
    D({
      id: 'methylergonovine', name: 'Methylergonovine (Methergine)', category: 'airway', subClass: 'Ergot Uterotonic', isoColor: '#2dd4bf',
      scalar: 'FIXED', route: 'IM ONLY (Never IV push)', doseType: 'fixed', doseMin: 0.2, doseMax: 0.2, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 0.2, concUnit: 'mg/mL', onset: '2–5 min (IM)', duration: '3 hr',
      sideEffects: ['Severe hypertension', 'Coronary vasospasm', 'Nausea & forceful vomiting'],
      toxicitySigns: ['Hypertensive crisis -> ICH / eclampsia', 'Myocardial infarction (coronary spasm)'],
      rescue: { name: 'Nitroglycerin / Labetalol', drugId: 'nitroglycerin', note: 'GTN infusion for coronary vasospasm or severe HTN. ABSOLUTELY CONTRAINDICATED in Preeclampsia / HTN!' },
      pearls: 'Second-line uterotonic for uterine atony PPH (0.2 mg IM q2–4h) ONLY in normotensive mothers.'
    }),
    D({
      id: 'carboprost', name: 'Carboprost (PGF2α)', category: 'airway', subClass: 'Prostaglandin Uterotonic', isoColor: '#2dd4bf',
      scalar: 'FIXED', route: 'IM / Intramyometrial', doseType: 'fixed', doseMin: 250, doseMax: 250, doseUnit: 'mcg', baseUnit: 'mcg',
      defaultConc: 250, concUnit: 'mcg/mL', onset: '5–15 min', duration: '1–2 hr',
      sideEffects: ['SEVERE BRONCHOSPASM', 'Pulmonary hypertension / V/Q mismatch (↓SpO₂)', 'Diarrhoea & vomiting', 'Fever'],
      toxicitySigns: ['Life-threatening bronchospasm', 'Severe hypoxaemia'],
      rescue: { name: 'Salbutamol + Sevoflurane + 100% O₂', drugId: 'salbutamol', note: 'ABSOLUTELY CONTRAINDICATED in Asthma! Treat bronchospasm aggressively.' },
      pearls: '250 mcg IM q15–90min (max 8 doses = 2 mg) for refractory PPH uterine atony.'
    }),

    // ==================== 11. COAGULATION, FLUIDS & ELECTROLYTES (8) ====================
    D({
      id: 'txa', name: 'Tranexamic Acid (TXA)', category: 'coag', subClass: 'Antifibrinolytic', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV over 10 min', doseType: 'bolus', doseMin: 10, doseMax: 15, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 100, concUnit: 'mg/mL', maxSingle: 1000, onset: '5–15 min', duration: '3–6 hr',
      sideEffects: ['Hypotension if pushed too fast', 'Seizures at high doses (>50–100 mg/kg cardiac)', 'GI upset'],
      toxicitySigns: ['CATASTROPHIC if accidentally injected intrathecally (refractory myoclonic seizures, VF, high mortality!)', 'Seizures'],
      rescue: { name: 'Midazolam / Propofol (Seizures)', drugId: 'midazolam', note: 'STORE SEPARATELY from Bupivacaine ampoules to prevent fatal intrathecal swap! Give IV over 10 min.' },
      pearls: 'WOMAN / CRASH-2 dose: 1 g IV over 10 min within 3 hrs of PPH or trauma haemorrhage (paed 15 mg/kg).'
    }),
    D({
      id: 'heparin', name: 'Heparin (UFH)', category: 'coag', subClass: 'Indirect Antithrombin Activator', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV Bolus', doseType: 'bolus', doseMin: 70, doseMax: 100, doseUnit: 'IU/kg', baseUnit: 'IU',
      defaultConc: 1000, concUnit: 'IU/mL', onset: 'Immediate', duration: '1–2 hr (dose-dep)',
      sideEffects: ['Major bleeding', 'HIT (Heparin-Induced Thrombocytopenia)', 'Hyperkalaemia (rare)'],
      toxicitySigns: ['Uncontrolled surgical bleeding', 'ACT > 600 s'],
      rescue: { name: 'Protamine Sulphate', drugId: 'protamine', note: '1 mg Protamine per 100 IU active Heparin given slowly over 10 min (max 50 mg).' },
      pearls: 'Vascular surgery: 70–100 IU/kg (ACT 200–250s). CPB full heparinization: 300–400 IU/kg (ACT >480s).'
    }),
    D({
      id: 'protamine', name: 'Protamine Sulphate', category: 'coag', subClass: 'Heparin Antagonist', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV Slow (over 10 min)', doseType: 'bolus', doseMin: 0.7, doseMax: 1.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 50, onset: '1–2 min', duration: '2 hr',
      sideEffects: ['Type I: histamine hypotension on rapid push', 'Type II: anaphylaxis (fish/NPH insulin/vasectomy)', 'Type III: catastrophic pulmonary vasoconstriction (RV failure)'],
      toxicitySigns: ['Sudden severe hypotension + ↑PAP + ↓EtCO₂', 'Paradoxical anticoagulation if overdosed'],
      rescue: { name: 'Stop Protamine + Epinephrine + 100% O₂', drugId: 'epinephrine', note: 'Stop immediately, 100% O₂, Epinephrine/Milrinone for RV failure; re-heparinize & go back on CPB if cardiac case.' },
      pearls: 'Dose = 1 mg per 100 IU of recent Heparin (halve if >30–60 min since heparin). ALWAYS infuse slowly over 10 min.'
    }),
    D({
      id: 'calcium_chloride', name: 'Calcium Chloride 10%', category: 'coag', subClass: 'Electrolyte / Cardioprotectant', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV Slow (Central Pref.)', doseType: 'bolus', doseMin: 10, doseMax: 20, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 100, concUnit: 'mg/mL', maxSingle: 1000, onset: 'Immediate', duration: '30–60 min',
      sideEffects: ['Severe tissue necrosis on peripheral extravasation', 'Bradycardia on rapid push', 'Precipitates with NaHCO₃'],
      toxicitySigns: ['Hypercalcaemia -> arrhythmias (esp. in Digoxin toxicity)', 'Extravasation skin sloughing'],
      rescue: { name: 'Saline Flush / Hyaluronidase (extrav)', drugId: null, note: '10 mL of 10% CaCl2 = 1 g = 272 mg elemental Ca2+ (3× elemental Ca of Ca Gluconate).' },
      pearls: 'First-line cardiac membrane stabilizer in hyperkalaemia with ECG changes, massive transfusion citrate toxicity, and CCB overdose.'
    }),
    D({
      id: 'calcium_gluconate', name: 'Calcium Gluconate 10%', category: 'coag', subClass: 'Peripheral-Safe Calcium', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV over 3–5 min', doseType: 'bolus', doseMin: 30, doseMax: 60, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 100, concUnit: 'mg/mL', maxSingle: 3000, onset: '1–3 min', duration: '30–60 min',
      sideEffects: ['Flushing', 'Mild bradycardia if rapid'],
      toxicitySigns: ['Arrhythmias in digitalized patients'],
      rescue: { name: 'Slow/Stop Infusion', drugId: null, note: '10 mL of 10% Ca Gluconate = 1 g = 90 mg elemental Ca2+. Safe via peripheral IV.' },
      pearls: 'Preferred peripheral IV calcium for HyperK (1–3 g), Magnesium toxicity antidote (1 g IV), and hypocalcaemia.'
    }),
    D({
      id: 'magnesium', name: 'Magnesium Sulphate', category: 'coag', subClass: 'Electrolyte / Anticonvulsant', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV over 15–20 min', doseType: 'bolus', doseMin: 30, doseMax: 50, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 500, concUnit: 'mg/mL', maxSingle: 4000, onset: 'Immediate', duration: '30–60 min (inf 1–2 g/hr)',
      sideEffects: ['Flushing / warmth', 'Potentiates NMBAs (prolongs paralysis!)', 'Mild hypotension'],
      toxicitySigns: ['Loss of DTRs (>4 mmol/L) -> Respiratory paralysis (>6 mmol/L) -> Heart block / Cardiac arrest (>8 mmol/L)'],
      rescue: { name: 'Calcium Gluconate 10% (1 g IV)', drugId: 'calcium_gluconate', note: 'STOP MgSO4 immediately + Calcium Gluconate 1 g (10 mL of 10%) IV over 3 min + airway support.' },
      pearls: 'Eclampsia: 4 g IV over 15–20 min, then 1 g/hr. Torsades / Severe Asthma: 2 g IV over 10–20 min (paed 25–50 mg/kg).'
    }),
    D({
      id: 'sodium_bicarb', name: 'Sodium Bicarbonate 8.4%', category: 'coag', subClass: 'Alkalinizing Buffer', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV Slow', doseType: 'bolus', doseMin: 0.5, doseMax: 1.0, doseUnit: 'mEq/kg', baseUnit: 'mEq',
      defaultConc: 1, concUnit: 'mEq/mL', maxSingle: 100, onset: 'Immediate', duration: '30–60 min',
      sideEffects: ['Transient ↑PaCO₂ / ↑EtCO₂ (requires adequate ventilation)', 'Hypernatraemia', 'Hypokalaemia', 'Left-shift O₂ curve'],
      toxicitySigns: ['Metabolic alkalosis', 'Extravasation necrosis (hyperosmolar)', 'Precipitates with Calcium/Catecholamines'],
      rescue: { name: 'Increase Minute Ventilation', drugId: null, note: 'Flush IV line before/after so it never mixes with Calcium or Epinephrine.' },
      pearls: '1 mL of 8.4% = 1 mEq. Key uses: TCA overdose wide QRS, severe hyperkalaemia, MH acidosis, and pH < 7.10 with base deficit.'
    }),
    D({
      id: 'mannitol', name: 'Mannitol 20%', category: 'coag', subClass: 'Osmotic Diuretic (Neuro)', isoColor: '#60a5fa',
      scalar: 'TBW', route: 'IV over 15–20 min', doseType: 'bolus', doseMin: 0.25, doseMax: 1.0, doseUnit: 'g/kg', baseUnit: 'g',
      defaultConc: 0.2, concUnit: 'g/mL', maxSingle: 100, onset: '10–15 min', duration: '2–6 hr',
      sideEffects: ['Transient intravascular expansion (pulm oedema in HF)', 'Subsequent hypovolaemia & hypokalaemia', 'Hyperosmolality'],
      toxicitySigns: ['Rebound ↑ICP (damaged BBB)', 'Osmotic nephrosis (serum Osm > 320 mOsm/kg)', 'Hyperkalaemia'],
      rescue: { name: 'Monitor Serum Osmolality & Fluid Balance', drugId: null, note: 'Keep serum osmolality < 320 mOsm/kg; use in-line filter to prevent crystals.' },
      pearls: '20% = 0.2 g/mL (100 mL = 20 g). Standard neurosurgical brain relaxation dose 0.5 g/kg IV.'
    }),

    // ==================== 12. EMERGENCY ANTIDOTES (10) ====================
    D({
      id: 'intralipid', name: 'Intralipid 20% (LAST Rescue)', category: 'antidotes', subClass: 'Lipid Emulsion Antidote', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV Bolus + Infusion', doseType: 'bolus', doseMin: 1.5, doseMax: 1.5, doseUnit: 'mL/kg', baseUnit: 'mL',
      defaultConc: 1, concUnit: 'mL/mL', maxSingle: 100, onset: '1–3 min', duration: 'Infuse 0.25 mL/kg/min',
      sideEffects: ['Lipemic lab interference', 'Pancreatitis (rare high volume)', 'Fat overload'],
      toxicitySigns: ['Exceeding max cumulative limit of 12 mL/kg'],
      rescue: { name: 'Cap Total Dose at 12 mL/kg', drugId: null, note: 'ASRA 2020: ≥70 kg -> 100 mL bolus over 2–3 min, then 200–250 mL over 15–20 min; <70 kg -> 1.5 mL/kg bolus + 0.25 mL/kg/min.' },
      pearls: 'Lipid shuttle pulls lipophilic LA (especially Bupivacaine) out of myocardium and boosts cardiac fatty-acid metabolism.'
    }),
    D({
      id: 'dantrolene', name: 'Dantrolene (MH Rescue)', category: 'antidotes', subClass: 'RyR1 Calcium Channel Blocker', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV Rapid Push', doseType: 'bolus', doseMin: 2.5, doseMax: 2.5, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 0.333, concUnit: 'mg/mL', onset: '2–5 min', duration: '4–6 hr',
      sideEffects: ['Muscle weakness (prolonged ventilation)', 'Phlebitis (alkaline)', 'Mannitol diuresis (Dantrium contains 3 g mannitol/vial)'],
      toxicitySigns: ['Severe hyperkalaemia & cardiac collapse if combined with Verapamil/Diltiazem (CCBs)!'],
      rescue: { name: 'NEVER Co-Administer CCBs!', drugId: null, note: 'Repeat 2.5 mg/kg boluses until EtCO₂/rigidity/temp subside (may exceed 10 mg/kg); maintenance 1 mg/kg Q6H × 24–48h.' },
      pearls: 'Dantrium/Revonto: 20 mg/vial + 60 mL sterile water (0.333 mg/mL — takes multiple helpers!). Ryanodex: 250 mg/vial + 5 mL water (50 mg/mL).'
    }),
    D({
      id: 'naloxone', name: 'Naloxone', category: 'antidotes', subClass: 'Competitive Opioid Antagonist', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV Titrated Bolus', doseType: 'bolus', doseMin: 1, doseMax: 10, doseUnit: 'mcg/kg', baseUnit: 'mcg',
      defaultConc: 40, concUnit: 'mcg/mL', maxSingle: 400, onset: '1–2 min', duration: '30–45 min',
      sideEffects: ['Acute pain & sympathetic surge (↑↑BP/HR)', 'Flash pulmonary oedema', 'Acute withdrawal / vomiting'],
      toxicitySigns: ['Myocardial ischaemia / flash pulmonary oedema from excessive single bolus'],
      rescue: { name: 'Titrate in 40 mcg (1 mL) Aliquots', drugId: null, note: 'Dilute 400 mcg ampoule into 10 mL NS (= 40 mcg/mL) and titrate 40 mcg q2min to restore breathing without full analgesia reversal.' },
      pearls: 'Half-life (30–45 min) is SHORTER than Morphine/Methadone -> monitor in PACU ≥2 hrs for renarcotization!'
    }),
    D({
      id: 'flumazenil', name: 'Flumazenil', category: 'antidotes', subClass: 'Benzodiazepine Antagonist', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV Slow over 15 s', doseType: 'bolus', doseMin: 0.005, doseMax: 0.01, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 0.1, concUnit: 'mg/mL', maxSingle: 0.2, onset: '1–2 min', duration: '30–60 min',
      sideEffects: ['Agitation / anxiety', 'Resedation after 45–60 min'],
      toxicitySigns: ['Refractory seizures in chronic benzodiazepine users or co-ingested TCAs!'],
      rescue: { name: 'Propofol (if Flumazenil-induced seizures)', drugId: 'propofol_ind', note: 'Avoid in seizure disorders, chronic benzo use, or mixed overdose.' },
      pearls: 'Adult: 0.2 mg IV over 15 s, repeat q60s up to max 1 mg (paed 0.01 mg/kg, max 0.2 mg/dose).'
    }),
    D({
      id: 'methylene_blue', name: 'Methylene Blue 1%', category: 'antidotes', subClass: 'MetHb / Vasoplegia Rescue', isoColor: '#f43f5e',
      scalar: 'IBW', route: 'IV over 5–10 min', doseType: 'bolus', doseMin: 1.0, doseMax: 2.0, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 10, concUnit: 'mg/mL', maxSingle: 200, onset: '5–15 min', duration: '2–6 hr',
      sideEffects: ['Transient SpO₂ artifact drop (blue dye)', 'Blue-green urine', 'Serotonin syndrome (potent MAO-A inhibitor!)'],
      toxicitySigns: ['Haemolysis in G6PD deficiency', 'Paradoxical MetHb at >7 mg/kg', 'Serotonin toxicity with SSRIs'],
      rescue: { name: 'Ascorbic Acid (if G6PD) / Cyproheptadine', drugId: null, note: 'Check SSRI/SNRI medication list before giving; avoid in G6PD deficiency.' },
      pearls: 'Antidote for Prilocaine/Benzocaine/Nitrite Methaemoglobinaemia (1–2 mg/kg) and catecholamine-refractory CPB vasoplegia (1.5–2 mg/kg).'
    }),
    D({
      id: 'hydroxocobalamin', name: 'Hydroxocobalamin', category: 'antidotes', subClass: 'Cyanide Antidote (Cyanokit)', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV over 15 min', doseType: 'bolus', doseMin: 70, doseMax: 70, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 25, concUnit: 'mg/mL', maxSingle: 5000, onset: 'Immediate', duration: '24+ hr',
      sideEffects: ['Bright red skin & urine (harmless)', 'Interferes with colorimetric lab assays & dialysis blood-leak detectors', 'Transient ↑BP'],
      toxicitySigns: ['Rare anaphylaxis'],
      rescue: { name: 'Supportive Care', drugId: null, note: 'Binds cyanide directly into non-toxic cyanocobalamin (Vitamin B12).' },
      pearls: 'First-line antidote for Sodium Nitroprusside cyanide toxicity or smoke inhalation (adult 5 g IV, paed 70 mg/kg).'
    }),
    D({
      id: 'phentolamine', name: 'Phentolamine', category: 'antidotes', subClass: 'α-Adrenergic Antagonist', isoColor: '#f43f5e',
      scalar: 'FIXED', route: 'Local Infil / IV Bolus', doseType: 'fixed', doseMin: 5, doseMax: 10, doseUnit: 'mg', baseUnit: 'mg',
      defaultConc: 0.5, concUnit: 'mg/mL', onset: '1–2 min', duration: '15–30 min',
      sideEffects: ['Hypotension (if IV)', 'Reflex tachycardia'],
      toxicitySigns: ['Orthostatic shock'],
      rescue: { name: 'Norepinephrine (if IV hypotension)', drugId: 'norepinephrine', note: 'For vasopressor extravasation: dilute 5–10 mg in 10–15 mL NS and infiltrate blanched skin within 12 hrs.' },
      pearls: 'Antidote for Norepinephrine/Epinephrine/Phenylephrine extravasation necrosis and intraoperative phaeochromocytoma crisis (1–5 mg IV).'
    }),
    D({
      id: 'glucagon', name: 'Glucagon', category: 'antidotes', subClass: 'β-Blocker / CCB Antidote', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV over 1–2 min', doseType: 'bolus', doseMin: 0.05, doseMax: 0.07, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 1, concUnit: 'mg/mL', maxSingle: 5.0, onset: '1–3 min', duration: '15–30 min',
      sideEffects: ['Severe nausea & vomiting (protect airway!)', 'Hyperglycaemia', 'Hypokalaemia'],
      toxicitySigns: ['Aspiration risk from sudden emesis'],
      rescue: { name: 'Ondansetron Prophylaxis', drugId: 'ondansetron', note: 'Adult β-blocker overdose: 3–5 mg IV load, then 1–5 mg/hr infusion. Also rescues refractory anaphylaxis in β-blocked patients (1–2 mg IV).' },
      pearls: 'Activates myocardial adenylyl cyclase independently of β-receptors to raise HR and contractility.'
    }),
    D({
      id: 'insulin_hyperk', name: 'Insulin Regular (HyperK)', category: 'antidotes', subClass: 'Potassium-Shifting Therapy', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV + Dextrose', doseType: 'bolus', doseMin: 0.1, doseMax: 0.1, doseUnit: 'U/kg', baseUnit: 'U',
      defaultConc: 1, concUnit: 'U/mL', maxSingle: 10, onset: '10–20 min', duration: '2–4 hr',
      sideEffects: ['Delayed hypoglycaemia (especially in renal failure — check CBG q30min × 4h!)'],
      toxicitySigns: ['Neuroglycopenia / coma / seizures (glucose < 50 mg/dL)'],
      rescue: { name: 'Dextrose 50% (50 mL = 25 g IV)', drugId: null, note: 'Always co-administer 25–50 g Dextrose IV (paed 0.5 g/kg = 5 mL/kg D10W) unless CBG > 250 mg/dL.' },
      pearls: 'Lowers serum K+ by ~0.5–1.2 mEq/L within 30 min; consider 5 Units IV instead of 10 Units in CKD to reduce hypoglycaemia.'
    }),
    D({
      id: 'nac', name: 'N-Acetylcysteine (NAC)', category: 'antidotes', subClass: 'Paracetamol Antidote', isoColor: '#f43f5e',
      scalar: 'TBW', route: 'IV Load over 60 min', doseType: 'bolus', doseMin: 150, doseMax: 150, doseUnit: 'mg/kg', baseUnit: 'mg',
      defaultConc: 200, concUnit: 'mg/mL', maxSingle: 15000, onset: 'Immediate', duration: '21-hr protocol',
      sideEffects: ['Anaphylactoid flushing / bronchospasm (during fast loading)'],
      toxicitySigns: ['Severe bronchospasm / urticaria'],
      rescue: { name: 'Pause Infusion + Diphenhydramine + Salbutamol', drugId: 'salbutamol', note: 'Slow infusion over 1–2 hrs if anaphylactoid reaction occurs; cap weight at 100 kg (max 15 g load).' },
      pearls: 'Replenishes hepatic glutathione to detoxify NAPQI in paracetamol overdose (150 mg/kg -> 50 mg/kg over 4h -> 100 mg/kg over 16h).'
    })
  ];

  // Local Anaesthetic Mixer Reference Table (Plain vs +Adrenaline max mg/kg IBW)
  P.LA_MIXER_AGENTS = [
    { id: 'lido_p',  name: 'Lidocaine (Plain)',       maxMgKg: 4.5, maxAbs: 300, defaultPct: 2.0 },
    { id: 'lido_e',  name: 'Lidocaine + Adrenaline',  maxMgKg: 7.0, maxAbs: 500, defaultPct: 2.0 },
    { id: 'bupi_p',  name: 'Bupivacaine (Plain)',     maxMgKg: 2.5, maxAbs: 175, defaultPct: 0.5 },
    { id: 'bupi_e',  name: 'Bupivacaine + Adrenaline',maxMgKg: 3.0, maxAbs: 225, defaultPct: 0.5 },
    { id: 'levo_p',  name: 'Levobupivacaine',         maxMgKg: 2.5, maxAbs: 150, defaultPct: 0.5 },
    { id: 'ropi_p',  name: 'Ropivacaine',             maxMgKg: 3.0, maxAbs: 225, defaultPct: 0.5 },
    { id: 'mepi_p',  name: 'Mepivacaine (Plain)',     maxMgKg: 5.0, maxAbs: 400, defaultPct: 1.5 },
    { id: 'prilo_p', name: 'Prilocaine (Plain)',      maxMgKg: 6.0, maxAbs: 400, defaultPct: 1.0 },
    { id: 'chloro_p',name: '2-Chloroprocaine',        maxMgKg: 11.0,maxAbs: 800, defaultPct: 3.0 }
  ];

  // Quick OT Syringe Tray Presets
  P.TRAY_PRESETS = {
    adult_ga: [
      { drugId: 'propofol_ind',   dosePerKg: 2.0,  conc: 10 },
      { drugId: 'fentanyl',       dosePerKg: 2.0,  conc: 50 },
      { drugId: 'rocuronium',     dosePerKg: 0.6,  conc: 10 },
      { drugId: 'phenylephrine',  dosePerKg: 1.0,  conc: 100 },
      { drugId: 'ephedrine',      dosePerKg: 0.1,  conc: 6 },
      { drugId: 'atropine',       dosePerKg: 0.01, conc: 0.6 },
      { drugId: 'ondansetron',    dosePerKg: 0.1,  conc: 2 },
      { drugId: 'dexamethasone',  dosePerKg: 0.1,  conc: 4 },
      { drugId: 'sugammadex',     dosePerKg: 2.0,  conc: 100 }
    ],
    paed_ga: [
      { drugId: 'propofol_ind',   dosePerKg: 3.0,  conc: 10 },
      { drugId: 'fentanyl',       dosePerKg: 2.0,  conc: 10 },
      { drugId: 'rocuronium',     dosePerKg: 0.6,  conc: 10 },
      { drugId: 'atropine',       dosePerKg: 0.02, conc: 0.1 },
      { drugId: 'succinylcholine',dosePerKg: 1.5,  conc: 10 },
      { drugId: 'paracetamol',    dosePerKg: 15,   conc: 10 },
      { drugId: 'ondansetron',    dosePerKg: 0.1,  conc: 2 },
      { drugId: 'dexamethasone',  dosePerKg: 0.15, conc: 4 },
      { drugId: 'neostigmine',    dosePerKg: 0.05, conc: 0.5 }
    ]
  };
})(window.PharmaCalc);
