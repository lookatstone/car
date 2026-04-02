export interface CurrentVehicleInputs {
  vehicleName: string;
  annualKm: number;
  remainingOwnershipMonths: number;

  // Running costs
  fuelCostPerLiter: number;
  fuelConsumptionPer100km: number;
  insuranceMonthly: number;
  taxAnnual: number;
  maintenanceAnnual: number;
  repairBufferMonthly: number;
  includeDepreciation: boolean;

  // Financing
  hasFinancing: boolean;
  financeMonthlyRate: number;
  financeRemainingMonths: number;

  // Depreciation
  currentMarketValue: number;
  depreciationRateAnnual: number;
}

export interface ChargingMix {
  homePercent: number;
  workPercent: number;
  publicAcPercent: number;
  fastChargingPercent: number;
}

export interface EvLeaseInputs {
  leaseName: string;
  grossLeaseRate: number;
  specialPayment: number;
  leaseDurationMonths: number;
  includedKmPerYear: number;
  extraKmCostPerKm: number;
  returnConditionBuffer: number;

  // Insurance & tax (Kfz-Steuer = 0 for BEV)
  insuranceMonthly: number;

  // Energy
  consumptionPer100km: number;
  homeChargingCostPerKwh: number;
  workChargingCostPerKwh: number;
  publicAcCostPerKwh: number;
  fastChargingCostPerKwh: number;
  chargingMix: ChargingMix;

  // Wallbox
  hasWallbox: boolean;
  wallboxInstallCost: number;
  wallboxAmortizationMonths: number;

  // THG-Prämie
  thgPremiumAnnual: number;
  thgIncluded: boolean;

  // Maintenance package
  maintenanceIncluded: boolean;
  maintenanceMonthly: number;
}

export interface VehicleSaleInputs {
  enabled: boolean;
  expectedSalePrice: number;
  outstandingCredit: number;
  saleTransactionCosts: number;
}

export interface FormInputs {
  currentVehicle: CurrentVehicleInputs;
  evLease: EvLeaseInputs;
  vehicleSale: VehicleSaleInputs;
  comparisonMonths: number;
}
