import type {
  FormInputs,
  CurrentVehicleInputs,
  EvLeaseInputs,
  CalculationResults,
  ScenarioResult,
  MonthlyDataPoint,
  CostBreakdown,
  EvCostBreakdown,
  SaleEffect,
} from '../types';
import { runPlausibilityChecks } from '../utils/plausibility';
import { SCENARIO_MULTIPLIERS, SENSITIVITY_VARS } from '../utils/constants';

type Multipliers = {
  fuelCostPerLiter: number;
  homeChargingCostPerKwh: number;
  maintenanceAnnual: number;
  repairBufferMonthly: number;
  thgPremiumAnnual: number;
  returnConditionBuffer: number;
};

const IDENTITY: Multipliers = {
  fuelCostPerLiter: 1,
  homeChargingCostPerKwh: 1,
  maintenanceAnnual: 1,
  repairBufferMonthly: 1,
  thgPremiumAnnual: 1,
  returnConditionBuffer: 1,
};

// ─── per-month cost calculators ──────────────────────────────────────────────

function calcCvMonthly(cv: CurrentVehicleInputs, month: number): CostBreakdown {
  const monthlyFuel = (cv.annualKm / 12) * (cv.fuelConsumptionPer100km / 100) * cv.fuelCostPerLiter;
  const monthlyTax = cv.taxAnnual / 12;
  const monthlyMaintenance = cv.maintenanceAnnual / 12;
  const monthlyFinancing =
    cv.hasFinancing && month <= cv.financeRemainingMonths ? cv.financeMonthlyRate : 0;
  const monthlyDepreciation = cv.includeDepreciation
    ? (cv.currentMarketValue * (cv.depreciationRateAnnual / 100)) / 12
    : 0;

  const total =
    monthlyFuel +
    cv.insuranceMonthly +
    monthlyTax +
    monthlyMaintenance +
    cv.repairBufferMonthly +
    monthlyFinancing +
    monthlyDepreciation;

  return {
    fuel: monthlyFuel,
    insurance: cv.insuranceMonthly,
    tax: monthlyTax,
    maintenance: monthlyMaintenance,
    repairBuffer: cv.repairBufferMonthly,
    financing: monthlyFinancing,
    depreciation: monthlyDepreciation,
    total,
  };
}

function calcEvMonthly(ev: EvLeaseInputs, annualKm: number): EvCostBreakdown {
  const specialAmortized = ev.specialPayment / Math.max(1, ev.leaseDurationMonths);
  const wallboxPerMonth =
    ev.hasWallbox ? ev.wallboxInstallCost / Math.max(1, ev.wallboxAmortizationMonths) : 0;

  const mix = ev.chargingMix;
  const avgKwhCost =
    (mix.homePercent / 100) * ev.homeChargingCostPerKwh +
    (mix.workPercent / 100) * ev.workChargingCostPerKwh +
    (mix.publicAcPercent / 100) * ev.publicAcCostPerKwh +
    (mix.fastChargingPercent / 100) * ev.fastChargingCostPerKwh;

  const monthlyKwh = (annualKm / 12) * (ev.consumptionPer100km / 100);
  const monthlyEnergy = monthlyKwh * avgKwhCost;

  const monthlyKmAllowance = ev.includedKmPerYear / 12;
  const excessKm = Math.max(0, annualKm / 12 - monthlyKmAllowance);
  const excessKmCost = excessKm * ev.extraKmCostPerKm;

  const thgCredit = ev.thgIncluded ? ev.thgPremiumAnnual / 12 : 0;
  const maintenanceCost = ev.maintenanceIncluded ? 0 : ev.maintenanceMonthly;

  const total =
    ev.grossLeaseRate +
    specialAmortized +
    ev.insuranceMonthly +
    monthlyEnergy +
    wallboxPerMonth +
    excessKmCost +
    ev.returnConditionBuffer +
    maintenanceCost -
    thgCredit;

  return {
    lease: ev.grossLeaseRate,
    specialAmortized,
    insurance: ev.insuranceMonthly,
    energy: monthlyEnergy,
    wallbox: wallboxPerMonth,
    thgCredit,
    extraKm: excessKmCost,
    maintenance: maintenanceCost,
    returnConditionBuffer: ev.returnConditionBuffer,
    total,
  };
}

// ─── scenario builder ─────────────────────────────────────────────────────────

function buildScenario(
  inputs: FormInputs,
  label: ScenarioResult['label'],
  m: Multipliers
): ScenarioResult {
  const cv: CurrentVehicleInputs = {
    ...inputs.currentVehicle,
    fuelCostPerLiter: inputs.currentVehicle.fuelCostPerLiter * m.fuelCostPerLiter,
    maintenanceAnnual: inputs.currentVehicle.maintenanceAnnual * m.maintenanceAnnual,
    repairBufferMonthly: inputs.currentVehicle.repairBufferMonthly * m.repairBufferMonthly,
  };
  const ev: EvLeaseInputs = {
    ...inputs.evLease,
    homeChargingCostPerKwh: inputs.evLease.homeChargingCostPerKwh * m.homeChargingCostPerKwh,
    thgPremiumAnnual: inputs.evLease.thgPremiumAnnual * m.thgPremiumAnnual,
    returnConditionBuffer: inputs.evLease.returnConditionBuffer * m.returnConditionBuffer,
  };

  const months = inputs.comparisonMonths;
  const annualKm = cv.annualKm;

  const monthlyData: MonthlyDataPoint[] = [];
  let cvCumulative = 0;
  let evCumulative = 0;

  for (let mo = 1; mo <= months; mo++) {
    const cvB = calcCvMonthly(cv, mo);
    const evB = calcEvMonthly(ev, annualKm);
    cvCumulative += cvB.total;
    evCumulative += evB.total;
    monthlyData.push({
      month: mo,
      cvTotal: cvB.total,
      evTotal: evB.total,
      cvCumulative,
      evCumulative,
      monthlySaving: cvB.total - evB.total,
      cumulativeSaving: cvCumulative - evCumulative,
      cvFuel: cvB.fuel,
      cvInsurance: cvB.insurance,
      cvTax: cvB.tax,
      cvMaintenance: cvB.maintenance,
      cvRepairBuffer: cvB.repairBuffer,
      cvFinancing: cvB.financing,
      cvDepreciation: cvB.depreciation,
      evLease: evB.lease,
      evSpecialAmortized: evB.specialAmortized,
      evInsurance: evB.insurance,
      evEnergy: evB.energy,
      evWallbox: evB.wallbox,
      evThgCredit: evB.thgCredit,
      evExtraKm: evB.extraKm,
      evMaintenance: evB.maintenance,
    });
  }

  const totalCvCost = cvCumulative;
  const totalEvCost = evCumulative;
  const cvBreakdown = calcCvMonthly(cv, 1);
  const evBreakdown = calcEvMonthly(ev, annualKm);

  let breakEvenMonth: number | null = null;
  for (const dp of monthlyData) {
    if (dp.evCumulative <= dp.cvCumulative) {
      breakEvenMonth = dp.month;
      break;
    }
  }

  const totalKm = (annualKm * months) / 12;
  const costPerKmCv = totalKm > 0 ? totalCvCost / totalKm : 0;
  const costPerKmEv = totalKm > 0 ? totalEvCost / totalKm : 0;

  const assumptions: Record<string, string> = {
    Kraftstoffpreis: `${cv.fuelCostPerLiter.toFixed(2)} €/L`,
    Heimstrompreis: `${ev.homeChargingCostPerKwh.toFixed(2)} €/kWh`,
    'THG-Prämie': `${ev.thgPremiumAnnual.toFixed(0)} €/Jahr`,
    Wartung: `${cv.maintenanceAnnual.toFixed(0)} €/Jahr`,
    Reparaturpuffer: `${cv.repairBufferMonthly.toFixed(0)} €/Monat`,
    Rückgabepuffer: `${ev.returnConditionBuffer.toFixed(0)} €/Monat`,
  };

  return {
    label,
    assumptions,
    cvMonthlyCost: cvBreakdown.total,
    evMonthlyCost: evBreakdown.total,
    totalCvCost,
    totalEvCost,
    netSaving: totalCvCost - totalEvCost,
    costPerKmCv,
    costPerKmEv,
    breakEvenMonth,
    monthlyData,
    cvBreakdown,
    evBreakdown,
  };
}

// ─── sensitivity analysis ────────────────────────────────────────────────────

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function buildSensVariant(inputs: FormInputs, key: string, delta: number): ScenarioResult {
  const modified = deepClone(inputs);
  if (key === 'annualKm')
    modified.currentVehicle.annualKm = Math.max(1000, modified.currentVehicle.annualKm + delta);
  else if (key === 'fuelCostPerLiter')
    modified.currentVehicle.fuelCostPerLiter = Math.max(0.5, modified.currentVehicle.fuelCostPerLiter + delta);
  else if (key === 'maintenanceAnnual')
    modified.currentVehicle.maintenanceAnnual = Math.max(0, modified.currentVehicle.maintenanceAnnual + delta);
  else if (key === 'homeChargingCostPerKwh')
    modified.evLease.homeChargingCostPerKwh = Math.max(0, modified.evLease.homeChargingCostPerKwh + delta);
  else if (key === 'grossLeaseRate')
    modified.evLease.grossLeaseRate = Math.max(0, modified.evLease.grossLeaseRate + delta);
  else if (key === 'thgPremiumAnnual')
    modified.evLease.thgPremiumAnnual = Math.max(0, modified.evLease.thgPremiumAnnual + delta);

  return buildScenario(modified, 'Realistisch', IDENTITY);
}

function runSensitivity(inputs: FormInputs) {
  return SENSITIVITY_VARS.map(({ key, label, unit, delta }) => {
    const low = buildSensVariant(inputs, key, -delta);
    const high = buildSensVariant(inputs, key, +delta);
    const savingLow = low.totalCvCost - low.totalEvCost;
    const savingHigh = high.totalCvCost - high.totalEvCost;
    const baseVal = getNestedValue(inputs, key);

    return {
      name: label,
      unit,
      baseValue: baseVal,
      low: baseVal - delta,
      high: baseVal + delta,
      netSavingAtLow: savingLow,
      netSavingAtHigh: savingHigh,
      impact: Math.abs(savingHigh - savingLow),
    };
  }).sort((a, b) => b.impact - a.impact);
}

function getNestedValue(inputs: FormInputs, key: string): number {
  const map: Record<string, number> = {
    annualKm: inputs.currentVehicle.annualKm,
    fuelCostPerLiter: inputs.currentVehicle.fuelCostPerLiter,
    maintenanceAnnual: inputs.currentVehicle.maintenanceAnnual,
    homeChargingCostPerKwh: inputs.evLease.homeChargingCostPerKwh,
    grossLeaseRate: inputs.evLease.grossLeaseRate,
    thgPremiumAnnual: inputs.evLease.thgPremiumAnnual,
  };
  return map[key] ?? 0;
}

// ─── main entry point ─────────────────────────────────────────────────────────

export function calculate(inputs: FormInputs): CalculationResults {
  const realistic = buildScenario(inputs, 'Realistisch', IDENTITY);
  const optimistic = buildScenario(inputs, 'Optimistisch', SCENARIO_MULTIPLIERS.optimistic);
  const pessimistic = buildScenario(inputs, 'Pessimistisch', SCENARIO_MULTIPLIERS.pessimistic);

  let saleEffect: SaleEffect | null = null;
  if (inputs.vehicleSale.enabled) {
    const s = inputs.vehicleSale;
    const netLiquidity = s.expectedSalePrice - s.outstandingCredit - s.saleTransactionCosts;
    saleEffect = {
      grossSalePrice: s.expectedSalePrice,
      outstandingCredit: s.outstandingCredit,
      transactionCosts: s.saleTransactionCosts,
      netLiquidity,
      adjustedEvTotalCost: realistic.totalEvCost - Math.max(0, netLiquidity),
    };
  }

  const sensitivityData = runSensitivity(inputs);
  const warnings = runPlausibilityChecks(inputs);

  return {
    realistic,
    optimistic,
    pessimistic,
    saleEffect,
    sensitivityData,
    warnings,
    calculatedAt: new Date().toISOString(),
    annualKm: inputs.currentVehicle.annualKm,
    comparisonMonths: inputs.comparisonMonths,
  };
}
