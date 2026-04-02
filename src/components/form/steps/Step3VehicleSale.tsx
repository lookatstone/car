import type { UseFormRegister, UseFormWatch } from 'react-hook-form';
import type { FormInputs } from '../../../types';
import { NumberField } from '../fields/NumberField';
import { ToggleField } from '../fields/ToggleField';

interface Props {
  register: UseFormRegister<FormInputs>;
  watch: UseFormWatch<FormInputs>;
}

export function Step3VehicleSale({ register, watch }: Props) {
  const enabled = watch('vehicleSale.enabled');
  const salePrice = watch('vehicleSale.expectedSalePrice') || 0;
  const outstanding = watch('vehicleSale.outstandingCredit') || 0;
  const txCosts = watch('vehicleSale.saleTransactionCosts') || 0;
  const netLiquidity = salePrice - outstanding - txCosts;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Altfahrzeug verkaufen</h2>
        <p className="text-gray-500 text-sm">
          Wenn Sie Ihr aktuelles Fahrzeug verkaufen möchten, beeinflusst der Erlös die Gesamtrechnung.
        </p>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <ToggleField<FormInputs>
            label="Altfahrzeug verkaufen"
            name="vehicleSale.enabled"
            register={register}
            hint="Verkaufserlös wird im Ergebnis als Liquiditätseffekt ausgewiesen"
          />
        </div>

        {enabled ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberField<FormInputs>
                label="Erwarteter Verkaufspreis"
                name="vehicleSale.expectedSalePrice"
                register={register}
                unit="€"
                step={100}
                min={0}
                tooltip="Realistischen Marktpreis recherchieren (mobile.de, AutoScout24). Händlerkauf = ca. 10–20 % unter Marktwert, Privatverkauf = Marktwert."
                hint="Privat: ca. Marktwert | Händler: ca. −15 %"
              />
              <NumberField<FormInputs>
                label="Offener Kreditbetrag"
                name="vehicleSale.outstandingCredit"
                register={register}
                unit="€"
                step={100}
                min={0}
                tooltip="Falls das Fahrzeug noch finanziert ist: ausstehender Restbetrag der Ablöse."
                hint="0 = kreditfrei"
              />
              <NumberField<FormInputs>
                label="Verkaufsnebenkosten"
                name="vehicleSale.saleTransactionCosts"
                register={register}
                unit="€"
                step={10}
                min={0}
                tooltip="Inserat, Fahrzeugaufbereitung, ggf. Hauptuntersuchung für Privatverkauf."
                hint="Typisch: 100–300 €"
              />
            </div>

            {/* Net liquidity preview */}
            <div className={`p-4 rounded-lg border-2 ${netLiquidity >= 0 ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700">Netto-Liquiditätseffekt</p>
                  <p className="text-xs text-gray-500 mt-0.5">Verkaufspreis − offener Kredit − Nebenkosten</p>
                </div>
                <span className={`text-xl font-bold ${netLiquidity >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {netLiquidity.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}
                </span>
              </div>
              {netLiquidity < 0 && (
                <p className="mt-2 text-sm text-red-600">
                  ⚠️ Achtung: Der Kredit übersteigt den Verkaufserlös. Sie müssen die Differenz aus eigener Tasche zahlen.
                </p>
              )}
              {netLiquidity > 0 && (
                <p className="mt-2 text-sm text-green-600">
                  ✓ Dieser Betrag steht Ihnen als freie Liquidität zur Verfügung (z. B. als Sonderzahlung oder Rücklage).
                </p>
              )}
            </div>

            <div className="p-4 bg-blue-50 rounded-lg text-sm text-blue-700 space-y-1">
              <p><strong>Hinweis:</strong> Im Ergebnis wird der Netto-Verkaufserlös als einmaliger Vorteil beim E-Auto-Szenario ausgewiesen.</p>
              <p>Im Vergleich „bereinigter Gesamtaufwand EV" entspricht das den EV-Gesamtkosten minus diesem Erlös.</p>
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-500 space-y-2">
            <p>Das aktuelles Fahrzeug wird nicht verkauft – es entstehen weiterhin Kosten für Versicherung, Steuer und Unterhalt.</p>
            <p>Das Ergebnis vergleicht die <strong>zusätzlichen Kosten</strong> des E-Auto-Leasings gegen die laufenden Kosten des Bestandsfahrzeugs.</p>
          </div>
        )}
      </div>

      {/* Info box */}
      <div className="card bg-gray-50">
        <h3 className="section-title">Was dieser Schritt verändert</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex gap-3">
            <span className="text-green-500 mt-0.5">✓</span>
            <div>
              <p className="font-medium text-gray-700">Mit Verkauf</p>
              <p>Sie haben einmalig mehr Liquidität. Die monatlichen Kosten für das Altfahrzeug entfallen. Dafür kommen die Leasingkosten hinzu.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-amber-500 mt-0.5">~</span>
            <div>
              <p className="font-medium text-gray-700">Ohne Verkauf (Übergangszeit)</p>
              <p>Sie behalten das Altfahrzeug parallel zum Leasing (z. B. als Zweitwagen). Dann fallen beide Kostenpositionen an.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
