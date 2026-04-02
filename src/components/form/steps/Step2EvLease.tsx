import { useState } from 'react';
import type { UseFormRegister, Control, UseFormWatch } from 'react-hook-form';
import type { FormInputs } from '../../../types';
import { NumberField } from '../fields/NumberField';
import { TextField } from '../fields/TextField';
import { ToggleField } from '../fields/ToggleField';
import { ChargingMixField } from '../fields/ChargingMixField';

interface Props {
  register: UseFormRegister<FormInputs>;
  control: Control<FormInputs>;
  watch: UseFormWatch<FormInputs>;
}

export function Step2EvLease({ register, control, watch }: Props) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const hasWallbox = watch('evLease.hasWallbox');
  const thgIncluded = watch('evLease.thgIncluded');
  const maintenanceIncluded = watch('evLease.maintenanceIncluded');
  const grossLeaseRate = watch('evLease.grossLeaseRate') || 0;
  const specialPayment = watch('evLease.specialPayment') || 0;
  const leaseDuration = watch('evLease.leaseDurationMonths') || 36;
  const effectiveMonthly = grossLeaseRate + specialPayment / leaseDuration;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">E-Auto Leasing</h2>
        <p className="text-gray-500 text-sm">Erfassen Sie alle Details des Leasingangebots und Ihr Ladeverhalten.</p>
      </div>

      {/* Lease Terms */}
      <div className="card">
        <h3 className="section-title">Leasingkonditionen</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField<FormInputs>
            label="Fahrzeugbezeichnung"
            name="evLease.leaseName"
            register={register}
            placeholder="z. B. Tesla Model 3 LR"
          />
          <NumberField<FormInputs>
            label="Brutto-Leasingrate"
            name="evLease.grossLeaseRate"
            register={register}
            unit="€/Monat"
            step={5}
            min={0}
            tooltip="Die monatliche Leasingrate inkl. MwSt. aus dem Angebot."
          />
          <NumberField<FormInputs>
            label="Sonderzahlung"
            name="evLease.specialPayment"
            register={register}
            unit="€"
            step={100}
            min={0}
            tooltip="Einmalige Zahlung bei Vertragsabschluss. Wird intern auf die Laufzeit umgelegt, um Vergleichbarkeit herzustellen."
            hint="Achtung: Eine hohe Sonderzahlung lässt die monatliche Rate günstiger erscheinen!"
          />
          <NumberField<FormInputs>
            label="Laufzeit"
            name="evLease.leaseDurationMonths"
            register={register}
            unit="Monate"
            step={6}
            min={12}
            max={60}
          />
          <NumberField<FormInputs>
            label="Inklusivkilometer"
            name="evLease.includedKmPerYear"
            register={register}
            unit="km/Jahr"
            step={1000}
            min={1000}
            tooltip="Im Leasingvertrag enthaltene Kilometeranzahl pro Jahr."
          />
          <NumberField<FormInputs>
            label="Mehrkilometerkosten"
            name="evLease.extraKmCostPerKm"
            register={register}
            unit="€/km"
            step={0.01}
            min={0}
            tooltip="Kosten pro Mehrkilometer, typisch 0,07–0,15 €/km."
          />
        </div>

        {effectiveMonthly > grossLeaseRate && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
            <strong>Effektive Monatsrate inkl. Sonderzahlung:</strong>{' '}
            {effectiveMonthly.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })} /Monat
            <span className="ml-2 text-amber-600">(Sonderzahlung auf {leaseDuration} Monate verteilt)</span>
          </div>
        )}
      </div>

      {/* Fixed costs */}
      <div className="card">
        <h3 className="section-title">Versicherung & Nebenkosten</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField<FormInputs>
            label="Versicherung (monatlich)"
            name="evLease.insuranceMonthly"
            register={register}
            unit="€/Monat"
            step={5}
            min={0}
            tooltip="Haftpflicht + Vollkasko bei geleaster Fahrzeugen meist obligatorisch. Jahresbeitrag ÷ 12."
            hint="Kfz-Steuer für BEV = 0 € (bis mind. 2030)"
          />
          <NumberField<FormInputs>
            label="Rückgabepuffer (monatlich)"
            name="evLease.returnConditionBuffer"
            register={register}
            unit="€/Monat"
            step={5}
            min={0}
            tooltip="Monatlicher Rücklagenpuffer für Kratzer, Schäden bei Rückgabe. Typisch 15–30 €/Monat."
            hint="Empfehlung: 15–30 €/Monat zurücklegen"
          />
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <ToggleField<FormInputs>
            label="Wartung im Leasing enthalten"
            name="evLease.maintenanceIncluded"
            register={register}
            hint="Manche Full-Service-Leasing-Angebote enthalten Wartung und Verschleiß"
          />
          {!maintenanceIncluded && (
            <div className="mt-2">
              <NumberField<FormInputs>
                label="Wartungskosten (monatlich)"
                name="evLease.maintenanceMonthly"
                register={register}
                unit="€/Monat"
                step={5}
                min={0}
                tooltip="E-Autos haben deutlich niedrigere Wartungskosten als Verbrenner. Typisch 15–30 €/Monat."
                hint="E-Autos: typisch 15–30 €/Monat"
              />
            </div>
          )}
        </div>
      </div>

      {/* Energy */}
      <div className="card">
        <h3 className="section-title">Energie & Laden</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField<FormInputs>
            label="Verbrauch (realistisch)"
            name="evLease.consumptionPer100km"
            register={register}
            unit="kWh/100 km"
            step={0.5}
            min={5}
            max={40}
            tooltip="Realer Verbrauch inkl. Ladeverluste und Heizung/Klimaanlage. Herstellerangaben ±20 % variieren."
            hint="Typisch: 15–22 kWh/100 km"
          />
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumberField<FormInputs>
            label="Heimstrom (Wallbox)"
            name="evLease.homeChargingCostPerKwh"
            register={register}
            unit="€/kWh"
            step={0.01}
            min={0}
            tooltip="Ihr Haushaltsstrompreis. Aktuelle Durchschnittspreise in DE: ca. 30–36 Cent/kWh."
          />
          <NumberField<FormInputs>
            label="Arbeit"
            name="evLease.workChargingCostPerKwh"
            register={register}
            unit="€/kWh"
            step={0.01}
            min={0}
            tooltip="0 = kostenlos. Bitte Ihren Arbeitgeber befragen."
          />
          <NumberField<FormInputs>
            label="Öffentlich AC"
            name="evLease.publicAcCostPerKwh"
            register={register}
            unit="€/kWh"
            step={0.01}
            min={0}
            tooltip="Öffentliche AC-Lader (z. B. in Parkhäusern), typisch 0,40–0,55 €/kWh."
          />
          <NumberField<FormInputs>
            label="Schnellladen DC"
            name="evLease.fastChargingCostPerKwh"
            register={register}
            unit="€/kWh"
            step={0.01}
            min={0}
            tooltip="DC-Schnelllader (z. B. Ionity, Tesla Supercharger), typisch 0,55–0,79 €/kWh."
          />
        </div>
        <div className="mt-6">
          <ChargingMixField control={control} watch={watch} />
        </div>
      </div>

      {/* Wallbox */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title mb-0">Wallbox</h3>
          <ToggleField<FormInputs>
            label="Wallbox einplanen"
            name="evLease.hasWallbox"
            register={register}
          />
        </div>
        {hasWallbox ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField<FormInputs>
              label="Anschaffungs- & Installationskosten"
              name="evLease.wallboxInstallCost"
              register={register}
              unit="€"
              step={100}
              min={0}
              tooltip="Typisch 800–2.500 € inkl. Elektriker und ggf. Zählerkasten-Erweiterung. Regionale Förderungen möglich."
              hint="Typisch 1.000–2.000 € inkl. Installation"
            />
            <NumberField<FormInputs>
              label="Amortisationszeit"
              name="evLease.wallboxAmortizationMonths"
              register={register}
              unit="Monate"
              step={6}
              min={6}
              tooltip="Über wie viele Monate soll die Wallbox abgeschrieben werden? Empfehlung: Leasinglaufzeit."
            />
          </div>
        ) : (
          <p className="text-sm text-gray-500">Ohne Wallbox sind Sie auf öffentliches oder AC-Laden angewiesen. Das erhöht Energiekosten und Ladezeiten.</p>
        )}
      </div>

      {/* THG + Advanced */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title mb-0">THG-Prämie & Förderungen</h3>
          <ToggleField<FormInputs>
            label="THG-Prämie einbeziehen"
            name="evLease.thgIncluded"
            register={register}
            hint="E-Auto-Fahrer können CO₂-Zertifikate verkaufen"
          />
        </div>
        {thgIncluded && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField<FormInputs>
              label="THG-Prämie (jährlich)"
              name="evLease.thgPremiumAnnual"
              register={register}
              unit="€/Jahr"
              step={10}
              min={0}
              tooltip="Die THG-Prämie variiert jährlich und ist nicht garantiert. Realistisch: 100–300 €/Jahr."
              hint="Typisch: 100–300 €/Jahr (variabel)"
            />
          </div>
        )}

        <button
          type="button"
          className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
          onClick={() => setShowAdvanced((v) => !v)}
        >
          <svg className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          Weitere Optionen
        </button>
        {showAdvanced && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 space-y-2">
            <p>💡 <strong>Staatliche Förderungen:</strong> Der Umweltbonus (Bafa) wurde Ende 2023 eingestellt. Prüfen Sie aktuelle Länder- und kommunale Förderungen separat.</p>
            <p>💡 <strong>Arbeitgeberzuschüsse:</strong> Manche Arbeitgeber bieten Wallbox-Förderung oder kostenfreies Laden an.</p>
            <p>💡 <strong>Dienstwagensteuer:</strong> Für privat genutzte Dienstwagen gelten Sonderregelungen (0,25% Methode). Diese Berechnung gilt für Privatleasing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
