/* ==========================================================================
   Enesthesia PharmaCalc & FluidCalc v2.0 — Complete IV Fluids Formulary
   26 Perioperative Crystalloids, Dextrose/Paed Solutions, Natural & Synthetic
   Colloids, Osmotherapy & Blood Products with Exact Electrolyte Profiles,
   Strong Ion Difference (SID), Blood-Line Compatibility & Age-Based Dosing
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  P.FLUID_CATEGORIES = [
    { id: 'all',        label: 'All Fluids',             color: '#2563eb' },
    { id: 'balanced',   label: 'Balanced Crystalloids',  color: '#16a34a' },
    { id: 'saline',     label: 'Saline & Hypertonic',    color: '#0284c7' },
    { id: 'dextrose',   label: 'Dextrose & Paed Maint.', color: '#d97706' },
    { id: 'albumin',    label: 'Human Albumin',          color: '#7c3aed' },
    { id: 'synthetic',  label: 'Synthetic Colloids',     color: '#db2777' },
    { id: 'blood',      label: 'Osmotherapy & Blood',    color: '#dc2626' }
  ];

  function F(o) {
    return {
      id: o.id,
      name: o.name,
      category: o.category,
      subClass: o.subClass || '',
      tagColor: o.tagColor || '#2563eb',
      tonicity: o.tonicity || 'Isotonic',
      na: o.na !== undefined ? o.na : 0,       // mEq/L
      k: o.k !== undefined ? o.k : 0,          // mEq/L
      cl: o.cl !== undefined ? o.cl : 0,       // mEq/L
      ca: o.ca !== undefined ? o.ca : 0,       // mEq/L
      mg: o.mg !== undefined ? o.mg : 0,       // mEq/L
      buffer: o.buffer || 'None',
      glucoseG: o.glucoseG || 0,               // g/L
      osm: o.osm || 0,                         // mOsm/L
      ph: o.ph || '—',
      sid: o.sid !== undefined ? o.sid : 0,    // Effective Strong Ion Difference (mEq/L)
      ivExpansionPct: o.ivExpansionPct || 25,  // % remaining intravascular at 30–60 min
      bloodCompat: !!o.bloodCompat,            // True if Ca-free & safe in PRBC Y-site
      bolusMin: o.bolusMin !== undefined ? o.bolusMin : 0,   // mL/kg
      bolusMax: o.bolusMax !== undefined ? o.bolusMax : 0,   // mL/kg
      bolusCapMl: o.bolusCapMl || null,
      maintNote: o.maintNote || '',
      ageRules: o.ageRules || {},
      indications: o.indications || [],
      contraindications: o.contraindications || [],
      sideEffects: o.sideEffects || [],
      rescue: o.rescue || 'Slow/stop infusion; loop diuretic (Furosemide 0.5–1 mg/kg) if fluid overload.',
      pearls: o.pearls || ''
    };
  }

  P.FLUIDS = [
    // ================= 1. BALANCED CRYSTALLOIDS (5) =================
    F({
      id: 'sterofundin_iso', name: 'Sterofundin ISO (B. Braun)', category: 'balanced', subClass: 'True Plasma-Isotonic Acetate/Malate', tagColor: '#16a34a',
      tonicity: 'Isotonic (309 mOsm/L)', na: 145, k: 4.0, cl: 127, ca: 5.0, mg: 2.0, buffer: 'Acetate 24 + Malate 5', glucoseG: 0, osm: 309, ph: '5.1–5.9', sid: 29,
      ivExpansionPct: 25, bloodCompat: false, bolusMin: 10, bolusMax: 20, bolusCapMl: 1000,
      maintNote: '3–5 mL/kg/hr major OT (ERAS) · 4-2-1 basal',
      ageRules: {
        neonate: '10 mL/kg isotonic bolus for hypovolaemia (add separate D10W basal GIR 4–6 mg/kg/min)',
        paed: '10–20 mL/kg bolus; 4-2-1 basal (+ add 1% Dextrose in children <5y if fasting prolonged)',
        adult: '250–500 mL GDT boluses; 3–5 mL/kg/hr major surgery; ideal in Neuro, Liver & Renal OT',
        elderly: '100–250 mL cautious mini-boluses; 1–2 mL/kg/hr basal to prevent pulmonary oedema'
      },
      indications: ['Major abdominal & ERAS surgery', 'Neurosurgery & TBI (true 309 mOsm/L isotonicity)', 'Liver transplant (acetate/malate metabolized extrahepatically — no lactate load!)', 'Renal transplant & sepsis resuscitation', 'Paediatric intraoperative replacement'],
      contraindications: ['Do NOT co-infuse in the same IV line as citrated PRBCs (contains Ca²⁺ 2.5 mmol/L = 5 mEq/L)', 'Do NOT mix with Ceftriaxone in neonates', 'Severe hypercalcaemia'],
      sideEffects: ['Fluid overload if excessive', 'Mildly higher Cl⁻ (127 mEq/L) than Plasma-Lyte (98), though far safer than 0.9% NS (154)'],
      rescue: 'Stop/restrict fluid; Furosemide 20–40 mg IV if pulmonary oedema; flush line with NS/Plasma-Lyte before PRBCs.',
      pearls: 'Closest osmolality (309 mOsm/L) and Na⁺ (145 mEq/L) to human plasma among balanced crystalloids — prevents cerebral oedema in neuro cases AND avoids hepatic lactate burden in liver transplant.'
    }),
    F({
      id: 'plasmalyte', name: 'Plasma-Lyte A / 148', category: 'balanced', subClass: 'Ca²⁺-Free Balanced Acetate/Gluconate', tagColor: '#16a34a',
      tonicity: 'Isotonic (294 mOsm/L)', na: 140, k: 5.0, cl: 98, ca: 0, mg: 3.0, buffer: 'Acetate 27 + Gluconate 23', glucoseG: 0, osm: 294, ph: '7.4', sid: 50,
      ivExpansionPct: 25, bloodCompat: true, bolusMin: 10, bolusMax: 20, bolusCapMl: 1000,
      maintNote: '3–5 mL/kg/hr major OT · 30 mL/kg sepsis',
      ageRules: {
        neonate: '10 mL/kg bolus (Ca²⁺-free — safe with blood/ceftriaxone; check ionized Ca²⁺ during massive transfusion)',
        paed: '10–20 mL/kg resuscitation bolus; safe in paediatric DKA & sepsis',
        adult: 'Gold standard for Renal Transplant (BEST-Fluids), Liver Transplant, Sepsis & PRBC co-infusion',
        elderly: '150–250 mL guided boluses; preserves acid-base & renal perfusion'
      },
      indications: ['Renal transplant (lower DGF & hyperkalaemia vs 0.9% NS — BEST-Fluids trial)', 'Liver transplant (zero lactate, Ca²⁺-free for rapid blood warmers)', 'Co-infusion with citrated PRBCs', 'Septic shock & DKA resuscitation (lowest Cl⁻ 98 mEq/L)'],
      contraindications: ['Monitor ionized Ca²⁺ if giving >3–4 L rapidly with citrated blood', 'High-dose infusion can cause mild metabolic alkalosis (high SID 50)'],
      sideEffects: ['Mild metabolic alkalosis if massive volume', 'Gluconate can cause false-positive Aspergillus galactomannan assay'],
      rescue: 'Check ABG/ionized Ca²⁺; supplement CaCl₂ 1 g if citrated blood co-infused; diuretic if overload.',
      pearls: 'Lowest chloride (98 mEq/L) and completely calcium-free — the only balanced crystalloid officially compatible in the same Y-set as packed red blood cells.'
    }),
    F({
      id: 'ringers_lactate', name: "Ringer's Lactate (Hartmann's)", category: 'balanced', subClass: 'Lactate-Buffered Balanced Crystalloid', tagColor: '#16a34a',
      tonicity: 'Mildly Hypotonic (273 mOsm/L)', na: 130, k: 4.0, cl: 109, ca: 3.0, mg: 0, buffer: 'Lactate 28', glucoseG: 0, osm: 273, ph: '6.5', sid: 28,
      ivExpansionPct: 22, bloodCompat: false, bolusMin: 10, bolusMax: 20, bolusCapMl: 1000,
      maintNote: '3–5 mL/kg/hr routine OT · Parkland burns',
      ageRules: {
        neonate: '10 mL/kg bolus (avoid if severe lactic acidosis/liver failure; never mix with Ceftriaxone)',
        paed: '10–20 mL/kg bolus; Parkland burn resuscitation',
        adult: 'Workhorse for routine OT, obstetric spinal co-load (10–15 mL/kg), burns & trauma',
        elderly: '100–250 mL boluses; monitor Na⁺ if >3 L given'
      },
      indications: ['Routine & major general/orthopaedic/obstetric surgery', 'Parkland burn resuscitation', 'Haemorrhagic shock (initial crystalloid)', 'Sepsis resuscitation'],
      contraindications: ['AVOID in TBI / Raised ICP / Neurosurgery (hypotonic 273 mOsm/L worsens cerebral oedema!)', 'AVOID in Liver Transplant / Acute Liver Failure (impaired lactate -> HCO₃⁻ conversion)', 'Do NOT co-infuse with PRBCs (Ca²⁺ causes clotting) or Ceftriaxone'],
      sideEffects: ['Mild dilutional hyponatraemia with large volumes (Na 130)', 'Confounding exogenous lactate in liver failure'],
      rescue: 'Switch to Sterofundin ISO or 0.9% NS if Na⁺ drops <132 or ICP rises.',
      pearls: 'Classic economical balanced crystalloid; remember its real measured osmolality is ~254–273 mOsm/kg (mildly hypotonic) — switch to Sterofundin ISO or NS for neurosurgery.'
    }),
    F({
      id: 'kabilyte', name: 'Kabilyte / Isolyte-E', category: 'balanced', subClass: 'Indian Balanced Acetate/Gluconate', tagColor: '#16a34a',
      tonicity: 'Isotonic (294 mOsm/L)', na: 140, k: 5.0, cl: 98, ca: 0, mg: 3.0, buffer: 'Acetate 27 + Gluconate 23', glucoseG: 0, osm: 294, ph: '7.4', sid: 50,
      ivExpansionPct: 25, bloodCompat: true, bolusMin: 10, bolusMax: 20, bolusCapMl: 1000,
      maintNote: 'Identical composition to Plasma-Lyte A',
      ageRules: {
        neonate: '10 mL/kg isotonic bolus; Ca²⁺-free',
        paed: '10–20 mL/kg bolus; major paediatric surgery & DKA',
        adult: 'Cost-effective Indian equivalent of Plasma-Lyte for renal/liver transplant & ICU sepsis',
        elderly: '150–250 mL cautious boluses'
      },
      indications: ['Renal & liver transplant surgeries', 'Sepsis & ICU resuscitation', 'PRBC blood-line flush & co-infusion', 'Major gastrointestinal & vascular surgery'],
      contraindications: ['Severe hypermagnesaemia', 'Monitor Ca²⁺ during massive transfusion'],
      sideEffects: ['Minimal electrolyte disturbance; mild alkalosis at extreme volumes'],
      rescue: 'Diuresis if fluid overloaded; replace Ca²⁺ during massive transfusion.',
      pearls: 'Widely available across Indian hospitals as a cost-effective Plasma-Lyte bioequivalent (Na 140, K 5, Cl 98, Mg 3 mEq/L, Ca-free).'
    }),
    F({
      id: 'ringers_acetate', name: "Ringer's Acetate", category: 'balanced', subClass: 'Acetate-Buffered Crystalloid', tagColor: '#16a34a',
      tonicity: 'Mildly Hypotonic (276 mOsm/L)', na: 130, k: 4.0, cl: 110, ca: 4.0, mg: 0, buffer: 'Acetate 30', glucoseG: 0, osm: 276, ph: '6.0–7.5', sid: 28,
      ivExpansionPct: 22, bloodCompat: false, bolusMin: 10, bolusMax: 20, bolusCapMl: 1000,
      maintNote: '3–5 mL/kg/hr · Extrahepatic buffer metabolism',
      ageRules: {
        neonate: '10 mL/kg bolus (separate glucose maintenance)',
        paed: '10–20 mL/kg bolus',
        adult: 'Preferred over RL in liver disease/shock because acetate metabolizes in muscle & kidney',
        elderly: '100–250 mL boluses'
      },
      indications: ['Hepatic dysfunction & shock where lactate clearance is impaired', 'Major abdominal surgery', 'Burns'],
      contraindications: ['AVOID in TBI/↑ICP (Na 130, mildly hypotonic)', 'Not compatible with citrated PRBCs (contains Ca²⁺)'],
      sideEffects: ['Mild transient vasodilation if rapid massive acetate infusion', 'Mild hyponatraemia if >4 L'],
      rescue: 'Switch to Sterofundin ISO or NS if hyponatraemia develops.',
      pearls: 'Acetate converts to bicarbonate rapidly across skeletal muscle, heart, and kidneys even during anhepatic liver transplant phase.'
    }),

    // ================= 2. SALINE & HYPERTONIC CRYSTALLOIDS (4) =================
    F({
      id: 'normal_saline', name: '0.9% Normal Saline (NS)', category: 'saline', subClass: 'Unbuffered Isotonic Saline', tagColor: '#0284c7',
      tonicity: 'Isotonic (308 mOsm/L)', na: 154, k: 0, cl: 154, ca: 0, mg: 0, buffer: 'None', glucoseG: 0, osm: 308, ph: '5.5', sid: 0,
      ivExpansionPct: 25, bloodCompat: true, bolusMin: 10, bolusMax: 20, bolusCapMl: 1000,
      maintNote: 'Limit to <2 L unless specific indication (Cl⁻ 154!)',
      ageRules: {
        neonate: '10 mL/kg bolus; FIRST-LINE in infantile pyloric stenosis (hypochloraemic alkalosis)',
        paed: '10–20 mL/kg bolus; watch for hyperchloraemic acidosis if >40 mL/kg',
        adult: 'Ideal for hyponatraemia, vomiting/hypochloraemic alkalosis, TBI (if Sterofundin unavailable), PRBC flush',
        elderly: 'High risk of hyperchloraemic acidosis & salt/water retention — prefer balanced fluids'
      },
      indications: ['Hypochloraemic metabolic alkalosis (pyloric stenosis, severe vomiting/NG loss)', 'Hyponatraemia resuscitation', 'TBI / Craniotomy (when Sterofundin ISO unavailable)', 'PRBC transfusion line priming & flushing', 'Hypercalcaemia forced diuresis'],
      contraindications: ['Avoid large volumes (>2 L) in Renal Transplant, Sepsis, DKA & Liver Transplant (causes hyperchloraemic NAGMA, renal vasoconstriction & paradoxical ↑K⁺!)'],
      sideEffects: ['Hyperchloraemic Non-Anion-Gap Metabolic Acidosis (SID = 0)', 'Afferent renal arteriolar vasoconstriction (↓GFR -> ↑AKI)', 'Paradoxical hyperkalaemia (acidosis shifts K⁺ out of cells)'],
      rescue: 'Switch to Plasma-Lyte or Sterofundin ISO; treat severe acidosis if pH < 7.15.',
      pearls: 'Clinical myth-buster: In renal transplant and hyperkalaemia, 0.9% NS causes MORE hyperkalaemia than Plasma-Lyte/RL because NS-induced acidosis drives intracellular K⁺ into plasma!'
    }),
    F({
      id: 'half_ns', name: '0.45% Half-Normal Saline (½ NS)', category: 'saline', subClass: 'Hypotonic Saline', tagColor: '#0284c7',
      tonicity: 'Hypotonic (154 mOsm/L)', na: 77, k: 0, cl: 77, ca: 0, mg: 0, buffer: 'None', glucoseG: 0, osm: 154, ph: '5.6', sid: 0,
      ivExpansionPct: 12, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: 'NEVER BOLUS · Free water deficit replacement only',
      ageRules: {
        neonate: 'Avoid as bolus; specialized hypernatraemic dehydration only',
        paed: 'NEVER for OT maintenance/bolus; DKA transition or hypernatraemia only',
        adult: '1–2 mL/kg/hr for hypernatraemia (Na > 150) & HHS after isotonic stabilization',
        elderly: 'Check serum Na⁺ q4–6h; max drop ≤8–10 mEq/L per 24h'
      },
      indications: ['Hypernatraemia free-water replacement', 'Hyperosmolar Hyperglycaemic State (HHS) after haemodynamic stability', 'Diabetes insipidus'],
      contraindications: ['NEVER use for resuscitation boluses', 'CONTRAINDICATED in TBI/↑ICP, routine OT maintenance & hyponatraemia (acute cerebral oedema risk)'],
      sideEffects: ['Acute hyponatraemia', 'Cerebral oedema if infused rapidly'],
      rescue: 'Stop immediately; if symptomatic hyponatraemia/seizures -> 3% Hypertonic Saline 2 mL/kg IV.',
      pearls: 'Delivers 50% electrolyte-free water per liter; always monitor serum Na⁺ every 4–6 hours.'
    }),
    F({
      id: 'hts_3', name: '3% Hypertonic Saline (HTS)', category: 'saline', subClass: 'Hypertonic Osmotherapy / Na⁺ Rescue', tagColor: '#0284c7',
      tonicity: 'Hypertonic (1026 mOsm/L)', na: 513, k: 0, cl: 513, ca: 0, mg: 0, buffer: 'None', glucoseG: 0, osm: 1026, ph: '5.0', sid: 0,
      ivExpansionPct: 140, bloodCompat: false, bolusMin: 2, bolusMax: 5, bolusCapMl: 250,
      maintNote: 'Bolus over 10–20 min · Strict Na⁺ rise ≤8 mEq/L/24h!',
      ageRules: {
        neonate: '2–3 mL/kg over 15–20 min for hyponatraemic seizures or refractory ↑ICP',
        paed: '2–5 mL/kg over 10–20 min for TBI ↑ICP or acute symptomatic hyponatraemia',
        adult: '100–150 mL over 10–20 min (hyponatraemic seizures / TURP syndrome) or 250 mL for ↑ICP',
        elderly: 'Strict Na⁺ cap ≤6–8 mEq/L in 24h to prevent Osmotic Demyelination Syndrome (ODS)'
      },
      indications: ['Acute symptomatic hyponatraemia (seizures, coma, TURP syndrome)', 'Refractory raised ICP / cerebral herniation (TBI, craniotomy)', 'Brain relaxation alternative to Mannitol when hypotensive'],
      contraindications: ['Serum Na⁺ > 155–160 mEq/L', 'Severe congestive heart failure / pulmonary oedema'],
      sideEffects: ['Osmotic Demyelination Syndrome (ODS / central pontine myelinolysis) if chronic hyponatraemia overcorrected >8–10 mEq/L/24h', 'Phlebitis (large vein or central preferred)', 'Hyperchloraemic acidosis'],
      rescue: 'If Na⁺ overcorrects (>8 mEq/L/24h): STOP 3% HTS immediately + give Desmopressin (DDAVP 2 mcg IV) + D5W to re-lower Na⁺ safely.',
      pearls: '3% HTS 2 mL/kg raises serum Na⁺ acutely by ~2 mEq/L (enough to abort hyponatraemic seizures!). Unlike Mannitol, does not cause hypovolaemia.'
    }),
    F({
      id: 'hts_23', name: '23.4% Hypertonic Saline', category: 'saline', subClass: 'Ultra-Hypertonic Herniation Rescue', tagColor: '#0284c7',
      tonicity: 'Ultra-Hypertonic (8008 mOsm/L)', na: 4000, k: 0, cl: 4000, ca: 0, mg: 0, buffer: 'None', glucoseG: 0, osm: 8008, ph: '5.0', sid: 0,
      ivExpansionPct: 300, bloodCompat: false, bolusMin: 0.5, bolusMax: 0.5, bolusCapMl: 30,
      maintNote: 'CENTRAL LINE ONLY · 30 mL adult over 10–20 min',
      ageRules: {
        neonate: 'Avoid — use 3% HTS 2–5 mL/kg instead',
        paed: '0.5 mL/kg (max 30 mL) via CENTRAL LINE ONLY for impending herniation',
        adult: '30 mL via CENTRAL LINE ONLY over 10–20 min for acute transtentorial herniation',
        elderly: '30 mL central line only; monitor Na⁺ & BP closely'
      },
      indications: ['Impending cerebral herniation / blown pupil refractory to Mannitol & 3% HTS'],
      contraindications: ['PERIPHERAL IV ABSOLUTELY CONTRAINDICATED (catastrophic tissue necrosis!)', 'Rapid push causes transient severe hypotension'],
      sideEffects: ['Severe transient hypotension if pushed <10 min', 'Tissue necrosis if extravasated', 'Hypernatraemia / ODS'],
      rescue: 'Infuse strictly over 10–20 min via verified central venous line; Phenylephrine if transient hypotension.',
      pearls: '30 mL of 23.4% HTS delivers the same 120 mEq Na⁺ osmotic punch as 234 mL of 3% HTS in a fraction of the volume.'
    }),

    // ================= 3. DEXTROSE & PAEDIATRIC MAINTENANCE (7) =================
    F({
      id: 'benelyte_d1', name: '1% Dextrose in Balanced ISO (Benelyte)', category: 'dextrose', subClass: 'APA/ESPA Paed OT Gold Standard', tagColor: '#d97706',
      tonicity: 'Isotonic + 1% Glucose (351 mOsm/L)', na: 140, k: 4.0, cl: 118, ca: 2.0, mg: 2.0, buffer: 'Acetate 30', glucoseG: 10, osm: 351, ph: '5.3–5.7', sid: 30,
      ivExpansionPct: 25, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: 'Paed OT Basal Maintenance via 4-2-1 Rule (NOT for big boluses)',
      ageRules: {
        neonate: 'Basal 4 mL/kg/hr (check CBG — neonates may need D2.5–D5% or separate D10W for GIR 4–6 mg/kg/min)',
        paed: 'FIRST-LINE intraoperative basal maintenance (4-2-1 rule) per ESPA & APA guidelines!',
        adult: 'Not routinely required in adults (use glucose-free Sterofundin/RL)',
        elderly: 'Not required unless hypoglycaemia risk'
      },
      indications: ['Intraoperative paediatric basal maintenance (prevents BOTH hyponatraemia AND stress hyperglycaemia)', 'Fasted infants & toddlers undergoing OT procedures'],
      contraindications: ['Do NOT use for large resuscitation boluses >10 mL/kg (use glucose-free Sterofundin/Plasma-Lyte for boluses to avoid hyperglycaemia)'],
      sideEffects: ['Mild hyperglycaemia only if bolused rapidly'],
      rescue: 'Use glucose-free Sterofundin ISO / RL for all surgical loss & fluid boluses; check CBG hourly in neonates.',
      pearls: 'DIY Indian OT recipe when commercial Benelyte is unavailable: Add 10 mL of 50% Dextrose into 500 mL Sterofundin ISO / RL = 1% Dextrose Isotonic Balanced Fluid!'
    }),
    F({
      id: 'isolyte_p', name: 'Isolyte-P (Paediatric Maintenance)', category: 'dextrose', subClass: 'Hypotonic Dextrose Electrolyte (CAUTION!)', tagColor: '#d97706',
      tonicity: 'HYPOTONIC in vivo (Na 23 mEq/L)', na: 23, k: 20, cl: 22, ca: 0, mg: 3.0, buffer: 'Acetate 23 + Phos 3', glucoseG: 50, osm: 340, ph: '5.0', sid: 23,
      ivExpansionPct: 10, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: 'WARD ONLY (never OT bolus!) · High Hyponatraemia Risk',
      ageRules: {
        neonate: 'AVOID in OT — high risk of acute fatal hyponatraemic encephalopathy & hyperkalaemia on rapid run',
        paed: 'NEVER bolus! Avoid in OT & acutely ill children (high ADH -> hyponatraemia). Prefer isotonic D5NS / Benelyte.',
        adult: 'Not used in adults',
        elderly: 'Contraindicated'
      },
      indications: ['Strictly monitored ward maintenance in stable children with normal ADH and proven hypernatraemia/free-water need (largely replaced by isotonic D5NS/D5-balanced)'],
      contraindications: ['ABSOLUTELY CONTRAINDICATED for fluid boluses, OT maintenance, sepsis, neuro/meningitis, trauma, or post-op stress (high SIADH -> acute cerebral oedema & herniation!)', 'Hyperkalaemia (contains K⁺ 20 mEq/L!)'],
      sideEffects: ['FATAL ACUTE HYPONATRAEMIA & CEREBRAL OEDEMA', 'Hyperkalaemia if infused rapidly', 'Hyperglycaemia'],
      rescue: 'If hyponatraemic seizure/encephalopathy occurs: STOP Isolyte-P immediately -> 3% Hypertonic Saline 2–3 mL/kg IV over 15 min!',
      pearls: 'Critical teaching point in Indian hospitals: Although Isolyte-P has 340 mOsm/L in the bottle, once the 5% glucose is metabolized it becomes profoundly hypotonic (Na 23 mEq/L = ~80% free water). Modern AAP & ESPA guidelines mandate ISOTONIC fluids in the OT & acute care.'
    }),
    F({
      id: 'd5_ns', name: 'D5NS (5% Dextrose in 0.9% NS)', category: 'dextrose', subClass: 'Isotonic Dextrose Maintenance', tagColor: '#d97706',
      tonicity: 'Isotonic Na⁺ + 5% Dextrose (560 mOsm/L)', na: 154, k: 0, cl: 154, ca: 0, mg: 0, buffer: 'None', glucoseG: 50, osm: 560, ph: '4.5', sid: 0,
      ivExpansionPct: 25, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: 'AAP Isotonic Ward Maintenance (add KCl if renal function OK)',
      ageRules: {
        neonate: 'Maintenance 4 mL/kg/hr (provides GIR 3.3 mg/kg/min — check CBG)',
        paed: 'AAP first-line isotonic ward maintenance fluid (4-2-1 rule) to prevent hospital-acquired hyponatraemia',
        adult: 'Maintenance in fasted diabetics on IV insulin infusion or NPO patients',
        elderly: 'Monitor Cl⁻ & blood glucose'
      },
      indications: ['AAP-recommended isotonic maintenance fluid for hospitalized children (28d–18y)', 'Perioperative insulin-dextrose infusion in DM', 'Fasted infants when 1% Dex balanced unavailable'],
      contraindications: ['Do NOT use for resuscitation boluses (causes severe hyperglycaemia & osmotic diuresis)', 'Avoid in acute stroke / TBI hyperglycaemia'],
      sideEffects: ['Hyperglycaemia if run fast', 'Hyperchloraemic acidosis with large volumes'],
      rescue: 'Check CBG; switch to glucose-free balanced crystalloid if BG > 180 mg/dL.',
      pearls: 'In India, commonly stocked as DNS (Dextrose Normal Saline) — safe for maintenance, NEVER for rapid resuscitation boluses.'
    }),
    F({
      id: 'd5_half_ns', name: 'D5 ½NS (5% Dex in 0.45% NS)', category: 'dextrose', subClass: 'DKA Transition & Free Water Maint.', tagColor: '#d97706',
      tonicity: 'Mildly Hypotonic in vivo (Na 77)', na: 77, k: 0, cl: 77, ca: 0, mg: 0, buffer: 'None', glucoseG: 50, osm: 406, ph: '4.5', sid: 0,
      ivExpansionPct: 12, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: 'DKA when BG < 250 mg/dL · Hypernatraemic maintenance',
      ageRules: {
        neonate: 'Avoid unless hypernatraemic with normal renal function',
        paed: 'Used in Paediatric DKA once BG < 250–300 mg/dL (with KCl added); avoid in routine OT',
        adult: 'DKA transition fluid once BG < 250 mg/dL (150–250 mL/hr + KCl)',
        elderly: 'Monitor Na⁺ closely'
      },
      indications: ['DKA transition once blood glucose falls < 250 mg/dL (prevents hypoglycaemia while insulin clears ketones)', 'Hypernatraemia requiring glucose + free water'],
      contraindications: ['NEVER for resuscitation boluses', 'Avoid in TBI, hyponatraemia & routine OT maintenance'],
      sideEffects: ['Hyponatraemia if SIADH present', 'Hyperglycaemia'],
      rescue: 'Monitor Na⁺ & BG q2–4h; switch to D5NS if corrected Na⁺ fails to rise in DKA.',
      pearls: 'Key step in DKA: Never stop insulin when glucose hits 250 mg/dL — instead add 5% Dextrose (D5 ½NS or D5NS) until anion gap closes!'
    }),
    F({
      id: 'd5w', name: 'D5W (5% Dextrose in Water)', category: 'dextrose', subClass: 'Electrolyte-Free Water Solution', tagColor: '#d97706',
      tonicity: 'HYPOTONIC in vivo (0 mEq/L Na⁺)', na: 0, k: 0, cl: 0, ca: 0, mg: 0, buffer: 'None', glucoseG: 50, osm: 252, ph: '4.5', sid: 0,
      ivExpansionPct: 8, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: 'Pure free water · Hypernatraemia & drug carrier ONLY',
      ageRules: {
        neonate: 'NEVER as standalone fluid (causes severe hyponatraemia)',
        paed: 'Drug dilution (Amiodarone/Noradrenaline) or calculated hypernatraemia free-water deficit only',
        adult: 'Free water deficit replacement in hypernatraemia; diluent for Amiodarone, Vasopressin & Norepinephrine',
        elderly: 'Avoid routine maintenance (severe hyponatraemia risk)'
      },
      indications: ['Hypernatraemia free-water replacement', 'Re-lowering overcorrected Na⁺ (with DDAVP)', 'Drug diluent (Amiodarone, Norepinephrine, Nitroglycerin)'],
      contraindications: ['ABSOLUTELY CONTRAINDICATED for resuscitation, TBI / ↑ICP, stroke, hyponatraemia, or PRBC co-infusion (haemolysis!)'],
      sideEffects: ['Severe acute hyponatraemia & cerebral oedema', 'Hyperglycaemia', 'Red cell haemolysis if mixed with blood'],
      rescue: 'Stop immediately; 3% HTS if symptomatic hyponatraemia.',
      pearls: '1 L of D5W distributes across total body water (~80 mL stays intravascular — useless for hypotension, dangerous for the brain).'
    }),
    F({
      id: 'd10w', name: 'D10W (10% Dextrose)', category: 'dextrose', subClass: 'Neonatal Maint. & Hypoglycaemia Rescue', tagColor: '#d97706',
      tonicity: 'Hyperosmolar Glucose (505 mOsm/L)', na: 0, k: 0, cl: 0, ca: 0, mg: 0, buffer: 'None', glucoseG: 100, osm: 505, ph: '4.2', sid: 0,
      ivExpansionPct: 8, bloodCompat: false, bolusMin: 2, bolusMax: 2, bolusCapMl: 250,
      maintNote: 'Neonate GIR 4–6 mg/kg/min = 2.4–3.6 mL/kg/hr · Hypoglycaemia 2 mL/kg',
      ageRules: {
        neonate: 'Hypoglycaemia bolus: 2 mL/kg IV (200 mg/kg) + basal 2.5–3.5 mL/kg/hr (GIR 4–6 mg/kg/min)',
        paed: 'Hypoglycaemia rescue: 2 mL/kg IV (max 250 mL) — safer than D50W for peripheral veins!',
        adult: '100–250 mL IV over 10 min for hypoglycaemia (less phlebitis than D50W) or insulin-hyperK cover',
        elderly: '100–200 mL IV for hypoglycaemia; recheck CBG in 15 min'
      },
      indications: ['Neonatal & paediatric hypoglycaemia rescue (2 mL/kg IV)', 'Neonatal baseline glucose infusion (GIR 4–6 mg/kg/min)', 'Liver transplant anhepatic hypoglycaemia', 'Hyperkalaemia insulin-dextrose cover (250 mL = 25 g)'],
      contraindications: ['Never use as sole volume resuscitation fluid', 'Avoid prolonged unmonitored run without electrolytes (hyponatraemia)'],
      sideEffects: ['Rebound hypoglycaemia if stopped abruptly in neonates', 'Hyperglycaemia', 'Mild vein irritation'],
      rescue: 'Recheck CBG q15–30 min; taper slowly in neonates.',
      pearls: 'Quick Neonatal GIR math: D10W at 3 mL/kg/hr delivers EXACTLY 5 mg/kg/min of glucose! And 2 mL/kg bolus = 200 mg/kg rescue dose.'
    }),
    F({
      id: 'd50w', name: 'D50W / D25W (Rescue Dextrose)', category: 'dextrose', subClass: 'Emergency Severe Hypoglycaemia Bolus', tagColor: '#d97706',
      tonicity: 'Ultra-Hyperosmolar (2525 mOsm/L)', na: 0, k: 0, cl: 0, ca: 0, mg: 0, buffer: 'None', glucoseG: 500, osm: 2525, ph: '4.2', sid: 0,
      ivExpansionPct: 10, bloodCompat: false, bolusMin: 0.5, bolusMax: 1.0, bolusCapMl: 50,
      maintNote: 'Adult 25–50 mL IV slow · Paed use D10W 2 mL/kg instead!',
      ageRules: {
        neonate: 'CONTRAINDICATED (extreme osmolality -> intraventricular haemorrhage) — use D10W 2 mL/kg!',
        paed: 'Dilute 1:1 to D25W (1–2 mL/kg) or use D10W 2 mL/kg instead',
        adult: '25–50 mL (12.5–25 g) IV slowly via large patent IV for CBG < 60 mg/dL or Insulin-HyperK',
        elderly: '25–50 mL IV slowly; give Thiamine 100 mg IV first if alcoholic/malnourished'
      },
      indications: ['Severe adult hypoglycaemia (CBG < 60 mg/dL with neuroglycopenia)', 'Hyperkalaemia insulin-dextrose therapy (50 mL = 25 g + 10 U Regular Insulin)', 'Making 1% Dex balanced fluid (10 mL D50W in 500 mL Sterofundin)'],
      contraindications: ['NEVER give undiluted D50W to neonates/infants (IVH & necrosis risk)', 'Small fragile peripheral veins (extravasation necrosis)'],
      sideEffects: ['Severe thrombophlebitis & extravasation tissue necrosis', 'Overshoot hyperglycaemia'],
      rescue: 'Ensure free-flowing IV before pushing; flush with NS; give Thiamine 100 mg IV in malnutrition/alcoholism (prevents Wernicke encephalopathy).',
      pearls: 'Rule of 50 for Paediatric Hypoglycaemia: (% Dextrose) × (mL/kg) = 50 -> D10W = 5 mL/kg (or 2 mL/kg initial), D25W = 2 mL/kg, D50W = 1 mL/kg (adults only).'
    }),

    // ================= 4. NATURAL COLLOIDS — HUMAN ALBUMIN (2) =================
    F({
      id: 'albumin_5', name: 'Human Albumin 5% (Iso-Oncotic)', category: 'albumin', subClass: 'Iso-Oncotic Natural Colloid', tagColor: '#7c3aed',
      tonicity: 'Isotonic / Iso-oncotic (~300 mOsm/L)', na: 145, k: 0.5, cl: 130, ca: 0, mg: 0, buffer: 'Caprylate / N-acetyltryptophanate', glucoseG: 0, osm: 300, ph: '6.9', sid: 15,
      ivExpansionPct: 100, bloodCompat: true, bolusMin: 5, bolusMax: 15, bolusCapMl: 500,
      maintNote: '1:1 intravascular replacement · Liver/Renal/Major OT',
      ageRules: {
        neonate: '10 mL/kg over 20–30 min for hypoalbuminaemic shock or severe capillary leak',
        paed: '10–15 mL/kg for major surgery / liver resection / nephrotic hypovolaemia',
        adult: '250–500 mL aliquots in Liver Transplant, Major Haemorrhage adjunct, Sepsis (after crystalloids)',
        elderly: '100–250 mL slowly to avoid acute intravascular overload / pulmonary oedema'
      },
      indications: ['Liver transplant (pre-anhepatic & anhepatic intravascular expansion)', 'Major surgery with high blood/ascites loss & hypoalbuminaemia (<2.5 g/dL)', 'Septic shock requiring high crystalloid volumes (ALBIOS/SAFE)', 'Renal transplant with hypoalbuminaemia (safer than HES!)'],
      contraindications: ['CONTRAINDICATED in Traumatic Brain Injury (SAFE-TBI trial showed significantly HIGHER 24-month mortality with 4% albumin!)', 'Severe congestive heart failure / fluid overload'],
      sideEffects: ['Intravascular volume overload / pulmonary oedema', 'Rare anaphylactoid reaction', 'High cost', 'Dilutional coagulopathy at high doses'],
      rescue: 'Slow/stop infusion; Furosemide IV if pulmonary congestion.',
      pearls: '100% intravascular volume expansion lasting 6–12 hrs without the nephrotoxicity or platelet dysfunction of synthetic starches.'
    }),
    F({
      id: 'albumin_20', name: 'Human Albumin 20% (Hyper-Oncotic)', category: 'albumin', subClass: 'Hyper-Oncotic Volume Expander', tagColor: '#7c3aed',
      tonicity: 'Hyper-oncotic (draws 3–4× vol)', na: 120, k: 0.5, cl: 100, ca: 0, mg: 0, buffer: 'Caprylate', glucoseG: 0, osm: 250, ph: '6.9', sid: 20,
      ivExpansionPct: 350, bloodCompat: true, bolusMin: 2.5, bolusMax: 5, bolusCapMl: 200,
      maintNote: '100 mL = 20 g Albumin · LVP 6–8 g per liter ascites drained',
      ageRules: {
        neonate: '0.5–1 g/kg (2.5–5 mL/kg) over 1–2 hrs (rare — watch for IVH from rapid osmolar shift)',
        paed: '0.5–1 g/kg (2.5–5 mL/kg) over 1–2 hrs for nephrotic/cirrhotic oedema + Furosemide',
        adult: '100 mL (20 g) over 30–60 min; Liver Transplant ascites replacement 6–8 g/L; HRS 1 g/kg/day (max 100 g)',
        elderly: 'Infuse slowly (≤2 mL/min) — high risk of flash pulmonary oedema!'
      },
      indications: ['Liver transplant & cirrhotic large-volume paracentesis (6–8 g per liter drained >5 L)', 'Hepatorenal syndrome (with Terlipressin)', 'Spontaneous bacterial peritonitis (1.5 g/kg Day 1, 1 g/kg Day 3)', 'Severe hypoalbuminaemia with third-space oedema (facilitates diuresis)'],
      contraindications: ['TBI / Head injury (SAFE-TBI)', 'Decompensated heart failure / severe anaemia without PRBCs', 'Severe dehydration (pulls fluid from interstitial space)'],
      sideEffects: ['Flash pulmonary oedema if infused too rapidly', 'Transient hypotension (prekallikrein activator — rare)'],
      rescue: 'Infuse slowly over 30–60 min; stop & give Furosemide + O₂/NIV if pulmonary oedema.',
      pearls: 'Every 100 mL bottle of 20% Albumin draws ~350–400 mL into the intravascular space with minimal sodium/chloride load — indispensable in liver transplant.'
    }),

    // ================= 5. SYNTHETIC COLLOIDS (2) =================
    F({
      id: 'gelofusine', name: 'Gelatin 4% (Gelofusine)', category: 'synthetic', subClass: 'Succinylated Gelatin Colloid', tagColor: '#db2777',
      tonicity: 'Isotonic (274 mOsm/L)', na: 154, k: 0.4, cl: 120, ca: 0.4, mg: 0.4, buffer: 'None', glucoseG: 0, osm: 274, ph: '7.4', sid: 34,
      ivExpansionPct: 80, bloodCompat: true, bolusMin: 5, bolusMax: 10, bolusCapMl: 500,
      maintNote: 'Short-term intravascular bridge (2–3 hrs) · Watch anaphylaxis',
      ageRules: {
        neonate: 'Avoid — prefer balanced crystalloids or Albumin 5%',
        paed: '10 mL/kg only if balanced crystalloids & Albumin unavailable',
        adult: '250–500 mL bolus for acute intraoperative hypovolaemia when blood/Albumin pending',
        elderly: '250 mL cautious bolus; monitor for hypersensitivity'
      },
      indications: ['Acute intraoperative hypovolaemia bridge while awaiting blood products or Albumin'],
      contraindications: ['Bovine gelatin / alpha-gal red-meat allergy (HIGHEST anaphylaxis rate among colloids!)', 'Severe hypervolaemia / cardiac failure'],
      sideEffects: ['Anaphylactoid reactions (histamine release — ~1:3000)', 'Mild interference with fibrin polymerization at high volumes', 'Short intravascular dwell (2–3 hrs)'],
      rescue: 'Stop immediately if flushing/hypotension/bronchospasm -> Anaphylaxis protocol (IV Epinephrine + fluids).',
      pearls: 'Lower renal toxicity than HES, but carries higher anaphylaxis risk (especially in alpha-gal allergy). Note: Haemaccel (polygeline) contains high Ca²⁺ (12.5 mEq/L) and is NOT blood-compatible; Gelofusine is low-Ca²⁺.'
    }),
    F({
      id: 'hes_130', name: 'HES 6% 130/0.4 (Voluven — RESTRICTED)', category: 'synthetic', subClass: 'Hydroxyethyl Starch (BLACK BOX)', tagColor: '#db2777',
      tonicity: 'Isotonic (308 mOsm/L)', na: 154, k: 0, cl: 154, ca: 0, mg: 0, buffer: 'None (Volulyte has Acetate)', glucoseG: 0, osm: 308, ph: '4.0–5.5', sid: 0,
      ivExpansionPct: 100, bloodCompat: true, bolusMin: 5, bolusMax: 10, bolusCapMl: 500,
      maintNote: 'MAX 30 mL/kg/24h · CONTRAINDICATED in Sepsis, ICU & Renal!',
      ageRules: {
        neonate: 'CONTRAINDICATED',
        paed: 'Avoid — use balanced crystalloids or Albumin 5%',
        adult: 'Strictly restricted to acute surgical haemorrhage unresponsive to crystalloids in healthy kidneys ONLY',
        elderly: 'AVOID (high AKI risk)'
      },
      indications: ['Strictly limited to acute hypovolaemia from haemorrhage when crystalloids alone are insufficient AND no contraindications exist (EMA/FDA restricted)'],
      contraindications: ['ABSOLUTE BLACK BOX: Sepsis, Critically Ill ICU patients, Renal Impairment / Renal Transplant (↑RRT & graft failure!), Liver Failure / Liver Transplant, Severe Coagulopathy, Intracranial Haemorrhage & Burns'],
      sideEffects: ['Acute Kidney Injury & dialysis requirement (VISEP, 6S, CHEST trials)', 'Coagulopathy (↓Factor VIII/vWF + impaired platelet function)', 'Intractable pruritus (tissue deposition)'],
      rescue: 'Discontinue immediately; switch to balanced crystalloid/Albumin; monitor Cr & coagulation.',
      pearls: 'Never use in Renal Transplant, Liver Transplant, or Septic Shock! Included in formulary specifically so its black-box contraindications and max ceiling (30 mL/kg/day) are unmistakable.'
    }),

    // ================= 6. OSMOTHERAPY & BLOOD PRODUCTS (6) =================
    F({
      id: 'mannitol_20', name: 'Mannitol 20% (Osmotherapy)', category: 'blood', subClass: 'Osmotic Diuretic (Neuro / Transplant)', tagColor: '#dc2626',
      tonicity: 'Hypertonic (1098 mOsm/L)', na: 0, k: 0, cl: 0, ca: 0, mg: 0, buffer: 'None (200 g/L Mannitol)', glucoseG: 0, osm: 1098, ph: '6.3', sid: 0,
      ivExpansionPct: 120, bloodCompat: false, bolusMin: 1.25, bolusMax: 5.0, bolusCapMl: 500,
      maintNote: '0.25–1.0 g/kg = 1.25–5 mL/kg over 15–20 min (Osm < 320)',
      ageRules: {
        neonate: '0.25–0.5 g/kg (1.25–2.5 mL/kg) over 20 min',
        paed: '0.25–1.0 g/kg (1.25–5 mL/kg) over 15–20 min for ↑ICP',
        adult: '0.5 g/kg (2.5 mL/kg = ~175 mL) for craniotomy brain relaxation; 0.25–0.5 g/kg renal transplant reperfusion if requested',
        elderly: 'Watch transient preload spike (pulmonary oedema) then subsequent hypovolaemia'
      },
      indications: ['Raised ICP / intraoperative neurosurgical brain relaxation', 'Renal transplant reperfusion (surgeon-dependent free-radical scavenger & osmotic diuresis)', 'Rhabdomyolysis forced diuresis'],
      contraindications: ['Serum Osmolality > 320 mOsm/kg or Osmolar Gap > 20', 'Anuric renal failure', 'Active pulmonary oedema / CHF', 'Hypotension (prefer 3% HTS!)'],
      sideEffects: ['Biphasic volume effect (initial expansion -> profound diuresis & hypovolaemia)', 'Hyperkalaemia / hyponatraemia initially', 'Osmotic nephrosis (AKI)', 'Rebound ↑ICP if BBB disrupted'],
      rescue: 'Replace urinary fluid/electrolyte losses with isotonic crystalloid; hold if serum Osm > 320; use in-line 5-micron filter.',
      pearls: '20% Mannitol = 0.2 g/mL (100 mL = 20 g). Always check serum osmolality before redosing.'
    }),
    F({
      id: 'prbc', name: 'Packed Red Blood Cells (PRBC)', category: 'blood', subClass: 'Oxygen-Carrying Blood Component', tagColor: '#dc2626',
      tonicity: 'Hct 55–65% (~280 mL/unit)', na: 140, k: 15, cl: 100, ca: 0, mg: 0, buffer: 'CPDA-1 / SAGM Citrate', glucoseG: 0, osm: 300, ph: '6.8–7.1', sid: 0,
      ivExpansionPct: 100, bloodCompat: true, bolusMin: 10, bolusMax: 15, bolusCapMl: 600,
      maintNote: 'Paed 10–15 mL/kg (~↑Hb 2–3 g/dL) · Adult 1 U (~↑Hb 1 g/dL)',
      ageRules: {
        neonate: '10–15 mL/kg irradiated/leukoreduced over 2–4h (or rapid in haemorrhage); warm blood!',
        paed: '10–15 mL/kg (Formula: 4 × wt × desired Hb rise g/dL)',
        adult: '1–2 units (Hb trigger <7 g/dL general, <8 g/dL cardiac/ischaemia, or active EBL > MABL)',
        elderly: 'Transfuse slowly (2–3h/unit if non-bleeding) to avoid TACO (Transfusion-Associated Circulatory Overload)'
      },
      indications: ['Active haemorrhage > MABL', 'Symptomatic anaemia (Hb < 7 g/dL; < 8 g/dL in ACS/cardiac/elderly frail)', 'Massive transfusion protocol (1:1:1)'],
      contraindications: ['NEVER co-infuse with Ringer’s Lactate, Sterofundin ISO (Ca²⁺ clots!), or D5W (haemolysis!) — ONLY 0.9% NS or Plasma-Lyte!'],
      sideEffects: ['Citrate-induced hypocalcaemia (check iCa²⁺ every 2–4 units!)', 'Hyperkalaemia (stored blood K⁺ 15–30 mEq/L — esp. neonates/liver transplant!)', 'Hypothermia', 'TACO / TRALI / Febrile or haemolytic reaction'],
      rescue: 'Transfusion reaction: STOP immediately, keep line open with NS, notify blood bank, treat anaphylaxis/hypotension. Citrate hypoCa: CaCl₂ 10–20 mg/kg IV. TACO: Furosemide + O₂.',
      pearls: 'Use a blood warmer for >2 units or any paediatric transfusion. Check ionized Ca²⁺ closely during liver transplant (zero hepatic citrate clearance in anhepatic phase!).'
    }),
    F({
      id: 'ffp', name: 'Fresh Frozen Plasma (FFP)', category: 'blood', subClass: 'Coagulation Factor Replacement', tagColor: '#dc2626',
      tonicity: '~220 mL/unit (All Factors)', na: 165, k: 3.5, cl: 95, ca: 0, mg: 0, buffer: 'Citrate', glucoseG: 0, osm: 310, ph: '7.2', sid: 0,
      ivExpansionPct: 100, bloodCompat: true, bolusMin: 10, bolusMax: 15, bolusCapMl: 1000,
      maintNote: '10–15 mL/kg (Adult ~3–4 units) · 1:1 with PRBC in MTP',
      ageRules: {
        neonate: '10–15 mL/kg for coagulopathic bleeding',
        paed: '10–15 mL/kg (raises factors by ~20–30%)',
        adult: '10–15 mL/kg (3–4 units) for microvascular bleeding with INR > 1.5 or 1:1 MTP',
        elderly: 'High TACO & TRALI risk — use PCC for urgent warfarin reversal instead of FFP!'
      },
      indications: ['Massive transfusion (1:1:1 ratio with PRBC)', 'Active bleeding with PT/INR > 1.5 or aPTT > 1.5× normal', 'Liver transplant coagulopathy guided by TEG/ROTEM'],
      contraindications: ['Do NOT use solely as a volume expander or for non-bleeding mild INR elevation (1.2–1.5) in cirrhosis'],
      sideEffects: ['TRALI (leading cause of transfusion mortality)', 'TACO (volume overload)', 'Citrate hypocalcaemia', 'Allergic urticaria'],
      rescue: 'TRALI: Stop transfusion, supportive O₂/lung-protective ventilation (NOT diuretics!). TACO: Furosemide + upright posture.',
      pearls: 'Contains ~2 mg/mL fibrinogen and all clotting factors; in liver transplant, viscoelastic testing (ROTEM/TEG) avoids unnecessary FFP overload that worsens portal pressure.'
    }),
    F({
      id: 'platelets', name: 'Platelets (SDP / RDP)', category: 'blood', subClass: 'Thrombocyte Concentrate', tagColor: '#dc2626',
      tonicity: '1 SDP (~250 mL) = 4–6 RDP', na: 145, k: 4.0, cl: 105, ca: 0, mg: 0, buffer: 'Citrate', glucoseG: 0, osm: 300, ph: '7.0', sid: 0,
      ivExpansionPct: 100, bloodCompat: true, bolusMin: 10, bolusMax: 15, bolusCapMl: 300,
      maintNote: 'Paed 10–15 mL/kg · Adult 1 SDP (↑Plt ~30–50 ×10⁹/L)',
      ageRules: {
        neonate: '10–15 mL/kg (NEVER pass through a blood warmer!)',
        paed: '10–15 mL/kg over 30–60 min',
        adult: '1 SDP (or 4–6 pooled RDPs) for active bleeding with Plt < 50k (Neuro/Eye < 100k)',
        elderly: '1 SDP over 30–60 min; watch for TACO'
      },
      indications: ['Active surgical bleeding with Platelets < 50 ×10⁹/L (< 100 ×10⁹/L for neurosurgery/ophthalmic)', 'Massive transfusion (1:1:1)', 'Antiplatelet-induced severe surgical bleeding'],
      contraindications: ['TTP / HIT (relative — risk of thrombosis unless life-threatening haemorrhage)', 'NEVER infuse through a heated blood warmer or microaggregate filter'],
      sideEffects: ['Bacterial sepsis (highest risk because stored at 20–24°C!)', 'Febrile/allergic reactions', 'TRALI'],
      rescue: 'Fever/rigors/shock during infusion -> STOP immediately, blood cultures, broad-spectrum antibiotics + sepsis protocol.',
      pearls: 'Store at room temperature with gentle agitation; always infuse through a clean standard 170–200 micron blood set.'
    }),
    F({
      id: 'cryoprecipitate', name: 'Cryoprecipitate', category: 'blood', subClass: 'Fibrinogen / Factor VIII / vWF Rich', tagColor: '#dc2626',
      tonicity: '~15–20 mL/unit (≥150 mg Fib/U)', na: 145, k: 4.0, cl: 100, ca: 0, mg: 0, buffer: 'Citrate', glucoseG: 0, osm: 300, ph: '7.0', sid: 0,
      ivExpansionPct: 100, bloodCompat: true, bolusMin: 1.5, bolusMax: 3.0, bolusCapMl: 200,
      maintNote: '1–2 units per 10 kg (Adult 8–10 units = ~150 mL -> ↑Fib ~0.8–1.0 g/L)',
      ageRules: {
        neonate: '5–10 mL/kg (or 1 unit per 5 kg) for hypofibrinogenaemia',
        paed: '1–2 units per 10 kg (~5 mL/kg)',
        adult: '10 units pooled (2 pools of 5) for Fibrinogen < 1.5 g/L (Obstetric PPH < 2.0 g/L!)',
        elderly: 'Low volume (~150 mL) — minimal TACO risk compared to FFP'
      },
      indications: ['Obstetric PPH with Fibrinogen < 2.0 g/L (early low fibrinogen predicts severe PPH!)', 'Liver transplant / Trauma FIBTEM A5 < 10 mm or Fibrinogen < 1.5 g/L', 'DIC bleeding'],
      contraindications: ['Isolated mild INR prolongation without hypofibrinogenaemia'],
      sideEffects: ['Thrombosis if overcorrected', 'Rare allergic/TRALI'],
      rescue: 'Stop if allergic reaction; guide repeat doses via Clauss Fibrinogen or ROTEM FIBTEM.',
      pearls: 'Fibrinogen is the FIRST clotting factor to drop critically in major PPH and liver transplant. Fibrinogen concentrate (2–4 g IV) is an instant-reconstitution alternative.'
    }),
    F({
      id: 'nahco3_inf', name: 'Isotonic NaHCO₃ (150 mEq in 1 L D5W)', category: 'blood', subClass: 'Alkalinizing Infusion (Rhabdo / Acidosis)', tagColor: '#dc2626',
      tonicity: 'Isotonic (300 mOsm/L)', na: 150, k: 0, cl: 0, ca: 0, mg: 0, buffer: 'Bicarbonate 150 mEq/L', glucoseG: 42, osm: 300, ph: '8.0', sid: 150,
      ivExpansionPct: 25, bloodCompat: false, bolusMin: 0, bolusMax: 0, bolusCapMl: null,
      maintNote: '3 ampoules (150 mL) 8.4% NaHCO₃ + 850 mL D5W · 1–3 mL/kg/hr',
      ageRules: {
        neonate: 'Use dilute 4.2% NaHCO₃ cautiously only for severe metabolic acidosis (pH < 7.10)',
        paed: '1–2 mL/kg/hr for severe NAGMA / urine alkalinization',
        adult: '100–250 mL/hr for rhabdomyolysis (target urine pH > 6.5), severe NAGMA (pH < 7.15), or TCA toxicity',
        elderly: 'Watch Na⁺ overload & hypokalaemia'
      },
      indications: ['Severe non-anion-gap metabolic acidosis (pH < 7.15)', 'Rhabdomyolysis / crush injury urine alkalinization (target urine pH > 6.5)', 'Salicylate / TCA poisoning'],
      contraindications: ['Metabolic alkalosis', 'Severe hypokalaemia (shifts K⁺ intracellularly)', 'Do NOT mix with Ca²⁺ or Catecholamines'],
      sideEffects: ['Hypokalaemia', 'Decreased ionized Ca²⁺ (tetany)', '↑PaCO₂ if ventilation inadequate'],
      rescue: 'Replace K⁺ & ionized Ca²⁺; ensure adequate minute ventilation.',
      pearls: 'Recipe: Remove 150 mL from a 1 L D5W bag and add three 50-mL ampoules of 8.4% NaHCO₃ -> yields isotonic 150 mEq/L NaHCO₃.'
    })
  ];
})(window.PharmaCalc);
