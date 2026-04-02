import type { ScenarioResult, SaleEffect } from '../../types';
import { formatEur, formatMonths } from '../../utils/formatters';

interface Props {
  realistic: ScenarioResult;
  optimistic: ScenarioResult;
  pessimistic: ScenarioResult;
  saleEffect: SaleEffect | null;
  comparisonMonths: number;
}

const scenarioConfig = {
  Optimistisch: { bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-100 text-green-700', icon: '📈' },
  Realistisch: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700', icon: '⚖️' },
  Pessimistisch: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700', icon: '📉' },
};

function ScenarioCard({ result, comparisonMonths }: { result: ScenarioResult; comparisonMonths: number }) {
  const cfg = scenarioConfig[result.label];
  const evWins = result.netSaving > 0;
  const diff = Math.abs(result.netSaving);

  return (
    <div className={`rounded-xl border-2 ${cfg.border} ${cfg.bg} p-5`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
          {cfg.icon} {result.label}
        </span>
        {evWins ? (
          <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-0.5 rounded-full">E-Auto günstiger</span>
        ) : (
          <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Altfahrzeug günstiger</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Altfahrzeug /Monat</p>
          <p className="text-lg font-bold text-amber-700">{formatEur(result.cvMonthlyCost)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">E-Auto /Monat</p>
          <p className="text-lg font-bold text-blue-700">{formatEur(result.evMonthlyCost)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Gesamt Altfahrzeug</p>
          <p className="text-base font-semibold text-amber-700">{formatEur(result.totalCvCost)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-0.5">Gesamt E-Auto</p>
          <p className="text-base font-semibold text-blue-700">{formatEur(result.totalEvCost)}</p>
        </div>
      </div>

      <div className={`rounded-lg p-3 ${evWins ? 'bg-green-100' : 'bg-amber-100'}`}>
        <p className="text-xs text-gray-600 mb-0.5">Differenz über {formatMonths(comparisonMonths)}</p>
        <p className={`text-xl font-bold ${evWins ? 'text-green-700' : 'text-amber-700'}`}>
          {evWins ? '−' : '+'}{formatEur(diff)}
        </p>
        <p className="text-xs text-gray-500">{evWins ? 'Vorteil E-Auto' : 'Vorteil Altfahrzeug'}</p>
      </div>

      {result.breakEvenMonth && (
        <div className="mt-3 text-xs text-center text-gray-500">
          Break-even: Monat <strong>{result.breakEvenMonth}</strong>
        </div>
      )}
      {!result.breakEvenMonth && evWins && (
        <div className="mt-3 text-xs text-center text-green-600">
          E-Auto von Beginn an günstiger
        </div>
      )}
      {!result.breakEvenMonth && !evWins && (
        <div className="mt-3 text-xs text-center text-amber-600">
          Kein Break-even im Betrachtungszeitraum
        </div>
      )}

      {/* Assumptions */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <p className="text-xs text-gray-500 mb-1.5 font-medium">Annahmen dieses Szenarios:</p>
        <div className="space-y-0.5">
          {Object.entries(result.assumptions).map(([k, v]) => (
            <div key={k} className="flex justify-between text-xs">
              <span className="text-gray-500">{k}</span>
              <span className="font-medium text-gray-700">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SummaryCards({ realistic, optimistic, pessimistic, saleEffect, comparisonMonths }: Props) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ScenarioCard result={optimistic} comparisonMonths={comparisonMonths} />
        <ScenarioCard result={realistic} comparisonMonths={comparisonMonths} />
        <ScenarioCard result={pessimistic} comparisonMonths={comparisonMonths} />
      </div>

      {saleEffect && (
        <div className="card bg-purple-50 border-purple-200">
          <h3 className="section-title text-purple-800">Effekt Fahrzeugverkauf</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Verkaufspreis</p>
              <p className="font-semibold text-gray-800">{formatEur(saleEffect.grossSalePrice)}</p>
            </div>
            <div>
              <p className="text-gray-500">Offener Kredit</p>
              <p className="font-semibold text-red-600">−{formatEur(saleEffect.outstandingCredit)}</p>
            </div>
            <div>
              <p className="text-gray-500">Nebenkosten</p>
              <p className="font-semibold text-red-600">−{formatEur(saleEffect.transactionCosts)}</p>
            </div>
            <div>
              <p className="text-gray-500">Netto-Liquidität</p>
              <p className={`font-bold text-lg ${saleEffect.netLiquidity >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                {formatEur(saleEffect.netLiquidity)}
              </p>
            </div>
          </div>
          <div className="mt-3 p-3 bg-purple-100 rounded-lg text-sm text-purple-800">
            <strong>Bereinigter EV-Gesamtaufwand:</strong>{' '}
            {formatEur(saleEffect.adjustedEvTotalCost)}
            <span className="text-purple-600 ml-2">(EV-Kosten minus Verkaufserlös)</span>
          </div>
        </div>
      )}
    </div>
  );
}
