import type { ScenarioResult } from '../../types';
import { formatEur } from '../../utils/formatters';

interface Props {
  result: ScenarioResult;
}

function Row({ label, cv, ev, isNegative = false }: { label: string; cv: number; ev: number; isNegative?: boolean }) {
  if (cv === 0 && ev === 0) return null;
  return (
    <tr className="border-t border-gray-100 hover:bg-gray-50">
      <td className="py-2 pl-4 text-sm text-gray-600">{label}</td>
      <td className="py-2 px-4 text-sm text-right font-medium text-amber-700">
        {cv !== 0 ? formatEur(cv) : '—'}
      </td>
      <td className={`py-2 px-4 text-sm text-right font-medium ${isNegative ? 'text-green-600' : 'text-blue-700'}`}>
        {ev !== 0 ? (isNegative ? `−${formatEur(Math.abs(ev))}` : formatEur(ev)) : '—'}
      </td>
    </tr>
  );
}

export function MonthlyCostTable({ result }: Props) {
  const cv = result.cvBreakdown;
  const ev = result.evBreakdown;
  const diff = result.cvMonthlyCost - result.evMonthlyCost;

  return (
    <div>
      <h3 className="section-title">Monatliche Kostenübersicht (realistisches Szenario)</h3>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50">
              <th className="py-3 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kostenposition</th>
              <th className="py-3 px-4 text-xs font-semibold text-amber-600 uppercase tracking-wider text-right">Altfahrzeug</th>
              <th className="py-3 px-4 text-xs font-semibold text-blue-600 uppercase tracking-wider text-right">E-Auto Leasing</th>
            </tr>
          </thead>
          <tbody>
            <Row label="Kraftstoff / Energie" cv={cv.fuel} ev={ev.energy} />
            <Row label="Versicherung" cv={cv.insurance} ev={ev.insurance} />
            <Row label="Kfz-Steuer" cv={cv.tax} ev={0} />
            <Row label="Leasingrate" cv={0} ev={ev.lease} />
            <Row label="Sonderzahlung (amort.)" cv={0} ev={ev.specialAmortized} />
            <Row label="Wartung & Service" cv={cv.maintenance} ev={ev.maintenance} />
            <Row label="Reparaturpuffer" cv={cv.repairBuffer} ev={0} />
            <Row label="Finanzierungsrate" cv={cv.financing} ev={0} />
            <Row label="Wallbox (amort.)" cv={0} ev={ev.wallbox} />
            <Row label="Mehrkilometer" cv={0} ev={ev.extraKm} />
            <Row label="Rückgabepuffer" cv={0} ev={ev.returnConditionBuffer} />
            <Row label="THG-Prämie (Einnahme)" cv={0} ev={ev.thgCredit} isNegative />
            {cv.depreciation > 0 && (
              <Row label="Wertverlust (buchh.)" cv={cv.depreciation} ev={0} />
            )}
          </tbody>
          <tfoot>
            <tr className="bg-gray-50 border-t-2 border-gray-200">
              <td className="py-3 pl-4 text-sm font-bold text-gray-800">Gesamt / Monat</td>
              <td className="py-3 px-4 text-sm font-bold text-amber-700 text-right">{formatEur(result.cvMonthlyCost)}</td>
              <td className="py-3 px-4 text-sm font-bold text-blue-700 text-right">{formatEur(result.evMonthlyCost)}</td>
            </tr>
            <tr>
              <td className="py-2 pl-4 text-sm text-gray-500 italic" colSpan={1}>Differenz pro Monat</td>
              <td colSpan={2} className={`py-2 px-4 text-sm font-semibold text-right ${diff > 0 ? 'text-green-600' : 'text-red-500'}`}>
                {diff > 0 ? `E-Auto spart ${formatEur(diff)}/Monat` : `Altfahrzeug spart ${formatEur(Math.abs(diff))}/Monat`}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
