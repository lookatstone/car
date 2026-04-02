import type { ScenarioResult } from '../../types';

interface Props {
  result: ScenarioResult;
  annualKm: number;
}

export function CostPerKmCard({ result, annualKm }: Props) {
  const cvCpk = result.costPerKmCv;
  const evCpk = result.costPerKmEv;
  const diff = Math.abs(cvCpk - evCpk);
  const evWins = evCpk < cvCpk;

  return (
    <div className="card">
      <h3 className="section-title">Kosten pro Kilometer</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 bg-amber-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">Altfahrzeug</p>
          <p className="text-3xl font-bold text-amber-700">
            {(cvCpk * 100).toFixed(1)}<span className="text-base font-normal"> ct</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">pro km</p>
        </div>
        <div className="text-center p-4 bg-blue-50 rounded-xl">
          <p className="text-xs text-gray-500 mb-1">E-Auto Leasing</p>
          <p className="text-3xl font-bold text-blue-700">
            {(evCpk * 100).toFixed(1)}<span className="text-base font-normal"> ct</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">pro km</p>
        </div>
      </div>
      <div className={`mt-4 p-3 rounded-lg text-sm text-center font-medium ${evWins ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
        {evWins
          ? `E-Auto ist ${(diff * 100).toFixed(1)} ct/km günstiger`
          : `Altfahrzeug ist ${(diff * 100).toFixed(1)} ct/km günstiger`}
        <span className="text-xs font-normal ml-1 text-gray-500">
          (bei {annualKm.toLocaleString('de-DE')} km/Jahr)
        </span>
      </div>
    </div>
  );
}
