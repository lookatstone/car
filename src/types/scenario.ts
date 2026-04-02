import type { FormInputs } from './inputs';
import type { CalculationResults } from './results';

export interface Scenario {
  id: string;
  name: string;
  createdAt: string;
  inputs: FormInputs;
  results: CalculationResults;
}
