/* ==========================================================================
   Enesthesia PharmaCalc v1.1 — Anthropometrics, Weight Scalars & Clinical Math
   (TBW, IBW Devine/Traub-Johnson, LBW Janmahasatian, ABW, BMI, BSA Mosteller,
    Mapleson Age-Adjusted MAC, EBV, Holliday-Segar Fluids & Paed ETT Sizing)
   ========================================================================== */

window.PharmaCalc = window.PharmaCalc || {};

(function (P) {
  'use strict';

  function clamp(v, min, max) {
    if (!isFinite(v)) return min;
    return Math.max(min, Math.min(max, v));
  }

  function roundTo(val, dec) {
    var f = Math.pow(10, dec || 0);
    return Math.round(val * f) / f;
  }

  P.PATIENT_PRESETS = [
    { id: 'adult_std',  label: 'Standard Adult',  sub: '40y M · 70 kg · 172 cm', age: 40, ageUnit: 'yr', sex: 'male',   height: 172, weight: 70 },
    { id: 'adult_ob',   label: 'Morbid Obesity',  sub: '48y M · 130 kg · 175 cm', age: 48, ageUnit: 'yr', sex: 'male',   height: 175, weight: 130 },
    { id: 'elderly',    label: 'Elderly Frail',   sub: '78y F · 54 kg · 158 cm', age: 78, ageUnit: 'yr', sex: 'female', height: 158, weight: 54 },
    { id: 'paed_child', label: 'Paediatric (5y)', sub: '5y M · 18 kg · 108 cm',  age: 5,  ageUnit: 'yr', sex: 'male',   height: 108, weight: 18 },
    { id: 'paed_inf',   label: 'Infant (8m)',     sub: '8m F · 8.2 kg · 70 cm',  age: 8,  ageUnit: 'mo', sex: 'female', height: 70,  weight: 8.2 },
    { id: 'obstetric',  label: 'Term Obstetric',  sub: '29y F · 78 kg · 162 cm', age: 29, ageUnit: 'yr', sex: 'female', height: 162, weight: 78 }
  ];

  // Mapleson (1996) age-adjusted MAC multiplier relative to age 40
  P.calcMaplesonFactor = function (ageYears) {
    var a = clamp(Number(ageYears) || 40, 0.5, 95);
    return Math.pow(10, -0.00269 * (a - 40));
  };

  P.computePatientMetrics = function (input) {
    var rawAge = Math.max(0.05, Number(input.age) || 0.1);
    var ageUnit = input.ageUnit === 'mo' ? 'mo' : 'yr';
    var ageYears = ageUnit === 'mo' ? (rawAge / 12) : rawAge;
    ageYears = clamp(ageYears, 0.02, 105);

    var sex = input.sex === 'female' ? 'female' : 'male';
    var heightCm = clamp(Number(input.height) || 170, 42, 230);
    var tbw = clamp(Number(input.weight) || 70, 1.5, 300);

    var heightM = heightCm / 100;
    var bmi = tbw / (heightM * heightM);
    var bsa = Math.sqrt((heightCm * tbw) / 3600);

    var isPaed = ageYears < 16;
    var isElderly = ageYears >= 65;
    var isObese = !isPaed && bmi >= 30;
    var isMorbidObese = !isPaed && bmi >= 40;

    // Ideal Body Weight (IBW)
    var ibw;
    if (isPaed || heightCm < 152.4) {
      if (heightCm < 50) {
        ibw = tbw;
      } else {
        // Traub-Johnson (1980) validated for paediatric & short stature (50–152 cm)
        ibw = 2.396 * Math.exp(0.01863 * heightCm);
      }
    } else {
      // Devine (1974) adult formula
      var inchesOver60 = (heightCm / 2.54) - 60;
      ibw = (sex === 'male' ? 50.0 : 45.5) + 2.3 * inchesOver60;
    }
    ibw = clamp(ibw, 2.0, 140);

    // Lean Body Weight (LBW) — Janmahasatian (2005)
    var lbw;
    if (isPaed) {
      // In non-obese children LBW tracks TBW closely; cap mildly in high-BMI children
      var pedRef = ibw * 1.15;
      lbw = tbw > pedRef ? (ibw + 0.35 * (tbw - ibw)) : tbw;
    } else {
      lbw = sex === 'male'
        ? (9270 * tbw) / (6680 + 216 * bmi)
        : (9270 * tbw) / (8780 + 244 * bmi);
      if (lbw > tbw) lbw = tbw;
    }
    lbw = clamp(lbw, 1.5, 130);

    // Adjusted Body Weight (ABW) — IBW + 0.4 * (TBW - IBW) when TBW > IBW
    var abw = tbw > ibw ? (ibw + 0.4 * (tbw - ibw)) : tbw;

    // Mapleson MAC multiplier
    var macFactor = P.calcMaplesonFactor(ageYears);

    // Estimated Blood Volume (EBV)
    var ebvPerKg = 70;
    if (ageYears < 0.09) ebvPerKg = 85;
    else if (ageYears < 1.0) ebvPerKg = 80;
    else if (ageYears < 12.0) ebvPerKg = 75;
    else if (sex === 'female') ebvPerKg = 65;
    else ebvPerKg = 70;
    if (!isPaed && bmi >= 35) ebvPerKg = Math.max(55, ebvPerKg - 8);
    var ebvMl = Math.round(tbw * ebvPerKg);

    // Maintenance Fluid Rate (Holliday-Segar 4-2-1 rule, using ABW in severe obesity)
    var fluidWt = (!isPaed && bmi >= 35) ? abw : tbw;
    var maintMlHr;
    if (fluidWt <= 10) maintMlHr = fluidWt * 4;
    else if (fluidWt <= 20) maintMlHr = 40 + (fluidWt - 10) * 2;
    else maintMlHr = 60 + (fluidWt - 20) * 1;

    // Paediatric Airway Estimates
    var airway = null;
    if (isPaed) {
      var uncuffed, cuffed, depthCm, lma, blade;
      if (ageYears < 0.1) {
        uncuffed = 3.0; cuffed = 2.5; depthCm = 9.0; blade = 'Miller 0–1';
      } else if (ageYears < 1.0) {
        uncuffed = 3.5; cuffed = 3.0; depthCm = 10.5; blade = 'Miller 1';
      } else {
        uncuffed = roundTo((ageYears / 4) + 4.0, 1);
        cuffed = roundTo((ageYears / 4) + 3.5, 1);
        // Snap ETT to clinical 0.5 mm sizes
        uncuffed = Math.min(7.5, Math.round(uncuffed * 2) / 2);
        cuffed = Math.min(7.0, Math.round(cuffed * 2) / 2);
        depthCm = roundTo((ageYears / 2) + 12, 1);
        blade = ageYears < 3 ? 'Miller 1 / Mac 1' : (ageYears < 8 ? 'Mac 2' : 'Mac 2–3');
      }
      if (tbw < 5) lma = '1.0';
      else if (tbw < 10) lma = '1.5';
      else if (tbw < 20) lma = '2.0';
      else if (tbw < 30) lma = '2.5';
      else if (tbw < 50) lma = '3.0';
      else lma = '4.0';

      airway = { uncuffed: uncuffed, cuffed: cuffed, depthCm: depthCm, lma: lma, blade: blade };
    }

    var bmiClass = 'Normal';
    if (isPaed) bmiClass = 'Paed';
    else if (bmi < 18.5) bmiClass = 'Underweight';
    else if (bmi < 25) bmiClass = 'Normal';
    else if (bmi < 30) bmiClass = 'Overweight';
    else if (bmi < 35) bmiClass = 'Obese I';
    else if (bmi < 40) bmiClass = 'Obese II';
    else bmiClass = 'Morbid Obese';

    var ageLabel = ageUnit === 'mo'
      ? (roundTo(rawAge, 1) + ' mo')
      : (ageYears < 1 ? (Math.round(ageYears * 12) + ' mo') : (roundTo(ageYears, 1) + ' yr'));

    return {
      ageYears: ageYears,
      ageLabel: ageLabel,
      sex: sex,
      heightCm: heightCm,
      tbw: roundTo(tbw, 1),
      ibw: roundTo(ibw, 1),
      lbw: roundTo(lbw, 1),
      abw: roundTo(abw, 1),
      bmi: roundTo(bmi, 1),
      bmiClass: bmiClass,
      bsa: roundTo(bsa, 2),
      macFactor: roundTo(macFactor, 3),
      ebvMl: ebvMl,
      ebvPerKg: ebvPerKg,
      maintMlHr: Math.round(maintMlHr),
      isPaed: isPaed,
      isElderly: isElderly,
      isObese: isObese,
      isMorbidObese: isMorbidObese,
      airway: airway
    };
  };

  // Resolve dosing weight based on Drug's recommended scalar or User's manual override
  P.resolveWeight = function (metrics, drugScalar, overrideMode) {
    var mode = (overrideMode && overrideMode !== 'AUTO') ? overrideMode : (drugScalar || 'TBW');
    if (mode === 'FIXED') return { wt: metrics.tbw, scalarUsed: 'FIXED' };
    // For non-obese adults & children where TBW <= IBW, use TBW safely so we don't overdose underweight patients via IBW
    if (mode === 'IBW') return { wt: Math.min(metrics.tbw, metrics.ibw), scalarUsed: 'IBW' };
    if (mode === 'LBW') return { wt: metrics.lbw, scalarUsed: 'LBW' };
    if (mode === 'ABW') return { wt: metrics.abw, scalarUsed: 'ABW' };
    return { wt: metrics.tbw, scalarUsed: 'TBW' };
  };

  // Smart clinical number formatting
  P.fmtNum = function (v) {
    if (!isFinite(v)) return '0';
    var abs = Math.abs(v);
    if (abs === 0) return '0';
    if (abs < 0.1) return v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    if (abs < 1) return v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    if (abs < 10) return v.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
    if (abs < 100) return v.toFixed(1).replace(/\.0$/, '');
    return String(Math.round(v));
  };

  // Compute formatted dose range + syringe volume / pump rate for a given drug
  P.calculateDrugDose = function (drug, metrics, overrideScalar, customDosePerKg, customConc) {
    if (drug.doseType === 'volatile') {
      var mac1 = drug.mac40 * metrics.macFactor;
      var macAwake = mac1 * 0.33;
      var macBar = mac1 * 1.5;
      return {
        isVolatile: true,
        mac40: drug.mac40,
        mac1: roundTo(mac1, 2),
        macAwake: roundTo(macAwake, 2),
        macBar: roundTo(macBar, 2),
        scalarUsed: 'AGE-MAC',
        weightUsed: metrics.tbw,
        summaryText: P.fmtNum(mac1) + '% (1.0 MAC)',
        detailText: 'MAC-Awake ' + P.fmtNum(macAwake) + '% · MAC-BAR ' + P.fmtNum(macBar) + '%',
        volText: 'Mapleson ×' + metrics.macFactor.toFixed(2)
      };
    }

    var res = P.resolveWeight(metrics, drug.scalar, overrideScalar);
    var wt = res.wt;
    var scalarUsed = res.scalarUsed;

    // Elderly reduction hint for hypnotics/opioids
    var elderlyNote = '';
    if (metrics.isElderly && drug.elderlyReducePct) {
      elderlyNote = 'Elderly (≥65y): consider ↓' + drug.elderlyReducePct + '% dose';
    }

    var conc = (customConc && customConc > 0) ? Number(customConc) : (drug.defaultConc || 1);
    var concUnit = drug.concUnit || 'mg/mL';

    if (drug.doseType === 'fixed') {
      var fMin = drug.doseMin;
      var fMax = drug.doseMax;
      var fMid = customDosePerKg !== undefined ? Number(customDosePerKg) : ((fMin + fMax) / 2);
      var isFixedRateMin = drug.baseUnit === 'U/min' || drug.baseUnit === 'mg/min' || drug.baseUnit === 'mcg/min';
      var isFixedRateHr = drug.baseUnit === 'mg/hr' || drug.baseUnit === 'U/hr' || drug.baseUnit === 'mcg/hr';
      if (isFixedRateMin || isFixedRateHr) {
        var mult = isFixedRateMin ? 60 : 1;
        var mlMin = conc > 0 ? ((fMin * mult) / conc) : 0;
        var mlMax = conc > 0 ? ((fMax * mult) / conc) : 0;
        var mlSel = conc > 0 ? ((fMid * mult) / conc) : 0;
        return {
          isVolatile: false,
          isInfusion: true,
          isFixed: true,
          scalarUsed: 'FIXED',
          weightUsed: wt,
          doseSelected: fMid,
          totalMin: fMin,
          totalMax: fMax,
          totalSelected: fMid,
          totalUnit: drug.baseUnit,
          conc: conc,
          concUnit: concUnit,
          mlHrMin: mlMin,
          mlHrMax: mlMax,
          mlHrSelected: mlSel,
          capped: false,
          elderlyNote: elderlyNote,
          summaryText: P.fmtNum(mlMin) + '–' + P.fmtNum(mlMax) + ' mL/hr',
          volText: '@ ' + conc + ' ' + concUnit + ' (' + P.fmtNum(fMid) + ' ' + drug.baseUnit + ')'
        };
      }
      var fVol = conc > 0 ? (fMid / conc) : 0;
      return {
        isVolatile: false,
        isInfusion: false,
        isFixed: true,
        scalarUsed: 'FIXED',
        weightUsed: wt,
        doseSelected: fMid,
        totalMin: fMin,
        totalMax: fMax,
        totalSelected: fMid,
        totalUnit: drug.baseUnit || 'mg',
        conc: conc,
        concUnit: concUnit,
        volSelected: fVol,
        capped: false,
        elderlyNote: elderlyNote,
        summaryText: fMin === fMax ? (P.fmtNum(fMin) + ' ' + drug.baseUnit) : (P.fmtNum(fMin) + '–' + P.fmtNum(fMax) + ' ' + drug.baseUnit),
        volText: conc > 0 ? (P.fmtNum(fVol) + ' mL @ ' + conc + ' ' + concUnit) : ''
      };
    }

    var dMin = drug.doseMin;
    var dMax = drug.doseMax;
    var dSel = customDosePerKg !== undefined ? Number(customDosePerKg) : ((dMin + dMax) / 2);

    if (drug.doseType === 'infusion') {
      var perHrMin, perHrMax, perHrSel, rateUnit;
      // Convert infusion unit to base mass per hour matching concUnit
      if (drug.doseUnit === 'mcg/kg/min') {
        perHrMin = dMin * wt * 60;
        perHrMax = dMax * wt * 60;
        perHrSel = dSel * wt * 60;
        rateUnit = 'mcg/hr';
      } else if (drug.doseUnit === 'mg/kg/hr') {
        perHrMin = dMin * wt;
        perHrMax = dMax * wt;
        perHrSel = dSel * wt;
        rateUnit = 'mg/hr';
      } else if (drug.doseUnit === 'mcg/kg/hr') {
        perHrMin = dMin * wt;
        perHrMax = dMax * wt;
        perHrSel = dSel * wt;
        rateUnit = 'mcg/hr';
      } else if (drug.doseUnit === 'mg/kg/min') {
        perHrMin = dMin * wt * 60;
        perHrMax = dMax * wt * 60;
        perHrSel = dSel * wt * 60;
        rateUnit = 'mg/hr';
      } else {
        perHrMin = dMin * wt;
        perHrMax = dMax * wt;
        perHrSel = dSel * wt;
        rateUnit = drug.baseUnit + '/hr';
      }

      // Normalize mass unit to concentration unit for mL/hr calculation
      var massForConc = perHrSel;
      if (rateUnit === 'mcg/hr' && concUnit === 'mg/mL') massForConc = perHrSel / 1000;
      else if (rateUnit === 'mg/hr' && concUnit === 'mcg/mL') massForConc = perHrSel * 1000;

      var mlHrSel = conc > 0 ? (massForConc / conc) : 0;
      var mlHrMin = conc > 0 ? ((rateUnit === 'mcg/hr' && concUnit === 'mg/mL' ? perHrMin / 1000 : (rateUnit === 'mg/hr' && concUnit === 'mcg/mL' ? perHrMin * 1000 : perHrMin)) / conc) : 0;
      var mlHrMax = conc > 0 ? ((rateUnit === 'mcg/hr' && concUnit === 'mg/mL' ? perHrMax / 1000 : (rateUnit === 'mg/hr' && concUnit === 'mcg/mL' ? perHrMax * 1000 : perHrMax)) / conc) : 0;

      return {
        isVolatile: false,
        isInfusion: true,
        isFixed: false,
        scalarUsed: scalarUsed,
        weightUsed: wt,
        doseSelected: dSel,
        totalMin: perHrMin,
        totalMax: perHrMax,
        totalSelected: perHrSel,
        totalUnit: rateUnit,
        conc: conc,
        concUnit: concUnit,
        mlHrMin: mlHrMin,
        mlHrMax: mlHrMax,
        mlHrSelected: mlHrSel,
        capped: false,
        elderlyNote: elderlyNote,
        summaryText: P.fmtNum(mlHrMin) + '–' + P.fmtNum(mlHrMax) + ' mL/hr',
        volText: '@ ' + conc + ' ' + concUnit + ' (' + P.fmtNum(perHrSel) + ' ' + rateUnit + ')'
      };
    }

    // Standard Bolus / Single-Dose per kg
    var tMin = dMin * wt;
    var tMax = dMax * wt;
    var tSel = dSel * wt;
    var capped = false;
    var maxCap = drug.maxSingle || null;

    if (maxCap) {
      if (tMin > maxCap) { tMin = maxCap; capped = true; }
      if (tMax > maxCap) { tMax = maxCap; capped = true; }
      if (tSel > maxCap) { tSel = maxCap; capped = true; }
    }

    var volMass = tSel;
    if (drug.baseUnit === 'mcg' && concUnit === 'mg/mL') volMass = tSel / 1000;
    else if (drug.baseUnit === 'mg' && concUnit === 'mcg/mL') volMass = tSel * 1000;
    var volSel = conc > 0 ? (volMass / conc) : 0;

    return {
      isVolatile: false,
      isInfusion: false,
      isFixed: false,
      scalarUsed: scalarUsed,
      weightUsed: wt,
      doseSelected: dSel,
      totalMin: tMin,
      totalMax: tMax,
      totalSelected: tSel,
      totalUnit: drug.baseUnit || 'mg',
      conc: conc,
      concUnit: concUnit,
      volSelected: volSel,
      capped: capped,
      maxCap: maxCap,
      elderlyNote: elderlyNote,
      summaryText: Math.abs(tMin - tMax) < 0.001
        ? (P.fmtNum(tMin) + ' ' + drug.baseUnit)
        : (P.fmtNum(tMin) + '–' + P.fmtNum(tMax) + ' ' + drug.baseUnit),
      volText: conc > 0 ? (P.fmtNum(volSel) + ' mL @ ' + conc + ' ' + concUnit) : ''
    };
  };
})(window.PharmaCalc);
