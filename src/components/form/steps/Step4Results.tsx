import { useState } from 'react';
import type { CalculationResults, FormInputs } from '../../../types';
import { SummaryCards } from '../../results/SummaryCards';
import { MonthlyCostTable } from '../../results/MonthlyCostTable';
import { PlausibilityWarnings } from '../../results/PlausibilityWarnings';
import { TextSummary } from '../../results/TextSummary';
import { CostPerKmCard } from '../../results/CostPerKmCard';
import { CumulativeCostChart } from '../../charts/CumulativeCostChart';
import { CostBreakdownChart } from '../../charts/CostBreakdownChart';
import { SensitivityChart } from '../../charts/SensitivityChart';
import { ScenarioCompareTable } from '../../scenarios/ScenarioCompareTable';
import { useAppStore } from '../../../store/useAppStore';

interface Props {
  results: CalculationResults;
  inputs: FormInputs;
}

export function Step4Results({ results, inputs }: Props) {
  const [saveName, setSaveName] = useState('');
  const [saved, setSaved] = useState(false);
  const { saveScenario } = useAppStore();

  const handleSave = () => {
    const name = saveName.trim() || `${inputs.currentVehicle.vehicleName} vs. ${inputs.evLease.leaseName}`;
    saveScenario(name, inputs, results);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8" id="results-section">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Ergebnisse</h2>
          <p className="text-gray-500 text-sm">
            Vergleich berechnet am {new Date(results.calculatedAt).toLocaleString('de-DE')}
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            className="input text-sm w-40"
            placeholder="Szenario-Name"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
          />
          <button
            type="button"
            onClick={handleSave}
            className={`btn-secondary text-sm whitespace-nowrap ${saved ? 'bg-green-50 border-green-300 text-green-700' : ''}`}
          >
            {saved ? '✓ Gespeichert' : 'Szenario speichern'}
          </button>
        </div>
      </div>

      {/* Plausibility warnings first */}
      <PlausibilityWarnings warnings={results.warnings} />

      {/* Summary Cards: opt / realistic / pessimistic */}
      <SummaryCards
        realistic={results.realistic}
        optimistic={results.optimistic}
        pessimistic={results.pessimistic}
        saleEffect={results.saleEffect}
        comparisonMonths={results.comparisonMonths}
      />

      {/* Text narrative */}
      <TextSummary
        results={results}
        vehicleName={inputs.currentVehicle.vehicleName}
        leaseName={inputs.evLease.leaseName}
      />

      {/* Cost per km */}
      <CostPerKmCard result={results.realistic} annualKm={results.annualKm} />

      {/* Monthly table */}
      <MonthlyCostTable result={results.realistic} />

      {/* Charts */}
      <div className="card">
        <CumulativeCostChart
          data={results.realistic.monthlyData}
          breakEvenMonth={results.realistic.breakEvenMonth}
        />
      </div>

      <div className="card">
        <CostBreakdownChart result={results.realistic} />
      </div>

      <div className="card">
        <SensitivityChart data={results.sensitivityData} />
      </div>

      {/* Scenario comparison */}
      <ScenarioCompareTable />

      {/* Disclaimer */}
      <div className="card bg-gray-50 border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Rechtliche Hinweise & Methodik</h4>
        <div className="text-xs text-gray-500 space-y-1">
          <p>• Diese Berechnung dient ausschließlich zur persönlichen Orientierung und stellt keine Finanz-, Steuer- oder Rechtsberatung dar.</p>
          <p>• Alle Angaben basieren auf Ihren Eingaben. Realistische Ergebnisse erfordern realistische Eingaben – insbesondere beim Verbrauch, den Reparaturkosten und Ladepreisen.</p>
          <p>• Förderungen (THG-Prämie, Wallbox-Zuschüsse) können sich jederzeit ändern oder wegfallen. Sie werden als Ihre Eingaben behandelt, nicht als gesicherte Werte.</p>
          <p>• Der Wertverlust des Altfahrzeugs ist nur dann einbezogen, wenn Sie „Wertverlust einbeziehen" aktiviert haben.</p>
          <p>• Steuerliche Aspekte (z. B. bei gewerblicher Nutzung) sind nicht berücksichtigt.</p>
        </div>
      </div>
    </div>
  );
}
