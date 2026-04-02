import { useAppStore } from '../../store/useAppStore';
import { formatEur, formatMonths } from '../../utils/formatters';

export function ScenarioCompareTable() {
  const { scenarios, compareIds, clearCompare } = useAppStore();
  const compared = scenarios.filter((s) => compareIds.includes(s.id));

  if (compared.length < 2) return null;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="section-title mb-0">Szenarien-Vergleich</h3>
        <button type="button" onClick={clearCompare} className="text-xs text-gray-400 hover:text-gray-600">
          Auswahl aufheben
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 pr-4 text-gray-500 font-medium">Kennzahl</th>
              {compared.map((sc) => (
                <th key={sc.id} className="text-right py-2 px-3 font-medium text-gray-700">
                  {sc.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { label: 'Betrachtungszeitraum', fn: (sc: typeof compared[0]) => formatMonths(sc.inputs.comparisonMonths) },
              { label: 'Altfahrzeug /Monat', fn: (sc: typeof compared[0]) => formatEur(sc.results.realistic.cvMonthlyCost) },
              { label: 'E-Auto /Monat', fn: (sc: typeof compared[0]) => formatEur(sc.results.realistic.evMonthlyCost) },
              { label: 'Gesamtkosten Altfahrzeug', fn: (sc: typeof compared[0]) => formatEur(sc.results.realistic.totalCvCost) },
              { label: 'Gesamtkosten E-Auto', fn: (sc: typeof compared[0]) => formatEur(sc.results.realistic.totalEvCost) },
              { label: 'Differenz (realistisch)', fn: (sc: typeof compared[0]) => {
                const s = sc.results.realistic.netSaving;
                return <span className={s > 0 ? 'text-green-600' : 'text-amber-600'}>{s > 0 ? `EV −${formatEur(s)}` : `Alt −${formatEur(Math.abs(s))}`}</span>;
              }},
              { label: 'Break-even', fn: (sc: typeof compared[0]) => {
                const be = sc.results.realistic.breakEvenMonth;
                return be ? `Monat ${be}` : 'Kein Break-even';
              }},
              { label: 'ct/km Altfahrzeug', fn: (sc: typeof compared[0]) => `${(sc.results.realistic.costPerKmCv * 100).toFixed(1)} ct` },
              { label: 'ct/km E-Auto', fn: (sc: typeof compared[0]) => `${(sc.results.realistic.costPerKmEv * 100).toFixed(1)} ct` },
            ].map((row) => (
              <tr key={row.label} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="py-2 pr-4 text-gray-600">{row.label}</td>
                {compared.map((sc) => (
                  <td key={sc.id} className="py-2 px-3 text-right font-medium">
                    {row.fn(sc)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
