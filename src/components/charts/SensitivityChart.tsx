import type { SensitivityEntry } from '../../types';
import { formatEur } from '../../utils/formatters';

interface Props {
  data: SensitivityEntry[];
}

export function SensitivityChart({ data }: Props) {
  const maxAbsImpact = Math.max(...data.map((d) => d.impact));

  return (
    <div>
      <h3 className="section-title">Sensitivitätsanalyse</h3>
      <p className="text-sm text-gray-500 mb-4">
        Wie stark beeinflusst jede Annahme das Ergebnis (Ersparnis E-Auto)?
      </p>
      <div className="space-y-3">
        {data.map((entry) => {
          const lowIsEVBetter = entry.netSavingAtLow > 0;
          const highIsEVBetter = entry.netSavingAtHigh > 0;
          const barWidthLow = Math.abs(entry.netSavingAtLow) / (maxAbsImpact * 2) * 100;
          const barWidthHigh = Math.abs(entry.netSavingAtHigh) / (maxAbsImpact * 2) * 100;

          return (
            <div key={entry.name} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{entry.name}</span>
                <span className="text-xs text-gray-500">
                  {entry.low.toLocaleString('de-DE', { maximumFractionDigits: 2 })} – {entry.high.toLocaleString('de-DE', { maximumFractionDigits: 2 })} {entry.unit}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500 w-16 text-right truncate" title={`${entry.low} ${entry.unit}`}>
                  {entry.low.toLocaleString('de-DE', { maximumFractionDigits: 1 })}
                </span>
                <div className="flex-1 flex items-center gap-1">
                  <div
                    className={`h-5 rounded-l flex items-center justify-end pr-1 text-white text-xs font-medium transition-all ${lowIsEVBetter ? 'bg-green-400' : 'bg-red-400'}`}
                    style={{ width: `${Math.max(barWidthLow, 5)}%` }}
                  >
                    {lowIsEVBetter ? '+' : '−'}
                  </div>
                  <div
                    className={`h-5 rounded-r flex items-center justify-start pl-1 text-white text-xs font-medium transition-all ${highIsEVBetter ? 'bg-green-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.max(barWidthHigh, 5)}%` }}
                  >
                    {highIsEVBetter ? '+' : '−'}
                  </div>
                </div>
                <span className="text-gray-500 w-16 truncate" title={`${entry.high} ${entry.unit}`}>
                  {entry.high.toLocaleString('de-DE', { maximumFractionDigits: 1 })}
                </span>
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>EV-Ersparnis: {formatEur(entry.netSavingAtLow)}</span>
                <span>EV-Ersparnis: {formatEur(entry.netSavingAtHigh)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-gray-400 mt-4">
        Grün = E-Auto günstiger | Rot = Altfahrzeug günstiger. Sortiert nach Einfluss.
      </p>
    </div>
  );
}
