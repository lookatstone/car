import type { FormInputs } from '../types';

export const DEFAULTS: FormInputs = {
  comparisonMonths: 36,
  currentVehicle: {
    vehicleName: 'Mein aktuelles Fahrzeug',
    annualKm: 15000,
    remainingOwnershipMonths: 36,
    fuelCostPerLiter: 1.75,
    fuelConsumptionPer100km: 7.5,
    insuranceMonthly: 75,
    taxAnnual: 180,
    maintenanceAnnual: 600,
    repairBufferMonthly: 50,
    includeDepreciation: false,
    hasFinancing: false,
    financeMonthlyRate: 0,
    financeRemainingMonths: 0,
    currentMarketValue: 12000,
    depreciationRateAnnual: 15,
  },
  evLease: {
    leaseName: 'E-Auto Leasing',
    grossLeaseRate: 299,
    specialPayment: 0,
    leaseDurationMonths: 36,
    includedKmPerYear: 15000,
    extraKmCostPerKm: 0.10,
    returnConditionBuffer: 20,
    insuranceMonthly: 80,
    consumptionPer100km: 17,
    homeChargingCostPerKwh: 0.32,
    workChargingCostPerKwh: 0,
    publicAcCostPerKwh: 0.45,
    fastChargingCostPerKwh: 0.70,
    chargingMix: {
      homePercent: 70,
      workPercent: 10,
      publicAcPercent: 10,
      fastChargingPercent: 10,
    },
    hasWallbox: true,
    wallboxInstallCost: 1500,
    wallboxAmortizationMonths: 36,
    thgPremiumAnnual: 200,
    thgIncluded: true,
    maintenanceIncluded: false,
    maintenanceMonthly: 25,
  },
  vehicleSale: {
    enabled: false,
    expectedSalePrice: 10000,
    outstandingCredit: 0,
    saleTransactionCosts: 150,
  },
};

export const SCENARIO_MULTIPLIERS = {
  optimistic: {
    fuelCostPerLiter: 1.20,      // fuel gets more expensive
    homeChargingCostPerKwh: 0.88, // electricity slightly cheaper
    maintenanceAnnual: 0.85,
    repairBufferMonthly: 0.70,
    thgPremiumAnnual: 1.20,
    returnConditionBuffer: 0.50,
  },
  pessimistic: {
    fuelCostPerLiter: 0.88,
    homeChargingCostPerKwh: 1.18,
    maintenanceAnnual: 1.30,
    repairBufferMonthly: 1.80,
    thgPremiumAnnual: 0.70,
    returnConditionBuffer: 2.00,
  },
};

export const SENSITIVITY_VARS = [
  { key: 'fuelCostPerLiter', label: 'Kraftstoffpreis', unit: '€/L', delta: 0.25 },
  { key: 'homeChargingCostPerKwh', label: 'Heimstrom-Preis', unit: '€/kWh', delta: 0.10 },
  { key: 'grossLeaseRate', label: 'Leasingrate', unit: '€/Monat', delta: 50 },
  { key: 'annualKm', label: 'Jahresfahrleistung', unit: 'km', delta: 5000 },
  { key: 'thgPremiumAnnual', label: 'THG-Prämie', unit: '€/Jahr', delta: 100 },
  { key: 'maintenanceAnnual', label: 'Wartungskosten', unit: '€/Jahr', delta: 300 },
] as const;
