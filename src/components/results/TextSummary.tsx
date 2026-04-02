import type { CalculationResults } from '../../types';
import { formatEur, formatMonths } from '../../utils/formatters';

interface Props {
  results: CalculationResults;
  vehicleName: string;
  leaseName: string;
}

export function TextSummary({ results, vehicleName, leaseName }: Props) {
  const r = results.realistic;
  const evWins = r.netSaving > 0;
  const diff = Math.abs(r.netSaving);
  const months = results.comparisonMonths;

  // Build a narrative
  const lines: string[] = [];

  if (evWins) {
    lines.push(
      `Im realistischen Szenario ist das Leasing des „${leaseName}" über ${formatMonths(months)} insgesamt um ${formatEur(diff)} günstiger als das Behalten von „${vehicleName}".`
    );
  } else {
    lines.push(
      `Im realistischen Szenario ist das Behalten von „${vehicleName}" über ${formatMonths(months)} insgesamt um ${formatEur(diff)} günstiger als das Leasing des „${leaseName}".`
    );
  }

  if (r.breakEvenMonth && r.breakEvenMonth <= months) {
    lines.push(
      `Das E-Auto-Leasing amortisiert sich ab Monat ${r.breakEvenMonth} – davor ist kumuliert das Altfahrzeug günstiger.`
    );
  } else if (!r.breakEvenMonth && evWins) {
    lines.push('Das E-Auto ist von Beginn an monatlich günstiger – es gibt keinen ungünstigen Zeitraum.');
  } else if (!r.breakEvenMonth && !evWins) {
    lines.push(`Das E-Auto Leasing erreicht keinen Break-even innerhalb der ${formatMonths(months)}.`);
  }

  // Home charging hint
  const mix = results.realistic.evBreakdown;
  const energyCost = mix.energy;
  if (energyCost > 0) {
    lines.push(
      `Die Energiekosten für das E-Auto betragen monatlich rund ${formatEur(energyCost)}. Je mehr zuhause geladen wird, desto günstiger wird die Energie.`
    );
  }

  // Sale effect
  if (results.saleEffect) {
    const se = results.saleEffect;
    if (se.netLiquidity > 0) {
      lines.push(
        `Durch den Verkauf des Altfahrzeugs entsteht eine einmalige Liquiditätsfreisetzung von ${formatEur(se.netLiquidity)}. Damit reduzieren sich die bereinigten EV-Gesamtkosten auf ${formatEur(se.adjustedEvTotalCost)}.`
      );
    }
  }

  // Scenario spread
  const optSaving = results.optimistic.netSaving;
  const pesSaving = results.pessimistic.netSaving;
  const spread = Math.abs(optSaving - pesSaving);
  if (spread > 500) {
    lines.push(
      `Die Bandbreite zwischen optimistischem und pessimistischem Szenario beträgt ${formatEur(spread)} – das Ergebnis hängt deutlich von einzelnen Annahmen ab.`
    );
  }

  // Key driver
  if (results.sensitivityData.length > 0) {
    const top = results.sensitivityData[0];
    lines.push(
      `Der stärkste Einzeleinflussfaktor ist der ${top.name}: Eine Variation von ${top.low.toLocaleString('de-DE', { maximumFractionDigits: 2 })} bis ${top.high.toLocaleString('de-DE', { maximumFractionDigits: 2 })} ${top.unit} verändert die Gesamtersparnis um ${formatEur(top.impact)}.`
    );
  }

  // Disclaimer
  lines.push(
    '⚠️ Hinweis: Diese Berechnung basiert auf Ihren Eingaben und Schätzungen. Förderungen, Steuervorteile und individuelle Umstände können das Ergebnis verändern. Diese Berechnung ist keine Finanzberatung.'
  );

  return (
    <div className="card bg-gray-50">
      <h3 className="section-title">Zusammenfassung & Bewertung</h3>
      <div className="space-y-3">
        {lines.map((line, i) => (
          <p key={i} className={`text-sm ${i === lines.length - 1 ? 'text-gray-400 italic' : 'text-gray-700'}`}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
