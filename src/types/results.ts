export interface MonthlyDataPoint {
  month: number;
  cvTotal: number;
  evTotal: number;
  cvCumulative: number;
  evCumulative: number;
  monthlySaving: number;
  cumulativeSaving: number;
  // Breakdown
  cvFuel: number;
  cvInsurance: number;
  cvTax: number;
  cvMaintenance: number;
  cvRepairBuffer: number;
  cvFinancing: number;
  cvDepreciation: number;
  evLease: number;
  evSpecialAmortized: number;
  evInsurance: number;
  evEnergy: number;
  evWallbox: number;
  evThgCredit: number;
  evExtraKm: number;
  evMaintenance: number;
}

export interface CostBreakdown {
  fuel: number;
  insurance: number;
  tax: number;
  maintenance: number;
  repairBuffer: number;
  financing: number;
  depreciation: number;
  total: number;
}

export interface EvCostBreakdown {
  lease: number;
  specialAmortized: number;
  insurance: number;
  energy: number;
  wallbox: number;
  thgCredit: number;
  extraKm: number;
  maintenance: number;
  returnConditionBuffer: number;
  total: number;
}

export interface ScenarioResult {
  label: 'Optimistisch' | 'Realistisch' | 'Pessimistisch';
  assumptions: Record<string, string>;
  cvMonthlyCost: number;
  evMonthlyCost: number;
  totalCvCost: number;
  totalEvCost: number;
  netSaving: number;
  costPerKmCv: number;
  costPerKmEv: number;
  breakEvenMonth: number | null;
  monthlyData: MonthlyDataPoint[];
  cvBreakdown: CostBreakdown;
  evBreakdown: EvCostBreakdown;
}

export interface SaleEffect {
  grossSalePrice: number;
  outstandingCredit: number;
  transactionCosts: number;
  netLiquidity: number;
  adjustedEvTotalCost: number;
}

export interface SensitivityEntry {
  name: string;
  unit: string;
  baseValue: number;
  low: number;
  high: number;
  netSavingAtLow: number;
  netSavingAtHigh: number;
  impact: number;
}

export interface PlausibilityWarning {
  field: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
}

export interface CalculationResults {
  realistic: ScenarioResult;
  optimistic: ScenarioResult;
  pessimistic: ScenarioResult;
  saleEffect: SaleEffect | null;
  sensitivityData: SensitivityEntry[];
  warnings: PlausibilityWarning[];
  calculatedAt: string;
  annualKm: number;
  comparisonMonths: number;
}
