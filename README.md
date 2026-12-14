# Enesthesia PharmaCalc & FluidCalc (v2.0 Modular Static Suite)

A zero-build, two-page clinical anaesthesia reference and calculator suite styled in **White & Royal Blue (Light Default)** with a persistent **Light / Dark theme toggle** and automatic patient syncing between pages.

## Folder Structure

```text
enesthesia-pharmacalc/
├── index.html              # Page 1: Anaesthesia Drug Formulary (110 drugs), Toxicity Rescue, LA Mixer & OT Syringe Tray
├── fluids.html             # Page 2: Perioperative IV Fluids (26 fluids), 18 Age/Transplant Scenarios, OT Calculator & Blood Math
├── favicon.svg             # Vector royal-blue brand icon
├── README.md               # Documentation & hosting instructions
├── css/
│   ├── base.css            # White & Royal Blue light default + dark mode tokens, buttons, modals & clean print sheet
│   ├── pharmacalc.css      # Responsive patient bar, wrapped non-clipping category pills, cards, table & calculators
│   └── fluids.css          # Dedicated fluid therapy styles (module switcher, transplant phases, SID simulator, balance sheet)
└── js/
    ├── scalars.js          # Shared patient anthropometrics (TBW, IBW, LBW, ABW, BMI, BSA, Mapleson MAC, EBV, 4-2-1, Paed ETT)
    ├── drugs-db.js         # 110 anaesthesia drugs across 12 categories with ISO syringe colors, side effects & antidotes
    ├── rescue-data.js      # Weight-calculated ASRA LAST, MHAUS MH, NAP6 Anaphylaxis, CICO Sugammadex & Quick Antidote table
    ├── app.js              # Controller for index.html (with shared localStorage patient & theme sync)
    ├── fluids-db.js        # 26 IV fluids (Sterofundin ISO, Plasma-Lyte, RL, Kabilyte, Benelyte, Isolyte-P, Albumin, HES, Blood)
    ├── fluid-scenarios.js  # 18 age-based & specialty protocols (3-phase Liver & Renal Transplant, Neonate, Paed, Neuro, Burns, MTP)
    └── fluids-app.js       # Controller for fluids.html (OT calculator, SID impact simulator, MABL/Parkland/Na+ tools & balance sheet)
```

## Hosting
Upload the entire `enesthesia-pharmacalc/` folder directly to **Cloudflare Pages**, **GitHub Pages**, or **Netlify**—or open `index.html` or `fluids.html` locally in any modern browser.
